import type { Profiles } from '@/hooks/use-profiles'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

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

            <Input
                aria-label="Profile name"
                onChange={pointer => {
                    profiles.rename(pointer.target.value)
                }}
                placeholder="Profile name"
                type="text"
                value={profiles.name}
            />
            <Button
                disabled={busy}
                onClick={profiles.save}
                type="button"
                variant="outline">
                Save current settings
            </Button>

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
