import { open } from '@tauri-apps/plugin-dialog'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast, Toaster } from 'sonner'

import type { FieldDef } from './lib/catalog/catalog.types'
import type { Chord } from './lib/keybind/keybind'
import type { Located, Profile } from './lib/runtime/core.types'
import type {
    PersistedSettings,
    SettingRef,
} from './lib/settings/settings.types'

import AccountSwitcher from './features/accounts/account-switcher'
import HotkeysPanel from './features/editor/hotkeys-panel'
import SettingsEditor from './features/editor/settings-editor'
import { SettingsProvider } from './features/editor/settings.context'
import MatchApplyDialog from './features/match/match-apply-dialog'
import ProfileList from './features/profiles/profile-list'
import { TABS } from './lib/catalog/catalog'
import { findConflicts, UNBOUND, withSlot } from './lib/keybind/keybind'
import {
    applyAndReconnect,
    applyConfig,
    deleteProfile,
    findConfig,
    getErrorMessage,
    inMatch,
    listProfiles,
    readConfig,
    readProfile,
    saveProfile,
    setLock,
    useFolder,
} from './lib/runtime/core'
import {
    notifyDone,
    notifyFailed,
    notifyIdle,
    notifyProgress,
} from './lib/runtime/notify'
import { checkForUpdate } from './lib/runtime/update'
import { readSettingOr, writeSetting } from './lib/settings/settings'

const HOTKEYS_TAB = 'hotkeys'
const PENDING_TOAST = 'apply-after-match'
const MATCH_POLL_MS = 3000

export default function App() {
    const [located, setLocated] = useState<Located | null>(null)
    const [config, setConfig] = useState<null | PersistedSettings>(null)
    const [profiles, setProfiles] = useState<Profile[]>([])
    const [profileName, setProfileName] = useState('')
    const [tab, setTab] = useState(HOTKEYS_TAB)
    const [busy, setBusy] = useState(false)
    const [ready, setReady] = useState(false)
    const [matchDialog, setMatchDialog] = useState(false)

    const [pending, setPending] = useState<null | PersistedSettings>(null)

    const tabs = useMemo(
        () => [{ id: HOTKEYS_TAB, label: 'Hotkeys' }, ...TABS],
        []
    )
    const current = useMemo(() => TABS.find(item => item.id === tab), [tab])

    const guard = useCallback(async (work: () => Promise<void>) => {
        setBusy(true)
        try {
            await work()
        } catch (cause) {
            notifyFailed(getErrorMessage(cause))
        } finally {
            setBusy(false)
        }
    }, [])

    const loadProfiles = useCallback(async () => {
        setProfiles(await listProfiles())
    }, [])

    const openConfig = useCallback(
        (found: Located) =>
            guard(async () => {
                setLocated(found)
                setConfig(await readConfig())
                await loadProfiles()
            }),
        [guard, loadProfiles]
    )

    const handlePickFolder = useCallback(
        () =>
            guard(async () => {
                const chosen = await open({
                    directory: true,
                    title: 'Select your League of Legends folder',
                })

                if (typeof chosen !== 'string') return

                await openConfig(await useFolder(chosen))
            }),
        [guard, openConfig]
    )

    const valueOf = useCallback(
        (field: FieldDef) =>
            config
                ? readSettingOr(config, field.ref, field.fallback)
                : field.fallback,
        [config]
    )

    const set = useCallback((ref: SettingRef, value: string) => {
        setConfig(current =>
            current ? writeSetting(current, ref, value) : current
        )
    }, [])

    const bind = useCallback((ref: SettingRef, slot: number, chord: Chord) => {
        setConfig(current => {
            if (!current) return current

            const cleared = findConflicts(current, chord, ref).reduce(
                (next, clash) =>
                    writeSetting(
                        next,
                        clash.ref,
                        withSlot(
                            readSettingOr(next, clash.ref, ''),
                            clash.slot,
                            [UNBOUND]
                        )
                    ),
                current
            )

            return writeSetting(
                cleared,
                ref,
                withSlot(readSettingOr(cleared, ref, ''), slot, chord)
            )
        })
    }, [])

    const handleApply = useCallback(
        () =>
            guard(async () => {
                if (!config) return

                if (await inMatch()) {
                    setMatchDialog(true)
                    return
                }

                notifyProgress('Writing your settings to League')
                const locked = await applyConfig(config)
                setLocated(found => (found ? { ...found, locked } : found))
                notifyDone('Applied to League')
            }),
        [config, guard]
    )

    const handleApplyAndReconnect = useCallback(
        () =>
            guard(async () => {
                if (!config) return

                setMatchDialog(false)
                notifyProgress('Closing the game and rejoining the match')
                const locked = await applyAndReconnect(config)
                setLocated(found => (found ? { ...found, locked } : found))
                notifyDone('Applied — rejoining the match')
            }),
        [config, guard]
    )

    const handleApplyAfterMatch = useCallback(() => {
        setMatchDialog(false)
        setPending(config)
        toast.info('Your settings will be applied when the match ends', {
            action: {
                label: 'Cancel',
                onClick: () => {
                    setPending(null)
                },
            },
            duration: Infinity,
            id: PENDING_TOAST,
        })
    }, [config])

    const handleToggleLock = useCallback(
        () =>
            guard(async () => {
                if (!located) return

                const locked = await setLock(!located.locked)
                setLocated({ ...located, locked })
                notifyDone(
                    locked
                        ? 'League can no longer overwrite this file'
                        : 'League can write this file'
                )
            }),
        [guard, located]
    )

    const handleSaveProfile = useCallback(
        () =>
            guard(async () => {
                if (!config) return

                const saved = await saveProfile(
                    profileName || `profile-${Date.now()}`,
                    config
                )
                setProfileName(saved.name)
                await loadProfiles()
                notifyDone(`Saved ${saved.name}`)
            }),
        [config, guard, loadProfiles, profileName]
    )

    const handleLoadProfile = useCallback(
        (name: string) =>
            guard(async () => {
                setConfig(await readProfile(name))
                setProfileName(name)
                notifyDone(`Loaded ${name}`)
            }),
        [guard]
    )

    const handleDeleteProfile = useCallback(
        (name: string) =>
            guard(async () => {
                await deleteProfile(name)
                await loadProfiles()
                if (name === profileName) setProfileName('')
                notifyDone(`Deleted ${name}`)
            }),
        [guard, loadProfiles, profileName]
    )

    useEffect(() => {
        findConfig()
            .then(found => {
                if (found) return openConfig(found)
            })
            .catch(cause => {
                notifyFailed(getErrorMessage(cause))
            })
            .finally(() => {
                setReady(true)
            })

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        checkForUpdate()
            .then(found => {
                if (!found) return

                toast(`Version ${found.version} is out`, {
                    action: {
                        label: 'Install',
                        onClick: () => {
                            const id = toast.loading('Downloading the update…')
                            found
                                .install(fraction =>
                                    toast.loading(
                                        `Downloading the update — ${Math.round(fraction * 100)}%`,
                                        {
                                            id,
                                        }
                                    )
                                )
                                .catch(cause =>
                                    toast.error(getErrorMessage(cause), { id })
                                )
                        },
                    },
                    closeButton: true,
                    duration: Infinity,
                    id: 'update-available',
                })
            })
            .catch(() => {})
    }, [])

    useEffect(() => {
        if (!busy) notifyIdle()
    }, [busy])

    useEffect(() => {
        if (!pending) return

        const timer = window.setInterval(async () => {
            if (await inMatch().catch(() => true)) return

            window.clearInterval(timer)
            setPending(null)
            toast.dismiss(PENDING_TOAST)
            await guard(async () => {
                const locked = await applyConfig(pending)
                setLocated(found => (found ? { ...found, locked } : found))
                notifyDone('Match over — settings applied to League')
            })
        }, MATCH_POLL_MS)

        return () => {
            window.clearInterval(timer)
        }
    }, [guard, pending])

    if (!config) {
        return (
            <>
                <main className="grid h-full place-items-center p-8 text-center">
                    <div className="max-w-md space-y-4">
                        <h1 className="text-lg font-semibold text-gold-400">
                            LoL Config Editor
                        </h1>
                        <p className="text-gold-500">
                            {ready
                                ? 'No League settings found on this machine. Point the app at your League of Legends folder.'
                                : 'Looking for your League of Legends folder…'}
                        </p>
                        <button
                            className="border border-gold-600/50 px-4 py-2 text-gold-300 hover:border-gold-400 disabled:opacity-50"
                            disabled={busy}
                            onClick={handlePickFolder}
                            type="button">
                            Choose the folder
                        </button>
                        <p className="text-[11px] text-gold-500">
                            League writes its settings only after you have
                            played at least one game.
                        </p>
                    </div>
                </main>
                <Toaster position="bottom-center" theme="dark" />
            </>
        )
    }

    return (
        <SettingsProvider value={{ bind, set, valueOf }}>
            <div className="flex h-full flex-col">
                <header className="flex items-center justify-between gap-4 border-b border-gold-600/25 px-4 py-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                        <h1 className="shrink-0 font-semibold text-gold-400">
                            LoL Config Editor
                        </h1>
                        <span
                            className="truncate text-[11px] text-gold-500"
                            title={located?.path}>
                            {located?.path}
                        </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <AccountSwitcher busy={busy} guard={guard} />
                        <button
                            aria-pressed={located?.locked ?? false}
                            className="border border-gold-600/40 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400 disabled:opacity-50"
                            disabled={busy}
                            onClick={handleToggleLock}
                            title="League rewrites this file when it exits. Locking it keeps your settings."
                            type="button">
                            {located?.locked ? 'Locked' : 'Unlocked'}
                        </button>
                        <button
                            className="border border-gold-400 bg-gold-400/15 px-3 py-1.5 text-xs text-gold-300 hover:bg-gold-400/25 disabled:opacity-50"
                            disabled={busy}
                            onClick={handleApply}
                            type="button">
                            Apply to League
                        </button>
                    </div>
                </header>

                <div className="flex min-h-0 flex-1">
                    <nav
                        aria-label="Settings"
                        className="flex w-40 shrink-0 flex-col border-r border-gold-600/25 py-2">
                        {tabs.map(item => (
                            <button
                                aria-current={
                                    item.id === tab ? 'page' : undefined
                                }
                                className={`px-4 py-2 text-left transition-colors ${
                                    item.id === tab
                                        ? 'border-l-2 border-gold-400 bg-ink-700 text-gold-400'
                                        : 'border-l-2 border-transparent text-gold-500 hover:text-gold-300'
                                }`}
                                key={item.id}
                                onClick={() => {
                                    setTab(item.id)
                                }}
                                type="button">
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <main className="min-w-0 flex-1 overflow-y-auto p-5">
                        {current ? (
                            <SettingsEditor tab={current} />
                        ) : (
                            <HotkeysPanel />
                        )}
                    </main>

                    <aside className="flex w-64 shrink-0 flex-col gap-3 border-l border-gold-600/25 p-4">
                        <h2 className="text-[11px] font-semibold tracking-[0.18em] text-gold-400 uppercase">
                            Profiles
                        </h2>

                        <input
                            aria-label="Profile name"
                            className="border border-gold-600/40 bg-ink-800 px-2.5 py-1.5 text-gold-300 placeholder:text-gold-500 focus:border-gold-400"
                            onChange={pointer => {
                                setProfileName(pointer.target.value)
                            }}
                            placeholder="Profile name"
                            type="text"
                            value={profileName}
                        />
                        <button
                            className="border border-gold-600/50 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400 disabled:opacity-50"
                            disabled={busy}
                            onClick={handleSaveProfile}
                            type="button">
                            Save current settings
                        </button>

                        <div className="min-h-0 flex-1 overflow-y-auto">
                            <ProfileList
                                active={profileName}
                                busy={busy}
                                onDelete={handleDeleteProfile}
                                onLoad={handleLoadProfile}
                                profiles={profiles}
                            />
                        </div>
                    </aside>
                </div>
            </div>

            {matchDialog ? (
                <MatchApplyDialog
                    onAfterMatch={handleApplyAfterMatch}
                    onCancel={() => {
                        setMatchDialog(false)
                    }}
                    onReconnect={handleApplyAndReconnect}
                />
            ) : null}

            <Toaster position="bottom-center" theme="dark" />
        </SettingsProvider>
    )
}
