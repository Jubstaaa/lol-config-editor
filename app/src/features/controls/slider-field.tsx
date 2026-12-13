import { Slider } from '@/components/ui/slider'

import type { FieldProps } from './controls.types'

import FieldHint from './field-hint'

export default function SliderField({ field, onChange, value }: FieldProps) {
    if (field.control.kind !== 'slider') {
        return null
    }

    const { max, min, scale, step, unit } = field.control

    const shown = Math.round(Number(value) * scale)
    const safe = Number.isFinite(shown)
        ? Math.min(Math.max(shown, min), max)
        : min

    const handleChange = (next: number) => {
        onChange(scale === 1 ? String(next) : (next / scale).toFixed(4))
    }

    return (
        <div className="py-1">
            <span className="mb-1.5 flex items-baseline justify-between gap-3">
                <span className="text-gold-300/90">{field.label}</span>
                <span className="text-gold-400 tabular-nums">
                    {safe}
                    {unit ?? ''}
                </span>
            </span>
            <Slider
                aria-label={field.label}
                max={max}
                min={min}
                step={step}
                value={[safe]}
                onValueChange={([next]) => {
                    if (next !== undefined) {
                        handleChange(next)
                    }
                }}
            />
            <FieldHint hint={field.hint} />
        </div>
    )
}
