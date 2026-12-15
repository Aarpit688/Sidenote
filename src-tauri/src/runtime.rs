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
        audio_capture: false,
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn demo_does_not_claim_live_capture() {
        let info = super::runtime_info();
        assert!(!info.audio_capture);
        assert!(!info.version.is_empty());
    }
}
