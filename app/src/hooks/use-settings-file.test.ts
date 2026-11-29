import { describe, expect, it } from 'vitest'

import type { Chord } from '../lib/keybind/keybind'
import type {
    PersistedSettings,
    SettingRef,
} from '../lib/settings/settings.types'

import fixture from '../../test/fixtures/persisted-settings.fixture.json'
import { UNBOUND } from '../lib/keybind/keybind'
import { readSetting } from '../lib/settings/settings'
import { bindChord } from './use-settings-file'

const config = fixture as PersistedSettings

const event = (key: string): SettingRef => ({
    file: 'Input.ini',
    key,
    section: 'GameEvents',
})

describe('bindChord', () => {
    it('writes the chord into the requested slot', () => {
        const chord: Chord = ['Ctrl', 'f9']

        const next = bindChord(config, event('evtCastSpell1'), 0, chord)

        expect(
            readSetting(next, event('evtCastSpell1'))?.startsWith('[Ctrl][f9]')
        ).toBe(true)
    })

    it('unbinds the other action that already used the chord', () => {
        const taken = readSetting(config, event('evtCastSpell1'))
        expect(taken).toBe('[q]')

        const next = bindChord(config, event('evtCastSpell2'), 0, ['q'])

        expect(
            readSetting(next, event('evtCastSpell2'))?.startsWith('[q]')
        ).toBe(true)
        expect(
            readSetting(next, event('evtCastSpell1'))?.startsWith(
                `[${UNBOUND}]`
            )
        ).toBe(true)
    })

    it('leaves the original settings untouched', () => {
        const before = JSON.stringify(config)

        bindChord(config, event('evtCastSpell2'), 0, ['q'])

        expect(JSON.stringify(config)).toBe(before)
    })
})
