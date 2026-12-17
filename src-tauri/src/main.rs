#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(windows)]
mod answers;
#[cfg(windows)]
mod audio;
#[cfg(windows)]
mod feedback;
#[cfg(windows)]
mod groq;
#[cfg(windows)]
mod models;
mod runtime;
#[cfg(windows)]
mod storage;
#[cfg(windows)]
mod updates;
#[cfg(windows)]
mod vault;

fn main() {
    #[cfg(windows)]
    if std::env::args_os().nth(1).as_deref() == Some(std::ffi::OsStr::new("--setup-local-models")) {
        if models::install().is_err() {
            std::process::exit(1);
        }
        return;
    }
    let builder = tauri::Builder::default();
    #[cfg(windows)]
    let builder = {
        use tauri::Manager;
        builder
            .setup(|_| {
                if !cfg!(debug_assertions) {
                    let _ = models::setup_models();
                }
                Ok(())
            })
            .plugin(tauri_plugin_updater::Builder::new().build())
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
                feedback::feedback_send,
                updates::check_update,
                updates::install_update,
                updates::open_groq_keys,
                updates::open_sponsor,
                updates::open_release,
                models::model_status,
                models::setup_models,
                audio::audio_sources,
                audio::open_meet,
                audio::audio_status,
                audio::audio_control,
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
