import {
  BOARD_MISS_COUNT,
  createSeedPrizes,
  END_DATE,
  START_DATE,
} from './seed'
import { COLS, ROWS, type Cell, type GameConfig, type GameState, type Prize } from './types'
import { moscowDate } from '../lib/dates'

function uid(prefix: string): string {
  try {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  } catch {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function allCoordinates(): string[] {
  const coords: string[] = []
  for (const r of ROWS) {
    for (const c of COLS) coords.push(`${c}${r}`)
  }
  return coords
}

export function defaultConfig(pinHash = ''): GameConfig {
  return {
    title: 'Охота за подарками',
    playerName: 'Светлана',
    startDate: START_DATE,
    endDate: END_DATE,
    timezone: 'Europe/Moscow',
    adminPinHash: pinHash,
    soundEnabled: true,
    setupComplete: false,
  }
}

export function createInitialState(pinHash = ''): GameState {
  const prizes = createSeedPrizes()
  const cells = buildRandomBoard(prizes)
  return {
    version: 2,
    seasonId: undefined,
    config: defaultConfig(pinHash),
    prizes,
    cells,
    history: [],
    events: [
      {
        id: uid('evt'),
        at: new Date().toISOString(),
        type: 'init',
        details: 'Игра создана',
      },
    ],
    claimedGuarantees: [],
    extraShotsToday: {},
    minigamePassed: {},
  }
}

/** 8 major + 20 small on board, 0 misses. Guarantees stay off-board. */
export function buildRandomBoard(prizes: Prize[]): Cell[] {
  const boardPrizes = prizes.filter((p) => !p.isGuarantee)
  const expectedHits = 28 - BOARD_MISS_COUNT
  if (boardPrizes.length !== expectedHits) {
    throw new Error(`Expected ${expectedHits} board prizes, got ${boardPrizes.length}`)
  }
  const coords = allCoordinates()
  if (coords.length !== 28) throw new Error('Expected 28 cells')

  const slots: Array<{ outcome: 'hit' | 'miss'; prizeId: string | null }> = [
    ...boardPrizes.map((p) => ({ outcome: 'hit' as const, prizeId: p.id })),
    ...Array.from({ length: BOARD_MISS_COUNT }, () => ({
      outcome: 'miss' as const,
      prizeId: null,
    })),
  ]

  const shuffled = shuffle(slots)
  return coords.map((coordinate, i) => ({
    coordinate,
    outcome: shuffled[i].outcome,
    prizeId: shuffled[i].prizeId,
    isRevealed: false,
    revealedAt: null,
    revealedOnDate: null,
  }))
}

export function randomizeBoard(state: GameState): GameState {
  const cells = buildRandomBoard(state.prizes)
  return {
    ...state,
    cells,
    events: [
      ...state.events,
      {
        id: uid('evt'),
        at: new Date().toISOString(),
        type: 'randomize',
        details: 'Карта перераспределена',
      },
    ],
  }
}

export function shotsUsedOnDate(state: GameState, date: string): number {
  return state.history.filter((h) => h.date === date).length
}

export function shotsAllowedOnDate(state: GameState, date: string): number {
  // Тест-дата только подменяет «сегодня» — лимит как в бою: 1 (+ экстра из админки)
  return 1 + (state.extraShotsToday[date] ?? 0)
}

export function canShootToday(state: GameState, today = moscowDate()): boolean {
  return shootBlockReason(state, today) === null
}

/** Почему нельзя стрелять — для подсказок на поле (не путать с «выстрел использован») */
export function shootBlockReason(state: GameState, today = moscowDate()): string | null {
  const { startDate, endDate, setupComplete, debugDate } = state.config
  if (!setupComplete) return 'Сначала запусти игру в админке (PIN)'
  if (!debugDate && today < startDate) return `Сезон с ${startDate}. Включи «День 1» в админке`
  if (!debugDate && today > endDate) return 'Сезон окончен'
  if (shotsUsedOnDate(state, today) >= shotsAllowedOnDate(state, today)) {
    return 'Выстрел на сегодня уже использован'
  }
  return null
}

/**
 * НГ / ДР: любой выстрел = гарантированный подарок (без доп. тапа).
 * Содержимое клетки переносится на другую закрытую — баланс поля сохраняется.
 */
export function revealCell(state: GameState, coordinate: string, today = moscowDate()): GameState {
  const cell = state.cells.find((c) => c.coordinate === coordinate)
  if (!cell) {
    throw new Error('Клетка недоступна')
  }
  // Идемпотентно: повторный вызов (StrictMode / двойной тап) не должен валить UI
  if (cell.isRevealed) return state
  if (!canShootToday(state, today)) {
    throw new Error('Сегодня выстрел уже использован или день недоступен')
  }

  const holiday = getGuaranteeForDate(state, today)
  const isHoliday = Boolean(holiday && !state.claimedGuarantees.includes(holiday!.id))
  const now = new Date().toISOString()

  if (isHoliday && holiday) {
    const others = state.cells.filter((c) => c.coordinate !== coordinate && !c.isRevealed)
    const swapTarget =
      others.length > 0 ? others[Math.floor(Math.random() * others.length)] : null

    const cells = state.cells.map((c) => {
      if (c.coordinate === coordinate) {
        return {
          ...c,
          outcome: 'hit' as const,
          prizeId: holiday.id,
          isRevealed: true,
          revealedAt: now,
          revealedOnDate: today,
        }
      }
      if (swapTarget && c.coordinate === swapTarget.coordinate) {
        return {
          ...c,
          outcome: cell.outcome,
          prizeId: cell.prizeId,
        }
      }
      return c
    })

    return {
      ...state,
      cells,
      claimedGuarantees: [...state.claimedGuarantees, holiday.id],
      prizes: state.prizes.map((p) =>
        p.id === holiday.id ? { ...p, status: 'delivered' as const } : p,
      ),
      history: [
        ...state.history,
        {
          id: uid('hist'),
          date: today,
          coordinate,
          outcome: 'hit',
          packagingId: holiday.packagingId,
          at: now,
        },
      ],
      events: [
        ...state.events,
        {
          id: uid('evt'),
          at: now,
          type: 'guarantee',
          details: `Holiday ${today}: ${coordinate} → ${holiday.packagingId}`,
        },
      ],
    }
  }

  const prize = cell.prizeId ? state.prizes.find((p) => p.id === cell.prizeId) : null

  const cells = state.cells.map((c) =>
    c.coordinate === coordinate
      ? { ...c, isRevealed: true, revealedAt: now, revealedOnDate: today }
      : c,
  )

  const history = [
    ...state.history,
    {
      id: uid('hist'),
      date: today,
      coordinate,
      outcome: cell.outcome,
      packagingId: prize?.packagingId ?? null,
      at: now,
    },
  ]

  let prizes = state.prizes
  if (prize) {
    prizes = state.prizes.map((p) =>
      p.id === prize.id ? { ...p, status: 'delivered' as const } : p,
    )
  }

  return {
    ...state,
    cells,
    prizes,
    history,
    events: [
      ...state.events,
      {
        id: uid('evt'),
        at: now,
        type: 'reveal',
        details: `${coordinate} → ${cell.outcome}${prize ? ` (${prize.packagingId})` : ''}`,
      },
    ],
  }
}

export function claimGuarantee(state: GameState, prizeId: string, today = moscowDate()): GameState {
  const prize = state.prizes.find((p) => p.id === prizeId)
  if (!prize?.isGuarantee) throw new Error('Не гарантия')
  if (prize.guaranteeDate !== today) throw new Error('Не та дата')
  if (state.claimedGuarantees.includes(prizeId)) return state

  const now = new Date().toISOString()
  return {
    ...state,
    claimedGuarantees: [...state.claimedGuarantees, prizeId],
    prizes: state.prizes.map((p) =>
      p.id === prizeId ? { ...p, status: 'delivered' as const } : p,
    ),
    events: [
      ...state.events,
      {
        id: uid('evt'),
        at: now,
        type: 'guarantee',
        details: `${prize.packagingId} claimed`,
      },
    ],
  }
}

export function getGuaranteeForDate(state: GameState, date: string): Prize | null {
  return state.prizes.find((p) => p.isGuarantee && p.guaranteeDate === date) ?? null
}

export function grantExtraShot(state: GameState, date: string): GameState {
  return {
    ...state,
    extraShotsToday: {
      ...state.extraShotsToday,
      [date]: (state.extraShotsToday[date] ?? 0) + 1,
    },
    events: [
      ...state.events,
      {
        id: uid('evt'),
        at: new Date().toISOString(),
        type: 'override',
        details: `Extra shot for ${date}`,
      },
    ],
  }
}

/** Для тестов: отменяет последний выстрел за дату и снова закрывает клетку */
export function undoLastShotOnDate(state: GameState, date: string): GameState {
  const idx = [...state.history].map((h, i) => ({ h, i })).reverse().find(({ h }) => h.date === date)?.i
  if (idx === undefined) return state
  const entry = state.history[idx]
  const cells = state.cells.map((c) =>
    c.coordinate === entry.coordinate
      ? { ...c, isRevealed: false, revealedAt: null, revealedOnDate: null }
      : c,
  )
  let prizes = state.prizes
  if (entry.packagingId) {
    prizes = state.prizes.map((p) =>
      p.packagingId === entry.packagingId && p.status === 'delivered'
        ? { ...p, status: 'underTree' as const }
        : p,
    )
  }
  return {
    ...state,
    cells,
    prizes,
    history: state.history.filter((_, i) => i !== idx),
    events: [
      ...state.events,
      {
        id: uid('evt'),
        at: new Date().toISOString(),
        type: 'undo',
        details: `Undo ${entry.coordinate} on ${date}`,
      },
    ],
  }
}

/** Убрать все выстрелы за дату (тест: чистый день) */
export function clearShotsOnDate(state: GameState, date: string): GameState {
  let next = state
  while (next.history.some((h) => h.date === date)) {
    next = undoLastShotOnDate(next, date)
  }
  return next
}

export function markSetupComplete(state: GameState, pinHash: string): GameState {
  return {
    ...state,
    config: { ...state.config, adminPinHash: pinHash, setupComplete: true },
    events: [
      ...state.events,
      {
        id: uid('evt'),
        at: new Date().toISOString(),
        type: 'setup',
        details: 'Setup complete',
      },
    ],
  }
}

export function stats(state: GameState) {
  const revealed = state.cells.filter((c) => c.isRevealed)
  const hits = revealed.filter((c) => c.outcome === 'hit').length
  const misses = revealed.filter((c) => c.outcome === 'miss').length
  return {
    revealed: revealed.length,
    hits,
    misses,
    remaining: state.cells.length - revealed.length,
    trophies: state.history.filter((h) => h.outcome === 'hit' && h.packagingId).length,
    guarantees: state.claimedGuarantees.length,
  }
}

export function streakDays(state: GameState, today = moscowDate()): number {
  const dates = new Set(state.history.map((h) => h.date))
  let streak = 0
  let cursor = today
  // If today not shot yet, streak counts through yesterday
  if (!dates.has(today)) {
    const d = new Date(parseISO(cursor))
    d.setDate(d.getDate() - 1)
    cursor = toISO(d)
  }
  while (dates.has(cursor)) {
    streak++
    const d = new Date(parseISO(cursor))
    d.setDate(d.getDate() - 1)
    cursor = toISO(d)
  }
  return streak
}

function parseISO(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
function toISO(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
