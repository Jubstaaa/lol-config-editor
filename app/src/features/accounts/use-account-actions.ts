import { type Dispatch, type SetStateAction, useCallback } from 'react'
import { toast } from 'sonner'

import type { Guard } from '@/hooks/use-busy-guard'
import type { Account, AccountEdit } from '@/lib/runtime/core.types'

import {
    captureAccount,
    deleteAccount,
    readSessionStorage,
    recaptureAccount,
    setLaunchLeague,
    switchAccount,
    updateAccount,
} from '@/lib/runtime/core'
import { notifyDone, notifyProgress } from '@/lib/runtime/notify'

import type { Dialog } from './accounts.types'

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
    const saveSession = useSaveSession({ guard, reload, setDialog })

    const handleRecapture = useCallback(
        (id: string) => {
            saveSession(
                'Saving the Riot Client session',
                allowPlain => recaptureAccount(id, allowPlain),
                saved => `Session saved for ${accountName(saved)}`
            )
        },
        [saveSession]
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
            saveSession(
                'Reading the signed-in account',
                allowPlain => captureAccount(label, allowPlain),
                saved => `Saved ${accountName(saved)}`
            )
        },
        [saveSession]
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

function useSaveSession({
    guard,
    reload,
    setDialog,
}: Omit<AccountActionsInput, 'closeMenu'>) {
    return useCallback(
        (
            progress: string,
            save: (allowPlain: boolean) => Promise<Account>,
            done: (saved: Account) => string
        ) => {
            const persist = async (allowPlain: boolean, note: string) => {
                notifyProgress(progress)
                const saved = await save(allowPlain)

                await reload()
                setDialog(null)
                notifyDone(`${done(saved)}${note}`)
            }

            guard(async () => {
                const storage = await readSessionStorage()

                if (storage !== 'refused') {
                    await persist(
                        false,
                        storage === 'plain'
                            ? ', unencrypted: this system has no keychain'
                            : ''
                    )

                    return
                }

                toast.warning(
                    'Windows Credential Manager refused to store the encryption key, so the session was not saved. Save it unencrypted, readable only by your Windows user?',
                    {
                        action: {
                            label: 'Save unencrypted',
                            onClick: () => {
                                guard(() => persist(true, ', unencrypted'))
                            },
                        },
                        cancel: { label: 'Cancel', onClick: () => {} },
                        duration: Infinity,
                    }
                )
            })
        },
        [guard, reload, setDialog]
    )
}
