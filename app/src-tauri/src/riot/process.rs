//! Finding and force-closing the Riot Client and League processes.

use std::time::{Duration, Instant};

use sysinfo::{Process, ProcessRefreshKind, ProcessesToUpdate, System};

use super::paths::lockfile;
use crate::config::Answer;

/// The game itself, as opposed to the League client around it.
#[cfg(target_os = "windows")]
pub const GAME: &str = "League of Legends.exe";
#[cfg(not(target_os = "windows"))]
pub const GAME: &str = "League of Legends";

#[cfg(target_os = "windows")]
const PROCESSES: &[&str] = &[
    GAME,
    "LeagueClientUxRender.exe",
    "LeagueClientUx.exe",
    "LeagueClient.exe",
    "LeagueCrashHandler64.exe",
    "Riot Client.exe",
    "RiotClientUxRender.exe",
    "RiotClientUx.exe",
    "RiotClientCrashHandler.exe",
    "RiotClientServices.exe",
];

#[cfg(not(target_os = "windows"))]
const PROCESSES: &[&str] = &[
    GAME,
    "LeagueClientUxHelper",
    "LeagueClientUx",
    "LeagueClient",
    "Riot Client Helper",
    "Riot Client",
    "RiotClientServices",
];

fn snapshot() -> Option<System> {
    let mut system = System::new().ok()?;
    system.refresh_processes_specifics(ProcessesToUpdate::All, true, ProcessRefreshKind::nothing());
    Some(system)
}

fn matching<'a>(system: &'a System, names: &[&str]) -> impl Iterator<Item = &'a Process> {
    let wanted: Vec<String> = names.iter().map(|name| name.to_lowercase()).collect();
    system
        .processes()
        .values()
        .filter(move |process| wanted.contains(&process.name().to_string_lossy().to_lowercase()))
}

/// Force-closes every process with one of these names (compared ignoring case),
/// without giving it the chance to save anything.
fn kill_named(names: &[&str]) {
    if let Some(system) = snapshot() {
        for process in matching(&system, names) {
            process.kill();
        }
    }
}

fn any_running(names: &[&str]) -> bool {
    snapshot().is_some_and(|system| matching(&system, names).next().is_some())
}

pub fn kill(name: &str) {
    kill_named(&[name]);
}

/// Force-closes Riot and League so neither rewrites the session on the way out.
pub async fn close_all() -> Answer<()> {
    kill_named(PROCESSES);

    let deadline = Instant::now() + Duration::from_secs(15);
    while any_running(PROCESSES) {
        if Instant::now() > deadline {
            return Err("Riot Client or League would not close".into());
        }
        tokio::time::sleep(Duration::from_millis(300)).await;
    }

    if let Ok(path) = lockfile() {
        let _ = std::fs::remove_file(path);
    }
    Ok(())
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;

    fn stand_in(name: &str) -> (tempfile::TempDir, std::process::Child) {
        let folder = tempfile::tempdir().unwrap();
        let copy = folder.path().join(name);
        std::fs::copy("/bin/sleep", &copy).unwrap();
        let child = std::process::Command::new(&copy).arg("60").spawn().unwrap();
        (folder, child)
    }

    fn eventually(mut done: impl FnMut() -> bool) -> bool {
        for _ in 0..50 {
            if done() {
                return true;
            }
            std::thread::sleep(Duration::from_millis(100));
        }
        false
    }

    #[test]
    #[cfg_attr(
        target_os = "linux",
        ignore = "Linux truncates process names to 15 characters; the app ships for macOS and Windows"
    )]
    fn a_process_is_found_by_name_ignoring_case_and_then_closed() {
        let name = format!("lce-test-a-long-process-name-{}", std::process::id());
        let (_folder, mut child) = stand_in(&name);
        let upper = name.to_uppercase();

        assert!(eventually(|| any_running(&[&upper])));
        kill(&upper);

        assert!(eventually(|| !any_running(&[&name])));
        child.wait().unwrap();
    }

    #[test]
    fn a_name_nothing_runs_under_finds_nothing() {
        assert!(!any_running(&["lce-no-such-process"]));
    }
}
