//! Riot's local APIs, reached through the port and password a lockfile names.

use std::path::Path;
use std::time::{Duration, Instant};

use super::paths::lockfile;

#[derive(Default)]
pub struct Identity {
    pub riot_id: Option<String>,
    pub region: Option<String>,
}

/// A Riot local API — the Riot Client's, or the League client's — reached
/// through the port and password its lockfile names.
pub struct Api {
    http: reqwest::Client,
    port: u16,
    password: String,
}

pub enum Reply {
    Unreachable,
    Refused,
    Body(serde_json::Value),
}

impl Api {
    /// Reads the lockfile fresh each time: the client may restart on a new port.
    pub fn connect() -> Option<Api> {
        Api::from_lockfile(&lockfile().ok()?)
    }

    pub fn from_lockfile(path: &Path) -> Option<Api> {
        let body = std::fs::read_to_string(path).ok()?;
        let parts: Vec<&str> = body.trim().split(':').collect();
        if parts.len() < 5 {
            return None;
        }

        // The client serves a self-signed certificate, and only on loopback.
        let http = reqwest::Client::builder()
            .danger_accept_invalid_certs(true)
            .timeout(Duration::from_secs(3))
            .build()
            .ok()?;

        Some(Api {
            http,
            port: parts[2].parse().ok()?,
            password: parts[3].to_string(),
        })
    }

    pub async fn get(&self, path: &str) -> Reply {
        let sent = self
            .http
            .get(format!("https://127.0.0.1:{}{path}", self.port))
            .basic_auth("riot", Some(&self.password))
            .send()
            .await;

        match sent {
            Err(_) => Reply::Unreachable,
            Ok(response) if !response.status().is_success() => Reply::Refused,
            Ok(response) => response.json().await.map_or(Reply::Refused, Reply::Body),
        }
    }

    async fn body(&self, path: &str) -> Option<serde_json::Value> {
        match self.get(path).await {
            Reply::Body(value) => Some(value),
            _ => None,
        }
    }

    pub async fn post(&self, path: &str) -> Option<bool> {
        let response = self
            .http
            .post(format!("https://127.0.0.1:{}{path}", self.port))
            .basic_auth("riot", Some(&self.password))
            .send()
            .await
            .ok()?;
        Some(response.status().is_success())
    }
}

/// `Some(true)` signed in, `Some(false)` up but signed out, `None` not answering.
pub async fn signed_in() -> Option<bool> {
    match Api::connect()?.get("/rso-auth/v1/authorization").await {
        Reply::Unreachable => None,
        Reply::Refused => Some(false),
        Reply::Body(_) => Some(true),
    }
}

/// Waits until the client answers at all, signed in or not.
pub async fn wait_until_up(timeout: Duration) -> bool {
    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        if signed_in().await.is_some() {
            return true;
        }
        tokio::time::sleep(Duration::from_millis(500)).await;
    }
    false
}

pub async fn wait_until_signed_in(timeout: Duration) -> bool {
    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        if signed_in().await == Some(true) {
            return true;
        }
        tokio::time::sleep(Duration::from_millis(750)).await;
    }
    false
}

fn riot_id_of(value: &serde_json::Value) -> Option<String> {
    let name = value.get("game_name")?.as_str()?;
    let tag = value.get("tag_line")?.as_str()?;
    (!name.is_empty()).then(|| format!("{name}#{tag}"))
}

pub async fn identity() -> Identity {
    let Some(api) = Api::connect() else {
        return Identity::default();
    };

    let mut riot_id = api
        .body("/player-account/aliases/v1/active")
        .await
        .and_then(|value| riot_id_of(&value));

    if riot_id.is_none() {
        // `userInfo` is JSON packed inside a JSON string.
        riot_id = api
            .body("/rso-auth/v1/authorization/userinfo")
            .await
            .and_then(|value| {
                serde_json::from_str::<serde_json::Value>(value.get("userInfo")?.as_str()?).ok()
            })
            .and_then(|info| riot_id_of(info.get("acct")?));
    }

    let region = api
        .body("/riotclient/region-locale")
        .await
        .and_then(|value| Some(value.get("region")?.as_str()?.to_uppercase()))
        .filter(|region| !region.is_empty());

    Identity { riot_id, region }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_lockfile_names_the_port_and_password() {
        let folder = tempfile::tempdir().unwrap();
        let path = folder.path().join("lockfile");
        std::fs::write(&path, "Riot Client:1234:51234:x:https\n").unwrap();

        let api = Api::from_lockfile(&path).unwrap();

        assert_eq!(api.port, 51234);
        assert_eq!(api.password, "x");
    }

    #[test]
    fn a_short_or_garbled_lockfile_is_ignored() {
        let folder = tempfile::tempdir().unwrap();
        let path = folder.path().join("lockfile");

        std::fs::write(&path, "Riot Client:1234:51234").unwrap();
        assert!(Api::from_lockfile(&path).is_none());

        std::fs::write(&path, "Riot Client:1234:port:x:https").unwrap();
        assert!(Api::from_lockfile(&path).is_none());

        assert!(Api::from_lockfile(&folder.path().join("missing")).is_none());
    }

    #[test]
    fn a_riot_id_needs_a_name() {
        let named = serde_json::json!({ "game_name": "Faker", "tag_line": "KR1" });
        let nameless = serde_json::json!({ "game_name": "", "tag_line": "KR1" });

        assert_eq!(riot_id_of(&named).as_deref(), Some("Faker#KR1"));
        assert_eq!(riot_id_of(&nameless), None);
        assert_eq!(riot_id_of(&serde_json::json!({})), None);
    }
}
