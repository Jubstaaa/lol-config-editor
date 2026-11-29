//! Where the Riot Client keeps its files.

use std::path::PathBuf;

use crate::config::Answer;

fn client_folder() -> Answer<PathBuf> {
    #[cfg(target_os = "windows")]
    let base = std::env::var_os("LOCALAPPDATA").map(PathBuf::from);
    #[cfg(not(target_os = "windows"))]
    let base = std::env::var_os("HOME").map(|home| {
        PathBuf::from(home)
            .join("Library")
            .join("Application Support")
    });

    base.map(|base| base.join("Riot Games").join("Riot Client"))
        .ok_or_else(|| "could not find the Riot Client data folder".to_string())
}

/// Where Riot keeps the "Stay signed in" session.
pub fn session_file() -> Answer<PathBuf> {
    Ok(client_folder()?
        .join("Data")
        .join("RiotGamesPrivateSettings.yaml"))
}

pub fn lockfile() -> Answer<PathBuf> {
    Ok(client_folder()?.join("Config").join("lockfile"))
}

/// Without "Stay signed in" the file holds nothing worth restoring. Older clients
/// keep an `ssid` cookie; newer ones a `psl` refresh token.
pub fn holds_session(body: &str) -> bool {
    body.contains("ssid") || body.contains("refresh_token:")
}

pub fn client_exe() -> Answer<PathBuf> {
    let fallback = if cfg!(target_os = "windows") {
        PathBuf::from(r"C:\Riot Games\Riot Client\RiotClientServices.exe")
    } else {
        PathBuf::from("/Users/Shared/Riot Games/Riot Client.app/Contents/MacOS/RiotClientServices")
    };

    crate::discovery::riot_clients_from_record()
        .into_iter()
        .chain([fallback])
        .find(|path| path.is_file())
        .ok_or_else(|| "could not find the Riot Client on this machine".to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_remembered_sign_in_counts_as_a_session() {
        assert!(holds_session(
            "riot-login:\n  persist:\n    session:\n      cookies:\n        - name: ssid"
        ));
        assert!(holds_session("rso:\n  refresh_token: abc"));
        assert!(!holds_session("riot-login:\n  persist: {}"));
    }
}
