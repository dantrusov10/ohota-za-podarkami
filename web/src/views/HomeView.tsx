import { motion } from 'framer-motion'
import { useRef } from 'react'
import { Board } from '../components/Board'
import { Garland } from '../components/Garland'
import { useGame } from '../game/GameContext'
import { getMinigameIdForDate, MINIGAME_META } from '../game/minigames'
import { dayIndex, formatRuDateFull, isAfterEnd, isBeforeStart, totalDays } from '../lib/dates'

export function HomeView() {
  const {
    state,
    today,
    canShoot,
    shotsLeft,
    s,
    streak,
    setView,
    minigamePassed,
    openMinigame,
  } = useGame()
  const mgId = getMinigameIdForDate(state, today)
  const mgMeta = MINIGAME_META[mgId]
  const total = totalDays(state.config.startDate, state.config.endDate)
  const day = Math.min(Math.max(dayIndex(today, state.config.startDate), 0), total)
  const before = isBeforeStart(today, state.config.startDate)
  const after = isAfterEnd(today, state.config.endDate)
  const lit = state.history.reduce((acc, h) => {
    acc.add(h.date)
    return acc
  }, new Set<string>()).size
  const taps = useRef(0)
  const tapTimer = useRef<number | null>(null)

  const holidayPrize = state.prizes.find(
    (p) => p.isGuarantee && p.guaranteeDate === today && !state.claimedGuarantees.includes(p.id),
  )
  const isNy = holidayPrize?.guaranteeDate?.endsWith('01-01')
  const isBd = holidayPrize?.guaranteeDate?.endsWith('01-08')

  let statusText = 'Выбери поле и открой клетку'
  let chip = 'ready'
  if (!state.config.setupComplete) {
    statusText = 'Игра ещё не запущена — зайди в админку'
    chip = ''
  } else if (state.config.debugDate) {
    statusText = `Тест-режим · ${state.config.debugDate} · безлимит выстрелов`
    chip = 'ready'
  } else if (before) {
    statusText = `Старт ${formatRuDateFull(state.config.startDate)}`
    chip = ''
  } else if (after) {
    statusText = 'Сезон охоты завершён'
    chip = 'done'
  } else if (!canShoot) {
    statusText = 'Выстрел на сегодня использован. До завтра'
    chip = 'done'
  } else if (holidayPrize) {
    statusText = isNy
      ? 'Новый год: любое поле = праздничный подарок'
      : isBd
        ? 'День рождения: любое поле = праздничный подарок'
        : 'Праздник: любое поле = особый подарок'
    chip = 'ready'
  } else if (shotsLeft > 1) {
    statusText = `Доступно выстрелов сегодня: ${shotsLeft}`
  }

  const openAdminSecret = () => {
    taps.current += 1
    if (tapTimer.current) window.clearTimeout(tapTimer.current)
    tapTimer.current = window.setTimeout(() => {
      taps.current = 0
    }, 900)
    if (taps.current >= 5) {
      taps.current = 0
      setView('admin')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="stack home-festive"
    >
      <header onClick={openAdminSecret} style={{ cursor: 'default', userSelect: 'none' }}>
        <motion.p
          className="kicker kicker-glow"
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2.8, repeat: Infinity }}
        >
          Для {state.config.playerName} · Новый год
        </motion.p>
        <motion.h1
          className="display hero-title"
          initial={{ opacity: 0, letterSpacing: '0.04em' }}
          animate={{ opacity: 1, letterSpacing: '0.01em' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {state.config.title}
        </motion.h1>
        <p className="hero-sub muted">
          {formatRuDateFull(today)}
          {!before && !after ? ` · День ${Math.max(day, 1)} из ${total}` : ''}
          {streak > 0 ? ` · Серия ${streak}` : ''}
        </p>
      </header>

      <motion.div
        className="card card-festive"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
      >
        <Garland lit={lit} total={total} />
        <div style={{ marginTop: 14 }}>
          <span className={`status-chip ${chip}`}>{statusText}</span>
        </div>
        {!before && !after && state.config.setupComplete && (
          <button
            type="button"
            className={`btn ${minigamePassed ? 'btn-ghost' : 'btn-primary'} mg-banner`}
            onClick={openMinigame}
            disabled={minigamePassed}
          >
            {minigamePassed ? `Чудо дня ✓ · ${mgMeta.title}` : `▶ Чудо дня · ${mgMeta.title}`}
          </button>
        )}
        <div className="stats-row">
          <div className="stat">
            <b>{s.hits}</b>
            <span>попадания</span>
          </div>
          <div className="stat">
            <b>{s.misses}</b>
            <span>мимо</span>
          </div>
          <div className="stat">
            <b>{s.remaining}</b>
            <span>закрыто</span>
          </div>
          <div className="stat">
            <b>{s.trophies + s.guarantees}</b>
            <span>коробки</span>
          </div>
        </div>
      </motion.div>

      <Board />
    </motion.div>
  )
}
