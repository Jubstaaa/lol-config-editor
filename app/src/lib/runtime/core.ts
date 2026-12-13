import { invoke } from '@tauri-apps/api/core'

import type { PersistedSettings } from '../settings/settings.types'
import type {
    Account,
    AccountEdit,
    AccountStore,
    Located,
    Profile,
    SessionStorage,
    Switched,
} from './core.types'

export const getErrorMessage = (error: unknown): string => {
    if (typeof error === 'string') {
        return error
    }

    return error instanceof Error ? error.message : String(error)
}

export const findConfig = () => invoke<Located | null>('find_config')

export const chooseFolder = (folder: string) =>
    invoke<Located>('use_folder', { folder })

export const readConfig = () => invoke<PersistedSettings>('read_config')

export const applyConfig = (settings: PersistedSettings) =>
    invoke<boolean>('apply_config', { settings })

export const setLock = (locked: boolean) =>
    invoke<boolean>('set_lock', { locked })

export const inMatch = () => invoke<boolean>('in_match')

export const errorReports = () => invoke<boolean>('error_reports')

export const setErrorReports = (on: boolean) =>
    invoke<null>('set_error_reports', { on })

export const applyAndReconnect = (settings: PersistedSettings) =>
    invoke<boolean>('apply_and_reconnect', { settings })

export const listProfiles = () => invoke<Profile[]>('list_profiles')

export const saveProfile = (name: string, settings: PersistedSettings) =>
    invoke<Profile>('save_profile', { name, settings })

export const readProfile = (name: string) =>
    invoke<PersistedSettings>('read_profile', { name })

export const deleteProfile = async (name: string): Promise<void> => {
    await invoke('delete_profile', { name })
}

export const listAccounts = () => invoke<AccountStore>('list_accounts')

export const captureAccount = (label: string, allowPlain: boolean) =>
    invoke<Account>('capture_account', { allowPlain, label })

export const recaptureAccount = (id: string, allowPlain: boolean) =>
    invoke<Account>('recapture_account', { allowPlain, id })

export const readSessionStorage = () =>
    invoke<SessionStorage>('session_storage')

export const updateAccount = (edit: AccountEdit) =>
    invoke<Account>('update_account', { ...edit })

export const deleteAccount = async (id: string): Promise<void> => {
    await invoke('delete_account', { id })
}

export const setLaunchLeague = async (launch: boolean): Promise<void> => {
    await invoke('set_launch_league', { launch })
}

export const switchAccount = (id: string) =>
    invoke<Switched>('switch_account', { id })
