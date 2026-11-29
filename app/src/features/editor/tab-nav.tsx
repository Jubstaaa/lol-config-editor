interface Tab {
    id: string
    label: string
}

interface TabNavProps {
    current: string
    onSelect: (id: string) => void
    tabs: Tab[]
}

export default function TabNav({ current, onSelect, tabs }: TabNavProps) {
    return (
        <nav
            aria-label="Settings"
            className="flex w-40 shrink-0 flex-col border-r border-gold-600/25 py-2">
            {tabs.map(item => (
                <button
                    aria-current={item.id === current ? 'page' : undefined}
                    className={`px-4 py-2 text-left transition-colors ${
                        item.id === current
                            ? 'border-l-2 border-gold-400 bg-ink-700 text-gold-400'
                            : 'border-l-2 border-transparent text-gold-500 hover:text-gold-300'
                    }`}
                    key={item.id}
                    onClick={() => {
                        onSelect(item.id)
                    }}
                    type="button">
                    {item.label}
                </button>
            ))}
        </nav>
    )
}
