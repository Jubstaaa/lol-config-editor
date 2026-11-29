import { listen } from '@tauri-apps/api/event'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import type { Guard } from '../../hooks/use-busy-guard'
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
import { accountName, sortAccounts } from './accounts'

export type Dialog = null | { account: Account | null }

const EMPTY_STORE: AccountStore = {
    accounts: [],
    activeId: null,
    launchLeague: false,
}

export function useAccounts(guard: Guard, closeMenu: () => void) {
    const [store, setStore] = useState<AccountStore | null>(null)
    const [dialog, setDialog] = useState<Dialog>(null)

    const accounts = useMemo(() => sortAccounts(store?.accounts ?? []), [store])
    const active = useMemo(
        () => accounts.find(item => item.id === store?.activeId),
        [accounts, store]
    )

    const reload = useCallback(async () => {
        setStore(await listAccounts())
    }, [])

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
        [guard, reload]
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
        [guard, reload]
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
        [guard, reload]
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
        [guard, reload]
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

    useEffect(() => {
        listAccounts()
            .then(setStore)
            .catch(() => {
                setStore(EMPTY_STORE)
            })
    }, [])

    useEffect(() => {
        const stop = listen<string>('account-switch-progress', event => {
            notifyProgress(event.payload)
        })
        return () =>
            void stop.then(unlisten => {
                unlisten()
            })
    }, [])

    return {
        accounts,
        active,
        activeId: store?.activeId,
        capture: handleCapture,
        dialog,
        launchLeague: store?.launchLeague ?? false,
        recapture: handleRecapture,
        remove: handleDelete,
        save: handleSave,
        setDialog,
        setLaunchLeague: handleLaunchLeague,
        switchTo: handleSwitch,
    }
}
