// @vitest-environment jsdom
import { clearMocks, mockIPC } from '@tauri-apps/api/mocks'
import { act, renderHook, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useErrorReports } from './use-error-reports'

vi.mock('sonner', () => ({
    toast: Object.assign(vi.fn(), { error: vi.fn() }),
}))

afterEach(() => {
    clearMocks()
    vi.clearAllMocks()
})

describe('the error reports switch', () => {
    it('starts from the saved choice and saves the flipped one', async () => {
        const saved: unknown[] = []

        mockIPC((command, args) => {
            if (command === 'error_reports') {
                return false
            }

            if (command === 'set_error_reports') {
                saved.push(args)
            }

            return null
        })
        const view = renderHook(() => useErrorReports())

        await waitFor(() => {
            expect(view.result.current.on).toBe(false)
        })
        act(() => {
            view.result.current.toggle()
        })

        await waitFor(() => {
            expect(view.result.current.on).toBe(true)
        })
        expect(saved).toEqual([{ on: true }])
        expect(toast).toHaveBeenCalledWith(
            'Error reports turn on the next time the app opens'
        )
    })

    it('keeps the old choice and says why when saving fails', async () => {
        mockIPC(command => {
            if (command === 'error_reports') {
                return false
            }

            throw new Error('could not write the settings')
        })
        const view = renderHook(() => useErrorReports())

        act(() => {
            view.result.current.toggle()
        })

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith(
                'could not write the settings'
            )
        })
        expect(view.result.current.on).toBe(false)
    })
})
