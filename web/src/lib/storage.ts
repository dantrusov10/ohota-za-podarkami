import { createInitialState } from '../game/logic'
import { mergePrizeCatalog } from '../game/seed'
import { SEASON_ID, STORAGE_KEY, type GameState } from '../game/types'

const LEGACY_KEYS = [
  'ohota-za-podarkami-v1',
  'ohota-za-podarkami-v2',
  'ohota-minigame-gate-v1',
  'ohota-minigame-gate-v2',
  'ohota-minigame-gate-v3',
]

function clearLegacyStorage() {
  try {
    for (const k of LEGACY_KEYS) localStorage.removeItem(k)
    // подчистить любые старые ключи песочницы
    const toRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k) continue
      if (k.startsWith('ohota-') && k !== STORAGE_KEY) toRemove.push(k)
    }
    toRemove.forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}

function readPinFromLegacy(): string {
  for (const k of ['ohota-za-podarkami-v2', 'ohota-za-podarkami-v1']) {
    try {
      const raw = localStorage.getItem(k)
      if (!raw) continue
      const parsed = JSON.parse(raw) as GameState
      if (parsed?.config?.adminPinHash) return parsed.config.adminPinHash
    } catch {
      /* ignore */
    }
  }
  return ''
}

/** Чистый старт сезона: новая карта, без истории, игра сразу доступна жене */
export function bootLiveSeason(pinHash = ''): GameState {
  const fresh = createInitialState(pinHash)
  fresh.seasonId = SEASON_ID
  fresh.config.setupComplete = true
  fresh.config.debugDate = null
  fresh.config.adminPinHash = pinHash
  fresh.events = [
    {
      id: `evt-season-${SEASON_ID}`,
      at: new Date().toISOString(),
      type: 'init',
      details: `Сезон ${SEASON_ID}: чистый старт`,
    },
  ]
  return fresh
}

export function loadState(): GameState {
  clearLegacyStorage()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as GameState
      if (parsed?.version && parsed.cells?.length && parsed.seasonId === SEASON_ID) {
        if (!parsed.minigamePassed) parsed.minigamePassed = {}
        parsed.prizes = mergePrizeCatalog(parsed.prizes ?? [])
        // на всякий случай гасим тестовую дату у игрока
        if (parsed.config) parsed.config.debugDate = null
        return parsed
      }
    }
  } catch {
    /* fall through to boot */
  }

  const pinHash = readPinFromLegacy()
  const fresh = bootLiveSeason(pinHash)
  saveState(fresh)
  return fresh
}

export function saveState(state: GameState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function exportState(state: GameState): string {
  return JSON.stringify(state, null, 2)
}

export function importState(json: string): GameState {
  const parsed = JSON.parse(json) as GameState
  if (!parsed?.version || !parsed.cells) throw new Error('Неверный файл сохранения')
  if (!parsed.minigamePassed) parsed.minigamePassed = {}
  parsed.prizes = mergePrizeCatalog(parsed.prizes ?? [])
  parsed.seasonId = SEASON_ID
  return parsed
}
