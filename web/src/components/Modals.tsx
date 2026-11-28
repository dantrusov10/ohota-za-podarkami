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

function SnowBurst() {
  return (
    <div className="modal-snow" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <motion.span
          key={i}
          className="modal-snowflake"
          style={{ left: `${(i * 17) % 100}%` }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: [0, 120 + (i % 5) * 20], opacity: [0, 1, 0], rotate: 200 }}
          transition={{ duration: 1.6 + (i % 4) * 0.2, delay: i * 0.04, ease: 'easeOut' }}
        />
      ))}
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
            className="modal-sheet confirm-sheet"
            initial={{ y: 64, opacity: 0, scale: 0.9, rotateX: 12 }}
            animate={{ y: 0, opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ y: 36, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirm-glow" aria-hidden />
            <p className="status-chip ready">Новогодний выстрел</p>
            <h2 className="display" style={{ margin: '14px 0 8px', fontSize: 34 }}>
              Поле {selected}?
            </h2>
            <p className="muted hero-sub">После открытия изменить выбор нельзя.</p>
            <div className="row" style={{ marginTop: 20 }}>
              <button type="button" className="btn btn-ghost" onClick={clearSelected}>
                Отмена
              </button>
              <motion.button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                animate={{ boxShadow: ['0 0 0 0 rgba(255,180,100,0.0)', '0 0 28px 2px rgba(255,160,90,0.45)', '0 0 0 0 rgba(255,180,100,0.0)'] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                onClick={() => {
                  const cell = confirmShot()
                  if (cell?.outcome === 'hit') fireHitConfetti()
                }}
              >
                Открыть подарок
              </motion.button>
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
      const t = window.setTimeout(() => setShowLottie(false), 2400)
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
            <SnowBurst />
            {lastResult.outcome === 'hit' ? (
              <>
                <p className="status-chip ready">Попадание!</p>
                <FestiveGift big />
                <h2 className="display" style={{ margin: '4px 0 8px', fontSize: 32, textAlign: 'center' }}>
                  Новогодняя удача!
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  Под ёлкой ждёт коробка. Возьми её и открой сюрприз.
                </p>
                <div style={{ margin: '18px 0', textAlign: 'center' }}>
                  <motion.span
                    className="packaging-pill"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 12 }}
                  >
                    Коробка {prize?.packagingId ?? '—'}
                  </motion.span>
                </div>
              </>
            ) : (
              <>
                <p className="status-chip">Мимо</p>
                <motion.div
                  className="miss-ring"
                  initial={{ scale: 0.7, opacity: 0, rotate: -20 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                />
                <h2 className="display" style={{ margin: '8px 0 8px', fontSize: 32, textAlign: 'center' }}>
                  Это поле пустое
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  Ничего страшного — завтра новая попытка и новый шанс на подарок.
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
            <SnowBurst />
            {showPrompt ? (
              <>
                <p className="status-chip ready">
                  {prize.guaranteeDate?.endsWith('01-01') ? 'С Новым годом!' : 'С днём рождения!'}
                </p>
                <FestiveGift big />
                <h2 className="display" style={{ margin: '4px 0 8px', fontSize: 32, textAlign: 'center' }}>
                  Сегодня подарок гарантирован
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  Без выстрелов и промахов — просто потому что ты заслуживаешь.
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
