import { useState } from 'react'

import type { FieldDef } from '@/lib/catalog/catalog.types'
import type { HotkeyGroup, HotkeyTable } from '@/lib/catalog/hotkeys'

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { quickbind } from '@/lib/catalog/catalog.builders'
import { CASTABLE, HOTKEY_GROUPS, quickbindFor } from '@/lib/catalog/hotkeys'

import SettingField from '../controls/setting-field'
import { useSettings } from './settings.context'

const rowLabel = (row: FieldDef[]): string => row[0]?.label ?? ''

const Table = ({ table }: { table: HotkeyTable }) => (
    <div className="min-w-0">
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-gold-500 uppercase">
            {table.label}
        </p>
        <div className="space-y-1">
            {table.rows.map(row => (
                <div
                    key={rowLabel(row)}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
                    <span
                        className="truncate text-gold-300/80"
                        title={rowLabel(row)}>
                        {rowLabel(row)}
                    </span>
                    {row.map(field => (
                        <div
                            key={
                                field.control.kind === 'keybind'
                                    ? field.control.slot
                                    : 0
                            }
                            className="w-28">
                            <SettingField bare field={field} />
                        </div>
                    ))}
                </div>
            ))}
        </div>
    </div>
)

const Group = ({ group }: { group: HotkeyGroup }) => (
    <AccordionItem className="border border-gold-600/25" value={group.label}>
        <AccordionTrigger className="items-center rounded-none px-3 py-2 hover:bg-ink-700/60 hover:no-underline **:data-[slot=accordion-trigger-icon]:text-gold-500">
            <span className="text-xs font-semibold tracking-[0.14em] text-gold-400 uppercase">
                {group.label}
            </span>
        </AccordionTrigger>
        <AccordionContent className="grid gap-6 border-t border-gold-600/20 p-3 text-[13px] lg:grid-cols-2">
            {group.tables.map(table => (
                <Table key={table.label} table={table} />
            ))}
        </AccordionContent>
    </AccordionItem>
)

const QuickCastAll = () => {
    const { set } = useSettings()

    const setAll = (value: string) => {
        for (const target of CASTABLE) {
            set(quickbind(quickbindFor(target)), value)
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-gold-500">Set every ability and item to</span>
            <Button
                type="button"
                variant="outline"
                onClick={() => {
                    setAll('1')
                }}>
                Quick cast
            </Button>
            <Button
                type="button"
                variant="outline"
                onClick={() => {
                    setAll('0')
                }}>
                Normal cast
            </Button>
        </div>
    )
}

export default function HotkeysPanel() {
    const [open, setOpen] = useState<string[]>(
        HOTKEY_GROUPS.slice(0, 1).map(group => group.label)
    )

    return (
        <div className="space-y-4">
            <h2 className="sr-only">Hotkeys</h2>
            <QuickCastAll />

            <Accordion
                className="space-y-2"
                type="multiple"
                value={open}
                onValueChange={setOpen}>
                {HOTKEY_GROUPS.map(group => (
                    <Group key={group.label} group={group} />
                ))}
            </Accordion>
        </div>
    )
}
