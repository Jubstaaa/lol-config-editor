import { useState } from 'react'

import type { FieldDef } from '../../lib/catalog/catalog.types'
import type { HotkeyGroup, HotkeyTable } from '../../lib/catalog/hotkeys'

import { quickbind } from '../../lib/catalog/catalog.builders'
import {
    CASTABLE,
    HOTKEY_GROUPS,
    quickbindFor,
} from '../../lib/catalog/hotkeys'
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
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-2"
                    key={rowLabel(row)}>
                    <span
                        className="truncate text-gold-300/80"
                        title={rowLabel(row)}>
                        {rowLabel(row)}
                    </span>
                    {row.map(field => (
                        <div
                            className="w-28"
                            key={
                                field.control.kind === 'keybind'
                                    ? field.control.slot
                                    : 0
                            }>
                            <SettingField bare field={field} />
                        </div>
                    ))}
                </div>
            ))}
        </div>
    </div>
)

const Group = ({
    group,
    onToggle,
    open,
}: {
    group: HotkeyGroup
    onToggle: () => void
    open: boolean
}) => (
    <section className="border border-gold-600/25">
        <button
            aria-expanded={open}
            className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-ink-700/60"
            onClick={onToggle}
            type="button">
            <span className="text-xs font-semibold tracking-[0.14em] text-gold-400 uppercase">
                {group.label}
            </span>
            <span aria-hidden className="text-gold-500">
                {open ? '−' : '+'}
            </span>
        </button>

        {open ? (
            <div className="grid gap-6 border-t border-gold-600/20 p-3 lg:grid-cols-2">
                {group.tables.map(table => (
                    <Table key={table.label} table={table} />
                ))}
            </div>
        ) : null}
    </section>
)

const QuickCastAll = () => {
    const { set } = useSettings()

    const setAll = (value: string) => {
        for (const target of CASTABLE)
            set(quickbind(quickbindFor(target)), value)
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-gold-500">Set every ability and item to</span>
            <button
                className="border border-gold-600/50 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400"
                onClick={() => {
                    setAll('1')
                }}
                type="button">
                Quick cast
            </button>
            <button
                className="border border-gold-600/50 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400"
                onClick={() => {
                    setAll('0')
                }}
                type="button">
                Normal cast
            </button>
        </div>
    )
}

export default function HotkeysPanel() {
    const [open, setOpen] = useState<string[]>(
        HOTKEY_GROUPS.slice(0, 1).map(group => group.label)
    )

    const toggle = (label: string) => {
        setOpen(current =>
            current.includes(label)
                ? current.filter(item => item !== label)
                : [...current, label]
        )
    }

    return (
        <div className="space-y-4">
            <QuickCastAll />

            <div className="space-y-2">
                {HOTKEY_GROUPS.map(group => (
                    <Group
                        group={group}
                        key={group.label}
                        onToggle={() => {
                            toggle(group.label)
                        }}
                        open={open.includes(group.label)}
                    />
                ))}
            </div>
        </div>
    )
}
