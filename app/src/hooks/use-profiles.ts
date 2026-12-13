import { useCallback, useState } from 'react'

import type { Profile } from '../lib/runtime/core.types'
import type { PersistedSettings } from '../lib/settings/settings.types'
import type { Guard } from './use-busy-guard'

import {
    deleteProfile,
    listProfiles,
    readProfile,
    saveProfile,
} from '../lib/runtime/core'
import { notifyDone } from '../lib/runtime/notify'

export interface Profiles {
    list: Profile[]
    name: string
    reload: () => Promise<void>
    remove: (name: string) => void
    rename: (name: string) => void
    save: () => void
    select: (name: string) => void
}

interface ProfilesOptions {
    config: null | PersistedSettings
    guard: Guard
    replaceConfig: (next: PersistedSettings) => void
}

export function useProfiles({
    config,
    guard,
    replaceConfig,
}: ProfilesOptions): Profiles {
    const [list, setList] = useState<Profile[]>([])
    const [name, rename] = useState('')

    const reload = useCallback(async () => {
        setList(await listProfiles())
    }, [])

    const save = useCallback(() => {
        guard(async () => {
            if (!config) {
                return
            }

            const saved = await saveProfile(
                name || `profile-${Date.now()}`,
                config
            )

            rename(saved.name)
            await reload()
            notifyDone(`Saved ${saved.name}`)
        })
    }, [config, guard, name, reload])

    const select = useCallback(
        (chosen: string) => {
            guard(async () => {
                replaceConfig(await readProfile(chosen))
                rename(chosen)
                notifyDone(`Loaded ${chosen}`)
            })
        },
        [guard, replaceConfig]
    )

    const remove = useCallback(
        (removed: string) => {
            guard(async () => {
                await deleteProfile(removed)
                await reload()

                if (removed === name) {
                    rename('')
                }

                notifyDone(`Deleted ${removed}`)
            })
        },
        [guard, name, reload]
    )

    return { list, name, reload, remove, rename, save, select }
}
