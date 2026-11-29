import { describe, expect, it } from 'vitest'

import type { Account } from '../../lib/runtime/core.types'

import { accountDetail, accountName, sortAccounts } from './accounts'

const account = (overrides: Partial<Account>): Account => ({
    capturedAt: 0,
    id: 'a1',
    label: '',
    region: null,
    riotId: null,
    ...overrides,
})

describe('accountName', () => {
    it('prefers the label', () => {
        expect(
            accountName(account({ label: 'Main', riotId: 'Faker#KR1' }))
        ).toBe('Main')
    })

    it('falls back to the Riot ID, then a placeholder', () => {
        expect(accountName(account({ label: '  ', riotId: 'Faker#KR1' }))).toBe(
            'Faker#KR1'
        )
        expect(accountName(account({}))).toBe('Unnamed account')
    })
})

describe('accountDetail', () => {
    it('shows the Riot ID only when the label hides it', () => {
        expect(
            accountDetail(
                account({ label: 'Main', region: 'KR', riotId: 'Faker#KR1' })
            )
        ).toBe('Faker#KR1 · KR')
        expect(
            accountDetail(account({ region: 'KR', riotId: 'Faker#KR1' }))
        ).toBe('KR')
        expect(accountDetail(account({}))).toBe('')
    })
})

describe('sortAccounts', () => {
    it('sorts by display name, ignoring case, without mutating', () => {
        const input = [
            account({ id: '1', label: 'smurf' }),
            account({ id: '2', riotId: 'Alpha#EUW' }),
        ]
        expect(sortAccounts(input).map(item => item.id)).toEqual(['2', '1'])
        expect(input[0]?.id).toBe('1')
    })
})
