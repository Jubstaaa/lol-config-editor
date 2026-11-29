import { useMemo, useState } from 'react'
import { Toaster } from 'sonner'

import AppHeader from './features/editor/app-header'
import HotkeysPanel from './features/editor/hotkeys-panel'
import NoSettings from './features/editor/no-settings'
import SettingsEditor from './features/editor/settings-editor'
import { SettingsProvider } from './features/editor/settings.context'
import TabNav from './features/editor/tab-nav'
import MatchApplyDialog from './features/match/match-apply-dialog'
import ProfilePanel from './features/profiles/profile-panel'
import { useEditorSession } from './hooks/use-editor-session'
import { useUpdateCheck } from './hooks/use-update-check'
import { TABS } from './lib/catalog/catalog'

const HOTKEYS_TAB = 'hotkeys'

export default function App() {
    const { busy, file, guard, match, pickFolder, profiles, ready } =
        useEditorSession()
    const [tab, setTab] = useState(HOTKEYS_TAB)
    useUpdateCheck()

    const tabs = useMemo(
        () => [{ id: HOTKEYS_TAB, label: 'Hotkeys' }, ...TABS],
        []
    )
    const current = TABS.find(item => item.id === tab)

    if (!file.config) {
        return (
            <>
                <NoSettings busy={busy} onPick={pickFolder} ready={ready} />
                <Toaster position="bottom-center" theme="dark" />
            </>
        )
    }

    return (
        <SettingsProvider
            value={{ bind: file.bind, set: file.set, valueOf: file.valueOf }}>
            <div className="flex h-full flex-col">
                <AppHeader
                    busy={busy}
                    guard={guard}
                    located={file.located}
                    onApply={match.apply}
                    onToggleLock={file.toggleLock}
                />

                <div className="flex min-h-0 flex-1">
                    <TabNav current={tab} onSelect={setTab} tabs={tabs} />

                    <main className="min-w-0 flex-1 overflow-y-auto p-5">
                        {current ? (
                            <SettingsEditor tab={current} />
                        ) : (
                            <HotkeysPanel />
                        )}
                    </main>

                    <ProfilePanel busy={busy} profiles={profiles} />
                </div>
            </div>

            {match.dialogOpen ? (
                <MatchApplyDialog
                    onAfterMatch={match.applyAfterMatch}
                    onCancel={match.closeDialog}
                    onReconnect={match.applyAndRejoin}
                />
            ) : null}

            <Toaster position="bottom-center" theme="dark" />
        </SettingsProvider>
    )
}
