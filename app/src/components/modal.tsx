import type { ComponentProps, ReactNode, RefObject } from 'react'

import { cn } from 'cn'

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog'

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
        <Dialog
            onOpenChange={open => {
                if (!open) onClose()
            }}
            open>
            <DialogContent
                className={cn(
                    'block rounded-none text-[13px] ring-0',
                    className
                )}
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
                }}
                showCloseButton={false}>
                {children}
            </DialogContent>
        </Dialog>
    )
}

function ModalTitle({
    className,
    ...props
}: ComponentProps<typeof DialogTitle>) {
    return (
        <DialogTitle
            className={cn('leading-normal font-normal', className)}
            {...props}
        />
    )
}

Modal.Title = ModalTitle
Modal.Description = DialogDescription
