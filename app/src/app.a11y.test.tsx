import { clearMocks, mockIPC } from '@tauri-apps/api/mocks'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
// @vitest-environment jsdom
import axe from 'axe-core'
import { configMocks, mockResizeObserver } from 'jsdom-testing-mocks'
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest'

import fixture from '../test/fixtures/persisted-settings.fixture.json'
import App from './app'
import { TABS } from './lib/catalog/catalog'

configMocks({ afterAll, afterEach })
mockResizeObserver()

const replies: Record<string, unknown> = {
    'find_config': {
        locked: false,
        path: '/League of Legends/Config/PersistedSettings.json',
    },
    'list_accounts': { accounts: [], activeId: null, launchLeague: false },
    'list_profiles': [{ name: 'ranked', path: '/profiles/ranked.json' }],
    'plugin:updater|check': null,
    'read_config': fixture,
}

const audit = async () => {
    const result = await axe.run(document.body, {
        rules: { 'color-contrast': { enabled: false } },
    })

    return result.violations.map(
        violation =>
            `${violation.id}: ${violation.nodes.map(node => node.target).join(' | ')}`
    )
}

beforeEach(() =>
    mockIPC(command => replies[command], { shouldMockEvents: true })
)

afterEach(async () => {
    cleanup()

    await new Promise(resolve => setTimeout(resolve))
    clearMocks()
})

describe('the editor, for assistive technology', () => {
    it('has no axe violations on the hotkeys tab', async () => {
        render(<App />)
        await screen.findByRole('button', { name: 'Apply to League' })

        expect(await audit()).toEqual([])
    })

    it('has no axe violations on any settings tab', async () => {
        render(<App />)
        await screen.findByRole('button', { name: 'Apply to League' })

        for (const tab of TABS) {
            fireEvent.mouseDown(screen.getByRole('tab', { name: tab.label }))
            expect(
                screen
                    .getByRole('tab', { name: tab.label })
                    .getAttribute('aria-selected')
            ).toBe('true')
            expect(await audit(), tab.label).toEqual([])
        }
    }, 30_000)

    it('names the profile field and exposes the lock state', async () => {
        render(<App />)
        await screen.findByRole('button', { name: 'Apply to League' })

        expect(
            screen.getByRole('textbox', { name: 'Profile name' })
        ).toBeTruthy()
        expect(
            screen
                .getByRole('button', { name: 'Unlocked' })
                .getAttribute('aria-pressed')
        ).toBe('false')
    })
})
