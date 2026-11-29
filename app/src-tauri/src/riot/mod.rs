//! The Riot Client from the outside: where it keeps its session, closing and
//! starting it, and asking its local API who is signed in.

mod lcu;
mod paths;
mod process;

use std::process::Command;

use crate::config::Answer;

pub use lcu::{identity, signed_in, wait_until_signed_in, wait_until_up, Api, Reply};
pub use paths::{holds_session, session_file};
pub use process::{close_all, kill, GAME};

use paths::client_exe;

pub fn launch(league: bool) -> Answer<()> {
    let mut command = Command::new(client_exe()?);
    if league {
        command.args([
            "--launch-product=league_of_legends",
            "--launch-patchline=live",
        ]);
    }

    command
        .spawn()
        .map(|_| ())
        .map_err(|error| format!("could not start the Riot Client: {error}"))
}

/// Asks a signed-in client to start League. The command-line flag is ignored
/// when the client starts signed out, so this runs only after sign-in.
pub async fn launch_league() -> Answer<()> {
    let asked = match Api::connect() {
        Some(api) => api
            .post("/product-launcher/v1/products/league_of_legends/patchlines/live")
            .await
            .unwrap_or(false),
        None => false,
    };

    if asked {
        Ok(())
    } else {
        // A second start hands the flags to the running client, like a desktop shortcut.
        launch(true)
    }
}
