import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { MinigamePlayer } from '../components/minigames/games'
import { useGame } from '../game/GameContext'
import { MINIGAME_META, type MinigameId } from '../game/minigames'

const ALL_IDS = Object.keys(MINIGAME_META) as MinigameId[]

export function MinigamesTestView() {
  const { setView, today, resetTodayMinigame } = useGame()
  const [active, setActive] = useState<MinigameId | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [passed, setPassed] = useState<Partial<Record<MinigameId, boolean>>>({})

  const meta = useMemo(() => (active ? MINIGAME_META[active] : null), [active])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="stack minigames-lab"
    >
      <header>
        <p className="kicker kicker-glow">Песочница</p>
        <h1 className="display hero-title" style={{ fontSize: 34 }}>
          Тест мини-игр
        </h1>
        <p className="muted hero-sub">
          Здесь только прогон механик. На поле чудо дня снова спросит само — засчёт из песочницы
          больше не ставится.
        </p>
      </header>

      <div className="card card-festive" style={{ display: 'grid', gap: 10 }}>
        {ALL_IDS.map((id) => {
          const m = MINIGAME_META[id]
          const ok = passed[id]
          return (
            <button
              key={id}
              type="button"
              className={`btn ${active === id ? 'btn-primary' : 'btn-ghost'} mg-lab-btn`}
              onClick={() => {
                setActive(id)
                setAttempt((a) => a + 1)
              }}
            >
              <span>
                {ok ? '✓ ' : ''}
                {m.title}
              </span>
              <span className="muted" style={{ fontSize: 12, fontWeight: 500 }}>
                {m.blurb}
              </span>
            </button>
          )
        })}
      </div>

      {active && meta && (
        <div className="card card-festive mg-lab-play">
          <p className="status-chip ready">Сейчас · {meta.title}</p>
          <MinigamePlayer
            key={`${active}-${attempt}`}
            id={active}
            today={today}
            onSuccess={() => {
              setPassed((p) => ({ ...p, [active]: true }))
            }}
          />
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%', marginTop: 12 }}
            onClick={() => setAttempt((a) => a + 1)}
          >
            Сбросить / заново
          </button>
        </div>
      )}

      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          resetTodayMinigame()
          window.location.hash = ''
          setView('home')
        }}
      >
        На поле (чудо дня сброшено — сыграешь там)
      </button>
    </motion.div>
  )
}
