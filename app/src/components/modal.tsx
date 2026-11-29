import type { ReactNode, RefObject } from 'react'

import * as Dialog from '@radix-ui/react-dialog'

interface ModalProps {
    children: ReactNode

    className: string

    initialFocus?: RefObject<HTMLElement | null>

    keepOpenOnEscape?: boolean
    onClose: () => void
}

export default function Modal({
    children,
    className,
    initialFocus,
    keepOpenOnEscape,
    onClose,
}: ModalProps) {
    return (
        <Dialog.Root
            onOpenChange={open => {
                if (!open) onClose()
            }}
            open>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 grid place-items-center bg-ink-900/80 p-6">
                    <Dialog.Content
                        className={className}
                        onEscapeKeyDown={event => {
                            if (keepOpenOnEscape) event.preventDefault()
                        }}
                        onInteractOutside={event => {
                            event.preventDefault()
                        }}
                        onOpenAutoFocus={event => {
                            if (!initialFocus?.current) return
                            event.preventDefault()
                            initialFocus.current.focus()
                        }}>
                        {children}
                    </Dialog.Content>
                </Dialog.Overlay>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

Modal.Title = Dialog.Title
Modal.Description = Dialog.Description
