import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

import type { PersistedSettings } from '../lib/settings/settings.types'
import type { Guard } from './use-busy-guard'

import { applyAndReconnect, applyConfig, inMatch } from '../lib/runtime/core'
import { notifyDone, notifyProgress } from '../lib/runtime/notify'

const PENDING_TOAST = 'apply-after-match'
const MATCH_POLL_MS = 3000

export interface MatchApply {
    apply: () => void
    applyAfterMatch: () => void
    applyAndRejoin: () => void
    closeDialog: () => void
    dialogOpen: boolean
}

interface MatchApplyOptions {
    config: null | PersistedSettings
    guard: Guard
    markLocked: (locked: boolean) => void
}

export function useMatchApply({
    config,
    guard,
    markLocked,
}: MatchApplyOptions): MatchApply {
    const [dialogOpen, setDialogOpen] = useState(false)
    const [pending, setPending] = useState<null | PersistedSettings>(null)

    const apply = useCallback(() => {
        guard(async () => {
            if (!config) {
                return
            }

            if (await inMatch()) {
                setDialogOpen(true)

                return
            }

            notifyProgress('Writing your settings to League')
            markLocked(await applyConfig(config))
            notifyDone('Applied to League')
        })
    }, [config, guard, markLocked])

    const applyAndRejoin = useCallback(() => {
        guard(async () => {
            if (!config) {
                return
            }

            setDialogOpen(false)
            notifyProgress('Closing the game and rejoining the match')
            markLocked(await applyAndReconnect(config))
            notifyDone('Applied — rejoining the match')
        })
    }, [config, guard, markLocked])

    const applyAfterMatch = useCallback(() => {
        setDialogOpen(false)
        setPending(config)
        toast.info('Your settings will be applied when the match ends', {
            action: {
                label: 'Cancel',
                onClick: () => {
                    setPending(null)
                },
            },
            duration: Infinity,
            id: PENDING_TOAST,
        })
    }, [config])

    const closeDialog = useCallback(() => {
        setDialogOpen(false)
    }, [])

    useEffect(() => {
        if (!pending) {
            return
        }

        const poll = async () => {
            if (await inMatch().catch(() => true)) {
                return
            }

            const started = guard(async () => {
                markLocked(await applyConfig(pending))
                notifyDone('Match over — settings applied to League')
            })

            if (!started) {
                return
            }

            window.clearInterval(timer)
            setPending(null)
            toast.dismiss(PENDING_TOAST)
        }

        const timer = window.setInterval(() => {
            void poll()
        }, MATCH_POLL_MS)

        return () => {
            window.clearInterval(timer)
        }
    }, [guard, markLocked, pending])

    return { apply, applyAfterMatch, applyAndRejoin, closeDialog, dialogOpen }
}
