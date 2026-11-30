import type { Prize } from './types'

export const START_DATE = '2026-12-14'
export const END_DATE = '2027-01-10'
export const NY_DATE = '2027-01-01'
export const BD_DATE = '2027-01-08'

/** Баланс поля: 8 major + 12 small + 8 miss = 28; гарантии вне поля */
export const BOARD_MISS_COUNT = 8
export const BOARD_SMALL_COUNT = 12
export const BOARD_MAJOR_COUNT = 8

type SeedPrize = Omit<Prize, 'id' | 'status' | 'packagingId'>

/**
 * Намёки — загадки в рифме.
 * Без названия приза.
 */
export function createSeedPrizes(): Prize[] {
  const majors: SeedPrize[] = [
    {
      name: 'Lador — кондиционер для волос',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'Пену смыла — пряди чисты,\nНо стоят торчком, пушисты.\nЧем их гладкими вернуть?\nКаплей после — вот и путь.',
    },
    {
      name: 'Bioderma Sensibio — крем',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'Если кожа шелушится —\nПомогу я без проблем.\nЯ ведь ласковый и нежный,\nБелый, мягкий …',
    },
    {
      name: 'Утюжок для волос',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'Не по гладильной доске —\nПо кудрям скольжу в руке.\nЖар прошёл — волна ушла,\nПрядь послушная легла.',
    },
    {
      name: 'Сумка «матрёшка»',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'Мне сказала тётя Римма:\n«Эта вещь необходима!\nЗонт лежит в ней и платок,\nКрем, помада, кошелёк».',
    },
    {
      name: 'Сумка Sennai cross-body',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'Ремень через плечо легла —\nРукам свобода на дела.\nКлючи, помада, телефон\nВмещает этот компаньон.',
    },
    {
      name: 'Сумка розовая cross-body',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'Цвета зари ремень легла —\nЧерез плечо на все дела.\nВмещает ключ и телефон\nРозовый маленький вагон.',
    },
    {
      name: 'Серьги Dewi «Ирисы»',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'Под лесом, под лесом\nПёстрые колёса висят —\nДевушек красят,\nМолодцев пленят.',
    },
    {
      name: 'Серьги KJ Kuzya с подвесками',
      tier: 'major',
      isGuarantee: false,
      hintVerse:
        'За тёмными лесами\nДвое лебедей плясали.\nПовернёшь головку — звон:\nЧто за пара у сторон?',
    },
  ]

  const smalls: SeedPrize[] = [
    {
      name: 'Набор для ароматических свечей',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Тело снаружи,\nРубашка внутри.\nДарят под праздник,\nЖгут до зари.',
    },
    {
      name: 'Ёлочные шары под раскраску (4 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'На красивой ёлочке блистают\nСреди хвойной мишуры,\nВсеми красками сияют\nНовогодние …',
    },
    {
      name: 'Ночник «Оленёнок в шаре»',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Свет идёт не с потолка —\nСветит около меня.\nВ шаре — крошка с рожками:\nНочь мягка от огонька.',
    },
    {
      name: 'Снежный шар с оленем (Rokbery)',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Как только меня перевернули —\nВнутри пошёл снег.\nХотя в комнате тепло,\nБуря не тает вовек.',
    },
    {
      name: 'Бальзамы для губ (BLAISINE + набор 6 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Зима губам обиду держит,\nТрещинки — её печать.\nТюбик маленький спасёт:\nМажь — и можно целовать.',
    },
    {
      name: 'Кремы для рук VOIS (3 мини)',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Есть для рук, а есть для ног —\nКоже мягче стать помог.\nВ тюбике и в баночке\nНа столе у мамочки!',
    },
    {
      name: 'Bioderma Atoderm — крем для рук',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'В банки, в тюбики разлит,\nКак сметана он на вид.\nЛадоням нравится он всем —\nЗимой целебный …',
    },
    {
      name: 'Тапочки ЧУНИ (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Не разлить друзей водой:\nЗа одним идёт другой.\nЦелый день слетают с пят,\nПод кроватью ночью спят.',
    },
    {
      name: 'Тапочки-коровки MaxKeny (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'На улицу не ходим\nНи летом, ни зимой.\nЗато без нас ни шагу,\nКогда придёшь домой.',
    },
    {
      name: 'Шарф TVOE',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Не галстук он, не воротник —\nА шею обжимать привык.\nНо не всегда, а лишь тогда,\nКогда бывают холода.',
    },
    {
      name: 'Носки (5 пар цветов + 2 пушистые с мордочками)',
      tier: 'small',
      isGuarantee: false,
      // один набор → вариант A
      hintVerse:
        'Две сестрёнки, две плетёнки\nИз овечьей шерсти тонкой.\nКак гулять — так надевать,\nЧтоб не мёрзли пять да пять.',
    },
    {
      name: 'Крабики и заколки (3 крупных + набор 5 шт)',
      tier: 'small',
      isGuarantee: false,
      hintVerse:
        'Пружина, зубья, два крыла —\nСжал — и прядь уже взяла.\nНе ползёт он по песку —\nЩёлкает на волоску.',
    },
  ]

  const guarantees: SeedPrize[] = [
    {
      name: 'Кофемашина Breinhoff',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: NY_DATE,
      hintVerse: 'С Новым годом!',
    },
    {
      name: 'Ноутбук Lunnen Ground 16',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: BD_DATE,
      hintVerse: 'С днём рождения!',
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
