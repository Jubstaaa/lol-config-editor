export interface Account {
    capturedAt: number
    id: string
    label: string
    region: null | string
    riotId: null | string
}

export interface AccountEdit {
    id: string
    label: string
    region: null | string
}

export interface AccountStore {
    accounts: Account[]
    activeId: null | string
    launchLeague: boolean
}

export interface Located {
    locked: boolean
    path: string
}

export interface Profile {
    name: string
    path: string
}

export type SessionStorage = 'plain' | 'refused' | 'sealed'

export interface Switched {
    account: Account
    signedIn: boolean
}
