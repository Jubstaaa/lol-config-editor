import { useRef } from 'react'

import Modal from '@/components/modal'
import { Button } from '@/components/ui/button'

interface MatchApplyDialogProps {
    onAfterMatch: () => void
    onCancel: () => void
    onReconnect: () => void
}

export default function MatchApplyDialog({
    onAfterMatch,
    onCancel,
    onReconnect,
}: MatchApplyDialogProps) {
    const cancel = useRef<HTMLButtonElement>(null)

    return (
        <Modal
            className="w-full max-w-sm space-y-3 border border-gold-600/50 bg-ink-800 p-5"
            initialFocus={cancel}
            onClose={onCancel}>
            <Modal.Title className="text-sm font-semibold text-gold-400">
                A match is running
            </Modal.Title>
            <Modal.Description className="text-[11px] text-gold-500">
                League only reads settings when a match loads, and writes its
                own back when it closes — so a change written now would be
                ignored, then overwritten.
            </Modal.Description>

            <div className="space-y-2">
                <Button
                    className="w-full flex-col items-start gap-0 py-2 text-left whitespace-normal"
                    onClick={onReconnect}
                    type="button">
                    <span className="block font-semibold">
                        Apply now and reconnect
                    </span>
                    <span className="block text-[11px] text-gold-500">
                        Closes the game and rejoins the match with the new
                        settings.
                    </span>
                </Button>
                <Button
                    className="w-full flex-col items-start gap-0 py-2 text-left whitespace-normal"
                    onClick={onAfterMatch}
                    type="button"
                    variant="outline">
                    <span className="block font-semibold">
                        Apply after the match
                    </span>
                    <span className="block text-[11px] text-gold-500">
                        Waits for the game to close, then writes them for the
                        next one.
                    </span>
                </Button>
            </div>

            <div className="flex justify-end pt-1">
                <Button
                    onClick={onCancel}
                    ref={cancel}
                    type="button"
                    variant="secondary">
                    Cancel
                </Button>
            </div>
        </Modal>
    )
}
