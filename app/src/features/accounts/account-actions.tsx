import { useState } from 'react'

import type { Account } from '../../lib/runtime/core.types'

interface AccountActionsProps {
    account: Account
    busy: boolean
    onDelete: (id: string) => void
    onRecapture: (id: string) => void
}

export default function AccountActions({
    account,
    busy,
    onDelete,
    onRecapture,
}: AccountActionsProps) {
    const [confirmDelete, setConfirmDelete] = useState(false)

    return (
        <div className="flex flex-wrap gap-2">
            <button
                className="border border-gold-600/40 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400 disabled:opacity-50"
                disabled={busy}
                onClick={() => {
                    onRecapture(account.id)
                }}
                title="Save the Riot Client session again — sign in to this account first"
                type="button">
                Re-capture session
            </button>
            {confirmDelete ? (
                <button
                    className="border border-danger-400/60 px-3 py-1.5 text-xs text-danger-400 hover:bg-danger-400/10 disabled:opacity-50"
                    disabled={busy}
                    onClick={() => {
                        onDelete(account.id)
                    }}
                    type="button">
                    Really delete?
                </button>
            ) : (
                <button
                    className="border border-gold-600/30 px-3 py-1.5 text-xs text-gold-500 hover:border-danger-400/60 hover:text-danger-400 disabled:opacity-50"
                    disabled={busy}
                    onClick={() => {
                        setConfirmDelete(true)
                    }}
                    type="button">
                    Delete
                </button>
            )}
        </div>
    )
}
