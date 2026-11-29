import { type Dispatch, type SetStateAction, useCallback } from 'react'
import { toast } from 'sonner'

import type { Guard } from '../../hooks/use-busy-guard'
import type { Account, AccountEdit } from '../../lib/runtime/core.types'
import type { Dialog } from './accounts.types'

import {
    captureAccount,
    deleteAccount,
    recaptureAccount,
    setLaunchLeague,
    switchAccount,
    updateAccount,
} from '../../lib/runtime/core'
import { notifyDone, notifyProgress } from '../../lib/runtime/notify'
import { accountName } from './accounts'

interface AccountActionsInput {
    closeMenu: () => void
    guard: Guard
    reload: () => Promise<void>
    setDialog: Dispatch<SetStateAction<Dialog>>
}

export function useAccountActions({
    closeMenu,
    guard,
    reload,
    setDialog,
}: AccountActionsInput) {
    const handleRecapture = useCallback(
        (id: string) => {
            guard(async () => {
                notifyProgress('Saving the Riot Client session')
                const saved = await recaptureAccount(id)
                await reload()
                setDialog(null)
                notifyDone(`Session saved for ${accountName(saved)}`)
            })
        },
        [guard, reload, setDialog]
    )

    const handleSwitch = useCallback(
        (account: Account) => {
            guard(async () => {
                closeMenu()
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
                            onClick: () => {
                                handleRecapture(account.id)
                            },
                        },
                        duration: Infinity,
                    }
                )
            })
        },
        [closeMenu, guard, handleRecapture, reload]
    )

    const handleCapture = useCallback(
        (label: string) => {
            guard(async () => {
                notifyProgress('Reading the signed-in account')
                const saved = await captureAccount(label)
                await reload()
                setDialog(null)
                notifyDone(`Saved ${accountName(saved)}`)
            })
        },
        [guard, reload, setDialog]
    )

    const handleSave = useCallback(
        (edit: AccountEdit) => {
            guard(async () => {
                const saved = await updateAccount(edit)
                await reload()
                setDialog(null)
                notifyDone(`Saved ${accountName(saved)}`)
            })
        },
        [guard, reload, setDialog]
    )

    const handleDelete = useCallback(
        (id: string) => {
            guard(async () => {
                await deleteAccount(id)
                await reload()
                setDialog(null)
                notifyDone('Account deleted')
            })
        },
        [guard, reload, setDialog]
    )

    const handleLaunchLeague = useCallback(
        (launch: boolean) => {
            guard(async () => {
                await setLaunchLeague(launch)
                await reload()
            })
        },
        [guard, reload]
    )

    return {
        handleCapture,
        handleDelete,
        handleLaunchLeague,
        handleRecapture,
        handleSave,
        handleSwitch,
    }
}
