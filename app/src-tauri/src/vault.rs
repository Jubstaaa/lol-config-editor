//! Sealing saved Riot sessions with a key kept in the operating system's
//! keychain, so the files in the app's data folder are useless on their own.

use std::sync::Arc;

use chacha20poly1305::aead::{Aead, Generate, KeyInit};
use chacha20poly1305::{ChaCha20Poly1305, Key, Nonce};
use keyring_core::{CredentialStore, Entry, Error};

use crate::config::Answer;

const MAGIC: &[u8; 4] = b"LCE1";
const NONCE_LEN: usize = 12;
const SERVICE: &str = "lol-config-editor";
const USER: &str = "session-vault-key";

pub struct Vault {
    key: Option<Key>,
}

#[cfg(target_os = "macos")]
fn platform_store() -> Option<Arc<CredentialStore>> {
    apple_native_keyring_store::keychain::Store::new()
        .ok()
        .map(|store| store as Arc<CredentialStore>)
}

#[cfg(windows)]
fn platform_store() -> Option<Arc<CredentialStore>> {
    windows_native_keyring_store::Store::new()
        .ok()
        .map(|store| store as Arc<CredentialStore>)
}

#[cfg(not(any(target_os = "macos", windows)))]
fn platform_store() -> Option<Arc<CredentialStore>> {
    None
}

fn key_from(store: &Arc<CredentialStore>) -> Result<Key, Error> {
    let entry = Entry::new_in_store(store, SERVICE, USER)?;
    match entry.get_secret() {
        Ok(secret) => {
            if let Ok(key) = Key::try_from(secret.as_slice()) {
                return Ok(key);
            }
        }
        Err(Error::NoEntry) => {}
        Err(error) => return Err(error),
    }
    let key = Key::generate();
    entry.set_secret(&key)?;
    Ok(key)
}

impl Vault {
    /// Uses the system keychain. Where there is none, or it refuses, sessions
    /// are stored unsealed in files only this user can read.
    pub fn system() -> Vault {
        Vault {
            key: platform_store().and_then(|store| key_from(&store).ok()),
        }
    }

    #[cfg(test)]
    pub fn sealed_with(store: &Arc<CredentialStore>) -> Vault {
        Vault {
            key: key_from(store).ok(),
        }
    }

    #[cfg(test)]
    pub fn unsealed() -> Vault {
        Vault { key: None }
    }

    #[cfg(test)]
    pub fn is_sealing(&self) -> bool {
        self.key.is_some()
    }

    pub fn seal(&self, plain: &str) -> Answer<Vec<u8>> {
        let Some(key) = &self.key else {
            return Ok(plain.as_bytes().to_vec());
        };
        let cipher = ChaCha20Poly1305::new(key);
        let nonce = Nonce::generate();
        let sealed = cipher
            .encrypt(&nonce, plain.as_bytes())
            .map_err(|_| "could not seal the session".to_string())?;

        let mut bytes = MAGIC.to_vec();
        bytes.extend_from_slice(&nonce);
        bytes.extend_from_slice(&sealed);
        Ok(bytes)
    }

    /// Files written before sessions were sealed are plain text and still open.
    pub fn open(&self, bytes: &[u8]) -> Answer<String> {
        let Some(sealed) = bytes.strip_prefix(MAGIC) else {
            return String::from_utf8(bytes.to_vec())
                .map_err(|_| "the saved session is unreadable".to_string());
        };
        let key = self
            .key
            .as_ref()
            .ok_or("the saved session is sealed and the system keychain is not available")?;
        if sealed.len() < NONCE_LEN {
            return Err("the saved session is unreadable".into());
        }
        let (nonce, body) = sealed.split_at(NONCE_LEN);
        let nonce =
            Nonce::try_from(nonce).map_err(|_| "the saved session is unreadable".to_string())?;
        let plain = ChaCha20Poly1305::new(key)
            .decrypt(&nonce, body)
            .map_err(|_| {
                "the saved session cannot be opened with this keychain — capture the account again"
                    .to_string()
            })?;
        String::from_utf8(plain).map_err(|_| "the saved session is unreadable".to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sealing() -> Vault {
        let store: Arc<CredentialStore> = keyring_core::mock::Store::new().unwrap();
        Vault::sealed_with(&store)
    }

    #[test]
    fn a_sealed_session_opens_again_and_is_not_readable_as_stored() {
        let vault = sealing();

        let bytes = vault.seal("ssid: secret").unwrap();

        assert!(vault.is_sealing());
        assert!(!String::from_utf8_lossy(&bytes).contains("secret"));
        assert_eq!(vault.open(&bytes).unwrap(), "ssid: secret");
    }

    #[test]
    fn the_key_is_created_once_and_reused() {
        let store: Arc<CredentialStore> = keyring_core::mock::Store::new().unwrap();
        let bytes = Vault::sealed_with(&store).seal("ssid: x").unwrap();

        assert_eq!(Vault::sealed_with(&store).open(&bytes).unwrap(), "ssid: x");
    }

    #[test]
    fn another_key_cannot_open_it() {
        let bytes = sealing().seal("ssid: x").unwrap();

        assert!(sealing().open(&bytes).is_err());
    }

    #[test]
    fn plain_text_from_older_versions_still_opens() {
        assert_eq!(sealing().open(b"ssid: x").unwrap(), "ssid: x");
        assert_eq!(Vault::unsealed().open(b"ssid: x").unwrap(), "ssid: x");
    }

    #[test]
    fn without_a_keychain_sessions_stay_plain_and_sealed_files_are_refused() {
        let plain = Vault::unsealed();
        assert!(!plain.is_sealing());
        assert_eq!(plain.seal("ssid: x").unwrap(), b"ssid: x");

        let sealed = sealing().seal("ssid: x").unwrap();
        assert!(plain.open(&sealed).is_err());
    }

    #[test]
    fn a_truncated_file_is_an_error() {
        assert!(sealing().open(b"LCE1abc").is_err());
    }
}
