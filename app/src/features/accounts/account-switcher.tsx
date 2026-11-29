import { useEffect, useRef, useState } from 'react'

import type { Guard } from '../../hooks/use-busy-guard'

import AccountDialog from './account-dialog'
import AccountList from './account-list'
import { accountName } from './accounts'
import { useAccounts } from './use-accounts'

interface AccountSwitcherProps {
    busy: boolean
    guard: Guard
}

export default function AccountSwitcher({ busy, guard }: AccountSwitcherProps) {
    const [open, setOpen] = useState(false)
    const menu = useRef<HTMLDivElement>(null)

    const {
        accounts,
        active,
        activeId,
        capture,
        dialog,
        launchLeague,
        recapture,
        remove,
        save,
        setDialog,
        setLaunchLeague,
        switchTo,
    } = useAccounts(guard, () => {
        setOpen(false)
    })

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
                    <AccountList
                        accounts={accounts}
                        activeId={activeId}
                        busy={busy}
                        onEdit={account => {
                            setOpen(false)
                            setDialog({ account })
                        }}
                        onSwitch={switchTo}
                    />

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
                                checked={launchLeague}
                                disabled={busy}
                                onChange={event => {
                                    setLaunchLeague(event.target.checked)
                                }}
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
                    onCapture={capture}
                    onDelete={remove}
                    onRecapture={recapture}
                    onSave={save}
                />
            ) : null}
        </div>
    )
}
