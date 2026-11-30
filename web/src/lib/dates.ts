import { END_DATE, START_DATE } from '../game/seed'

/** Calendar date YYYY-MM-DD in Europe/Moscow */
export function moscowDate(d = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Moscow',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

export function isValidISODate(iso: string | null | undefined): iso is string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const [y, m, d] = iso.split('-').map(Number)
  if (m < 1 || m > 12 || d < 1 || d > 31) return false
  const dt = new Date(y, m - 1, d)
  if (Number.isNaN(dt.getTime())) return false
  // Отсекаем JS-rollover вроде 2026-02-31 → 2 марта
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

export function parseISODate(iso: string): Date {
  if (!isValidISODate(iso)) return new Date(NaN)
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Сдвиг календарной даты на N дней (локальная дата без TZ-сюрпризов) */
export function shiftISODate(iso: string, days: number): string {
  const d = parseISODate(iso)
  if (Number.isNaN(d.getTime())) return iso
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatRuDate(iso: string): string {
  if (!isValidISODate(iso)) return iso || '—'
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
  }).format(parseISODate(iso))
}

export function formatRuDateFull(iso: string): string {
  if (!isValidISODate(iso)) return iso || '—'
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseISODate(iso))
}

export function daysInclusive(start: string, end: string): number {
  const a = parseISODate(start).getTime()
  const b = parseISODate(end).getTime()
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.floor((b - a) / 86400000) + 1
}

export function dayIndex(today = moscowDate(), start = START_DATE): number {
  const a = parseISODate(today).getTime()
  const b = parseISODate(start).getTime()
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.floor((a - b) / 86400000) + 1
}

export function totalDays(start = START_DATE, end = END_DATE): number {
  return daysInclusive(start, end)
}

export function isInSeason(today = moscowDate(), start = START_DATE, end = END_DATE): boolean {
  return isValidISODate(today) && today >= start && today <= end
}

export function isBeforeStart(today = moscowDate(), start = START_DATE): boolean {
  return isValidISODate(today) && today < start
}

export function isAfterEnd(today = moscowDate(), end = END_DATE): boolean {
  return isValidISODate(today) && today > end
}

export function compareDate(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}
