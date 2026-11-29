import { listen } from '@tauri-apps/api/event'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import type {
    Account,
    AccountEdit,
    AccountStore,
} from '../../lib/runtime/core.types'

import {
    captureAccount,
    deleteAccount,
    listAccounts,
    recaptureAccount,
    setLaunchLeague,
    switchAccount,
    updateAccount,
} from '../../lib/runtime/core'
import { notifyDone, notifyProgress } from '../../lib/runtime/notify'
import AccountDialog from './account-dialog'
import { accountDetail, accountName, sortAccounts } from './accounts'

interface AccountSwitcherProps {
    busy: boolean
    guard: (work: () => Promise<void>) => Promise<void>
}

type Dialog = null | { account: Account | null }

export default function AccountSwitcher({ busy, guard }: AccountSwitcherProps) {
    const [store, setStore] = useState<AccountStore | null>(null)
    const [open, setOpen] = useState(false)
    const [dialog, setDialog] = useState<Dialog>(null)
    const menu = useRef<HTMLDivElement>(null)

    const accounts = useMemo(() => sortAccounts(store?.accounts ?? []), [store])
    const active = useMemo(
        () => accounts.find(item => item.id === store?.activeId),
        [accounts, store]
    )

    const reload = useCallback(async () => {
        setStore(await listAccounts())
    }, [])

    const handleRecapture = useCallback(
        (id: string) =>
            guard(async () => {
                notifyProgress('Saving the Riot Client session')
                const saved = await recaptureAccount(id)
                await reload()
                setDialog(null)
                notifyDone(`Session saved for ${accountName(saved)}`)
            }),
        [guard, reload]
    )

    const handleSwitch = useCallback(
        (account: Account) =>
            guard(async () => {
                setOpen(false)
                notifyProgress(`Switching to ${accountName(account)}`)
                const result = await switchAccount(account.id)
                await reload()

                if (result.signedIn) {
                    notifyDone(`Signed in as ${accountName(result.account)}`)
                    return
                }

                toast.warning(
                    `The saved session for ${accountName(account)} has expired. Sign in to the Riot Client with "Stay signed in" checked, then re-capture.`,
                    {
                        action: {
                            label: 'Re-capture',
                            onClick: () => void handleRecapture(account.id),
                        },
                        duration: Infinity,
                    }
                )
            }),
        [guard, handleRecapture, reload]
    )

    const handleCapture = useCallback(
        (label: string) =>
            guard(async () => {
                notifyProgress('Reading the signed-in account')
                const saved = await captureAccount(label)
                await reload()
                setDialog(null)
                notifyDone(`Saved ${accountName(saved)}`)
            }),
        [guard, reload]
    )

    const handleSave = useCallback(
        (edit: AccountEdit) =>
            guard(async () => {
                const saved = await updateAccount(edit)
                await reload()
                setDialog(null)
                notifyDone(`Saved ${accountName(saved)}`)
            }),
        [guard, reload]
    )

    const handleDelete = useCallback(
        (id: string) =>
            guard(async () => {
                await deleteAccount(id)
                await reload()
                setDialog(null)
                notifyDone('Account deleted')
            }),
        [guard, reload]
    )

    const handleLaunchLeague = useCallback(
        (launch: boolean) =>
            guard(async () => {
                await setLaunchLeague(launch)
                await reload()
            }),
        [guard, reload]
    )

    useEffect(() => {
        reload().catch(() => {
            setStore({ accounts: [], activeId: null, launchLeague: false })
        })
    }, [reload])

    useEffect(() => {
        const stop = listen<string>('account-switch-progress', event => {
            notifyProgress(event.payload)
        })
        return () =>
            void stop.then(unlisten => {
                unlisten()
            })
    }, [])

    useEffect(() => {
        if (!open) return
        const close = (event: MouseEvent) => {
            if (!menu.current?.contains(event.target as Node)) setOpen(false)
        }
        document.addEventListener('mousedown', close)
        return () => {
            document.removeEventListener('mousedown', close)
        }
    }, [open])

    return (
        <div className="relative" ref={menu}>
            <button
                aria-expanded={open}
                className="flex max-w-56 items-center gap-2 border border-gold-600/40 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400 disabled:opacity-50"
                disabled={busy}
                onClick={() => {
                    setOpen(value => !value)
                }}
                type="button">
                <span className="truncate">
                    {active ? accountName(active) : 'Accounts'}
                </span>
                <span className="text-gold-500">▾</span>
            </button>

            {open ? (
                <div className="absolute right-0 z-40 mt-1 w-72 border border-gold-600/50 bg-ink-800 shadow-lg">
                    {accounts.length === 0 ? (
                        <p className="px-3 py-3 text-[11px] text-gold-500">
                            No saved accounts yet.
                        </p>
                    ) : (
                        <ul className="max-h-80 divide-y divide-gold-600/15 overflow-y-auto">
                            {accounts.map(account => (
                                <li
                                    className="flex items-center"
                                    key={account.id}>
                                    <button
                                        className="min-w-0 flex-1 px-3 py-2 text-left hover:bg-ink-700/60 disabled:opacity-50"
                                        disabled={busy}
                                        onClick={() => handleSwitch(account)}
                                        type="button">
                                        <span
                                            className={`block truncate ${
                                                account.id === store?.activeId
                                                    ? 'text-gold-400'
                                                    : 'text-gold-300/85'
                                            }`}>
                                            {accountName(account)}
                                        </span>
                                        <span className="block truncate text-[11px] text-gold-500">
                                            {accountDetail(account)}
                                        </span>
                                    </button>
                                    <button
                                        aria-label={`Edit ${accountName(account)}`}
                                        className="px-3 py-2 text-gold-500 hover:text-gold-300 disabled:opacity-50"
                                        disabled={busy}
                                        onClick={() => {
                                            setOpen(false)
                                            setDialog({ account })
                                        }}
                                        type="button">
                                        ✎
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="space-y-2 border-t border-gold-600/25 p-3">
                        <button
                            className="w-full border border-gold-600/50 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400 disabled:opacity-50"
                            disabled={busy}
                            onClick={() => {
                                setOpen(false)
                                setDialog({ account: null })
                            }}
                            type="button">
                            Add signed-in account
                        </button>
                        <label className="flex items-center gap-2 text-[11px] text-gold-500">
                            <input
                                checked={store?.launchLeague ?? false}
                                disabled={busy}
                                onChange={event =>
                                    handleLaunchLeague(event.target.checked)
                                }
                                type="checkbox"
                            />
                            Launch League after switching
                        </label>
                    </div>
                </div>
            ) : null}

            {dialog ? (
                <AccountDialog
                    account={dialog.account}
                    busy={busy}
                    onCancel={() => {
                        setDialog(null)
                    }}
                    onCapture={handleCapture}
                    onDelete={handleDelete}
                    onRecapture={handleRecapture}
                    onSave={handleSave}
                />
            ) : null}
        </div>
    )
}
