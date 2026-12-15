use windows_sys::Win32::{
    Foundation::{GetLastError, ERROR_NOT_FOUND},
    Security::Credentials::{
        CredDeleteW, CredFree, CredReadW, CredWriteW, CREDENTIALW, CRED_PERSIST_LOCAL_MACHINE,
        CRED_TYPE_GENERIC,
    },
};
use zeroize::Zeroizing;

pub const COUNT: u8 = 5;
const ERROR: &str = "credential_unavailable";

fn name(slot: u8) -> Result<Vec<u16>, &'static str> {
    if !(1..=COUNT).contains(&slot) {
        return Err(ERROR);
    }
    Ok(format!("app.sidenote.desktop/Groq/{slot}")
        .encode_utf16()
        .chain([0])
        .collect())
}

pub fn read(slot: u8) -> Result<Option<Zeroizing<String>>, &'static str> {
    let target = name(slot)?;
    let mut ptr = std::ptr::null_mut();
    // Windows owns the returned buffer until CredFree. Never return the blob over IPC.
    unsafe {
        if CredReadW(target.as_ptr(), CRED_TYPE_GENERIC, 0, &mut ptr) == 0 {
            return if GetLastError() == ERROR_NOT_FOUND {
                Ok(None)
            } else {
                Err(ERROR)
            };
        }
        let record = &*ptr;
        let result =
            if record.CredentialBlob.is_null() || !(1..=512).contains(&record.CredentialBlobSize) {
                Err(ERROR)
            } else {
                let bytes = std::slice::from_raw_parts(
                    record.CredentialBlob,
                    record.CredentialBlobSize as usize,
                );
                std::str::from_utf8(bytes)
                    .map(|s| Some(Zeroizing::new(s.to_owned())))
                    .map_err(|_| ERROR)
            };
        CredFree(ptr.cast());
        result
    }
}

#[tauri::command]
pub fn groq_slots() -> Result<Vec<u8>, &'static str> {
    let mut slots = Vec::new();
    for slot in 1..=COUNT {
        if read(slot)?.is_some() {
            slots.push(slot);
        }
    }
    Ok(slots)
}

#[tauri::command]
pub fn groq_add(key: String) -> Result<(), &'static str> {
    let key = Zeroizing::new(key);
    if !(16..=512).contains(&key.len()) || !key.bytes().all(|c| c.is_ascii_graphic()) {
        return Err(ERROR);
    }
    let mut free = None;
    for slot in 1..=COUNT {
        match read(slot)? {
            Some(other) if *other == *key => return Err("duplicate_key"),
            None if free.is_none() => free = Some(slot),
            _ => {}
        }
    }
    let mut target = name(free.ok_or(ERROR)?)?;
    let credential = CREDENTIALW {
        Type: CRED_TYPE_GENERIC,
        TargetName: target.as_mut_ptr(),
        Persist: CRED_PERSIST_LOCAL_MACHINE,
        CredentialBlob: key.as_ptr().cast_mut(),
        CredentialBlobSize: key.len() as u32,
        ..Default::default()
    };
    // CredWrite copies both buffers before returning.
    if unsafe { CredWriteW(&credential, 0) } == 0 {
        return Err(ERROR);
    }
    Ok(())
}

#[tauri::command]
pub fn groq_remove(slot: u8) -> Result<(), &'static str> {
    let target = name(slot)?;
    if unsafe { CredDeleteW(target.as_ptr(), CRED_TYPE_GENERIC, 0) } == 0 {
        return Err(ERROR);
    }
    Ok(())
}
