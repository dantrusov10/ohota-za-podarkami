import { useEffect, useRef } from 'react'
import { Board } from '../components/Board'
import { Garland } from '../components/Garland'
import { useGame } from '../game/GameContext'
import { getMinigameIdForDate, MINIGAME_META } from '../game/minigames'
import { dayIndex, formatRuDateFull, isAfterEnd, isBeforeStart, totalDays } from '../lib/dates'
import { stageDirector } from '../lib/stageDirector'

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
    if (!canShoot) {
      statusText = `Тест · ${state.config.debugDate} · день закрыт`
      chip = 'done'
    } else if (!minigamePassed) {
      statusText = `Тест · сначала чудо дня`
      chip = 'ready'
    } else {
      statusText = `Тест · 1 выстрел`
      chip = 'ready'
    }
  } else if (before) {
    statusText = `Старт ${formatRuDateFull(state.config.startDate)}`
    chip = ''
  } else if (after) {
    statusText = 'Сезон охоты завершён'
    chip = 'done'
  } else if (!canShoot) {
    statusText = 'Выстрел на сегодня использован'
    chip = 'done'
  } else if (holidayPrize) {
    statusText = isNy
      ? 'Новый год: любое поле = подарок'
      : isBd
        ? 'День рождения: любое поле = подарок'
        : 'Праздник: особое поле'
    chip = 'ready'
  } else if (shotsLeft > 1) {
    statusText = `Выстрелов сегодня: ${shotsLeft}`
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

  useEffect(() => {
    if (!state.config.setupComplete) return
    if (before || after) return
    if (!canShoot || minigamePassed) return
    openMinigame()
  }, [today, canShoot, minigamePassed, before, after, state.config.setupComplete, openMinigame])

  return (
    <div className="stack home-festive">
      <header className="home-header" onClick={openAdminSecret} style={{ cursor: 'default', userSelect: 'none' }}>
        <p className="kicker kicker-glow">Для {state.config.playerName} · Новый год</p>
        <h1 className="display hero-title">{state.config.title}</h1>
        <p className="hero-sub muted">
          {formatRuDateFull(today)}
          {!before && !after ? ` · День ${Math.max(day, 1)} из ${total}` : ''}
          {streak > 0 ? ` · Серия ${streak}` : ''}
        </p>
      </header>

      <div className="card card-festive home-toolbar">
        <Garland lit={lit} total={total} />
        <div className="home-toolbar-row">
          <span className={`status-chip ${chip}`}>{statusText}</span>
          <div className="home-toolbar-actions">
            {!before && !after && state.config.setupComplete && (
              <button
                type="button"
                className={`btn ${minigamePassed ? 'btn-ghost' : 'btn-primary'} mg-banner`}
                onClick={openMinigame}
                disabled={minigamePassed}
              >
                {minigamePassed ? `Чудо ✓` : `▶ Чудо · ${mgMeta.title}`}
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost home-stage-link"
              onClick={() => stageDirector.setPlayMode(true)}
            >
              Фон ❄
            </button>
          </div>
        </div>
        <div className="stats-row stats-row-compact">
          <div className="stat">
            <b>{s.hits}</b>
            <span>удар</span>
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
      </div>

      <Board />
    </div>
  )
}
