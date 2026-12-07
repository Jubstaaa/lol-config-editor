import { useId } from 'react'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

import type { FieldProps } from './controls.types'

export default function ToggleField({ field, onChange, value }: FieldProps) {
    const id = useId()
    const invert =
        field.control.kind === 'toggle' && field.control.invert === true
    const checked = invert ? value === '0' : value === '1'

    const handleChange = (next: boolean) => {
        onChange((invert ? !next : next) ? '1' : '0')
    }

    return (
        <div className="flex items-start gap-2.5 py-1">
            <Checkbox
                checked={checked}
                className="mt-px"
                id={id}
                onCheckedChange={next => {
                    handleChange(next === true)
                }}
            />
            <Label
                className="block cursor-pointer text-[13px] leading-snug font-normal text-gold-300/90"
                htmlFor={id}>
                {field.label}
                {field.hint ? (
                    <span className="block text-[11px] text-gold-500">
                        {field.hint}
                    </span>
                ) : null}
            </Label>
        </div>
    )
}
