import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { useGame } from '../../game/GameContext'
import { getMinigameIdForDate, MINIGAME_META } from '../../game/minigames'
import { MinigamePlayer } from './games'

export function MinigameSheet() {
  const { minigameOpen, closeMinigame, completeMinigame, today, state, minigamePassed } = useGame()
  const id = getMinigameIdForDate(state, today)
  const meta = MINIGAME_META[id]
  const [attempt, setAttempt] = useState(0)

  return (
    <AnimatePresence>
      {minigameOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="modal-sheet minigame-sheet"
            initial={{ y: 60, opacity: 0, scale: 0.94 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          >
            <p className="status-chip ready">Чудо дня</p>
            <h2 className="display" style={{ margin: '10px 0 4px', fontSize: 30 }}>
              {meta.title}
            </h2>
            {minigamePassed ? (
              <div className="mg-success">
                <p className="mg-success-emoji">✦</p>
                <h3 className="display" style={{ margin: '0 0 6px', fontSize: 28 }}>
                  Чудо уже пройдено
                </h3>
                <p className="muted hero-sub" style={{ marginBottom: 16 }}>
                  Можно открывать клетку на поле.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={closeMinigame}
                >
                  К полю
                </button>
              </div>
            ) : (
              <MinigamePlayer
                key={`${id}-${attempt}`}
                id={id}
                today={today}
                onSuccess={() => {
                  completeMinigame()
                }}
              />
            )}
            {!minigamePassed && (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: '100%', marginTop: 12 }}
                onClick={() => {
                  setAttempt((a) => a + 1)
                  closeMinigame()
                }}
              >
                Закрыть
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
