import { Fragment, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { COLS, ROWS } from '../game/types'
import { useGame } from '../game/GameContext'
import { stageDirector } from '../lib/stageDirector'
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
    // Фон реагирует на любой тап по клетке
    stageDirector.seekFromCell(coordinate)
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
            {COLS.map((c) => {
              const coordinate = `${c}${r}`
              const cell = byCoord.get(coordinate)
              if (!cell) return null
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
                <button
                  key={coordinate}
                  type="button"
                  className={cls}
                  style={{ touchAction: 'manipulation', zIndex: 2 }}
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
                </button>
              )
            })}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
