import { Fragment, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { COLS, ROWS } from '../game/types'
import { useGame } from '../game/GameContext'
import { MarkGift, MarkMiss } from './Icons'

export function Board() {
  const { state, canShoot, selectCell, selected } = useGame()
  const byCoord = new Map(state.cells.map((c) => [c.coordinate, c]))
  const [hint, setHint] = useState<string | null>(null)

  const onCellClick = (coordinate: string, revealed: boolean) => {
    if (revealed) {
      setHint('Эта клетка уже открыта')
      window.setTimeout(() => setHint(null), 1600)
      return
    }
    if (!canShoot) {
      setHint('Выстрел на сегодня уже использован')
      window.setTimeout(() => setHint(null), 1800)
      return
    }
    selectCell(coordinate)
  }

  return (
    <div className="board-wrap">
      <AnimatePresence>
        {hint && (
          <motion.div
            className="board-hint"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {hint}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="board-grid">
        <div className="board-corner" />
        {COLS.map((c) => (
          <div key={c} className="board-col">
            {c}
          </div>
        ))}
        {ROWS.map((r) => (
          <Fragment key={`row-${r}`}>
            <div className="board-row">{r}</div>
            {COLS.map((c) => {
              const coordinate = `${c}${r}`
              const cell = byCoord.get(coordinate)!
              const revealed = cell.isRevealed
              const locked = !revealed && !canShoot
              const cls = [
                'cell',
                revealed && cell.outcome === 'hit' ? 'hit' : '',
                revealed && cell.outcome === 'miss' ? 'miss' : '',
                locked ? 'locked-dim' : '',
                selected === coordinate ? 'selected' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <motion.button
                  key={coordinate}
                  type="button"
                  className={cls}
                  style={{ touchAction: 'manipulation', zIndex: 2 }}
                  whileHover={revealed || locked ? undefined : { y: -3 }}
                  whileTap={revealed ? undefined : { scale: 0.94 }}
                  onClick={() => onCellClick(coordinate, revealed)}
                  aria-label={`Клетка ${coordinate}${revealed ? `, ${cell.outcome}` : ''}`}
                >
                  {!revealed && (
                    <>
                      <span className="cell-sheen" />
                      <span className="seal" />
                    </>
                  )}
                  <span className="cell-face">
                    {revealed ? (
                      cell.outcome === 'hit' ? (
                        <MarkGift />
                      ) : (
                        <MarkMiss />
                      )
                    ) : (
                      <span className="cell-coord">{coordinate}</span>
                    )}
                  </span>
                </motion.button>
              )
            })}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
