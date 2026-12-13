import { useCallback, useState } from 'react'

import type { FieldDef } from '../lib/catalog/catalog.types'
import type { Chord } from '../lib/keybind/keybind'
import type { Located } from '../lib/runtime/core.types'
import type {
    PersistedSettings,
    SettingRef,
} from '../lib/settings/settings.types'
import type { Guard } from './use-busy-guard'

import { findConflicts, UNBOUND, withSlot } from '../lib/keybind/keybind'
import { readConfig, setLock } from '../lib/runtime/core'
import { notifyDone } from '../lib/runtime/notify'
import { readSettingOr, writeSetting } from '../lib/settings/settings'

export interface SettingsFile {
    bind: (ref: SettingRef, slot: number, chord: Chord) => void
    config: null | PersistedSettings
    load: (found: Located) => Promise<void>
    located: Located | null
    markLocked: (locked: boolean) => void
    replaceConfig: (next: PersistedSettings) => void
    set: (ref: SettingRef, value: string) => void
    toggleLock: () => void
    valueOf: (field: FieldDef) => string
}

export const bindChord = (
    current: PersistedSettings,
    ref: SettingRef,
    slot: number,
    chord: Chord
): PersistedSettings => {
    const cleared = findConflicts(current, chord, ref).reduce(
        (next, clash) =>
            writeSetting(
                next,
                clash.ref,
                withSlot(readSettingOr(next, clash.ref, ''), clash.slot, [
                    UNBOUND,
                ])
            ),
        current
    )

    return writeSetting(
        cleared,
        ref,
        withSlot(readSettingOr(cleared, ref, ''), slot, chord)
    )
}

export function useSettingsFile(guard: Guard): SettingsFile {
    const [located, setLocated] = useState<Located | null>(null)
    const [config, setConfig] = useState<null | PersistedSettings>(null)

    const load = useCallback(async (found: Located) => {
        setLocated(found)
        setConfig(await readConfig())
    }, [])

    const valueOf = useCallback(
        (field: FieldDef) =>
            config
                ? readSettingOr(config, field.ref, field.fallback)
                : field.fallback,
        [config]
    )

    const set = useCallback((ref: SettingRef, value: string) => {
        setConfig(current =>
            current ? writeSetting(current, ref, value) : current
        )
    }, [])

    const bind = useCallback((ref: SettingRef, slot: number, chord: Chord) => {
        setConfig(current =>
            current ? bindChord(current, ref, slot, chord) : current
        )
    }, [])

    const markLocked = useCallback((locked: boolean) => {
        setLocated(found => (found ? { ...found, locked } : found))
    }, [])

    const toggleLock = useCallback(() => {
        guard(async () => {
            if (!located) {
                return
            }

            const locked = await setLock(!located.locked)

            setLocated({ ...located, locked })
            notifyDone(
                locked
                    ? 'League can no longer overwrite this file'
                    : 'League can write this file'
            )
        })
    }, [guard, located])

    return {
        bind,
        config,
        load,
        located,
        markLocked,
        replaceConfig: setConfig,
        set,
        toggleLock,
        valueOf,
    }
}
