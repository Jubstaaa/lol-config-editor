import type { Profiles } from '../../hooks/use-profiles'

import ProfileList from './profile-list'

interface ProfilePanelProps {
    busy: boolean
    profiles: Profiles
}

export default function ProfilePanel({ busy, profiles }: ProfilePanelProps) {
    return (
        <aside className="flex w-64 shrink-0 flex-col gap-3 border-l border-gold-600/25 p-4">
            <h2 className="text-[11px] font-semibold tracking-[0.18em] text-gold-400 uppercase">
                Profiles
            </h2>

            <input
                aria-label="Profile name"
                className="border border-gold-600/40 bg-ink-800 px-2.5 py-1.5 text-gold-300 placeholder:text-gold-500 focus:border-gold-400"
                onChange={pointer => {
                    profiles.rename(pointer.target.value)
                }}
                placeholder="Profile name"
                type="text"
                value={profiles.name}
            />
            <button
                className="border border-gold-600/50 px-3 py-1.5 text-xs text-gold-300 hover:border-gold-400 disabled:opacity-50"
                disabled={busy}
                onClick={profiles.save}
                type="button">
                Save current settings
            </button>

            <div className="min-h-0 flex-1 overflow-y-auto">
                <ProfileList
                    active={profiles.name}
                    busy={busy}
                    onDelete={profiles.remove}
                    onLoad={profiles.select}
                    profiles={profiles.list}
                />
            </div>
        </aside>
    )
}
