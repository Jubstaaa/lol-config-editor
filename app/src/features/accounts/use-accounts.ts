import { listen } from '@tauri-apps/api/event'
import { useCallback, useEffect, useMemo, useState } from 'react'

import type { Guard } from '../../hooks/use-busy-guard'
import type { AccountStore } from '../../lib/runtime/core.types'
import type { Dialog } from './accounts.types'

import { listAccounts } from '../../lib/runtime/core'
import { notifyProgress } from '../../lib/runtime/notify'
import { sortAccounts } from './accounts'
import { useAccountActions } from './use-account-actions'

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

    const actions = useAccountActions({ closeMenu, guard, reload, setDialog })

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
        capture: actions.handleCapture,
        dialog,
        launchLeague: store?.launchLeague ?? false,
        recapture: actions.handleRecapture,
        remove: actions.handleDelete,
        save: actions.handleSave,
        setDialog,
        setLaunchLeague: actions.handleLaunchLeague,
        switchTo: actions.handleSwitch,
    }
}
