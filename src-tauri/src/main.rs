#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(windows)]
mod answers;
#[cfg(windows)]
mod audio;
#[cfg(windows)]
mod groq;
mod runtime;
#[cfg(windows)]
mod storage;
#[cfg(windows)]
mod vault;

fn main() {
    let builder = tauri::Builder::default();
    #[cfg(windows)]
    let builder = {
        use tauri::Manager;
        builder
            .plugin(tauri_plugin_global_shortcut::Builder::new().build())
            .manage(audio::Audio::default())
            .manage(answers::Answers::default())
            .manage(storage::Database::default())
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
                vault::groq_slots,
                vault::groq_add,
                vault::groq_remove,
                groq::cloud_answer,
                storage::workspace_load,
                storage::workspace_write,
            ])
    };
    #[cfg(not(windows))]
    let builder = builder.invoke_handler(tauri::generate_handler![runtime::runtime_info]);
    builder
        .run(tauri::generate_context!())
        .expect("could not start Sidenote");
}
