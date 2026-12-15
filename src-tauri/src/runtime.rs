#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RuntimeInfo {
    version: &'static str,
    platform: &'static str,
    audio_capture: bool,
}

#[tauri::command]
pub fn runtime_info() -> RuntimeInfo {
    RuntimeInfo {
        version: env!("CARGO_PKG_VERSION"),
        platform: std::env::consts::OS,
        audio_capture: cfg!(windows),
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn exposes_capture_capability_only_on_windows() {
        let info = super::runtime_info();
        assert_eq!(info.audio_capture, cfg!(windows));
        assert!(!info.version.is_empty());
    }
}
