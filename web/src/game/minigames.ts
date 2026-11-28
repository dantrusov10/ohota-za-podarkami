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
  | 'match-pairs'
  | 'stocking-sort'
  | 'find-odd'
  | 'wrap-gift'

export const MINIGAME_META: Record<
  MinigameId,
  { title: string; blurb: string; rules: string[] }
> = {
  'decorate-tree': {
    title: 'Укрась ёлочку',
    blurb: 'Поставь игрушки в слоты и убери лишнюю',
    rules: [
      'Выбери игрушку снизу, затем нажми на такой же контур на ёлке.',
      'Лишнюю игрушку выброси в корзину.',
      'Все слоты + убранный мусор = победа.',
    ],
  },
  simon: {
    title: 'Гирлянда',
    blurb: 'Повтори последовательность огоньков',
    rules: [
      'Сначала гирлянда покажет последовательность — только смотри.',
      'Потом повтори те же цвета в том же порядке.',
      'Одна ошибка — раунд сначала.',
    ],
  },
  shell: {
    title: 'Найди шарик',
    blurb: 'Следи за колпаками и найди шарик',
    rules: [
      'Шарик покажут под одним колпаком.',
      'Колпаки одинаковые — следи за 3D-перемещениями.',
      'После перемешивания нажми на нужный.',
    ],
  },
  trace: {
    title: 'Снежный след',
    blurb: 'Обведи лучи снежинки по порядку, не съезжая',
    rules: [
      'Жёлтый луч — текущий: обведи его от центра.',
      'Лучи идут по порядку; тонкая линия.',
      'Если сильно съедешь с контура — раунд сначала. Нужно 96%.',
    ],
  },
  word: {
    title: 'Собери слово',
    blurb: 'Собери тёплое слово без лишних букв',
    rules: [
      'Собирай буквы по порядку слева направо.',
      'В наборе есть лишние буквы-ловушки.',
      'Три ошибки подряд — слово сначала.',
    ],
  },
  'snow-shoot': {
    title: 'Снежный тир',
    blurb: 'Поймай золотые снежки, угольки не трогай',
    rules: [
      'Лови золотые ✦ — их нужно нужное число.',
      'Обычные ❄ можно не трогать.',
      'Уголь ● — сразу проигрыш.',
    ],
  },
  rhythm: {
    title: 'Ритм колокольчиков',
    blurb: 'Повтори ритм тапами',
    rules: [
      'Музыка приглушится — слушай колокольчики.',
      'Запомни паузы между ударами.',
      'Повтори тот же ритм тапами по кнопке.',
    ],
  },
  'ice-path': {
    title: 'Ледяной путь',
    blurb: 'Дойди до подарка, минуя трещины',
    rules: [
      'Ходи только на соседнюю клетку.',
      'Трещины ✕ мигают — на них нельзя.',
      'Дойди до подарка 🎁.',
    ],
  },
  'match-pairs': {
    title: 'Парные игрушки',
    blurb: 'Найди все пары ёлочных украшений',
    rules: [
      'Открывай по две карточки за ход.',
      'Совпали — пара остаётся открытой.',
      'Найди все пары.',
    ],
  },
  'stocking-sort': {
    title: 'Носочки',
    blurb: 'Разложи подарки по носочкам нужного цвета',
    rules: [
      'Снизу — подарки, сверху — носочки.',
      'Каждый подарок кладётся в носочек своего цвета.',
      'Ошибка слегка штрафует — три ошибки = сначала.',
    ],
  },
  'find-odd': {
    title: 'Лишняя игрушка',
    blurb: 'Все зелёные — найди едва заметное отличие',
    rules: [
      'Все шары одного цвета.',
      'У одного крошечный признак: блик, наклон, трещина, колпачок, размер.',
      'Две попытки.',
    ],
  },
  'wrap-gift': {
    title: 'Упакуй подарок',
    blurb: 'Останови ленту точно на призрачном угле',
    rules: [
      'Бледная лента — цель.',
      'Живая лента крутится — жми «Стоп!» когда совпадут.',
      'Допуск узкий: промах = сначала.',
    ],
  },
}

/** 12 типов на 28 дней — меньше повторов подряд */
const ROTATION: MinigameId[] = [
  'decorate-tree', // 1
  'simon', // 2
  'shell', // 3
  'trace', // 4
  'word', // 5
  'snow-shoot', // 6
  'rhythm', // 7
  'ice-path', // 8
  'match-pairs', // 9
  'stocking-sort', // 10
  'find-odd', // 11
  'wrap-gift', // 12
  'decorate-tree', // 13
  'shell', // 14
  'simon', // 15
  'snow-shoot', // 16
  'trace', // 17
  'match-pairs', // 18
  'rhythm', // 19
  'word', // 20
  'ice-path', // 21
  'find-odd', // 22
  'stocking-sort', // 23
  'wrap-gift', // 24
  'shell', // 25
  'simon', // 26
  'snow-shoot', // 27
  'decorate-tree', // 28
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
