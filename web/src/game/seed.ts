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
 * 20 коробок — фрагменты классиков (любовь / зима / НГ), без намёка на вещь.
 * 2 гарантии — только поздравление.
 */
export function createSeedPrizes(): Prize[] {
  const majors: SeedPrize[] = [
    {
      name: 'Lador — кондиционер для волос',
      tier: 'major',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Я помню чудное мгновенье:\nПередо мной явилась ты,\nКак мимолётное виденье,\nКак гений чистой красоты.',
    },
    {
      name: 'Bioderma Sensibio — крем',
      tier: 'major',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'Шёпот, робкое дыханье,\nТрели соловья,\nСеребро и колыханье\nСонного ручья,\nСвет ночной, ночные тени,\nТени без конца,\nРяд волшебных изменений\nМилого лица.',
    },
    {
      name: 'Утюжок для волос',
      tier: 'major',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Мороз и солнце; день чудесный!\nЕщё ты дремлешь, друг прелестный —\nПора, красавица, проснись:\nОткрой сомкнуты негой взоры\nНавстречу северной Авроры,\nЗвездою севера явись!',
    },
    {
      name: 'Сумка «матрёшка»',
      tier: 'major',
      isGuarantee: false,
      hintAuthor: 'Ф. Тютчев',
      hintVerse:
        'Я встретил вас — и всё былое\nВ отжившем сердце ожило;\nЯ вспомнил время золотое —\nИ сердцу стало так тепло…',
    },
    {
      name: 'Сумка Sennai cross-body',
      tier: 'major',
      isGuarantee: false,
      // не Фет: А. Плещеев, «Зимнее катанье» (1857); у Фета только эпиграф
      hintAuthor: 'А. Плещеев',
      hintVerse:
        'Посмотри, на небе звёзды,\nСнег блистает серебром,\nЕдем, друг мой… ночью зимней\nМчаться весело вдвоём.\nПолетит как птица тройка,\nКолокольчик зазвенит,\nИ раскинется пред нами\nБесконечной степи вид.',
    },
    {
      name: 'Сумка розовая cross-body',
      tier: 'major',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'Я пришёл к тебе с приветом,\nРассказать, что солнце встало,\nЧто оно горячим светом\nПо листам затрепетало;\nРассказать, что лес проснулся,\nВесь проснулся, веткой каждой,\nКаждой птицей встрепенулся\nИ весенней полон жаждой.',
    },
    {
      name: 'Серьги Dewi «Ирисы»',
      tier: 'major',
      isGuarantee: false,
      hintAuthor: 'А. Блок',
      hintVerse:
        'Ветхая избушка\nВся в снегу стоит.\nБабушка-старушка\nИз окна глядит.\nВнукам-шалунишкам\nПо колено снег.\nВесел ребятишкам\nБыстрых санок бег…',
    },
    {
      name: 'Серьги KJ Kuzya с подвесками',
      tier: 'major',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      // расширенный вариант B
      hintVerse:
        'Только встречу улыбку твою\nИли взгляд уловлю твой отрадный, —\nНе тебе песнь любви я пою,\nА твоей красоте ненаглядной.\nПро певца по зарям говорят,\nБудто розу влюблённою трелью\nВосхвалять неумолчно он рад\nНад душистой её колыбелью.',
    },
  ]

  const smalls: SeedPrize[] = [
    {
      name: 'Набор для ароматических свечей',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'Ф. Тютчев',
      hintVerse:
        'Чародейкою Зимою\nОколдован, лес стоит —\nИ под снежной бахромою,\nНеподвижною, немою,\nЧудной жизнью он блестит.',
    },
    {
      name: 'Ёлочные шары под раскраску (4 шт)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'С. Есенин',
      hintVerse:
        'Белая берёза\nПод моим окном\nПринакрылась снегом,\nТочно серебром.\nНа пушистых ветках\nСнежною каймой\nРаспустились кисти\nБелой бахромой.',
    },
    {
      name: 'Ночник «Оленёнок в шаре»',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Блок',
      hintVerse:
        'Звонким колокол ударом\nБудит зимний воздух.\nМы работаем недаром —\nБудет светел отдых.\nСеребрится лёгкий иней\nОколо подъезда,\nСеребристые на синей\nЯсной тверди звёзды.',
    },
    {
      name: 'Снежный шар с оленем (Rokbery)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Буря мглою небо кроет,\nВихри снежные крутя;\nТо, как зверь, она завоет,\nТо заплачет, как дитя,\nТо по кровле обветшалой\nВдруг соломой зашумит,\nТо, как путник запоздалый,\nК нам в окошко застучит.',
    },
    {
      name: 'Бальзамы для губ (BLAISINE + набор 6 шт)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'Чудная картина,\nКак ты мне родна:\nБелая равнина,\nПолная луна,\nСвет небес высоких,\nИ блестящий снег,\nИ саней далёких\nОдинокий бег.',
    },
    {
      name: 'Кремы для рук VOIS (3 мини)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'С. Есенин',
      hintVerse:
        'Поёт зима — аукает,\nМохнатый лес баюкает\nСтозвоном сосняка.\nКругом с тоской глубокою\nПлывут в страну далёкую\nСедые облака.',
    },
    {
      name: 'Bioderma Atoderm — крем для рук',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Вся комната янтарным блеском\nОзарена. Весёлым треском\nТрещит затопленная печь.\nПриятно думать у лежанки.\nНо знаешь: не велеть ли в санки\nКобылку бурую запречь?',
    },
    {
      name: 'Тапочки ЧУНИ (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Под голубыми небесами\nВеликолепными коврами,\nБлестя на солнце, снег лежит;\nПрозрачный лес один чернеет,\nИ ель сквозь иней зеленеет,\nИ речка подо льдом блестит.',
    },
    {
      name: 'Тапочки-коровки MaxKeny (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'С. Есенин',
      hintVerse:
        'Еду. Тихо. Слышны звоны\nПод копытом на снегу.\nТолько серые вороны\nРасшумелись на лугу.\nЗаколдован невидимкой,\nДремлет лес под сказку сна.\nСловно белою косынкой\nПовязалася сосна.',
    },
    {
      name: 'Шарф TVOE',
      tier: 'small',
      isGuarantee: false,
      // финал того же «Зимнего катанья» Плещеева
      hintAuthor: 'А. Плещеев',
      hintVerse:
        'Едем! ждут за воротами\nСани, крытые ковром;\nВ небе месяц, в небе звёзды,\nСнег блистает серебром!',
    },
    {
      name: 'Носки (5 пар цветов + 2 пушистые с мордочками)',
      tier: 'small',
      isGuarantee: false,
      // было ложно «Блок»; «Вечер тихий…» — В. Орлов. Берём продолжение есенинской «Берёзы»
      hintAuthor: 'С. Есенин',
      hintVerse:
        'И стоит берёза\nВ сонной тишине,\nИ горят снежинки\nВ золотом огне.\nА заря, лениво\nОбходя кругом,\nОбсыпает ветки\nНовым серебром.',
    },
    {
      name: 'Крабики и заколки (3 крупных + набор 5 шт)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'М. Лермонтов',
      hintVerse:
        'Из-под таинственной, холодной полумаски\nЗвучал мне голос твой отрадный, как мечта,\nСветили мне твои пленительные глазки\nИ улыбалися лукавые уста.\nСквозь дымку лёгкую заметил я невольно\nИ девственных ланит и шеи белизну.\nСчастливец! видел я и локон своевольный,\nРодных кудрей покинувший волну!..',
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

let _catalog: Map<string, { name: string; hintVerse?: string; hintAuthor?: string }> | null =
  null

export function prizeCatalogByPackaging(): Map<
  string,
  { name: string; hintVerse?: string; hintAuthor?: string }
> {
  if (_catalog) return _catalog
  const map = new Map<string, { name: string; hintVerse?: string; hintAuthor?: string }>()
  for (const p of createSeedPrizes()) {
    map.set(p.packagingId, {
      name: p.name,
      hintVerse: p.hintVerse,
      hintAuthor: p.hintAuthor,
    })
  }
  _catalog = map
  return map
}

export function hintVerseForPackaging(packagingId: string | null | undefined): string | null {
  if (!packagingId) return null
  return prizeCatalogByPackaging().get(packagingId)?.hintVerse ?? null
}

export function hintAuthorForPackaging(packagingId: string | null | undefined): string | null {
  if (!packagingId) return null
  return prizeCatalogByPackaging().get(packagingId)?.hintAuthor ?? null
}

export function mergePrizeCatalog(prizes: Prize[]): Prize[] {
  const cat = prizeCatalogByPackaging()
  return prizes.map((p) => {
    const fresh = cat.get(p.packagingId)
    if (!fresh) return p
    return {
      ...p,
      name: fresh.name || p.name,
      hintVerse: fresh.hintVerse,
      hintAuthor: fresh.hintAuthor,
    }
  })
}
