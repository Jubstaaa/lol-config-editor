mod accounts;
mod atomic;
mod config;
mod discovery;
mod game;
mod profiles;
mod reporting;
mod riot;
mod switcher;
mod vault;

use std::path::{Path, PathBuf};
use std::sync::Mutex;

use tauri::{AppHandle, Manager, State};

use config::Answer;
use profiles::Profile;
use reporting::SettingsFile;
use vault::Vault;

#[derive(Default)]
struct Chosen(Mutex<Option<PathBuf>>);

struct Sessions(Vault);

#[derive(Default)]
struct Busy {
    accounts: tokio::sync::Mutex<()>,
    settings: tokio::sync::Mutex<()>,
}

fn claim(lock: &tokio::sync::Mutex<()>) -> Answer<tokio::sync::MutexGuard<'_, ()>> {
    lock.try_lock()
        .map_err(|_| "another action is still running — wait for it to finish".to_string())
}

#[derive(serde::Serialize)]
struct Located {
    path: String,
    locked: bool,
}

fn remembered_file(app: &AppHandle) -> Answer<PathBuf> {
    let folder = app
        .path()
        .app_config_dir()
        .map_err(|error| format!("this machine has no config folder: {error}"))?;

    Ok(folder.join("chosen-path.json"))
}

fn remember(app: &AppHandle, path: &Path) -> Answer<()> {
    let file = remembered_file(app)?;
    if let Some(parent) = file.parent() {
        std::fs::create_dir_all(parent)
            .map_err(|error| format!("could not make the config folder: {error}"))?;
    }

    let body = serde_json::json!({ "configPath": path.to_string_lossy() });
    atomic::write_private(&file, body.to_string().as_bytes(), "that folder")
}

fn recall(app: &AppHandle) -> Option<PathBuf> {
    let body = std::fs::read_to_string(remembered_file(app).ok()?).ok()?;
    let record: serde_json::Value = serde_json::from_str(&body).ok()?;
    let path = PathBuf::from(record.get("configPath")?.as_str()?);

    path.is_file().then_some(path)
}

fn data_folder(app: &AppHandle, name: &str) -> Answer<PathBuf> {
    app.path()
        .app_data_dir()
        .map(|folder| folder.join(name))
        .map_err(|error| format!("this machine has no data folder: {error}"))
}

fn active(chosen: &State<Chosen>) -> Answer<PathBuf> {
    chosen
        .0
        .lock()
        .map_err(|_| "the settings file is busy".to_string())?
        .clone()
        .ok_or_else(|| "no settings file has been chosen yet".to_string())
}

fn locate(path: PathBuf) -> Answer<Located> {
    Ok(Located {
        locked: config::is_locked(&path)?,
        path: path.to_string_lossy().into_owned(),
    })
}

#[tauri::command]
fn find_config(app: AppHandle, chosen: State<Chosen>) -> Answer<Option<Located>> {
    let Some(path) = recall(&app).or_else(|| discovery::find_all().into_iter().next()) else {
        return Ok(None);
    };

    *chosen
        .0
        .lock()
        .map_err(|_| "the settings file is busy".to_string())? = Some(path.clone());
    locate(path).map(Some)
}

#[tauri::command]
fn use_folder(
    app: AppHandle,
    busy: State<Busy>,
    chosen: State<Chosen>,
    folder: String,
) -> Answer<Located> {
    let _held = claim(&busy.settings)?;
    let path = discovery::settings_under(Path::new(&folder)).ok_or_else(|| {
        "no PersistedSettings.json in there — pick your League of Legends folder".to_string()
    })?;

    *chosen
        .0
        .lock()
        .map_err(|_| "the settings file is busy".to_string())? = Some(path.clone());
    remember(&app, &path)?;
    locate(path)
}

#[tauri::command]
fn read_config(chosen: State<Chosen>) -> Answer<serde_json::Value> {
    config::read(&active(&chosen)?)
}

#[tauri::command]
fn apply_config(
    busy: State<Busy>,
    chosen: State<Chosen>,
    settings: serde_json::Value,
) -> Answer<bool> {
    let _held = claim(&busy.settings)?;
    config::write(&active(&chosen)?, &settings)
}

#[tauri::command]
async fn in_match(chosen: State<'_, Chosen>) -> Answer<bool> {
    let path = active(&chosen)?;
    Ok(game::in_match(&path).await)
}

#[tauri::command]
async fn apply_and_reconnect(
    busy: State<'_, Busy>,
    chosen: State<'_, Chosen>,
    settings: serde_json::Value,
) -> Answer<bool> {
    let _held = claim(&busy.settings)?;
    let path = active(&chosen)?;
    game::apply_and_reconnect(&path, &settings).await
}

#[tauri::command]
fn set_lock(busy: State<Busy>, chosen: State<Chosen>, locked: bool) -> Answer<bool> {
    let _held = claim(&busy.settings)?;
    let path = active(&chosen)?;
    config::set_locked(&path, locked)?;
    config::is_locked(&path)
}

#[tauri::command]
fn list_profiles(app: AppHandle) -> Answer<Vec<Profile>> {
    Ok(profiles::list(&data_folder(&app, "profiles")?))
}

#[tauri::command]
fn save_profile(
    app: AppHandle,
    busy: State<Busy>,
    name: String,
    settings: serde_json::Value,
) -> Answer<Profile> {
    let _held = claim(&busy.settings)?;
    profiles::save(&data_folder(&app, "profiles")?, &name, &settings)
}

#[tauri::command]
fn read_profile(app: AppHandle, name: String) -> Answer<serde_json::Value> {
    profiles::read(&data_folder(&app, "profiles")?, &name)
}

#[tauri::command]
fn delete_profile(app: AppHandle, busy: State<Busy>, name: String) -> Answer<()> {
    let _held = claim(&busy.settings)?;
    profiles::delete(&data_folder(&app, "profiles")?, &name)
}

#[tauri::command]
fn list_accounts(app: AppHandle) -> Answer<accounts::Store> {
    accounts::load(&data_folder(&app, "accounts")?)
}

#[tauri::command]
async fn capture_account(
    app: AppHandle,
    busy: State<'_, Busy>,
    vault: State<'_, Sessions>,
    label: String,
    allow_plain: bool,
) -> Answer<accounts::Account> {
    let _held = claim(&busy.accounts)?;
    let folder = data_folder(&app, "accounts")?;
    switcher::capture(&folder, &vault.0, None, &label, allow_plain).await
}

#[tauri::command]
async fn recapture_account(
    app: AppHandle,
    busy: State<'_, Busy>,
    vault: State<'_, Sessions>,
    id: String,
    allow_plain: bool,
) -> Answer<accounts::Account> {
    let _held = claim(&busy.accounts)?;
    let folder = data_folder(&app, "accounts")?;
    switcher::capture(&folder, &vault.0, Some(&id), "", allow_plain).await
}

#[tauri::command]
fn session_storage(vault: State<Sessions>) -> vault::Storage {
    vault.0.storage()
}

#[tauri::command]
fn update_account(
    app: AppHandle,
    busy: State<Busy>,
    id: String,
    label: String,
    region: Option<String>,
) -> Answer<accounts::Account> {
    let _held = claim(&busy.accounts)?;
    accounts::update(&data_folder(&app, "accounts")?, &id, &label, region)
}

#[tauri::command]
fn delete_account(app: AppHandle, busy: State<Busy>, id: String) -> Answer<()> {
    let _held = claim(&busy.accounts)?;
    accounts::delete(&data_folder(&app, "accounts")?, &id)
}

#[tauri::command]
fn set_launch_league(app: AppHandle, busy: State<Busy>, launch: bool) -> Answer<()> {
    let _held = claim(&busy.accounts)?;
    accounts::set_launch_league(&data_folder(&app, "accounts")?, launch)
}

#[tauri::command]
async fn switch_account(
    app: AppHandle,
    busy: State<'_, Busy>,
    vault: State<'_, Sessions>,
    id: String,
) -> Answer<switcher::Switched> {
    let _held = claim(&busy.accounts)?;
    let folder = data_folder(&app, "accounts")?;
    switcher::switch(&app, &folder, &vault.0, &id).await
}

#[tauri::command]
fn error_reports(file: State<SettingsFile>) -> bool {
    reporting::load(&file.0).send_error_reports
}

#[tauri::command]
fn set_error_reports(busy: State<Busy>, file: State<SettingsFile>, on: bool) -> Answer<()> {
    let _held = claim(&busy.settings)?;
    reporting::save(
        &file.0,
        &reporting::Settings {
            send_error_reports: on,
        },
    )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let context = tauri::generate_context!();
    let settings_file = reporting::settings_file(&context.config().identifier);
    let reporting = reporting::start(&reporting::load(&settings_file));
    let mut builder = tauri::Builder::default();
    if let Some(reporting) = &reporting {
        builder = builder.plugin(reporting.plugin.clone());
    }

    builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(Chosen::default())
        .manage(SettingsFile(settings_file))
        .manage(Sessions(Vault::system()))
        .manage(Busy::default())
        .invoke_handler(tauri::generate_handler![
            find_config,
            use_folder,
            read_config,
            apply_config,
            in_match,
            apply_and_reconnect,
            set_lock,
            list_profiles,
            save_profile,
            read_profile,
            delete_profile,
            list_accounts,
            capture_account,
            recapture_account,
            session_storage,
            update_account,
            delete_account,
            set_launch_league,
            switch_account,
            error_reports,
            set_error_reports,
        ])
        .run(context)
        .expect("error while running tauri application");
}
