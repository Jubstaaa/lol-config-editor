import { useRef, useState } from 'react'

import type { Profile } from '../../lib/runtime/core.types'

import Modal from '../../components/modal'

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
    const cancel = useRef<HTMLButtonElement>(null)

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
                    <li className="flex items-center" key={profile.name}>
                        <button
                            className={`min-w-0 flex-1 truncate px-2.5 py-2 text-left hover:bg-ink-700/60 disabled:opacity-50 ${
                                profile.name === active
                                    ? 'text-gold-400'
                                    : 'text-gold-300/85'
                            }`}
                            disabled={busy}
                            onClick={() => {
                                onLoad(profile.name)
                            }}
                            type="button">
                            {profile.name}
                        </button>
                        <button
                            aria-label={`Delete ${profile.name}`}
                            className="px-2.5 py-2 text-gold-500 hover:text-danger-400 disabled:opacity-50"
                            disabled={busy}
                            onClick={() => {
                                setPending(profile)
                            }}
                            type="button">
                            ✕
                        </button>
                    </li>
                ))}
            </ul>

            {pending ? (
                <Modal
                    className="w-full max-w-sm border border-gold-600/50 bg-ink-800 p-5"
                    initialFocus={cancel}
                    onClose={() => {
                        setPending(null)
                    }}>
                    <Modal.Title className="text-sm text-gold-300">
                        Delete the profile{' '}
                        <b className="text-gold-400">{pending.name}</b>?
                    </Modal.Title>
                    <Modal.Description className="mt-1 text-[11px] text-gold-500">
                        This removes the saved copy. It does not change League.
                    </Modal.Description>
                    <div className="mt-4 flex justify-end gap-2">
                        <button
                            className="border border-gold-600/30 px-3 py-1.5 text-xs text-gold-500 hover:border-gold-500"
                            onClick={() => {
                                setPending(null)
                            }}
                            ref={cancel}
                            type="button">
                            Cancel
                        </button>
                        <button
                            className="border border-danger-400/60 px-3 py-1.5 text-xs text-danger-400 hover:bg-danger-400/10"
                            onClick={() => {
                                onDelete(pending.name)
                                setPending(null)
                            }}
                            type="button">
                            Delete
                        </button>
                    </div>
                </Modal>
            ) : null}
        </>
    )
}
