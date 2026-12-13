// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useBusyGuard } from './use-busy-guard'

vi.mock('sonner', () => ({
    toast: Object.assign(vi.fn(), {
        dismiss: vi.fn(),
        error: vi.fn(),
        loading: vi.fn(),
        success: vi.fn(),
    }),
}))

describe('the busy guard', () => {
    it('refuses a second action while the first is running', async () => {
        const view = renderHook(() => useBusyGuard())

        let finish = () => {}

        const first = vi.fn(
            () =>
                new Promise<void>(resolve => {
                    finish = resolve
                })
        )
        const second = vi.fn(() => Promise.resolve())

        let accepted: boolean[] = []

        act(() => {
            accepted = [
                view.result.current.guard(first),
                view.result.current.guard(second),
            ]
        })

        expect(accepted).toEqual([true, false])
        expect(second).not.toHaveBeenCalled()

        act(() => {
            finish()
        })
        await waitFor(() => {
            expect(view.result.current.busy).toBe(false)
        })
        expect(view.result.current.guard(second)).toBe(true)
    })
})
