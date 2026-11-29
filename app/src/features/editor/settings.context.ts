import { createContext, useContext } from 'react'

import type { FieldDef } from '../../lib/catalog/catalog.types'
import type { Chord } from '../../lib/keybind/keybind'
import type { SettingRef } from '../../lib/settings/settings.types'

export interface SettingsCommands {
    bind: (ref: SettingRef, slot: number, chord: Chord) => void
    set: (ref: SettingRef, value: string) => void

    valueOf: (field: FieldDef) => string
}

const SettingsContext = createContext<null | SettingsCommands>(null)

export const SettingsProvider = SettingsContext.Provider

export const useSettings = (): SettingsCommands => {
    const commands = useContext(SettingsContext)
    if (!commands)
        throw new Error('useSettings needs a SettingsProvider above it')

    return commands
}
