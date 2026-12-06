import type { Guard } from '@/hooks/use-busy-guard'
import type { Located } from '@/lib/runtime/core.types'

import { useErrorReports } from '@/hooks/use-error-reports'

import AccountSwitcher from '../accounts/account-switcher'

interface AppHeaderProps {
    busy: boolean
    guard: Guard
    located: Located | null
    onApply: () => void
    onToggleLock: () => void
}

export default function AppHeader({
    busy,
    guard,
    located,
    onApply,
    onToggleLock,
}: AppHeaderProps) {
    const reports = useErrorReports()

    return (
        <header className="flex items-center justify-between gap-4 border-b border-gold-600/25 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
                <h1 className="shrink-0 font-semibold text-gold-400">
                    LoL Config Editor
                </h1>
                <span
                    className="truncate text-[11px] text-gold-500"
                    title={located?.path}>
                    {located?.path}
                </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <AccountSwitcher busy={busy} guard={guard} />
                <button
                    aria-pressed={reports.on}
                    className="border border-gold-600/40 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400"
                    onClick={reports.toggle}
                    title="Send crash and error reports to the maintainer. No account, file or machine details are sent."
                    type="button">
                    {reports.on ? 'Error reports: On' : 'Error reports: Off'}
                </button>
                <button
                    aria-pressed={located?.locked ?? false}
                    className="border border-gold-600/40 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400 disabled:opacity-50"
                    disabled={busy}
                    onClick={onToggleLock}
                    title="League rewrites this file when it exits. Locking it keeps your settings."
                    type="button">
                    {located?.locked ? 'Locked' : 'Unlocked'}
                </button>
                <button
                    className="border border-gold-400 bg-gold-400/15 px-3 py-1.5 text-xs text-gold-300 hover:bg-gold-400/25 disabled:opacity-50"
                    disabled={busy}
                    onClick={onApply}
                    type="button">
                    Apply to League
                </button>
            </div>
        </header>
    )
}
