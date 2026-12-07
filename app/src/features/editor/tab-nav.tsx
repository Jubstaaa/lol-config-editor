import { TabsList, TabsTrigger } from '@/components/ui/tabs'

interface Tab {
    id: string
    label: string
}

export default function TabNav({ tabs }: { tabs: Tab[] }) {
    return (
        <nav
            aria-label="Settings"
            className="flex w-40 shrink-0 border-r border-gold-600/25 py-2">
            <TabsList
                className="w-full items-stretch justify-start rounded-none p-0 group-data-vertical/tabs:h-fit"
                variant="line">
                {tabs.map(item => (
                    <TabsTrigger
                        className="h-auto flex-none justify-start rounded-none border-0 border-l-2 border-transparent px-4 py-2 text-left text-[13px] font-normal text-gold-500 after:hidden hover:text-gold-300 data-active:border-gold-400 data-active:bg-ink-700 data-active:text-gold-400 group-data-[variant=line]/tabs-list:data-active:bg-ink-700"
                        key={item.id}
                        value={item.id}>
                        {item.label}
                    </TabsTrigger>
                ))}
            </TabsList>
        </nav>
    )
}
