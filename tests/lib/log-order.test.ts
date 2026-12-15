import { describe, it, expect } from 'vitest'
import { compareLogged, parseLoggedAt, loggedTimeLabel } from '@/lib/log-order'

describe('compareLogged', () => {
  it('sorts by created_at ascending, not by block id', () => {
    const entries = [
      { block_id: 1, created_at: '2026-12-15 18:30:00' },
      { block_id: 2, created_at: '2026-12-15 18:04:00' },
      { block_id: 3, created_at: '2026-12-15 18:10:00' },
    ]
    expect([...entries].sort(compareLogged).map(e => e.block_id)).toEqual([2, 3, 1])
  })

  it('keeps insertion order for old entries without a timestamp, before timestamped ones', () => {
    const entries = [
      { block_id: 9, created_at: '2026-12-15 08:00:00' },
      { block_id: 5, created_at: null },
      { block_id: 3 },
    ]
    expect([...entries].sort(compareLogged).map(e => e.block_id)).toEqual([3, 5, 9])
  })

  it('falls back to block id when timestamps tie', () => {
    const entries = [
      { block_id: 7, created_at: '2026-12-15 08:00:00' },
      { block_id: 6, created_at: '2026-12-15 08:00:00' },
    ]
    expect([...entries].sort(compareLogged).map(e => e.block_id)).toEqual([6, 7])
  })
})

describe('parseLoggedAt / loggedTimeLabel', () => {
  it('treats SQLite datetimes as UTC', () => {
    expect(parseLoggedAt('2026-12-15 18:04:00')).toBe(Date.UTC(2026, 11, 15, 18, 4, 0))
  })

  it('returns null for missing or bad values', () => {
    expect(parseLoggedAt(null)).toBeNull()
    expect(parseLoggedAt('nope')).toBeNull()
    expect(loggedTimeLabel(undefined)).toBeNull()
  })

  it('formats as HH:MM local time', () => {
    expect(loggedTimeLabel('2026-12-15 18:04:00')).toMatch(/^\d{2}:\d{2}$/)
  })
})
