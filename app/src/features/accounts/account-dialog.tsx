import { useState } from 'react'

import type { Account, AccountEdit } from '@/lib/runtime/core.types'

import Modal from '@/components/modal'
import TextField from '@/components/text-field'
import { Button } from '@/components/ui/button'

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

                <TextField
                    label="Label"
                    onChange={setLabel}
                    placeholder="Main, Smurf…"
                    value={label}
                />

                {account ? (
                    <TextField
                        label="Region"
                        onChange={setRegion}
                        placeholder="EUW, NA, KR…"
                        value={region}
                    />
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
                    <Button
                        onClick={onCancel}
                        type="button"
                        variant="secondary">
                        Cancel
                    </Button>
                    <Button disabled={busy} type="submit">
                        {account ? 'Save' : 'Save signed-in account'}
                    </Button>
                </div>
            </form>
        </Modal>
    )
}
