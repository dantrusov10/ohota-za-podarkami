import { createInitialState } from '../game/logic'
import { mergePrizeCatalog } from '../game/seed'
import { STORAGE_KEY, type GameState } from '../game/types'

/** Разовая чистка: песочница раньше засчитывала чудо дня и поле открывалось без игры */
const MINIGAME_GATE_FIX_KEY = 'ohota-minigame-gate-v3'

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as GameState
    if (!parsed?.version || !parsed.cells?.length) return createInitialState()
    if (!parsed.minigamePassed) parsed.minigamePassed = {}
    if (!localStorage.getItem(MINIGAME_GATE_FIX_KEY)) {
      parsed.minigamePassed = {}
      localStorage.setItem(MINIGAME_GATE_FIX_KEY, '1')
    }
    parsed.prizes = mergePrizeCatalog(parsed.prizes ?? [])
    return parsed
  } catch {
    return createInitialState()
  }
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
  return parsed
}
