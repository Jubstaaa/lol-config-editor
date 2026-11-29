import { useState } from 'react'

import type { Account, AccountEdit } from '../../lib/runtime/core.types'

import Modal from '../../components/modal'
import { accountName } from './accounts'

interface AccountDialogProps {
    account: Account | null
    busy: boolean
    onCancel: () => void
    onCapture: (label: string) => void
    onDelete: (id: string) => void
    onRecapture: (id: string) => void
    onSave: (edit: AccountEdit) => void
}

const fieldClass =
    'w-full border border-gold-600/40 bg-ink-900 px-2.5 py-1.5 text-gold-300 placeholder:text-gold-500 focus:border-gold-400'

export default function AccountDialog({
    account,
    busy,
    onCancel,
    onCapture,
    onDelete,
    onRecapture,
    onSave,
}: AccountDialogProps) {
    const [label, setLabel] = useState(account?.label ?? '')
    const [region, setRegion] = useState(account?.region ?? '')
    const [confirmDelete, setConfirmDelete] = useState(false)

    const handleSubmit = () => {
        if (!account) {
            onCapture(label)
            return
        }

        onSave({
            id: account.id,
            label,
            region: region || null,
        })
    }

    return (
        <Modal
            className="w-full max-w-sm border border-gold-600/50 bg-ink-800 p-5"
            onClose={onCancel}>
            <form
                className="space-y-3"
                onSubmit={event => {
                    event.preventDefault()
                    handleSubmit()
                }}>
                <Modal.Title className="text-sm font-semibold text-gold-400">
                    {account
                        ? `Edit ${accountName(account)}`
                        : 'Add the signed-in account'}
                </Modal.Title>

                <Modal.Description className="text-[11px] text-gold-500">
                    {account ? (
                        (account.riotId ?? 'Riot ID not detected yet')
                    ) : (
                        <>
                            Sign in to the Riot Client with{' '}
                            <b className="text-gold-400">Stay signed in</b>{' '}
                            checked, then save. The Riot ID and region are read
                            from the client.
                        </>
                    )}
                </Modal.Description>

                <label className="block space-y-1 text-[11px] text-gold-500">
                    <span>Label</span>
                    <input
                        className={fieldClass}
                        onChange={event => {
                            setLabel(event.target.value)
                        }}
                        placeholder="Main, Smurf…"
                        type="text"
                        value={label}
                    />
                </label>

                {account ? (
                    <label className="block space-y-1 text-[11px] text-gold-500">
                        <span>Region</span>
                        <input
                            className={fieldClass}
                            onChange={event => {
                                setRegion(event.target.value)
                            }}
                            placeholder="EUW, NA, KR…"
                            type="text"
                            value={region}
                        />
                    </label>
                ) : null}

                {account ? (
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
                ) : null}

                <div className="flex justify-end gap-2 pt-1">
                    <button
                        className="border border-gold-600/30 px-3 py-1.5 text-xs text-gold-500 hover:border-gold-500"
                        onClick={onCancel}
                        type="button">
                        Cancel
                    </button>
                    <button
                        className="border border-gold-400 bg-gold-400/15 px-3 py-1.5 text-xs text-gold-300 hover:bg-gold-400/25 disabled:opacity-50"
                        disabled={busy}
                        type="submit">
                        {account ? 'Save' : 'Save signed-in account'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
