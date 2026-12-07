import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'

import type { Guard } from '@/hooks/use-busy-guard'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'

import AccountDialog from './account-dialog'
import AccountList from './account-list'
import { accountName } from './accounts'
import { useAccounts } from './use-accounts'

interface AccountSwitcherProps {
    busy: boolean
    guard: Guard
}

export default function AccountSwitcher({ busy, guard }: AccountSwitcherProps) {
    const [open, setOpen] = useState(false)
    const launchId = useId()

    const {
        accounts,
        active,
        activeId,
        capture,
        dialog,
        launchLeague,
        recapture,
        remove,
        save,
        setDialog,
        setLaunchLeague,
        switchTo,
    } = useAccounts(guard, () => {
        setOpen(false)
    })

    return (
        <>
            <Popover onOpenChange={setOpen} open={open}>
                <PopoverTrigger asChild>
                    <Button
                        className="max-w-56 gap-2 border-gold-600/40"
                        disabled={busy}
                        variant="outline">
                        <span className="truncate">
                            {active ? accountName(active) : 'Accounts'}
                        </span>
                        <ChevronDown className="size-3.5 text-gold-500" />
                    </Button>
                </PopoverTrigger>

                <PopoverContent
                    align="end"
                    className="w-72 gap-0 rounded-none border border-gold-600/50 bg-ink-800 p-0 text-[13px] shadow-lg ring-0"
                    sideOffset={4}>
                    <AccountList
                        accounts={accounts}
                        activeId={activeId}
                        busy={busy}
                        onEdit={account => {
                            setOpen(false)
                            setDialog({ account })
                        }}
                        onSwitch={switchTo}
                    />

                    <div className="space-y-2 border-t border-gold-600/25 p-3">
                        <Button
                            className="w-full"
                            disabled={busy}
                            onClick={() => {
                                setOpen(false)
                                setDialog({ account: null })
                            }}
                            type="button"
                            variant="outline">
                            Add signed-in account
                        </Button>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                checked={launchLeague}
                                disabled={busy}
                                id={launchId}
                                onCheckedChange={checked => {
                                    setLaunchLeague(checked === true)
                                }}
                            />
                            <Label
                                className="text-[11px] font-normal text-gold-500"
                                htmlFor={launchId}>
                                Launch League after switching
                            </Label>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>

            {dialog ? (
                <AccountDialog
                    account={dialog.account}
                    busy={busy}
                    onCancel={() => {
                        setDialog(null)
                    }}
                    onCapture={capture}
                    onDelete={remove}
                    onRecapture={recapture}
                    onSave={save}
                />
            ) : null}
        </>
    )
}
