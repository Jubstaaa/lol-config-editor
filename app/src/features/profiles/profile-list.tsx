import { X } from 'lucide-react'
import { useState } from 'react'

import type { Profile } from '@/lib/runtime/core.types'

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

interface ProfileListProps {
    active: string
    busy: boolean
    onDelete: (name: string) => void
    onLoad: (name: string) => void
    profiles: Profile[]
}

export default function ProfileList({
    active,
    busy,
    onDelete,
    onLoad,
    profiles,
}: ProfileListProps) {
    const [pending, setPending] = useState<null | Profile>(null)

    if (profiles.length === 0) {
        return (
            <p className="px-1 py-3 text-[11px] text-gold-500">
                No saved profiles yet.
            </p>
        )
    }

    return (
        <>
            <ul className="divide-y divide-gold-600/15 border border-gold-600/25">
                {profiles.map(profile => (
                    <li key={profile.name} className="flex items-center">
                        <button
                            className={`min-w-0 flex-1 truncate px-2.5 py-2 text-left hover:bg-ink-700/60 disabled:opacity-50 ${
                                profile.name === active
                                    ? 'text-gold-400'
                                    : 'text-gold-300/85'
                            }`}
                            disabled={busy}
                            type="button"
                            onClick={() => {
                                onLoad(profile.name)
                            }}>
                            {profile.name}
                        </button>
                        <Button
                            aria-label={`Delete ${profile.name}`}
                            className="px-2.5 hover:text-danger-400"
                            disabled={busy}
                            size="icon"
                            type="button"
                            variant="ghost"
                            onClick={() => {
                                setPending(profile)
                            }}>
                            <X className="size-3.5" />
                        </Button>
                    </li>
                ))}
            </ul>

            <AlertDialog
                open={pending !== null}
                onOpenChange={open => {
                    if (!open) {
                        setPending(null)
                    }
                }}>
                <AlertDialogContent className="block rounded-none border border-gold-600/50 bg-ink-800 p-5 text-[13px] ring-0 data-[size=default]:max-w-sm">
                    <AlertDialogTitle className="text-sm font-normal text-gold-300">
                        Delete the profile{' '}
                        <b className="text-gold-400">{pending?.name}</b>?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="mt-1 text-[11px] text-gold-500">
                        This removes the saved copy. It does not change League.
                    </AlertDialogDescription>
                    <div className="mt-4 flex justify-end gap-2">
                        <AlertDialogCancel variant="secondary">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            onClick={() => {
                                if (pending) {
                                    onDelete(pending.name)
                                }
                            }}>
                            Delete
                        </AlertDialogAction>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
