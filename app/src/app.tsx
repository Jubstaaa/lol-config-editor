import { useMemo, useState } from 'react'
import { Toaster } from 'sonner'

import { Tabs, TabsContent } from '@/components/ui/tabs'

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

    if (!file.config) {
        return (
            <>
                <NoSettings busy={busy} ready={ready} onPick={pickFolder} />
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

                <Tabs
                    className="min-h-0 flex-1 gap-0"
                    orientation="vertical"
                    value={tab}
                    onValueChange={setTab}>
                    <TabNav tabs={tabs} />

                    <main className="min-w-0 flex-1 overflow-y-auto p-5">
                        <TabsContent
                            className="text-[13px]"
                            value={HOTKEYS_TAB}>
                            <HotkeysPanel />
                        </TabsContent>
                        {TABS.map(item => (
                            <TabsContent
                                key={item.id}
                                className="text-[13px]"
                                value={item.id}>
                                <SettingsEditor tab={item} />
                            </TabsContent>
                        ))}
                    </main>

                    <ProfilePanel busy={busy} profiles={profiles} />
                </Tabs>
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
