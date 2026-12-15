// Ordering + time labels for the entries on the daily Log view.

export type Timestamped = { block_id: number; created_at?: string | null }

/**
 * Chronological order: first logged at the top, most recent at the bottom.
 * Entries with a created_at timestamp sort by it; older entries saved before
 * timestamps existed have none, so they keep their insertion order (block id)
 * and come first — they were necessarily logged before any timestamped entry.
 */
export function compareLogged(a: Timestamped, b: Timestamped): number {
  const ta = parseLoggedAt(a.created_at)
  const tb = parseLoggedAt(b.created_at)
  if (ta == null && tb != null) return -1
  if (ta != null && tb == null) return 1
  if (ta != null && tb != null && ta !== tb) return ta - tb
  return a.block_id - b.block_id
}

/** SQLite datetime('now') gives "YYYY-MM-DD HH:MM:SS" in UTC; ISO strings also accepted. */
export function parseLoggedAt(s: string | null | undefined): number | null {
  if (!s) return null
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(s) ? s.replace(' ', 'T') + 'Z' : s
  const t = Date.parse(iso)
  return Number.isNaN(t) ? null : t
}

/** "18:04" in the device's local time, or null when there's no timestamp. */
export function loggedTimeLabel(s: string | null | undefined): string | null {
  const t = parseLoggedAt(s)
  if (t == null) return null
  const d = new Date(t)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
