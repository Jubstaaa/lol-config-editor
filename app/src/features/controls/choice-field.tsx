import { useId } from 'react'

import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

import type { FieldProps } from './controls.types'

import FieldHint from './field-hint'

export default function ChoiceField({ field, onChange, value }: FieldProps) {
    const id = useId()

    if (field.control.kind !== 'choice') {
        return null
    }

    const { options } = field.control

    return (
        <div className="py-1">
            <Label
                className="mb-1.5 text-[13px] leading-normal font-normal text-gold-300/90"
                htmlFor={id}>
                {field.label}
            </Label>
            <NativeSelect
                className="w-full"
                id={id}
                value={value}
                onChange={event => {
                    onChange(event.target.value)
                }}>
                {options.map(option => (
                    <NativeSelectOption
                        key={option.value}
                        className="bg-ink-800"
                        value={option.value}>
                        {option.label}
                    </NativeSelectOption>
                ))}
            </NativeSelect>
            <FieldHint hint={field.hint} />
        </div>
    )
}
