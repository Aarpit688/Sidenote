use crate::audio::Audio;
use std::time::Duration;
use tauri_plugin_updater::UpdaterExt;

const ERROR: &str = "update_failed";
const KEY: &str = match option_env!("SIDENOTE_UPDATER_PUBLIC_KEY") {
    Some(key) => key,
    None => "",
};

#[tauri::command]
pub fn open_groq_keys() -> Result<(), &'static str> {
    open_link("https://console.groq.com/keys")
}

#[tauri::command]
pub fn open_sponsor() -> Result<(), &'static str> {
    open_link("https://github.com/sponsors/hemanshulabs")
}

#[tauri::command]
pub fn open_release(version: String) -> Result<(), &'static str> {
    let v = semver::Version::parse(&version).map_err(|_| ERROR)?;
    if !v.pre.is_empty() || !v.build.is_empty() {
        return Err(ERROR);
    }
    open_link(&format!(
        "https://github.com/hemanshulabs/sidenote/releases/tag/v{v}"
    ))
}

fn open_link(url: &str) -> Result<(), &'static str> {
    std::process::Command::new("explorer.exe")
        .arg(url)
        .spawn()
        .map(|_| ())
        .map_err(|_| "open_failed")
}

#[derive(serde::Deserialize)]
struct Release {
    tag_name: String,
    published_at: Option<String>,
    draft: bool,
    prerelease: bool,
}

#[derive(serde::Serialize)]
pub struct Info {
    latest: String,
    published: Option<String>,
    available: bool,
    configured: bool,
}

fn compare(release: Release, current: &str) -> Result<Info, &'static str> {
    let latest = semver::Version::parse(release.tag_name.strip_prefix('v').ok_or(ERROR)?)
        .map_err(|_| ERROR)?;
    if release.draft || release.prerelease || !latest.pre.is_empty() || !latest.build.is_empty() {
        return Err(ERROR);
    }
    Ok(Info {
        available: latest > semver::Version::parse(current).map_err(|_| ERROR)?,
        latest: latest.to_string(),
        published: release.published_at,
        configured: !KEY.trim().is_empty(),
    })
}

#[tauri::command]
pub async fn check_update() -> Result<Info, &'static str> {
    let release = reqwest::Client::new()
        .get("https://api.github.com/repos/hemanshulabs/sidenote/releases/latest")
        .header("User-Agent", "Sidenote-Updater")
        .timeout(Duration::from_secs(15))
        .send()
        .await
        .and_then(|r| r.error_for_status())
        .map_err(|_| ERROR)?
        .json()
        .await
        .map_err(|_| ERROR)?;
    compare(release, env!("CARGO_PKG_VERSION"))
}

#[tauri::command]
pub async fn install_update(
    app: tauri::AppHandle,
    audio: tauri::State<'_, Audio>,
    version: String,
    progress: tauri::ipc::Channel<u8>,
) -> Result<(), &'static str> {
    if !audio.idle() || KEY.trim().is_empty() {
        return Err(ERROR);
    }
    let info = check_update().await?;
    if !info.available || info.latest != version {
        return Err(ERROR);
    }
    let base = format!("https://github.com/hemanshulabs/sidenote/releases/download/v{version}");
    let updater = app
        .updater_builder()
        .pubkey(KEY.trim())
        .timeout(Duration::from_secs(30))
        .endpoints(vec![format!("{base}/latest.json")
            .parse()
            .map_err(|_| ERROR)?])
        .map_err(|_| ERROR)?
        .build()
        .map_err(|_| ERROR)?;
    let mut update = updater.check().await.map_err(|_| ERROR)?.ok_or(ERROR)?;
    if update.version != version
        || update.download_url.as_str() != format!("{base}/Sidenote_{version}_x64-setup.exe")
    {
        return Err(ERROR);
    }
    update.timeout = Some(Duration::from_secs(600));
    let mut received = 0u64;
    let mut last = 0;
    let bytes = update
        .download(
            |size, total| {
                received += size as u64;
                if let Some(n) = total.filter(|n| *n > 0) {
                    let percent = (received * 100 / n).min(99) as u8;
                    if percent > last {
                        last = percent;
                        let _ = progress.send(percent);
                    }
                }
            },
            || {},
        )
        .await
        .map_err(|_| ERROR)?;
    if !audio.idle() {
        return Err(ERROR);
    }
    let _ = progress.send(100);
    update.install(bytes).map_err(|_| ERROR)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn stable_only() {
        let check = |tag: &str| {
            compare(
                Release {
                    tag_name: tag.into(),
                    published_at: None,
                    draft: false,
                    prerelease: false,
                },
                "0.9.0",
            )
        };
        assert!(check("v0.10.0").unwrap().available);
        assert!(!check("v0.9.0").unwrap().available);
        assert!(!check("v0.8.0").unwrap().available);
        assert!(check("v1.0.0-beta.1").is_err());
        assert!(check("v1.0.0/other").is_err());
    }
}
