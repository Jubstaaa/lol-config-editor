interface NoSettingsProps {
    busy: boolean
    onPick: () => void
    ready: boolean
}

export default function NoSettings({ busy, onPick, ready }: NoSettingsProps) {
    return (
        <main className="grid h-full place-items-center p-8 text-center">
            <div className="max-w-md space-y-4">
                <h1 className="text-lg font-semibold text-gold-400">
                    LoL Config Editor
                </h1>
                <p className="text-gold-500">
                    {ready
                        ? 'No League settings found on this machine. Point the app at your League of Legends folder.'
                        : 'Looking for your League of Legends folder…'}
                </p>
                <button
                    className="border border-gold-600/50 px-4 py-2 text-gold-300 hover:border-gold-400 disabled:opacity-50"
                    disabled={busy}
                    onClick={onPick}
                    type="button">
                    Choose the folder
                </button>
                <p className="text-[11px] text-gold-500">
                    League writes its settings only after you have played at
                    least one game.
                </p>
            </div>
        </main>
    )
}
