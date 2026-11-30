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
  | 'bell-count'
  | 'sled-dodge'
  | 'snowman-build'
  | 'lights-tap'
  | 'gift-stack'
  | 'wreath-turn'

export const MINIGAME_META: Record<
  MinigameId,
  { title: string; blurb: string; rules: string[] }
> = {
  'decorate-tree': {
    title: 'Укрась ёлочку',
    blurb: 'Повесь игрушки на крючки и убери уголь',
    rules: [
      'Выбери украшение снизу, затем нажми на крючок на ёлке.',
      'Уголь в ёлку нельзя — отправь его «В коробку».',
      'Все крючки заняты + уголь убран = победа.',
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
      'После перемешивания нажми на нужный — колпак откроется.',
    ],
  },
  trace: {
    title: 'Снежный след',
    blurb: 'Обведи лучи и узоры снежинки',
    rules: [
      'Жёлтый луч — текущий: веди пальцем по лучу и веточкам.',
      'Виден след пальца; сильно съедешь — сначала.',
      'Нужно покрыть узор примерно на 92%.',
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
    blurb: 'Поймай золотые снежки за 20 секунд',
    rules: [
      'Лови золотые ✦ — нужно 5 штук (на праздник 4).',
      'Обычные ❄ можно не трогать.',
      'Уголь ● — сразу проигрыш. Времени 20 секунд.',
    ],
  },
  rhythm: {
    title: 'Ритм колокольчиков',
    blurb: 'Повтори ритм тапами',
    rules: [
      'Фоновая музыка выключится — слушай только колокольчики.',
      'Запомни паузы между ударами.',
      'Повтори тот же ритм тапами по кнопке.',
    ],
  },
  'ice-path': {
    title: 'Ледяной путь',
    blurb: 'Большой лабиринт: стены и трещины',
    rules: [
      'Ходи только на соседнюю клетку.',
      'Стены ▓ непроходимы; трещины ✕ мигают — на них нельзя.',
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
    blurb: 'Разложи подарки по носкам, чужой — в отбой',
    rules: [
      'Цвет коробки = цвет носка; цвет ленты — доп. подсказка.',
      'Один чужой подарок положи в «Чужой → сюда».',
      'Три ошибки = сначала.',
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
    blurb: 'Бумага, лента и бант — три шага',
    rules: [
      'Выбери бумагу по образцу заказа.',
      'Останови крутящуюся ленту точно на призрачной.',
      'Поставь бант на светящуюся метку.',
    ],
  },
  'bell-count': {
    title: 'Счёт колокольчиков',
    blurb: 'Сосчитай, сколько раз звякнуло',
    rules: [
      'Музыка стихнет — слушай удары.',
      'Выбери правильное число.',
      'Ошибка — сначала.',
    ],
  },
  'sled-dodge': {
    title: 'Саночный спуск',
    blurb: 'Уворачивайся от ёлок 15 секунд',
    rules: [
      'Тапай влево/вправо, чтобы сместить сани.',
      'Столкновение с ёлкой — проигрыш.',
      'Продержись до конца таймера.',
    ],
  },
  'snowman-build': {
    title: 'Собери снеговика',
    blurb: 'Сложи части снизу вверх по порядку',
    rules: [
      'Снизу — большой ком, потом средний, голова, ведро.',
      'Жми части в правильном порядке.',
      'Ошибка — сначала.',
    ],
  },
  'lights-tap': {
    title: 'Огоньки по порядку',
    blurb: 'Зажги лампочки от 1 до N',
    rules: [
      'На лампах числа — жми строго по возрастанию.',
      'Есть пустые лампы-ловушки без числа.',
      'Ошибка — сначала.',
    ],
  },
  'gift-stack': {
    title: 'Башня подарков',
    blurb: 'Сложи коробки от большой к маленькой',
    rules: [
      'Снизу самая большая, сверху самая маленькая.',
      'Тапай коробки в нужном порядке.',
      'Ошибка — сначала.',
    ],
  },
  'wreath-turn': {
    title: 'Новогодний венок',
    blurb: 'Поверни сегменты, пока узор не сойдётся',
    rules: [
      'Тап по сегменту поворачивает его на 90°.',
      'Все сегменты должны смотреть «наружу» одинаково.',
      'Когда венок собран — победа.',
    ],
  },
}

/**
 * 18 уникальных типов на 28 дней сезона.
 * Повторы только ближе к концу и не подряд.
 */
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
  'bell-count', // 13
  'sled-dodge', // 14
  'snowman-build', // 15
  'lights-tap', // 16
  'gift-stack', // 17
  'wreath-turn', // 18
  'decorate-tree', // 19
  'shell', // 20
  'snow-shoot', // 21
  'ice-path', // 22
  'rhythm', // 23
  'trace', // 24
  'wrap-gift', // 25
  'match-pairs', // 26
  'sled-dodge', // 27
  'bell-count', // 28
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
