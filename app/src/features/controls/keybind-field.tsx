import { useState } from 'react'

import type { Chord } from '@/lib/keybind/keybind'

import { labelOfChord, slotOf, UNBOUND } from '@/lib/keybind/keybind'

import type { FieldProps } from './controls.types'

import KeybindCapture from './keybind-capture'

interface KeybindFieldProps extends FieldProps {
    bare?: boolean | undefined
    onBind: (chord: Chord) => void
}

export default function KeybindField({
    bare,
    field,
    onBind,
    value,
}: KeybindFieldProps) {
    const [capturing, setCapturing] = useState(false)

    if (field.control.kind !== 'keybind') {
        return null
    }

    const { slot } = field.control

    const chord = slotOf(value, slot)
    const shown = labelOfChord(chord)

    const finish = (next: Chord) => {
        setCapturing(false)
        onBind(next)
    }

    return (
        <>
            <button
                aria-label={`${field.label}: ${shown || 'Unbound'}`}
                className={`w-full min-w-0 truncate border px-2 py-1.5 text-xs transition-colors ${
                    shown
                        ? 'border-gold-600/40 bg-ink-800 text-gold-300 hover:border-gold-400'
                        : 'border-ink-500 bg-ink-800/50 text-gold-500 hover:border-gold-600'
                }`}
                title={field.label}
                type="button"
                onClick={() => {
                    setCapturing(true)
                }}>
                {shown || (bare ? '—' : 'Unbound')}
            </button>

            {capturing ? (
                <KeybindCapture
                    label={field.label}
                    onBind={finish}
                    onCancel={() => {
                        setCapturing(false)
                    }}
                    onUnbind={() => {
                        finish([UNBOUND])
                    }}
                />
            ) : null}
        </>
    )
}
