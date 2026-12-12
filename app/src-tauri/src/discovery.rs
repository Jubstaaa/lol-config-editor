use std::path::{Path, PathBuf};

const INSTALLS_RECORD: &str = r"C:\ProgramData\Riot Games\RiotClientInstalls.json";

const FALLBACKS: [&str; 2] = [
    r"C:\Riot Games\League of Legends",
    r"D:\Riot Games\League of Legends",
];

fn game_root_of(client: &str) -> Option<PathBuf> {
    Path::new(client).parent().map(Path::to_path_buf)
}

fn read_record() -> Option<serde_json::Value> {
    let body = std::fs::read_to_string(INSTALLS_RECORD).ok()?;
    serde_json::from_str(&body).ok()
}

pub fn riot_clients_from_record() -> Vec<PathBuf> {
    let Some(record) = read_record() else {
        return Vec::new();
    };

    ["rc_default", "rc_live", "rc_beta"]
        .iter()
        .filter_map(|key| record.get(key)?.as_str().map(PathBuf::from))
        .collect()
}

fn roots_from_record() -> Vec<PathBuf> {
    let Some(record) = read_record() else {
        return Vec::new();
    };

    record
        .get("associated_client")
        .and_then(serde_json::Value::as_object)
        .map(|clients| {
            clients
                .keys()
                .filter_map(|client| game_root_of(client))
                .collect()
        })
        .unwrap_or_default()
}

pub fn settings_in(root: &Path) -> Option<PathBuf> {
    let candidate = root.join("Config").join("PersistedSettings.json");
    candidate.is_file().then_some(candidate)
}

pub fn find_all() -> Vec<PathBuf> {
    let mut found: Vec<PathBuf> = Vec::new();

    for root in roots_from_record()
        .into_iter()
        .chain(FALLBACKS.map(PathBuf::from))
    {
        if let Some(path) = settings_in(&root) {
            if !found.contains(&path) {
                found.push(path);
            }
        }
    }

    found
}

pub fn settings_under(chosen: &Path) -> Option<PathBuf> {
    settings_in(chosen).or_else(|| {
        let direct = chosen.join("PersistedSettings.json");
        direct.is_file().then_some(direct)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn game_folder() -> tempfile::TempDir {
        let root = tempfile::tempdir().unwrap();
        std::fs::create_dir(root.path().join("Config")).unwrap();
        std::fs::write(
            root.path().join("Config").join("PersistedSettings.json"),
            "{}",
        )
        .unwrap();
        root
    }

    #[test]
    fn the_game_folder_or_its_config_folder_are_both_accepted() {
        let root = game_folder();
        let expected = root.path().join("Config").join("PersistedSettings.json");

        assert_eq!(settings_under(root.path()), Some(expected.clone()));
        assert_eq!(settings_under(&root.path().join("Config")), Some(expected));
    }

    #[test]
    fn a_folder_without_settings_is_refused() {
        let empty = tempfile::tempdir().unwrap();
        assert_eq!(settings_under(empty.path()), None);
    }

    #[cfg(windows)]
    #[test]
    fn the_game_folder_is_the_client_executable_s_parent() {
        assert_eq!(
            game_root_of(r"E:\Games\League of Legends\LeagueClient.exe"),
            Some(PathBuf::from(r"E:\Games\League of Legends"))
        );
    }
}
