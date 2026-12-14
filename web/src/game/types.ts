export type PrizeTier = 'major' | 'small' | 'guarantee'
export type PrizeStatus = 'planned' | 'bought' | 'wrapped' | 'underTree' | 'delivered'
export type CellOutcome = 'hit' | 'miss'
export type ViewId = 'home' | 'admin' | 'finale' | 'minigames'

export interface Prize {
  id: string
  name: string
  tier: PrizeTier
  packagingId: string
  status: PrizeStatus
  isGuarantee: boolean
  guaranteeDate?: string // YYYY-MM-DD
  /** Стих к коробке (без названия приза) */
  hintVerse?: string
  /** Автор фрагмента, если это классика */
  hintAuthor?: string
}

export interface Cell {
  coordinate: string
  outcome: CellOutcome
  prizeId: string | null
  isRevealed: boolean
  revealedAt: string | null
  revealedOnDate: string | null
}

export interface HistoryEntry {
  id: string
  date: string
  coordinate: string
  outcome: CellOutcome
  packagingId: string | null
  at: string
}

export interface GameEvent {
  id: string
  at: string
  type: string
  details: string
}

export interface GameConfig {
  title: string
  playerName: string
  startDate: string
  endDate: string
  timezone: string
  adminPinHash: string
  soundEnabled: boolean
  setupComplete: boolean
  /** YYYY-MM-DD override for testing before season */
  debugDate?: string | null
}

export interface GameState {
  version: number
  /** Идентификатор сезона — смена сбрасывает все сохранения */
  seasonId?: string
  config: GameConfig
  prizes: Prize[]
  cells: Cell[]
  history: HistoryEntry[]
  events: GameEvent[]
  claimedGuarantees: string[] // prize ids
  extraShotsToday: Record<string, number> // date -> allowed extra
  /** date YYYY-MM-DD → мини-игра дня пройдена */
  minigamePassed?: Record<string, boolean>
}

export const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const
export const ROWS = [1, 2, 3, 4] as const
/** Новый ключ = все старые сессии на устройствах игнорируются */
export const STORAGE_KEY = 'ohota-za-podarkami-v3-live'
/** Смена строки принудительно стартует сезон с нуля */
export const SEASON_ID = 'live-2026-12-14'
