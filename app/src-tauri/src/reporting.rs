use std::path::{Path, PathBuf};

use sentry::protocol::Event;
use serde::{Deserialize, Serialize};

use crate::atomic;

type Answer<T> = Result<T, String>;

const DSN: Option<&str> = option_env!("GLITCHTIP_DSN");

#[derive(Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub send_error_reports: bool,
}

pub struct SettingsFile(pub PathBuf);

pub struct Reporting {
    _guard: sentry::ClientInitGuard,
    pub plugin: tauri_plugin_sentry::Sentry,
}

pub fn settings_file(identifier: &str) -> PathBuf {
    dirs::config_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join(identifier)
        .join("settings.json")
}

pub fn load(path: &Path) -> Settings {
    std::fs::read_to_string(path)
        .ok()
        .and_then(|body| serde_json::from_str(&body).ok())
        .unwrap_or_default()
}

pub fn save(path: &Path, settings: &Settings) -> Answer<()> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)
            .map_err(|error| format!("could not make the config folder: {error}"))?;
    }
    let body = serde_json::to_string_pretty(settings)
        .map_err(|error| format!("could not write the settings: {error}"))?;
    atomic::write_private(path, body.as_bytes(), "the settings")
}

pub fn start(settings: &Settings) -> Option<Reporting> {
    let dsn = DSN
        .filter(|_| settings.send_error_reports)
        .filter(|dsn| dsn.parse::<sentry::types::Dsn>().is_ok())?;
    let plugin = tauri_plugin_sentry::Sentry::new();
    let home = dirs::home_dir().map(|home| home.to_string_lossy().into_owned());
    let options = sentry::ClientOptions::new()
        .dsn(dsn)
        .maybe_release(sentry::release_name!())
        .send_default_pii(false)
        .before_send(move |event| Some(scrub(event, home.as_deref())))
        .add_integration(plugin.clone());

    Some(Reporting {
        _guard: sentry::init(options),
        plugin,
    })
}

fn without_home(text: &str, home: Option<&str>) -> String {
    match home.filter(|home| !home.is_empty()) {
        Some(home) => text.replace(home, "~"),
        None => text.to_owned(),
    }
}

fn scrub(mut event: Event<'static>, home: Option<&str>) -> Event<'static> {
    event.user = None;
    event.server_name = None;
    event.breadcrumbs = Default::default();
    event.message = event.message.map(|message| without_home(&message, home));
    for exception in &mut event.exception.values {
        exception.value = exception
            .value
            .as_deref()
            .map(|value| without_home(value, home));
    }
    if let Some(request) = event.request.as_mut() {
        request.cookies = None;
        request.data = None;
        request.headers.clear();
        request.query_string = None;
        if let Some(url) = request.url.as_mut() {
            url.set_query(None);
            url.set_fragment(None);
        }
    }
    event
}

#[cfg(test)]
mod tests {
    use super::{load, save, scrub, Settings};
    use sentry::protocol::{Breadcrumb, Event, Exception, User};

    #[test]
    fn reports_stay_off_without_a_settings_file() {
        let dir = tempfile::tempdir().expect("temp dir");
        assert_eq!(load(&dir.path().join("settings.json")), Settings::default());
        assert!(!Settings::default().send_error_reports);
    }

    #[test]
    fn a_saved_choice_reads_back() {
        let dir = tempfile::tempdir().expect("temp dir");
        let path = dir.path().join("nested").join("settings.json");
        save(
            &path,
            &Settings {
                send_error_reports: true,
            },
        )
        .expect("saved");
        assert!(load(&path).send_error_reports);
    }

    #[test]
    fn a_damaged_settings_file_keeps_reports_off() {
        let dir = tempfile::tempdir().expect("temp dir");
        let path = dir.path().join("settings.json");
        std::fs::write(&path, "not json").expect("written");
        assert!(!load(&path).send_error_reports);
    }

    #[test]
    fn personal_fields_and_the_home_folder_never_leave_the_machine() {
        let mut event = Event {
            server_name: Some("DESKTOP-ILKER".into()),
            user: Some(User {
                username: Some("ilker".into()),
                ..Default::default()
            }),
            message: Some(r"could not read C:\Users\ilker\game.cfg".into()),
            ..Default::default()
        };
        event.breadcrumbs.values.push(Breadcrumb::default());
        event.exception.values.push(Exception {
            value: Some(r"C:\Users\ilker\vault is locked".into()),
            ..Default::default()
        });

        let scrubbed = scrub(event, Some(r"C:\Users\ilker"));

        assert!(scrubbed.user.is_none());
        assert!(scrubbed.server_name.is_none());
        assert!(scrubbed.breadcrumbs.values.is_empty());
        assert_eq!(
            scrubbed.message.as_deref(),
            Some(r"could not read ~\game.cfg")
        );
        assert_eq!(
            scrubbed.exception.values[0].value.as_deref(),
            Some(r"~\vault is locked")
        );
    }
}
