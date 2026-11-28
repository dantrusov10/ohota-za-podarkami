import { dayIndex } from '../lib/dates'
import type { GameState } from './types'

export type MinigameId =
  | 'decorate-tree'
  | 'simon'
  | 'shell'
  | 'trace'
  | 'word'
  | 'snow-shoot'
  | 'rhythm'
  | 'ice-path'

export const MINIGAME_META: Record<
  MinigameId,
  { title: string; blurb: string }
> = {
  'decorate-tree': {
    title: 'Укрась ёлочку',
    blurb: 'Поставь игрушки в слоты и убери лишнюю',
  },
  simon: {
    title: 'Гирлянда',
    blurb: 'Повтори последовательность огоньков',
  },
  shell: {
    title: 'Найди шарик',
    blurb: 'Угадай, под каким колпаком подарок',
  },
  trace: {
    title: 'Снежный след',
    blurb: 'Проведи пальцем по контуру снежинки',
  },
  word: {
    title: 'Собери слово',
    blurb: 'Собери тёплое слово без лишних букв',
  },
  'snow-shoot': {
    title: 'Снежный тир',
    blurb: 'Поймай золотые снежки, угольки не трогай',
  },
  rhythm: {
    title: 'Ритм колокольчиков',
    blurb: 'Повтори ритм тапами',
  },
  'ice-path': {
    title: 'Ледяной путь',
    blurb: 'Дойди до подарка, минуя трещины',
  },
}

/** Fixed rotation: day of season 1..28 → game (no back-to-back same type in calendar) */
const ROTATION: MinigameId[] = [
  'decorate-tree', // 1
  'simon', // 2
  'shell', // 3
  'trace', // 4
  'word', // 5
  'snow-shoot', // 6
  'rhythm', // 7
  'ice-path', // 8
  'decorate-tree', // 9
  'simon', // 10
  'shell', // 11
  'trace', // 12
  'word', // 13
  'snow-shoot', // 14
  'rhythm', // 15
  'ice-path', // 16
  'decorate-tree', // 17
  'simon', // 18
  'shell', // 19
  'trace', // 20
  'word', // 21
  'snow-shoot', // 22
  'rhythm', // 23
  'ice-path', // 24
  'decorate-tree', // 25
  'simon', // 26
  'shell', // 27
  'trace', // 28
]

export function getMinigameIdForDate(
  state: GameState,
  today: string,
): MinigameId {
  const idx = dayIndex(today, state.config.startDate)
  const i = Math.min(Math.max(idx, 1), 28) - 1
  return ROTATION[i]
}

export function isFestiveShortDay(today: string): boolean {
  return today.endsWith('01-01') || today.endsWith('01-08')
}

export function hasPassedMinigame(state: GameState, today: string): boolean {
  return Boolean(state.minigamePassed?.[today])
}

export function passMinigame(state: GameState, today: string, id: MinigameId): GameState {
  return {
    ...state,
    minigamePassed: {
      ...(state.minigamePassed ?? {}),
      [today]: true,
    },
    events: [
      ...state.events,
      {
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        at: new Date().toISOString(),
        type: 'minigame',
        details: `passed ${id} on ${today}`,
      },
    ],
  }
}

export function resetMinigameForDate(state: GameState, today: string): GameState {
  const next = { ...(state.minigamePassed ?? {}) }
  delete next[today]
  return { ...state, minigamePassed: next }
}
