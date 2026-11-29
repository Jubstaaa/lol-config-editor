import type { FieldProps } from './controls.types'

export default function SliderField({ field, onChange, value }: FieldProps) {
    if (field.control.kind !== 'slider') return null
    const { max, min, scale, step, unit } = field.control

    const shown = Math.round(Number(value) * scale)
    const safe = Number.isFinite(shown)
        ? Math.min(Math.max(shown, min), max)
        : min

    const handleChange = (next: number) => {
        onChange(scale === 1 ? String(next) : (next / scale).toFixed(4))
    }

    return (
        <label className="block py-1">
            <span className="mb-1.5 flex items-baseline justify-between gap-3">
                <span className="text-gold-300/90">{field.label}</span>
                <span className="tabular-nums text-gold-400">
                    {safe}
                    {unit ?? ''}
                </span>
            </span>
            <input
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-ink-500 accent-gold-400"
                max={max}
                min={min}
                onChange={pointer => {
                    handleChange(Number(pointer.target.value))
                }}
                step={step}
                type="range"
                value={safe}
            />
            {field.hint ? (
                <span className="mt-1 block text-[11px] text-gold-500">
                    {field.hint}
                </span>
            ) : null}
        </label>
    )
}
