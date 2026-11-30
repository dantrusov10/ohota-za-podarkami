import type { Prize } from './types'

export const START_DATE = '2026-12-14'
export const END_DATE = '2027-01-10'
export const NY_DATE = '2027-01-01'
export const BD_DATE = '2027-01-08'

/** Баланс поля: 8 major + 20 small + 0 miss = 28; гарантии НГ/ДР вне поля */
export const BOARD_MISS_COUNT = 0
export const BOARD_SMALL_COUNT = 20
export const BOARD_MAJOR_COUNT = 8

type SeedPrize = Omit<Prize, 'id' | 'status' | 'packagingId'>

/**
 * 28 коробок на поле — фрагменты классиков (любовь / зима / НГ), без намёка на вещь.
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
      name: 'Ёлочные шары под раскраску',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'С. Есенин',
      hintVerse:
        'Белая берёза\nПод моим окном\nПринакрылась снегом,\nТочно серебром.\nНа пушистых ветках\nСнежною каймой\nРаспустились кисти\nБелой бахромой.',
    },
    {
      name: 'Набор для изготовления новогоднего шара',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Блок',
      hintVerse:
        'Звонким колокол ударом\nБудит зимний воздух.\nМы работаем недаром —\nБудет светел отдых.\nСеребрится лёгкий иней\nОколо подъезда,\nСеребристые на синей\nЯсной тверди звёзды.',
    },
    {
      name: 'Снежный шар с овечкой',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Буря мглою небо кроет,\nВихри снежные крутя;\nТо, как зверь, она завоет,\nТо заплачет, как дитя,\nТо по кровле обветшалой\nВдруг соломой зашумит,\nТо, как путник запоздалый,\nК нам в окошко застучит.',
    },
    {
      name: 'Бальзамы для губ (увлажняющий + набор 6 шт)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'Чудная картина,\nКак ты мне родна:\nБелая равнина,\nПолная луна,\nСвет небес высоких,\nИ блестящий снег,\nИ саней далёких\nОдинокий бег.',
    },
    {
      name: 'Кремы для рук VOIS (набор)',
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
      name: 'Тапочки (38–39)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Под голубыми небесами\nВеликолепными коврами,\nБлестя на солнце, снег лежит;\nПрозрачный лес один чернеет,\nИ ель сквозь иней зеленеет,\nИ речка подо льдом блестит.',
    },
    {
      name: 'Шарф TVOE',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Плещеев',
      hintVerse:
        'Едем! ждут за воротами\nСани, крытые ковром;\nВ небе месяц, в небе звёзды,\nСнег блистает серебром!',
    },
    {
      name: 'Носки (5 пар + 2 пушистые)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'С. Есенин',
      hintVerse:
        'И стоит берёза\nВ сонной тишине,\nИ горят снежинки\nВ золотом огне.\nА заря, лениво\nОбходя кругом,\nОбсыпает ветки\nНовым серебром.',
    },
    {
      name: 'Крабики для волос (8 шт)',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'Мама! глянь-ка из окошка —\nЗнать, вчера недаром кошка\nУмывала нос:\nГрязи нет, весь двор одело,\nПосветлело, побелело —\nВидно, есть мороз.',
    },
    {
      name: 'Варежки / митенки',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'С. Есенин',
      hintVerse:
        'Закружилась листва золотая\nВ розоватой воде на пруду,\nСловно бабочек лёгкая стая\nС замираньем летит на звезду.',
    },
    {
      name: 'Чехол / сумка для ноутбука',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'Ф. Тютчев',
      hintVerse:
        'Есть в осени первоначальной\nКороткая, но дивная пора —\nВесь день стоит как бы хрустальный,\nИ лучезарны вечера…',
    },
    {
      name: 'Какао / специи для глинтвейна',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'Зима!.. Крестьянин, торжествуя,\nНа дровнях обновляет путь;\nЕго лошадка, снег почуя,\nПлетётся рысью как-нибудь.',
    },
    {
      name: 'Коробка шоколада / конфет',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'На заре ты её не буди,\nНа заре она сладко так спит;\nУтро дышит у ней на груди,\nЯрко пышет на ямках ланит.',
    },
    {
      name: 'Наушники',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'Облаком волнистым\nПыль встаёт вдали;\nКонный или пеший —\nНе видать в пыли!\nВижу: кто-то скачет\nНа лихом коне.\nДруг мой, друг далёкий,\nВспомни обо мне!',
    },
    {
      name: 'Гибкий смеситель',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'Ф. Тютчев',
      hintVerse:
        'Ещё в полях белеет снег,\nА воды уж весной шумят —\nБегут и будят сонный брег,\nБегут и блещут и гласят…',
    },
    {
      name: 'Футболка',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Фет',
      hintVerse:
        'Я тебе ничего не скажу,\nИ тебя не встревожу ничуть,\nИ о том, что молча я твержу,\nНе решусь ни за что намекнуть.',
    },
    {
      name: 'Бокс странных снеков',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'А. Пушкин',
      hintVerse:
        'У лукоморья дуб зелёный;\nЗлатая цепь на дубе том:\nИ днём и ночью кот учёный\nВсё ходит по цепи кругом.',
    },
    {
      name: 'Попкорница',
      tier: 'small',
      isGuarantee: false,
      hintAuthor: 'С. Есенин',
      hintVerse:
        'Не жалею, не зову, не плачу,\nВсё пройдёт, как с белых яблонь дым.\nУвяданья золотом охваченный,\nЯ не буду больше молодым.',
    },
  ]

  const guarantees: SeedPrize[] = [
    {
      name: 'Кофемашина Breinhoff',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: NY_DATE,
      hintAuthor: undefined,
      hintVerse: 'С Новым годом!',
    },
    {
      name: 'Ноутбук Lunnen Ground 16',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: BD_DATE,
      hintAuthor: undefined,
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
