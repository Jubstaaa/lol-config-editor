import { useCallback, useEffect, useRef, useState } from 'react'

import type { Chord } from '../../lib/keybind/keybind'

import Modal from '../../components/modal'
import { labelOfChord } from '../../lib/keybind/keybind'
import {
    orderTokens,
    tokenForButton,
    tokenForKey,
} from '../../lib/keybind/keys'

interface KeybindCaptureProps {
    label: string
    onBind: (chord: Chord) => void
    onCancel: () => void
    onUnbind: () => void
}

export default function KeybindCapture({
    label,
    onBind,
    onCancel,
    onUnbind,
}: KeybindCaptureProps) {
    const [held, setHeld] = useState<Chord>([])

    const holding = useRef<Chord>([])
    const settled = useRef(false)

    const add = useCallback((token: string) => {
        if (settled.current || holding.current.includes(token)) return

        holding.current = orderTokens([...holding.current, token])
        setHeld(holding.current)
    }, [])

    const settle = useCallback(() => {
        if (settled.current || holding.current.length === 0) return

        settled.current = true
        onBind(holding.current)
    }, [onBind])

    useEffect(() => {
        const handleKeyDown = (moment: KeyboardEvent) => {
            moment.preventDefault()
            if (moment.key === 'Escape' && holding.current.length === 0) {
                onCancel()
                return
            }
            add(tokenForKey(moment.key))
        }

        const handleMouseDown = (moment: MouseEvent) => {
            if (
                moment.target instanceof Element &&
                moment.target.closest('[data-capture-action]')
            )
                return
            moment.preventDefault()
            add(tokenForButton(moment.button))
        }

        const handleRelease = (moment: Event) => {
            moment.preventDefault()
            settle()
        }

        const handleContextMenu = (moment: Event) => {
            moment.preventDefault()
        }

        document.addEventListener('keydown', handleKeyDown, true)
        document.addEventListener('keyup', handleRelease, true)
        document.addEventListener('mousedown', handleMouseDown, true)
        document.addEventListener('mouseup', handleRelease, true)
        document.addEventListener('contextmenu', handleContextMenu, true)

        return () => {
            document.removeEventListener('keydown', handleKeyDown, true)
            document.removeEventListener('keyup', handleRelease, true)
            document.removeEventListener('mousedown', handleMouseDown, true)
            document.removeEventListener('mouseup', handleRelease, true)
            document.removeEventListener('contextmenu', handleContextMenu, true)
        }
    }, [add, onCancel, settle])

    return (
        <Modal
            className="w-full max-w-sm border border-gold-600/50 bg-ink-800 p-5 text-center shadow-2xl"
            keepOpenOnEscape
            onClose={onCancel}>
            <Modal.Title className="text-[11px] tracking-[0.18em] text-gold-500 uppercase">
                Press a key to bind
            </Modal.Title>
            <Modal.Description className="mt-2 text-sm text-gold-300">
                {label}
            </Modal.Description>

            <p className="my-5 min-h-8 text-xl font-semibold text-gold-400">
                {labelOfChord(held) || (
                    <span className="text-gold-500">waiting…</span>
                )}
            </p>

            <div className="flex justify-center gap-2">
                <button
                    className="border border-gold-600/50 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400"
                    data-capture-action
                    onClick={onUnbind}
                    type="button">
                    Unbind
                </button>
                <button
                    className="border border-gold-600/30 px-3 py-1.5 text-xs text-gold-500 hover:border-gold-500"
                    data-capture-action
                    onClick={onCancel}
                    type="button">
                    Cancel
                </button>
            </div>
            <p className="mt-3 text-[11px] text-gold-500">
                Esc closes this without changing anything.
            </p>
        </Modal>
    )
}
