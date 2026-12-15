#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(windows)]
mod answers;
#[cfg(windows)]
mod audio;
mod runtime;

fn main() {
    let builder = tauri::Builder::default();
    #[cfg(windows)]
    let builder = {
        use tauri::Manager;
        builder
            .plugin(tauri_plugin_global_shortcut::Builder::new().build())
            .manage(audio::Audio::default())
            .manage(answers::Answers::default())
            .on_page_load(|webview, _| {
                webview.state::<audio::Audio>().stop();
                webview.state::<answers::Answers>().stop();
            })
            .on_window_event(|window, event| {
                if matches!(event, tauri::WindowEvent::Destroyed) {
                    window.state::<audio::Audio>().stop();
                    window.state::<answers::Answers>().stop();
                }
            })
            .invoke_handler(tauri::generate_handler![
                runtime::runtime_info,
                audio::audio_sources,
                audio::open_meet,
                audio::audio_status,
                audio::audio_control,
                answers::answers_ready,
                answers::generate_answer,
                answers::cancel_answer,
            ])
    };
    #[cfg(not(windows))]
    let builder = builder.invoke_handler(tauri::generate_handler![runtime::runtime_info]);
    builder
        .run(tauri::generate_context!())
        .expect("could not start Sidenote");
}
