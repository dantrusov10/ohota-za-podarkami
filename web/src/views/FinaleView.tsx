import { motion } from 'framer-motion'
import { useGame } from '../game/GameContext'

export function FinaleView() {
  const { state, s, setView } = useGame()
  const hits = state.history.filter((h) => h.outcome === 'hit')

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="stack">
      <h1 className="display hero-title">Охота завершена</h1>
      <p className="muted hero-sub">
        {state.config.playerName}, спасибо за эти дни у ёлки. Вот чем закончилась история.
      </p>
      <div className="card">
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
            <b>{s.guarantees}</b>
            <span>гарантии</span>
          </div>
          <div className="stat">
            <b>{hits.length + s.guarantees}</b>
            <span>коробки</span>
          </div>
        </div>
      </div>
      <div className="card">
        <p className="display" style={{ margin: 0, fontSize: 22, lineHeight: 1.35 }}>
          Пусть каждый подарок напомнит: тебя выбирают каждый день — не только в Новый год.
        </p>
      </div>
      <button type="button" className="btn btn-ghost" onClick={() => setView('home')}>
        К полю
      </button>
    </motion.div>
  )
}
