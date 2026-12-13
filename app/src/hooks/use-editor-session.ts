import { open as openDialog } from '@tauri-apps/plugin-dialog'
import { useCallback, useEffect, useState } from 'react'

import type { Located } from '../lib/runtime/core.types'

import { chooseFolder, findConfig } from '../lib/runtime/core'
import { useBusyGuard } from './use-busy-guard'
import { useMatchApply } from './use-match-apply'
import { useProfiles } from './use-profiles'
import { useSettingsFile } from './use-settings-file'

export function useEditorSession() {
    const { busy, guard } = useBusyGuard()
    const file = useSettingsFile(guard)
    const profiles = useProfiles({
        config: file.config,
        guard,
        replaceConfig: file.replaceConfig,
    })
    const match = useMatchApply({
        config: file.config,
        guard,
        markLocked: file.markLocked,
    })
    const [ready, setReady] = useState(false)
    const { load } = file
    const { reload } = profiles

    const open = useCallback(
        async (found: Located) => {
            await load(found)
            await reload()
        },
        [load, reload]
    )

    const pickFolder = useCallback(() => {
        guard(async () => {
            const chosen = await openDialog({
                directory: true,
                title: 'Select your League of Legends folder',
            })

            if (typeof chosen !== 'string') {
                return
            }

            await open(await chooseFolder(chosen))
        })
    }, [guard, open])

    useEffect(() => {
        guard(async () => {
            try {
                const found = await findConfig()

                if (found) {
                    await open(found)
                }
            } finally {
                setReady(true)
            }
        })
    }, [guard, open])

    return { busy, file, guard, match, pickFolder, profiles, ready }
}
