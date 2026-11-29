import type { Prize } from './types'

export const START_DATE = '2026-12-14'
export const END_DATE = '2027-01-10'
export const NY_DATE = '2027-01-01'
export const BD_DATE = '2027-01-08'

/** Баланс поля: 8 major + 13 small + 7 miss = 28; гарантии вне поля */
export const BOARD_MISS_COUNT = 7
export const BOARD_SMALL_COUNT = 13
export const BOARD_MAJOR_COUNT = 8

type SeedPrize = Omit<Prize, 'id' | 'status' | 'packagingId'>

/**
 * Намёки — короткие записки от Дана, не «стихи из генератора».
 * Без натянутой рифмы. Можно чуть неловко — так живее.
 */
export function createSeedPrizes(): Prize[] {
  const majors: SeedPrize[] = [
    {
      name: 'Lador — кондиционер для волос',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Для волос, которые я люблю трогать.\nПосле душа — особенно.',
    },
    {
      name: 'Bioderma Sensibio — крем',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Твоей коже спокойствие.\nБез «антиэйдж»-криков на этикетке.',
    },
    {
      name: 'Утюжок для волос',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Чтоб укладка занимала меньше нервов.\nИ меньше утра.',
    },
    {
      name: 'Сумка «матрёшка»',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Сумка, в которую помещается всё:\nи телефон, и хаос дня, и ты.',
    },
    {
      name: 'Сумка Sennai cross-body',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Через плечо — руки свободны.\nГородской вариант «я занята и красива».',
    },
    {
      name: 'Сумка розовая cross-body',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Розовая. Как ты просила.\nНоси, куда угодно.',
    },
    {
      name: 'Серьги Dewi «Ирисы»',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Цветок у уха.\nЧтоб даже в обычный вторник было не обычно.',
    },
    {
      name: 'Серьги KJ Kuzya с подвесками',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Чуть звенят, если повернуть голову.\nЯ уже представляю.',
    },
  ]

  const smalls: SeedPrize[] = [
    {
      name: 'Вощина натуральная для свечей (10 листов)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Скрутишь сама — будет пахнуть домом.\nИ немного мёдом.',
    },
    {
      name: 'Набор для ароматических свечей',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Весь набор, чтобы вечером\nне смотреть в потолок, а жечь уют.',
    },
    {
      name: 'Ёлочные шары под раскраску (4 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Белые шары — холст.\nРаскрась, как захочешь. Хоть в горошек.',
    },
    {
      name: 'Ночник «Оленёнок в шаре»',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Маленький свет у кровати.\nЧтоб темнота была мягче.',
    },
    {
      name: 'Снежный шар с оленем (Rokbery)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Встряхни — и снег.\nГлупость, но правильная.',
    },
    {
      name: 'Бальзамы для губ (BLAISINE + набор 6 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Зима сушит губы.\nЯ это заметил. Вот.',
    },
    {
      name: 'Кремы для рук VOIS (3 мини)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Три маленьких тюбика в сумку.\nРукам зимой тоже нужен ритуал.',
    },
    {
      name: 'Bioderma Atoderm — крем для рук',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Серьёзный крем, не «пахучка».\nДля рук, которые всё делают.',
    },
    {
      name: 'Тапочки ЧУНИ (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Чтобы дома не мёрзли ноги.\nПросто и по делу.',
    },
    {
      name: 'Тапочки-коровки MaxKeny (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Да, это коровки.\nПотому что можно.',
    },
    {
      name: 'Шарф TVOE',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Чтоб шея не ловила сквозняк.\nИ чтобы было чем укутаться в лифте.',
    },
    {
      name: 'Носки (5 пар цветов + 2 пушистые с мордочками)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Стопка носков. Часть — с мордами.\nВыбирай настроение по утрам.',
    },
    {
      name: 'Крабики и заколки (3 крупных + набор 5 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Собрать волосы за три секунды.\nБольшие и маленькие — на выбор.',
    },
  ]

  const guarantees: SeedPrize[] = [
    {
      name: 'Кофемашина Breinhoff',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: NY_DATE,
      hintVerse: 'С Новым годом.\nТеперь утро начинается правильно.',
    },
    {
      name: 'Ноутбук Lunnen Ground 16',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: BD_DATE,
      hintVerse: 'С днём рождения.\nНовое окно — для всего, что ты захочешь.',
    },
  ]

  if (smalls.length !== BOARD_SMALL_COUNT) {
    throw new Error(`Expected ${BOARD_SMALL_COUNT} small prizes, got ${smalls.length}`)
  }
  if (majors.length !== BOARD_MAJOR_COUNT) {
    throw new Error(`Expected ${BOARD_MAJOR_COUNT} major prizes, got ${majors.length}`)
  }

  return [...majors, ...smalls, ...guarantees].map((p, i) => ({
    ...p,
    id: `prize-${String(i + 1).padStart(2, '0')}`,
    packagingId: String(i + 1),
    status: 'bought' as const,
  }))
}

let _catalog: Map<string, { name: string; hintVerse?: string }> | null = null

/** Каталог намёков/имён по номеру коробки — для миграции старых save */
export function prizeCatalogByPackaging(): Map<string, { name: string; hintVerse?: string }> {
  if (_catalog) return _catalog
  const map = new Map<string, { name: string; hintVerse?: string }>()
  for (const p of createSeedPrizes()) {
    map.set(p.packagingId, { name: p.name, hintVerse: p.hintVerse })
  }
  _catalog = map
  return map
}

export function hintVerseForPackaging(packagingId: string | null | undefined): string | null {
  if (!packagingId) return null
  return prizeCatalogByPackaging().get(packagingId)?.hintVerse ?? null
}

/** Подтянуть имена и намёки в уже сохранённую игру (всегда перезаписываем текст) */
export function mergePrizeCatalog(prizes: Prize[]): Prize[] {
  const cat = prizeCatalogByPackaging()
  return prizes.map((p) => {
    const fresh = cat.get(p.packagingId)
    if (!fresh) return p
    return {
      ...p,
      name: fresh.name || p.name,
      hintVerse: fresh.hintVerse,
    }
  })
}
