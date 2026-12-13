import type {
    ConfigFile,
    ConfigSection,
    PersistedSettings,
    SettingEdit,
    SettingRef,
} from './settings.types'

export const refsEqual = (a: SettingRef, b: SettingRef): boolean =>
    a.file === b.file && a.section === b.section && a.key === b.key

export const refKey = (ref: SettingRef): string =>
    `${ref.file}/${ref.section}/${ref.key}`

export const readSetting = (
    config: PersistedSettings,
    ref: SettingRef
): string | undefined =>
    config.files
        .find(file => file.name === ref.file)
        ?.sections.find(section => section.name === ref.section)
        ?.settings.find(setting => setting.name === ref.key)?.value

export const readSettingOr = (
    config: PersistedSettings,
    ref: SettingRef,
    fallback: string
): string => readSetting(config, ref) ?? fallback

const withSetting = (
    section: ConfigSection,
    key: string,
    value: string
): ConfigSection => {
    const found = section.settings.find(setting => setting.name === key)

    if (!found) {
        return {
            ...section,
            settings: [...section.settings, { name: key, value }],
        }
    }

    if (found.value === value) {
        return section
    }

    return {
        ...section,
        settings: section.settings.map(setting =>
            setting === found ? { name: key, value } : setting
        ),
    }
}

const withSection = (
    file: ConfigFile,
    ref: SettingRef,
    value: string
): ConfigFile => {
    const found = file.sections.find(section => section.name === ref.section)

    if (!found) {
        return {
            ...file,
            sections: [
                ...file.sections,
                { name: ref.section, settings: [{ name: ref.key, value }] },
            ],
        }
    }

    const section = withSetting(found, ref.key, value)

    if (section === found) {
        return file
    }

    return {
        ...file,
        sections: file.sections.map(item => (item === found ? section : item)),
    }
}

export const writeSetting = (
    config: PersistedSettings,
    ref: SettingRef,
    value: string
): PersistedSettings => {
    const found = config.files.find(file => file.name === ref.file)

    if (!found) {
        const section: ConfigSection = {
            name: ref.section,
            settings: [{ name: ref.key, value }],
        }

        return {
            ...config,
            files: [...config.files, { name: ref.file, sections: [section] }],
        }
    }

    const file = withSection(found, ref, value)

    if (file === found) {
        return config
    }

    return {
        ...config,
        files: config.files.map(item => (item === found ? file : item)),
    }
}

export const writeSettings = (
    config: PersistedSettings,
    edits: SettingEdit[]
): PersistedSettings =>
    edits.reduce(
        (next, edit) => writeSetting(next, edit.ref, edit.value),
        config
    )

export const allSettings = (
    config: PersistedSettings
): { ref: SettingRef; value: string }[] =>
    config.files.flatMap(file =>
        file.sections.flatMap(section =>
            section.settings.map(setting => ({
                ref: {
                    file: file.name,
                    key: setting.name,
                    section: section.name,
                },
                value: setting.value,
            }))
        )
    )
