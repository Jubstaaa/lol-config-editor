import { useCallback, useEffect, useRef, useState } from 'react'

import { getErrorMessage } from '../lib/runtime/core'
import { notifyFailed, notifyIdle } from '../lib/runtime/notify'

export type Guard = (work: () => Promise<void>) => boolean

export function useBusyGuard(): { busy: boolean; guard: Guard } {
    const [busy, setBusy] = useState(false)
    const running = useRef(false)

    const guard = useCallback<Guard>(work => {
        if (running.current) {
            return false
        }

        running.current = true
        setBusy(true)
        work()
            .catch((cause: unknown) => {
                notifyFailed(getErrorMessage(cause))
            })
            .finally(() => {
                running.current = false
                setBusy(false)
            })

        return true
    }, [])

    useEffect(() => {
        if (!busy) {
            notifyIdle()
        }
    }, [busy])

    return { busy, guard }
}
