import { useCallback, useEffect, useState } from 'react'

import { getErrorMessage } from '../lib/runtime/core'
import { notifyFailed, notifyIdle } from '../lib/runtime/notify'

export type Guard = (work: () => Promise<void>) => void

export function useBusyGuard(): { busy: boolean; guard: Guard } {
    const [busy, setBusy] = useState(false)

    const guard = useCallback<Guard>(work => {
        setBusy(true)
        work()
            .catch((cause: unknown) => {
                notifyFailed(getErrorMessage(cause))
            })
            .finally(() => {
                setBusy(false)
            })
    }, [])

    useEffect(() => {
        if (!busy) notifyIdle()
    }, [busy])

    return { busy, guard }
}
