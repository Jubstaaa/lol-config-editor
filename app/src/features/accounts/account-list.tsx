import { Pencil } from 'lucide-react'

import type { Account } from '@/lib/runtime/core.types'

import { Button } from '@/components/ui/button'

import { accountDetail, accountName } from './accounts'

interface AccountListProps {
    accounts: Account[]
    activeId: null | string | undefined
    busy: boolean
    onEdit: (account: Account) => void
    onSwitch: (account: Account) => void
}

export default function AccountList({
    accounts,
    activeId,
    busy,
    onEdit,
    onSwitch,
}: AccountListProps) {
    return (
        <>
            {accounts.length === 0 ? (
                <p className="px-3 py-3 text-[11px] text-gold-500">
                    No saved accounts yet.
                </p>
            ) : (
                <ul className="max-h-80 divide-y divide-gold-600/15 overflow-y-auto">
                    {accounts.map(account => (
                        <li key={account.id} className="flex items-center">
                            <button
                                className="min-w-0 flex-1 px-3 py-2 text-left hover:bg-ink-700/60 disabled:opacity-50"
                                disabled={busy}
                                type="button"
                                onClick={() => {
                                    onSwitch(account)
                                }}>
                                <span
                                    className={`block truncate ${
                                        account.id === activeId
                                            ? 'text-gold-400'
                                            : 'text-gold-300/85'
                                    }`}>
                                    {accountName(account)}
                                </span>
                                <span className="block truncate text-[11px] text-gold-500">
                                    {accountDetail(account)}
                                </span>
                            </button>
                            <Button
                                aria-label={`Edit ${accountName(account)}`}
                                disabled={busy}
                                size="icon"
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    onEdit(account)
                                }}>
                                <Pencil className="size-3.5" />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}
