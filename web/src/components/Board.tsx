import { Fragment, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { COLS, ROWS } from '../game/types'
import { useGame } from '../game/GameContext'
import { MarkGift, MarkMiss } from './Icons'

export function Board() {
  const {
    state,
    canShoot,
    canSelectCell,
    minigamePassed,
    openMinigame,
    selectCell,
    selected,
    shootBlock,
  } = useGame()
  const byCoord = new Map(state.cells.map((c) => [c.coordinate, c]))
  const [hint, setHint] = useState<string | null>(null)

  const flash = (msg: string) => {
    setHint(msg)
    window.setTimeout(() => setHint(null), 2200)
  }

  const onCellClick = (coordinate: string, revealed: boolean) => {
    if (revealed) {
      flash('Это поле уже открыто')
      return
    }
    if (shootBlock) {
      flash(shootBlock)
      return
    }
    if (!minigamePassed) {
      flash('Сначала пройди чудо дня')
      openMinigame()
      return
    }
    if (!canShoot) {
      flash('Выстрел на сегодня уже использован')
      return
    }
    selectCell(coordinate)
  }

  return (
    <div className="board-wrap">
      <div className="board-holly board-holly-l" aria-hidden />
      <div className="board-holly board-holly-r" aria-hidden />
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
            {COLS.map((c, colIdx) => {
              const coordinate = `${c}${r}`
              const cell = byCoord.get(coordinate)!
              const revealed = cell.isRevealed
              const locked = !revealed && !canSelectCell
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
                  style={{ touchAction: 'manipulation', zIndex: 2, transformStyle: 'preserve-3d' }}
                  initial={{ opacity: 0, scale: 0.78, y: 14 }}
                  animate={{
                    opacity: 1,
                    scale: selected === coordinate ? 1.07 : 1,
                    y: 0,
                  }}
                  transition={{
                    delay: 0.025 * ((r - 1) * 7 + colIdx),
                    type: 'spring',
                    stiffness: 260,
                    damping: 18,
                  }}
                  whileHover={revealed || locked ? undefined : { y: -5, scale: 1.05 }}
                  whileTap={revealed ? undefined : { scale: 0.94 }}
                  onClick={() => onCellClick(coordinate, revealed)}
                  aria-label={`Поле ${coordinate}${revealed ? `, ${cell.outcome}` : ''}`}
                >
                  {!revealed && (
                    <>
                      <span className="cell-sheen" />
                      <span className="seal" />
                      <span className="cell-twinkle" />
                    </>
                  )}
                  <motion.span
                    className="cell-face"
                    key={revealed ? `open-${coordinate}` : `closed-${coordinate}`}
                    initial={revealed ? { scale: 0.6, opacity: 0, rotate: -12 } : false}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 14 }}
                  >
                    {revealed ? (
                      cell.outcome === 'hit' ? (
                        <MarkGift />
                      ) : (
                        <MarkMiss />
                      )
                    ) : (
                      <span className="cell-coord">{coordinate}</span>
                    )}
                  </motion.span>
                </motion.button>
              )
            })}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
