import type { FieldDef } from '../../lib/catalog/catalog.types'

export interface FieldProps {
    field: FieldDef
    onChange: (value: string) => void
    value: string
}
