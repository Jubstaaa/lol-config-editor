use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

use crate::config::{self, Answer};
use crate::riot::{self, Api, Reply};

const MATCH_PHASES: &[&str] = &["GameStart", "InProgress", "Reconnect"];

fn client_lockfile(settings: &Path) -> Option<PathBuf> {
    Some(settings.parent()?.parent()?.join("lockfile"))
}

async fn phase(settings: &Path) -> Option<String> {
    let api = Api::from_lockfile(&client_lockfile(settings)?)?;
    match api.get("/lol-gameflow/v1/gameflow-phase").await {
        Reply::Body(value) => value.as_str().map(str::to_string),
        _ => None,
    }
}

pub async fn in_match(settings: &Path) -> bool {
    phase(settings)
        .await
        .is_some_and(|phase| MATCH_PHASES.contains(&phase.as_str()))
}

async fn wait_for_phase(settings: &Path, wanted: &str, timeout: Duration) -> bool {
    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        if phase(settings).await.as_deref() == Some(wanted) {
            return true;
        }
        tokio::time::sleep(Duration::from_millis(250)).await;
    }
    false
}

pub async fn apply_and_reconnect(settings: &Path, values: &serde_json::Value) -> Answer<bool> {
    let api = client_lockfile(settings)
        .and_then(|path| Api::from_lockfile(&path))
        .ok_or("the League client is not running — the game was left running")?;

    riot::kill(riot::GAME);

    if !wait_for_phase(settings, "Reconnect", Duration::from_secs(20)).await {
        return Err(
            "the League client never noticed the game closing — nothing was written".into(),
        );
    }

    let locked = config::write(settings, values)?;

    if api.post("/lol-gameflow/v1/reconnect").await != Some(true) {
        return Err(
            "settings applied, but the reconnect was refused — rejoin from the client".into(),
        );
    }
    Ok(locked)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_client_lockfile_sits_in_the_install_folder() {
        let settings = Path::new("/Games/League of Legends/Config/PersistedSettings.json");
        assert_eq!(
            client_lockfile(settings),
            Some(PathBuf::from("/Games/League of Legends/lockfile"))
        );
    }
}
