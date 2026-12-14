import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { gameAudio } from '../lib/audio'
import { dayIndex, isValidISODate, moscowDate, shiftISODate } from '../lib/dates'
import { hashPin, verifyPin } from '../lib/hash'
import { bootLiveSeason, exportState, importState, loadState, saveState } from '../lib/storage'
import { pullRemoteState, pushRemoteState, supabaseEnabled } from '../lib/supabase'
import { SEASON_ID } from './types'
import {
  canShootToday,
  claimGuarantee,
  clearShotsOnDate,
  getGuaranteeForDate,
  grantExtraShot,
  markSetupComplete,
  randomizeBoard,
  revealCell,
  shootBlockReason,
  shotsAllowedOnDate,
  shotsUsedOnDate,
  stats,
  streakDays,
  undoLastShotOnDate,
} from './logic'
import {
  getMinigameIdForDate,
  hasPassedMinigame,
  passMinigame,
  resetMinigameForDate,
} from './minigames'
import type { Cell, GameState, Prize, ViewId } from './types'

interface GameContextValue {
  state: GameState
  view: ViewId
  setView: (v: ViewId) => void
  today: string
  loading: boolean
  syncLabel: string
  isAdmin: boolean
  loginAdmin: (pin: string) => Promise<boolean>
  logoutAdmin: () => void
  canShoot: boolean
  shootBlock: string | null
  shotsLeft: number
  s: ReturnType<typeof stats>
  streak: number
  pendingGuarantee: Prize | null
  selectCell: (coordinate: string) => void
  selected: string | null
  clearSelected: () => void
  confirmShot: () => Cell | null
  lastResult: Cell | null
  clearLastResult: () => void
  claimTodayGuarantee: () => void
  lastClaimedGuarantee: Prize | null
  clearGuaranteeClaimed: () => void
  completeSetup: (pin: string) => Promise<void>
  reshuffle: () => void
  grantExtra: () => void
  undoTodayShot: () => void
  resetGame: () => void
  downloadBackup: () => void
  uploadBackup: (json: string) => void
  updateConfig: (patch: Partial<GameState['config']>) => void
  updatePrizeStatus: (id: string, status: GameState['prizes'][0]['status']) => void
  toggleSound: () => void
  minigamePassed: boolean
  minigameOpen: boolean
  openMinigame: () => void
  closeMinigame: () => void
  completeMinigame: () => void
  canSelectCell: boolean
  resetTodayMinigame: () => void
  /** Тест: +1 календарный день, снова чудо → один выстрел */
  advanceTestDay: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => {
    const loaded = loadState()
    // Чиним битую тестовую дату из localStorage (дала синий экран)
    if (loaded.config.debugDate && !isValidISODate(loaded.config.debugDate)) {
      loaded.config.debugDate = null
      saveState(loaded)
    }
    return loaded
  })
  const [view, setView] = useState<ViewId>('home')
  const [loading, setLoading] = useState(supabaseEnabled)
  const [isAdmin, setIsAdmin] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<Cell | null>(null)
  const [lastClaimedGuarantee, setLastClaimedGuarantee] = useState<Prize | null>(null)
  const [minigameOpen, setMinigameOpen] = useState(false)
  const today =
    state.config.debugDate && isValidISODate(state.config.debugDate)
      ? state.config.debugDate
      : moscowDate()

  const persist = useCallback((next: GameState) => {
    setState(next)
    saveState(next)
    void pushRemoteState(next)
  }, [])

  const persistWith = useCallback((fn: (prev: GameState) => GameState) => {
    setState((prev) => {
      const next = fn(prev)
      // Side-effects после чистого расчёта; при StrictMode двойной invoke
      // не пишем один и тот же next дважды подряд зря
      if (next !== prev) {
        saveState(next)
        void pushRemoteState(next)
      }
      return next
    })
  }, [])

  const minigamePassed = hasPassedMinigame(state, today)

  useEffect(() => {
    let cancelled = false
    async function sync() {
      if (!supabaseEnabled) {
        setLoading(false)
        return
      }
      const remote = await pullRemoteState()
      if (cancelled) return
      // старый remote без сезона / другой сезон — не тащим тестовый мусор жене
      if (remote && remote.seasonId === SEASON_ID && remote.cells?.length) {
        remote.config = { ...remote.config, debugDate: null }
        setState(remote)
        saveState(remote)
      } else {
        const local = loadState()
        const live =
          local.seasonId === SEASON_ID ? local : bootLiveSeason(local.config.adminPinHash || '')
        live.seasonId = SEASON_ID
        live.config.debugDate = null
        live.config.setupComplete = true
        setState(live)
        saveState(live)
        await pushRemoteState(live)
      }
      setLoading(false)
    }
    void sync()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    gameAudio.setEnabled(state.config.soundEnabled)
  }, [state.config.soundEnabled])

  useLayoutEffect(() => {
    const contestDay0 = Math.max(0, dayIndex(today, state.config.startDate) - 1)
    gameAudio.setDay(today, contestDay0)
  }, [today, state.config.startDate])

  useEffect(() => {
    if (!state.config.soundEnabled) return
    // Сразу пробуем (Chrome иногда пускает); жесты — пока не завелось
    void gameAudio.unlock()
    const unlock = () => {
      void gameAudio.unlock()
      if (gameAudio.isReady) {
        window.removeEventListener('pointerdown', unlock, true)
        window.removeEventListener('touchstart', unlock, true)
        window.removeEventListener('keydown', unlock, true)
      }
    }
    window.addEventListener('pointerdown', unlock, { capture: true })
    window.addEventListener('touchstart', unlock, { capture: true, passive: true })
    window.addEventListener('keydown', unlock, { capture: true })
    return () => {
      window.removeEventListener('pointerdown', unlock, true)
      window.removeEventListener('touchstart', unlock, true)
      window.removeEventListener('keydown', unlock, true)
    }
  }, [state.config.soundEnabled])

  const canShoot = canShootToday(state, today)
  const shootBlock = shootBlockReason(state, today)
  const used = shotsUsedOnDate(state, today)
  const allowed = shotsAllowedOnDate(state, today)
  const s = useMemo(() => stats(state), [state])
  const streak = useMemo(() => streakDays(state, today), [state, today])
  const pendingGuarantee = getGuaranteeForDate(state, today)
  const guaranteePending =
    pendingGuarantee && !state.claimedGuarantees.includes(pendingGuarantee.id)
      ? pendingGuarantee
      : null

  const canSelectCell = canShoot && minigamePassed

  const openMinigame = useCallback(() => {
    void gameAudio.unlock()
    setMinigameOpen(true)
  }, [])
  const closeMinigame = useCallback(() => setMinigameOpen(false), [])
  const completeMinigame = useCallback(() => {
    // Functional update — иначе в тест-режиме можно затереть свежий state
    persistWith((prev) => {
      const id = getMinigameIdForDate(prev, today)
      return passMinigame(prev, today, id)
    })
    setMinigameOpen(false)
    gameAudio.playHit()
  }, [persistWith, today])
  const resetTodayMinigame = useCallback(
    () => persistWith((prev) => resetMinigameForDate(prev, today)),
    [persistWith, today],
  )
  const advanceTestDay = useCallback(() => {
    persistWith((prev) => {
      const base =
        prev.config.debugDate && isValidISODate(prev.config.debugDate)
          ? prev.config.debugDate
          : today
      const nextDate = shiftISODate(base, 1)
      let next: GameState = {
        ...prev,
        config: { ...prev.config, debugDate: nextDate },
      }
      next = clearShotsOnDate(next, nextDate)
      next = resetMinigameForDate(next, nextDate)
      return next
    })
  }, [persistWith, today])

  const value: GameContextValue = {
    state,
    view,
    setView,
    today,
    loading,
    syncLabel: supabaseEnabled ? 'Supabase' : 'Локально',
    isAdmin,
    loginAdmin: async (pin) => {
      if (!state.config.adminPinHash) {
        // first time — any pin accepted only via completeSetup
        return false
      }
      const ok = await verifyPin(pin, state.config.adminPinHash)
      setIsAdmin(ok)
      return ok
    },
    logoutAdmin: () => setIsAdmin(false),
    canShoot,
    shootBlock,
    shotsLeft: Math.max(0, allowed - used),
    s,
    streak,
    pendingGuarantee: guaranteePending,
    selectCell: (coordinate) => {
      if (!canSelectCell) return
      const cell = state.cells.find((c) => c.coordinate === coordinate)
      if (!cell || cell.isRevealed) return
      gameAudio.playTap()
      gameAudio.playSelect()
      setSelected(coordinate)
    },
    minigamePassed,
    minigameOpen,
    openMinigame,
    closeMinigame,
    completeMinigame,
    canSelectCell,
    resetTodayMinigame,
    advanceTestDay,
    selected,
    clearSelected: () => setSelected(null),
    confirmShot: () => {
      if (!selected) return null
      const coordinate = selected
      try {
        // Считаем вне setState-updater: иначе StrictMode/сайд-эффекты
        // успевают записать клетку, а UI падает на втором проходе.
        const next = revealCell(state, coordinate, today)
        const cellOut = next.cells.find((c) => c.coordinate === coordinate) ?? null
        if (!cellOut) return null
        const prizeOut = cellOut.prizeId
          ? (next.prizes.find((p) => p.id === cellOut.prizeId) ?? null)
          : null
        if (next !== state) persist(next)
        setLastResult(cellOut)
        setSelected(null)
        try {
          gameAudio.playOpen()
          window.setTimeout(() => {
            try {
              if (prizeOut?.isGuarantee) gameAudio.playGuarantee()
              else if (cellOut.outcome === 'hit') gameAudio.playHit()
              else gameAudio.playMiss()
            } catch {
              /* sfx optional */
            }
          }, 200)
        } catch {
          /* sfx optional */
        }
        return cellOut
      } catch (err) {
        console.error('confirmShot failed', err)
        return null
      }
    },
    lastResult,
    clearLastResult: () => setLastResult(null),
    claimTodayGuarantee: () => {
      // legacy no-op: гарантия теперь через выстрел по полю
      if (!guaranteePending) return
      setLastClaimedGuarantee(guaranteePending)
      persist(claimGuarantee(state, guaranteePending.id, today))
      gameAudio.playGuarantee()
    },
    toggleSound: () => {
      void gameAudio.unlock().then(() => {
        const on = !state.config.soundEnabled
        gameAudio.setEnabled(on)
        if (on) gameAudio.playTap()
        persist({ ...state, config: { ...state.config, soundEnabled: on } })
      })
    },
    lastClaimedGuarantee,
    clearGuaranteeClaimed: () => setLastClaimedGuarantee(null),
    completeSetup: async (pin) => {
      const pinHash = await hashPin(pin)
      persist(markSetupComplete(state, pinHash))
      setIsAdmin(true)
      // Остаёмся в админке — удобно сразу выбрать тестовую дату
    },
    reshuffle: () => persist(randomizeBoard(state)),
    grantExtra: () => persist(grantExtraShot(state, today)),
    undoTodayShot: () => persist(undoLastShotOnDate(state, today)),
    resetGame: () => {
      const pinHash = state.config.adminPinHash
      const fresh = bootLiveSeason(pinHash)
      persist(fresh)
      setIsAdmin(true)
      setSelected(null)
      setLastResult(null)
      setView('admin')
    },
    downloadBackup: () => {
      const blob = new Blob([exportState(state)], { type: 'application/json' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `ohota-backup-${today}.json`
      a.click()
    },
    uploadBackup: (json) => {
      persist(importState(json))
    },
    updateConfig: (patch) => {
      persistWith((prev) => {
        const nextConfig = { ...prev.config, ...patch }
        if (nextConfig.debugDate != null && !isValidISODate(nextConfig.debugDate)) {
          nextConfig.debugDate = null
        }
        let next: GameState = { ...prev, config: nextConfig }
        // Смена тест-даты = чистый день: снова чудо + снова можно стрелять
        if ('debugDate' in patch) {
          const d = nextConfig.debugDate
          if (d) {
            next = clearShotsOnDate(next, d)
            next = resetMinigameForDate(next, d)
          }
        }
        return next
      })
    },
    updatePrizeStatus: (id, status) => {
      persist({
        ...state,
        prizes: state.prizes.map((p) => (p.id === id ? { ...p, status } : p)),
      })
    },
  }

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame outside provider')
  return ctx
}
