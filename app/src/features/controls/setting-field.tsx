import type { FieldDef } from '@/lib/catalog/catalog.types'

import { useSettings } from '../editor/settings.context'
import ChoiceField from './choice-field'
import KeybindField from './keybind-field'
import SliderField from './slider-field'
import ToggleField from './toggle-field'

interface SettingFieldProps {
    bare?: boolean | undefined
    field: FieldDef
}

export default function SettingField({ bare, field }: SettingFieldProps) {
    const { bind, set, valueOf } = useSettings()

    const value = valueOf(field)

    const handleChange = (next: string) => {
        set(field.ref, next)
    }

    switch (field.control.kind) {
        case 'choice':
            return (
                <ChoiceField
                    field={field}
                    value={value}
                    onChange={handleChange}
                />
            )
        case 'keybind':
            return (
                <KeybindField
                    bare={bare}
                    field={field}
                    value={value}
                    onBind={chord => {
                        bind(
                            field.ref,
                            field.control.kind === 'keybind'
                                ? field.control.slot
                                : 0,
                            chord
                        )
                    }}
                    onChange={handleChange}
                />
            )
        case 'slider':
            return (
                <SliderField
                    field={field}
                    value={value}
                    onChange={handleChange}
                />
            )
        case 'toggle':
            return (
                <ToggleField
                    field={field}
                    value={value}
                    onChange={handleChange}
                />
            )
    }
}
