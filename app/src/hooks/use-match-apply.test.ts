// @vitest-environment jsdom
import { clearMocks, mockIPC } from '@tauri-apps/api/mocks'
import { act, renderHook, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { PersistedSettings } from '../lib/settings/settings.types'

import { useBusyGuard } from './use-busy-guard'
import { useMatchApply } from './use-match-apply'

vi.mock('sonner', () => ({
    toast: Object.assign(vi.fn(), {
        dismiss: vi.fn(),
        error: vi.fn(),
        info: vi.fn(),
        loading: vi.fn(),
        success: vi.fn(),
    }),
}))

const settings: PersistedSettings = { description: '', files: [] }

const setup = (replies: Record<string, unknown>) => {
    const calls: string[] = []

    mockIPC(command => {
        calls.push(command)

        return replies[command]
    })
    const markLocked = vi.fn()
    const view = renderHook(() => {
        const { busy, guard } = useBusyGuard()
        const match = useMatchApply({ config: settings, guard, markLocked })

        return { busy, match }
    })

    return { calls, markLocked, view }
}

afterEach(() => {
    clearMocks()
})

describe('applying settings', () => {
    it('writes straight away when no match is running', async () => {
        const { calls, markLocked, view } = setup({
            apply_config: true,
            in_match: false,
        })

        act(() => {
            view.result.current.match.apply()
        })

        await waitFor(() => {
            expect(markLocked).toHaveBeenCalledWith(true)
        })
        expect(calls).toEqual(['in_match', 'apply_config'])
        expect(view.result.current.match.dialogOpen).toBe(false)
    })

    it('asks what to do instead of writing during a match', async () => {
        const { calls, markLocked, view } = setup({ in_match: true })

        act(() => {
            view.result.current.match.apply()
        })

        await waitFor(() => {
            expect(view.result.current.match.dialogOpen).toBe(true)
        })
        expect(calls).toEqual(['in_match'])
        expect(markLocked).not.toHaveBeenCalled()
    })

    it('closes the dialog and reconnects when asked to rejoin', async () => {
        const { calls, markLocked, view } = setup({
            apply_and_reconnect: false,
            in_match: true,
        })

        act(() => {
            view.result.current.match.apply()
        })
        await waitFor(() => {
            expect(view.result.current.match.dialogOpen).toBe(true)
        })

        act(() => {
            view.result.current.match.applyAndRejoin()
        })

        await waitFor(() => {
            expect(markLocked).toHaveBeenCalledWith(false)
        })
        expect(calls).toContain('apply_and_reconnect')
        expect(view.result.current.match.dialogOpen).toBe(false)
    })

    it('reports a failure and clears busy again', async () => {
        const { view } = setup({})

        mockIPC(() => {
            throw new Error('nope')
        })

        act(() => {
            view.result.current.match.apply()
        })

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('nope', expect.anything())
        })
        expect(view.result.current.busy).toBe(false)
    })
})
