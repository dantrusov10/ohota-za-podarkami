import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { useGame } from '../game/GameContext'
import { useCinematicReveal } from '../hooks/useCinematicReveal'
import { CelebrateLottie } from './CelebrateLottie'
import { fireGuaranteeConfetti, fireHitConfetti } from './Confetti'
import { FestiveGift } from './FestiveGift'

function ResultSheet({
  children,
  className,
  active,
}: {
  children: ReactNode
  className: string
  active: boolean
}) {
  const ref = useCinematicReveal(active)
  return (
    <div ref={ref} className={`modal-sheet ${className}`} style={{ transformStyle: 'preserve-3d' }}>
      {children}
    </div>
  )
}

export function ConfirmModal() {
  const { selected, clearSelected, confirmShot, lastResult } = useGame()

  return (
    <AnimatePresence>
      {selected && !lastResult && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={clearSelected}
        >
          <motion.div
            className="modal-sheet"
            initial={{ y: 56, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="status-chip ready">Выстрел</p>
            <h2 className="display" style={{ margin: '14px 0 8px', fontSize: 34 }}>
              Координата {selected}?
            </h2>
            <p className="muted hero-sub">После открытия изменить выбор нельзя.</p>
            <div className="row" style={{ marginTop: 20 }}>
              <button type="button" className="btn btn-ghost" onClick={clearSelected}>
                Отмена
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  const cell = confirmShot()
                  if (cell?.outcome === 'hit') fireHitConfetti()
                }}
              >
                Открыть
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ResultModal() {
  const { lastResult, clearLastResult, state } = useGame()
  const prize = lastResult?.prizeId
    ? state.prizes.find((p) => p.id === lastResult.prizeId)
    : null
  const [showLottie, setShowLottie] = useState(false)

  useEffect(() => {
    if (lastResult?.outcome === 'hit') {
      fireHitConfetti()
      setShowLottie(true)
      const t = window.setTimeout(() => setShowLottie(false), 2200)
      return () => window.clearTimeout(t)
    }
    setShowLottie(false)
  }, [lastResult])

  return (
    <AnimatePresence>
      {lastResult && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <CelebrateLottie active={showLottie && lastResult.outcome === 'hit'} />
          <ResultSheet
            active
            className={lastResult.outcome === 'hit' ? 'hit-sheet' : 'miss-sheet'}
          >
            {lastResult.outcome === 'hit' ? (
              <>
                <p className="status-chip ready">Попадание</p>
                <FestiveGift big />
                <h2 className="display" style={{ margin: '4px 0 8px', fontSize: 32, textAlign: 'center' }}>
                  Удача на твоей стороне
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  Под ёлкой ждёт коробка. Возьми её и открой сюрприз.
                </p>
                <div style={{ margin: '18px 0', textAlign: 'center' }}>
                  <span className="packaging-pill">Коробка {prize?.packagingId ?? '—'}</span>
                </div>
              </>
            ) : (
              <>
                <p className="status-chip">Мимо</p>
                <motion.div
                  className="miss-ring"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                />
                <h2 className="display" style={{ margin: '8px 0 8px', fontSize: 32, textAlign: 'center' }}>
                  Эта координата пустая
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  Ничего страшного — завтра новая сцена и новая попытка.
                </p>
              </>
            )}
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 18 }}
              onClick={clearLastResult}
            >
              Продолжить
            </button>
          </ResultSheet>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function GuaranteeModal() {
  const { pendingGuarantee, claimTodayGuarantee, lastClaimedGuarantee, clearGuaranteeClaimed } =
    useGame()

  const showPrompt = Boolean(pendingGuarantee) && !lastClaimedGuarantee
  const showClaimed = Boolean(lastClaimedGuarantee)
  const prize = lastClaimedGuarantee ?? pendingGuarantee

  useEffect(() => {
    if (lastClaimedGuarantee) fireGuaranteeConfetti()
  }, [lastClaimedGuarantee])

  return (
    <AnimatePresence>
      {(showPrompt || showClaimed) && prize && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ResultSheet active className="guarantee-sheet">
            {showPrompt ? (
              <>
                <p className="status-chip ready">
                  {prize.guaranteeDate?.endsWith('01-01') ? 'Новый год' : 'День рождения'}
                </p>
                <FestiveGift big />
                <h2 className="display" style={{ margin: '4px 0 8px', fontSize: 32, textAlign: 'center' }}>
                  Сегодня подарок гарантирован
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  Без координат и промахов — просто потому что ты заслуживаешь.
                </p>
                <div style={{ margin: '18px 0', textAlign: 'center' }}>
                  <span className="packaging-pill">Коробка {prize.packagingId}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={claimTodayGuarantee}
                >
                  Получить подарок
                </button>
              </>
            ) : (
              <>
                <p className="status-chip ready">Готово</p>
                <h2 className="display" style={{ margin: '12px 0 8px', fontSize: 30, textAlign: 'center' }}>
                  Коробка {prize.packagingId} — твоя
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  А обычный выстрел по полю сегодня всё равно доступен.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: 16 }}
                  onClick={clearGuaranteeClaimed}
                >
                  К полю
                </button>
              </>
            )}
          </ResultSheet>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
