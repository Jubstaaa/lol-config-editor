import type * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
    "inline-flex shrink-0 items-center justify-center gap-1.5 border text-xs whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        defaultVariants: {
            size: 'default',
            variant: 'default',
        },
        variants: {
            size: {
                'default': 'px-3 py-1.5',
                'icon': 'px-3 py-2',
                'icon-sm': 'p-1',
                'lg': 'px-4 py-2 text-[13px]',
            },
            variant: {
                default:
                    'border-gold-400 bg-gold-400/15 text-gold-300 hover:bg-gold-400/25',
                destructive:
                    'border-danger-400/60 text-danger-400 hover:bg-danger-400/10',
                ghost: 'border-transparent text-gold-500 hover:text-gold-300',
                outline:
                    'border-gold-600/50 text-gold-300 hover:border-gold-400',
                secondary:
                    'border-gold-600/30 text-gold-500 hover:border-gold-500',
            },
        },
    }
)

function Button({
    asChild = false,
    className,
    size = 'default',
    variant = 'default',
    ...props
}: React.ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean
    }) {
    const Comp = asChild ? Slot.Root : 'button'

    return (
        <Comp
            className={cn(buttonVariants({ className, size, variant }))}
            data-size={size}
            data-slot="button"
            data-variant={variant}
            {...props}
        />
    )
}

export { Button, buttonVariants }
