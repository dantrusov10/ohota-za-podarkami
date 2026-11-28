import { motion } from 'framer-motion'
import { useGame } from '../game/GameContext'
import { formatRuDate } from '../lib/dates'

export function TrophiesView() {
  const { state } = useGame()
  const hits = state.history.filter((h) => h.outcome === 'hit' && h.packagingId)
  const guarantees = state.prizes.filter(
    (p) => p.isGuarantee && state.claimedGuarantees.includes(p.id),
  )

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="stack">
      <h1 className="display hero-title">Трофеи</h1>
      <p className="muted hero-sub">Только номера коробок — сюрпризы остаются сюрпризами.</p>

      {guarantees.length > 0 && (
        <div className="card">
          <h3 className="display" style={{ margin: '0 0 10px', fontSize: 18 }}>
            Особые дни
          </h3>
          <div className="trophy-grid">
            {guarantees.map((g) => (
              <div key={g.id} className="trophy">
                <strong>{g.packagingId}</strong>
                <span>{g.guaranteeDate?.endsWith('01-01') ? 'Новый год' : 'День рождения'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="display" style={{ margin: '0 0 10px', fontSize: 18 }}>
          С поля
        </h3>
        {hits.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Пока пусто — сделай первый выстрел.
          </p>
        ) : (
          <div className="trophy-grid">
            {hits.map((h) => (
              <div key={h.id} className="trophy">
                <strong>{h.packagingId}</strong>
                <span>
                  {h.coordinate} · {formatRuDate(h.date)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
