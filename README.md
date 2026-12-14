# LoL Config Editor

Edit your League of Legends settings without launching the game, save them as
named profiles, and switch between them in one click.

Useful if you play on several accounts, share a machine, or want a different
setup for ranked and for ARAM. Settings apply per machine, so every account on
the PC picks them up.

> Windows only. Updates install themselves — the app checks on startup and
> offers the new version.
>
> Releases also carry a portable `.exe` that runs without installing. It cannot
> update itself, and it still keeps settings in AppData rather than beside the
> binary.

## Architecture

```mermaid
flowchart LR
    ui[React editor in Tauri] --> lib[Settings model app/src/lib]
    ui -->|invoke| rust[Rust core]
    rust --> config[config.rs: PersistedSettings.json, lock]
    rust --> profiles[profiles.rs]
    rust --> accounts[accounts, switcher, vault]
    accounts --> keychain[Windows Credential Manager]
    rust --> riot[riot: session file, process, LCU API]
    rust --> game[game.rs: running match, reconnect]
    riot --> client[Riot Client and League]
```

The settings model (reading, upserting, keybind parsing, the catalogue of every setting and its default) is TypeScript in `app/src/lib/`. The Rust side finds League from Riot's install record, reads, writes and locks the settings file, keeps profiles and saved sessions, and talks to the Riot Client.

- CI has no League install, so everything testable without one lives in `app/src/lib/` and never imports a Tauri command, apart from the thin `invoke` wrappers in `lib/runtime/`.
- `app/test/fixtures/persisted-settings.fixture.json` is a real config the game wrote; a control pointed at a key League does not have fails the build instead of silently doing nothing.
- Saved sessions are bearer credentials, so they are sealed with ChaCha20-Poly1305 under a random key kept only in Windows Credential Manager.
- Settings, profiles and account files are replaced atomically through a temporary file and a rename.

## Getting started

The app runs on a Windows host with Bun and rustup, because a container cannot open a desktop window and the Rust side builds for Windows only; rustup installs the Rust version pinned in `rust-toolchain.toml` on first use. This is the one step outside Docker.

```bash
cd app && bun install && bun run tauri dev
```

## Usage

### What it edits

League keeps its settings in `Config/PersistedSettings.json`: two files' worth
of `name = value` pairs, one for `Game.cfg` and one for `Input.ini`. This app
reads that file, shows it as controls, and writes it back — changing only the
keys you touched.

It covers essentially all of it: every volume and interface option, combat text,
minimap, scoreboard, chat, emotes, item shop, and all 176 keybinds across both
slots League keeps for each action.

**League only saves what differs from its own defaults**, so a fresh config is
missing most keys. The app knows each setting's default, shows that, and inserts
the key when you change it. A setting you have never touched in game is still
editable here.

### Locking

League rewrites `PersistedSettings.json` every time it exits, which is how
hand-edited settings get lost. The **Locked / Unlocked** button marks the file
read-only so the game cannot overwrite it. Applying settings still works while
locked — the app unlocks, writes, and locks it again.

### Applying during a match

A match only reads settings when it loads. Pressing **Apply** while one is
running asks what to do instead: **apply now and reconnect** closes the game
without letting it save, writes the file, and rejoins the match through the
League client; **apply after the match** waits for the game to close and writes
them for the next one.

### Switching accounts

Sign in to the Riot Client with **Stay signed in** checked, then use
**Accounts → Add signed-in account** in the header. The app keeps a copy of that
session; picking the account later closes Riot and League, restores the session
and restarts the client (and League, if you tick the option). No password is
ever stored. If a saved session has expired, sign in to that account by hand
once with **Stay signed in** checked and re-capture it from the account's menu.
Saved sessions sit in the app's data folder, next to the profiles. Each one is
a bearer credential, so it is encrypted (ChaCha20-Poly1305) with a random key that
lives only in Windows Credential Manager, and the file is readable by your
user alone. Where Credential Manager is not available the file is stored unencrypted with the
same permissions. Sessions saved by earlier versions are read as they are and
sealed the next time that account is captured or switched to. The one place a
session is plain text is Riot's own `RiotGamesPrivateSettings.yaml`, where the
app restores it when you switch. Settings, profiles and account files are
replaced atomically: written to a temporary file beside the target, then renamed.

## Error reports

Off unless you turn them on with **Error reports** in the top bar. The choice is
kept in `settings.json` in the app's config folder and applies the next time the
app opens.

When on, a Rust panic or an error in the window sends a report to the
maintainer's [Sentry](https://sentry.io) project in its EU region, through the
official Sentry SDK and
[`tauri-plugin-sentry`](https://github.com/getsentry/sentry-tauri). A report
holds the error, where in the code it happened, and the app, Windows and
webview versions. It never holds account names, sessions, settings, your user
name or your home folder path, breadcrumbs or a memory dump;
`app/src-tauri/src/reporting.rs` removes them before anything is sent. Builds
without the `SENTRY_DSN` variable, such as your own, have no address to send
to.

## Development

The checks need Docker only.

```bash
docker compose up --watch
```

This installs the frontend dependencies inside the container and runs the frontend tests in watch mode. The first run also installs the lefthook hooks, which run in the container: before every commit ESLint and Prettier fix the staged files, and before every push `bun run typecheck` runs; if the hooks are missing, write them with `docker compose run --rm dev bunx lefthook install`. CI is the full check; `bun run verify` runs the same steps locally (format, lint, typecheck, test, knip, jscpd, depcruise and build, then `cargo fmt` and `cargo clippy` against the Windows build of the crate, cross-checked with MinGW), so run it before pushing a large change:

```bash
docker compose run --rm dev bun run verify
```

A Windows binary cannot run in the Linux container, so `cargo test` runs in the `rust (Windows)` CI job and on a Windows host. The Rust tests work on temporary folders, so they need no League install. `bun run build:exe` builds a standalone exe without the installer. To try a branch on a real Windows install, download the unsigned exe that the same job attaches to every CI run as an artifact for a week.

Pull requests are welcome; for anything bigger than a small fix, open an issue first. Keep code that can be tested without League in `app/src/lib/`, with tests beside it, and say in the pull request what you tested on Windows and how. Changes that read game memory, automate gameplay or send anything off the machine are not accepted, because they put players' accounts at risk. Contributions are released under the [MIT License](LICENSE).

## Deployment

Updates are signed with the project's own key, the `TAURI_SIGNING_PRIVATE_KEY` secret of the `release` environment, which only `v*` tags can use. Releases come from release-please: merging its release pull request sets the version in `app/package.json` (which `tauri.conf.json` reads), `Cargo.toml` and `Cargo.lock` (`release-please-config.json`), writes `app/CHANGELOG.md` and opens a draft release with its tag. release-please runs as the `release` job of `ci.yml` once `check` passed, so a tag exists only for a checked commit. The tag runs `release.yml`, which builds the draft's installer and portable exe from one compilation and then publishes it with `latest.json`, which installed copies read for updates.

## License

[MIT](LICENSE)
