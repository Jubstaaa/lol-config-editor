'use client'

import { cn } from 'cn'
import { Slider as SliderPrimitive } from 'radix-ui'
import * as React from 'react'

function Slider({
    'aria-label': ariaLabel,
    className,
    defaultValue,
    max = 100,
    min = 0,
    value,
    ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
    const _values = React.useMemo(
        () =>
            Array.isArray(value)
                ? value
                : Array.isArray(defaultValue)
                  ? defaultValue
                  : [min, max],
        [value, defaultValue, min, max]
    )

    return (
        <SliderPrimitive.Root
            className={cn(
                'relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col',
                className
            )}
            data-slot="slider"
            defaultValue={defaultValue}
            max={max}
            min={min}
            value={value}
            {...props}>
            <SliderPrimitive.Track
                className="relative grow overflow-hidden rounded-full bg-ink-500 data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
                data-slot="slider-track">
                <SliderPrimitive.Range
                    className="absolute bg-primary select-none data-horizontal:h-full data-vertical:w-full"
                    data-slot="slider-range"
                />
            </SliderPrimitive.Track>
            {Array.from({ length: _values.length }, (_, index) => (
                <SliderPrimitive.Thumb
                    aria-label={ariaLabel}
                    className="relative block size-3 shrink-0 rounded-full border border-ring bg-gold-300 ring-ring/50 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 disabled:pointer-events-none disabled:opacity-50"
                    data-slot="slider-thumb"
                    key={index}
                />
            ))}
        </SliderPrimitive.Root>
    )
}

export { Slider }
