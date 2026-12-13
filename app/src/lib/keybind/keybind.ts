import type { PersistedSettings, SettingRef } from '../settings/settings.types'

import { allSettings, refsEqual } from '../settings/settings'

export const UNBOUND = '<Unbound>'

export type Binding = Chord[]

export type Chord = string[]

const TOKEN = /\[([^\]]*)\]/g

const parseChord = (part: string): Chord =>
    [...part.matchAll(TOKEN)].map(match => match[1] ?? '')

export const parseBinding = (value: string): Binding =>
    value === '' ? [] : value.split(',').map(parseChord)

export const formatBinding = (binding: Binding): string =>
    binding.map(chord => chord.map(token => `[${token}]`).join('')).join(',')

export const isUnbound = (chord: Chord | undefined): boolean =>
    !chord || chord.length === 0 || chord.every(token => token === UNBOUND)

export const chordsEqual = (a: Chord, b: Chord): boolean =>
    a.length === b.length && a.every((token, at) => token === b[at])

export const slotOf = (value: string, slot: number): Chord =>
    parseBinding(value)[slot] ?? []

export const withSlot = (value: string, slot: number, chord: Chord): string => {
    const binding = parseBinding(value)

    while (binding.length <= slot) {
        binding.push([])
    }

    binding[slot] = chord

    return formatBinding(binding)
}

const TITLE = /^\w/

export const labelOfChord = (chord: Chord): string =>
    isUnbound(chord)
        ? ''
        : chord
              .map(token => token.replace(TITLE, first => first.toUpperCase()))
              .join(' + ')

export const labelOfBinding = (value: string): string =>
    parseBinding(value).map(labelOfChord).filter(Boolean).join(' | ')

export interface Conflict {
    ref: SettingRef
    slot: number
}

export const findConflicts = (
    config: PersistedSettings,
    chord: Chord,
    exclude: SettingRef
): Conflict[] => {
    if (isUnbound(chord)) {
        return []
    }

    return allSettings(config).flatMap(({ ref, value }) => {
        if (!ref.key.startsWith('evt') || refsEqual(ref, exclude)) {
            return []
        }

        return parseBinding(value).flatMap((other, slot) =>
            chordsEqual(other, chord) ? [{ ref, slot }] : []
        )
    })
}
