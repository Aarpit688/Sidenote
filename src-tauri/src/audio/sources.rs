use super::Source;
use std::{
    collections::HashSet,
    os::windows::io::{AsRawHandle, FromRawHandle, OwnedHandle},
    path::Path,
    process::{Child, Command},
};
use windows_sys::Win32::{
    Foundation::{FILETIME, INVALID_HANDLE_VALUE, WAIT_TIMEOUT},
    System::{
        Diagnostics::ToolHelp::{
            CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W,
            TH32CS_SNAPPROCESS,
        },
        Threading::{
            GetProcessTimes, OpenProcess, WaitForSingleObject, PROCESS_QUERY_LIMITED_INFORMATION,
            PROCESS_SYNCHRONIZE,
        },
    },
};

pub(super) struct Target {
    pub source: Source,
    process: OwnedHandle,
}

impl Target {
    pub fn open(kind: &str, pid: u32) -> Option<Self> {
        // SAFETY: only request identity and liveness. Take ownership of the valid
        // handle once and retain it while WASAPI uses this process ID.
        let process = unsafe {
            let raw = OpenProcess(
                PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SYNCHRONIZE,
                0,
                pid,
            );
            if raw.is_null() {
                return None;
            }
            OwnedHandle::from_raw_handle(raw)
        };
        let mut created = FILETIME::default();
        // SAFETY: the handle is live and each output has separate writable storage.
        let ok = unsafe {
            GetProcessTimes(
                process.as_raw_handle(),
                &mut created,
                &mut FILETIME::default(),
                &mut FILETIME::default(),
                &mut FILETIME::default(),
            )
        };
        if ok == 0 {
            return None;
        }
        let stamp = format!(
            "{:08x}{:08x}",
            created.dwHighDateTime, created.dwLowDateTime
        );
        let target = Self {
            source: Source {
                kind: kind.to_owned(),
                pid,
                stamp,
            },
            process,
        };
        target.alive().then_some(target)
    }

    pub fn alive(&self) -> bool {
        // SAFETY: this wait borrows the owned handle and never blocks.
        unsafe { WaitForSingleObject(self.process.as_raw_handle(), 0) == WAIT_TIMEOUT }
    }
}

fn zoom_roots() -> Vec<Target> {
    let mut processes = Vec::new();
    // SAFETY: the snapshot is owned and the entry has the documented size.
    unsafe {
        let raw = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
        if raw == INVALID_HANDLE_VALUE {
            return vec![];
        }
        let snapshot = OwnedHandle::from_raw_handle(raw);
        let mut entry = PROCESSENTRY32W {
            dwSize: size_of::<PROCESSENTRY32W>() as u32,
            ..Default::default()
        };
        let mut valid = Process32FirstW(snapshot.as_raw_handle(), &mut entry);
        while valid != 0 {
            let end = entry
                .szExeFile
                .iter()
                .position(|c| *c == 0)
                .unwrap_or(entry.szExeFile.len());
            if String::from_utf16_lossy(&entry.szExeFile[..end]).eq_ignore_ascii_case("zoom.exe") {
                processes.push((entry.th32ProcessID, entry.th32ParentProcessID));
            }
            valid = Process32NextW(snapshot.as_raw_handle(), &mut entry);
        }
    }
    let ids: HashSet<_> = processes.iter().map(|(pid, _)| *pid).collect();
    processes
        .into_iter()
        .filter(|(_, parent)| !ids.contains(parent))
        .filter_map(|(pid, _)| Target::open("zoom", pid))
        .collect()
}

pub(super) fn targets(meet: Option<&mut Child>) -> Vec<Target> {
    let mut result = zoom_roots();
    if let Some(child) = meet {
        if matches!(child.try_wait(), Ok(None)) {
            if let Some(target) = Target::open("meet", child.id()) {
                result.push(target);
            }
        }
    }
    result
}

pub(super) fn chrome() -> Option<std::path::PathBuf> {
    ["ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"]
        .into_iter()
        .filter_map(std::env::var_os)
        .map(|base| Path::new(&base).join(r"Google\Chrome\Application\chrome.exe"))
        .find(|path| path.is_file())
}

// A normal Chrome session can mix playback from unrelated tabs. Offer only
// the dedicated instance started by this app. No caller-supplied URL or flags.
pub(super) fn launch_meet(profile: &Path) -> Result<Child, &'static str> {
    Command::new(chrome().ok_or("chrome_missing")?)
        .arg(format!("--user-data-dir={}", profile.display()))
        .args([
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-background-mode",
            "--disable-extensions",
            "--app=https://meet.google.com/",
        ])
        .spawn()
        .map_err(|_| "launch_failed")
}
