import type { SettingRef } from '../settings/settings.types'
import type { Choice, Control, FieldDef } from './catalog.types'

export const game = (section: string, key: string): SettingRef => ({
    file: 'Game.cfg',
    key,
    section,
})

export const event = (key: string): SettingRef => ({
    file: 'Input.ini',
    key,
    section: 'GameEvents',
})

export const hudEvent = (key: string): SettingRef => ({
    file: 'Input.ini',
    key,
    section: 'HUDEvents',
})

export const shopEvent = (key: string): SettingRef => ({
    file: 'Input.ini',
    key,
    section: 'ShopEvents',
})

export const quickbind = (key: string): SettingRef => ({
    file: 'Input.ini',
    key,
    section: 'Quickbinds',
})

interface Extras {
    hint?: string
    wide?: boolean
}

const field = (
    ref: SettingRef,
    label: string,
    control: Control,
    fallback: string,
    extras: Extras = {}
): FieldDef => ({
    control,
    fallback,
    label,
    ref,
    ...extras,
})

export const toggle = (
    ref: SettingRef,
    label: string,
    fallback = '1',
    extras: Extras & { invert?: boolean } = {}
) =>
    field(
        ref,
        label,
        { invert: extras.invert, kind: 'toggle' },
        fallback,
        extras
    )

export const percent = (
    ref: SettingRef,
    label: string,
    fallback = '0.5000',
    extras: Extras = {}
) =>
    field(
        ref,
        label,
        { kind: 'slider', max: 100, min: 0, scale: 100, step: 1, unit: '%' },
        fallback,
        {
            wide: true,
            ...extras,
        }
    )

export const slider = (
    ref: SettingRef,
    label: string,
    bounds: {
        max: number
        min: number
        scale?: number
        step?: number
        unit?: string
    },
    fallback: string,
    extras: Extras = {}
) =>
    field(
        ref,
        label,
        {
            kind: 'slider',
            max: bounds.max,
            min: bounds.min,
            scale: bounds.scale ?? 1,
            step: bounds.step ?? 1,
            unit: bounds.unit,
        },
        fallback,
        { wide: true, ...extras }
    )

export const choice = (
    ref: SettingRef,
    label: string,
    options: Choice[],
    fallback: string,
    extras: Extras = {}
) => field(ref, label, { kind: 'choice', options }, fallback, extras)

export const keybind = (
    ref: SettingRef,
    label: string,
    slot = 0,
    extras: Extras = {}
) => field(ref, label, { kind: 'keybind', slot }, '', extras)
