import { useState } from 'react'

import type { Account } from '@/lib/runtime/core.types'

import { Button } from '@/components/ui/button'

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
            <Button
                disabled={busy}
                onClick={() => {
                    onRecapture(account.id)
                }}
                title="Save the Riot Client session again — sign in to this account first"
                type="button"
                variant="outline">
                Re-capture session
            </Button>
            {confirmDelete ? (
                <Button
                    disabled={busy}
                    onClick={() => {
                        onDelete(account.id)
                    }}
                    type="button"
                    variant="destructive">
                    Really delete?
                </Button>
            ) : (
                <Button
                    className="hover:border-danger-400/60 hover:text-danger-400"
                    disabled={busy}
                    onClick={() => {
                        setConfirmDelete(true)
                    }}
                    type="button"
                    variant="secondary">
                    Delete
                </Button>
            )}
        </div>
    )
}
