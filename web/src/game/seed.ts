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

export function createSeedPrizes(): Prize[] {
  const majors: SeedPrize[] = [
    {
      name: 'Lador — кондиционер для волос',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Волосам — объятье мягкое,\nчтоб ложились шёлком гладкие.',
    },
    {
      name: 'Bioderma Sensibio — крем',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Для лица, что любит нежность,\nбаночка спокойной свежести.',
    },
    {
      name: 'Утюжок для волос',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Выпрями, уложи, заплети —\nинструмент, чтоб прядям сиять в пути.',
    },
    {
      name: 'Сумка «матрёшка»',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Вкладыш в вкладыш, сюрприз в сюрпризе —\nносить удобно в любом капризе.',
    },
    {
      name: 'Сумка Sennai cross-body',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Через плечо — и руки свободны,\nгородской ритм ей особенно годный.',
    },
    {
      name: 'Сумка розовая cross-body',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Розовый блик на зимней дороге —\nмаленький спутник в любой прогулке.',
    },
    {
      name: 'Серьги Dewi «Ирисы»',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'У ушка цветок зацветёт едва —\nирисы шепчут: «Ты так права».',
    },
    {
      name: 'Серьги KJ Kuzya с подвесками',
      tier: 'major',
      isGuarantee: false,
      hintVerse: 'Подвески звенят едва-едва —\nукрашенье для твоего «да».',
    },
  ]

  /**
   * 13 мелких наборов из корзин WB/Ozon.
   * Некоторые — 1 шт, некоторые — склейка нескольких позиций.
   */
  const smalls: SeedPrize[] = [
    {
      name: 'Вощина натуральная для свечей (10 листов)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Пчелиный лист — и травы в нём,\nскрути огонёк своим теплом.',
    },
    {
      name: 'Набор для ароматических свечей',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Воск, формы, запах — полный набор:\nзажжёшь уют, когда за окном сугроб.',
    },
    {
      name: 'Ёлочные шары под раскраску (4 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Белые сферы ждут кисти твоей —\nраскрась Новый год в любимых идеях.',
    },
    {
      name: 'Ночник «Оленёнок в шаре»',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'В шаре олень и тёплый свет —\nночник, что хранит твой зимний рассвет.',
    },
    {
      name: 'Снежный шар с оленем (Rokbery)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Встряхни — и снег пойдёт кружить:\nмаленький мир, куда хочется жить.',
    },
    {
      name: 'Бальзамы для губ (BLAISINE + набор 6 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Зиме на губы — мягкий ответ:\nнабор улыбок на весь этот свет.',
    },
    {
      name: 'Кремы для рук VOIS (3 мини)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Три тюбика — три маленьких ритуала:\nладоням тепло, чтоб зима не кусала.',
    },
    {
      name: 'Bioderma Atoderm — крем для рук',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Синий тюбик — серьёзный уход:\nрукам и ногтям — спокойный год.',
    },
    {
      name: 'Тапочки ЧУНИ (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Домашняя пара для тёплых ног —\nшагай мягко, где уютен порог.',
    },
    {
      name: 'Тапочки-коровки MaxKeny (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Му-уют на ногах: пятнышки, плюш —\nсмешной подарок, домашний душ.',
    },
    {
      name: 'Шарф TVOE',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Обмотай шею тёплым витком —\nшарф станет щитом от зимних ветров.',
    },
    {
      name: 'Носки (5 пар цветов + 2 пушистые с мордочками)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Стопка носков — и милые морды:\nногам тепло, а настроению — аккорды.',
    },
    {
      name: 'Крабики и заколки (3 крупных + набор 5 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse: 'Собери пряди — блеск или мат:\nкрабы помогут держать свой формат.',
    },
  ]

  const guarantees: SeedPrize[] = [
    {
      name: 'Кофемашина Breinhoff',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: NY_DATE,
      hintVerse: 'Новый год пахнет свежим зерном —\nмашина сварит утро с теплом.',
    },
    {
      name: 'Ноутбук Lunnen Ground 16',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: BD_DATE,
      hintVerse: 'В день рождения — окно в экране:\nидеи, фильмы, планы в кармане.',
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

/** Подтянуть имена и стихи в уже сохранённую игру */
export function mergePrizeCatalog(prizes: Prize[]): Prize[] {
  const cat = prizeCatalogByPackaging()
  return prizes.map((p) => {
    const fresh = cat.get(p.packagingId)
    if (!fresh) return p
    return {
      ...p,
      name: fresh.name || p.name,
      hintVerse: fresh.hintVerse ?? p.hintVerse,
    }
  })
}
