export interface ConfigFile {
    name: string
    sections: ConfigSection[]
}

export interface ConfigSection {
    name: string
    settings: Setting[]
}

export interface PersistedSettings {
    description?: string
    files: ConfigFile[]
}

export interface SettingEdit {
    ref: SettingRef
    value: string
}

export interface SettingRef {
    file: string
    key: string
    section: string
}

interface Setting {
    name: string
    value: string
}
