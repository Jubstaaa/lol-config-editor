import { useId } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface TextFieldProps {
    label: string
    onChange: (value: string) => void
    placeholder: string
    value: string
}

export default function TextField({
    label,
    onChange,
    placeholder,
    value,
}: TextFieldProps) {
    const id = useId()

    return (
        <div className="space-y-1">
            <Label
                className="text-[11px] font-normal text-gold-500"
                htmlFor={id}>
                {label}
            </Label>
            <Input
                className="bg-ink-900"
                id={id}
                onChange={event => {
                    onChange(event.target.value)
                }}
                placeholder={placeholder}
                type="text"
                value={value}
            />
        </div>
    )
}
