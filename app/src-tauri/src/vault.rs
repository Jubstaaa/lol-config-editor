use std::sync::{Arc, Mutex};

use chacha20poly1305::aead::{Aead, Generate, KeyInit};
use chacha20poly1305::{ChaCha20Poly1305, Key, Nonce};
use keyring_core::{CredentialStore, Entry, Error};

use crate::config::Answer;

const MAGIC: &[u8; 4] = b"LCE1";
const NONCE_LEN: usize = 12;
const SERVICE: &str = "lol-config-editor";
const USER: &str = "session-vault-key";

#[derive(Clone, Copy, Debug, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Storage {
    Sealed,
    Plain,
    Refused,
}

pub struct Vault {
    store: Option<Arc<CredentialStore>>,
    key: Mutex<Option<Key>>,
}

fn platform_store() -> Option<Arc<CredentialStore>> {
    windows_native_keyring_store::Store::new()
        .ok()
        .map(|store| store as Arc<CredentialStore>)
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
    pub fn system() -> Vault {
        Vault::over(platform_store())
    }

    fn over(store: Option<Arc<CredentialStore>>) -> Vault {
        Vault {
            store,
            key: Mutex::new(None),
        }
    }

    #[cfg(test)]
    pub fn sealed_with(store: &Arc<CredentialStore>) -> Vault {
        Vault::over(Some(Arc::clone(store)))
    }

    #[cfg(test)]
    pub fn unsealed() -> Vault {
        Vault::over(None)
    }

    fn key(&self) -> Answer<Option<Key>> {
        let Some(store) = &self.store else {
            return Ok(None);
        };
        let mut cached = self
            .key
            .lock()
            .map_err(|_| "the session vault is busy".to_string())?;
        if cached.is_none() {
            let key = key_from(store).map_err(|error| {
                format!("Windows Credential Manager refused the session key: {error}")
            })?;
            *cached = Some(key);
        }
        Ok(*cached)
    }

    pub fn storage(&self) -> Storage {
        match self.key() {
            Ok(Some(_)) => Storage::Sealed,
            Ok(None) => Storage::Plain,
            Err(_) => Storage::Refused,
        }
    }

    pub fn seal(&self, plain: &str, allow_plain: bool) -> Answer<Vec<u8>> {
        let key = match self.key() {
            Ok(Some(key)) => key,
            Ok(None) => return Ok(plain.as_bytes().to_vec()),
            Err(_) if allow_plain => return Ok(plain.as_bytes().to_vec()),
            Err(error) => return Err(error),
        };
        let cipher = ChaCha20Poly1305::new(&key);
        let nonce = Nonce::generate();
        let sealed = cipher
            .encrypt(&nonce, plain.as_bytes())
            .map_err(|_| "could not seal the session".to_string())?;

        let mut bytes = MAGIC.to_vec();
        bytes.extend_from_slice(&nonce);
        bytes.extend_from_slice(&sealed);
        Ok(bytes)
    }

    pub fn open(&self, bytes: &[u8]) -> Answer<String> {
        let Some(sealed) = bytes.strip_prefix(MAGIC) else {
            return String::from_utf8(bytes.to_vec())
                .map_err(|_| "the saved session is unreadable".to_string());
        };
        let key = self
            .key()?
            .ok_or("the saved session is sealed and the system keychain is not available")?;
        if sealed.len() < NONCE_LEN {
            return Err("the saved session is unreadable".into());
        }
        let (nonce, body) = sealed.split_at(NONCE_LEN);
        let nonce =
            Nonce::try_from(nonce).map_err(|_| "the saved session is unreadable".to_string())?;
        let plain = ChaCha20Poly1305::new(&key)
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

        let bytes = vault.seal("ssid: secret", false).unwrap();

        assert_eq!(vault.storage(), Storage::Sealed);
        assert!(!String::from_utf8_lossy(&bytes).contains("secret"));
        assert_eq!(vault.open(&bytes).unwrap(), "ssid: secret");
    }

    #[test]
    fn the_key_is_created_once_and_reused() {
        let store: Arc<CredentialStore> = keyring_core::mock::Store::new().unwrap();
        let bytes = Vault::sealed_with(&store).seal("ssid: x", false).unwrap();

        assert_eq!(Vault::sealed_with(&store).open(&bytes).unwrap(), "ssid: x");
    }

    #[test]
    fn another_key_cannot_open_it() {
        let bytes = sealing().seal("ssid: x", false).unwrap();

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
        assert_eq!(plain.storage(), Storage::Plain);
        assert_eq!(plain.seal("ssid: x", false).unwrap(), b"ssid: x");

        let sealed = sealing().seal("ssid: x", false).unwrap();
        assert!(plain.open(&sealed).is_err());
    }

    fn refusing_once() -> Vault {
        let store: Arc<CredentialStore> = keyring_core::mock::Store::new().unwrap();
        let entry = Entry::new_in_store(&store, SERVICE, USER).unwrap();
        let mock: &keyring_core::mock::Cred = entry.as_any().downcast_ref().unwrap();
        mock.set_error(Error::NoStorageAccess(
            std::io::Error::other("locked").into(),
        ));
        Vault::sealed_with(&store)
    }

    #[test]
    fn a_refusing_keychain_writes_nothing_unless_plain_text_is_allowed() {
        assert!(refusing_once().seal("ssid: x", false).is_err());
        assert_eq!(refusing_once().seal("ssid: x", true).unwrap(), b"ssid: x");
    }

    #[test]
    fn a_refusal_is_reported_and_retried_on_the_next_use() {
        let vault = refusing_once();

        assert_eq!(vault.storage(), Storage::Refused);
        assert_eq!(vault.storage(), Storage::Sealed);
    }

    #[test]
    fn a_truncated_file_is_an_error() {
        assert!(sealing().open(b"LCE1abc").is_err());
    }
}
