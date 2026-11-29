import { useState } from 'react'

import type { Account, AccountEdit } from '../../lib/runtime/core.types'

import Modal from '../../components/modal'
import AccountActions from './account-actions'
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

    const handleSubmit = () => {
        if (account) onSave({ id: account.id, label, region: region || null })
        else onCapture(label)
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
                    <AccountActions
                        account={account}
                        busy={busy}
                        onDelete={onDelete}
                        onRecapture={onRecapture}
                    />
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
