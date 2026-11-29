import type { SettingRef } from '../settings/settings.types'

export interface Choice {
    label: string
    value: string
}

export type Control =
    | { invert?: boolean | undefined; kind: 'toggle' }
    | { kind: 'choice'; options: Choice[] }
    | { kind: 'keybind'; slot: number }
    | {
          kind: 'slider'
          max: number
          min: number
          scale: number
          step: number
          unit?: string | undefined
      }

export interface FieldDef {
    control: Control

    fallback: string
    hint?: string
    label: string
    ref: SettingRef

    wide?: boolean
}

export interface GroupDef {
    fields: FieldDef[]
    hint?: string
    label: string
}

export interface TabDef {
    groups: GroupDef[]
    id: string
    label: string
}
