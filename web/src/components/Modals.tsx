import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { useGame } from '../game/GameContext'
import { getGuaranteeForDate } from '../game/logic'
import { hintAuthorForPackaging, hintVerseForPackaging } from '../game/seed'
import { CelebrateLottie } from './CelebrateLottie'
import { fireGuaranteeConfetti, fireHitConfetti } from './Confetti'
import { FestiveGift } from './FestiveGift'

function ResultSheet({
  children,
  className,
}: {
  children: ReactNode
  className: string
  active?: boolean
}) {
  // Без GSAP blur/rotateX — на части телефонов это давало долгий кадр и падение
  return <div className={`modal-sheet ${className} result-sheet-safe`}>{children}</div>
}

function SnowBurst() {
  return (
    <div className="modal-snow" aria-hidden>
      {Array.from({ length: 22 }, (_, i) => (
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
  const { selected, clearSelected, confirmShot, lastResult, today, state } = useGame()
  const holiday = getGuaranteeForDate(state, today)
  const isHoliday = Boolean(holiday && !state.claimedGuarantees.includes(holiday.id))
  const isNy = holiday?.guaranteeDate?.endsWith('01-01')
  const isBd = holiday?.guaranteeDate?.endsWith('01-08')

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
            className={`modal-sheet confirm-sheet${isHoliday ? ' holiday-confirm' : ''}`}
            initial={{ y: 64, opacity: 0, scale: 0.9, rotateX: 12 }}
            animate={{ y: 0, opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ y: 36, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirm-glow" aria-hidden />
            <p className="status-chip ready">
              {isNy ? 'С Новым годом!' : isBd ? 'С днём рождения!' : 'Новогодний выстрел'}
            </p>
            <h2 className="display" style={{ margin: '14px 0 8px', fontSize: 34 }}>
              Поле {selected}?
            </h2>
            <p className="muted hero-sub">
              {isHoliday
                ? 'Сегодня любое поле открывает праздничный подарок. Другого выстрела не будет.'
                : 'После открытия изменить выбор нельзя.'}
            </p>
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
                animate={{
                  boxShadow: [
                    '0 0 0 0 rgba(255,180,100,0.0)',
                    '0 0 28px 2px rgba(255,160,90,0.45)',
                    '0 0 0 0 rgba(255,180,100,0.0)',
                  ],
                }}
                transition={{ duration: 2.2, repeat: Infinity }}
                onClick={() => {
                  const cell = confirmShot()
                  if (cell?.outcome === 'hit') fireHitConfetti()
                }}
              >
                {isHoliday ? 'Открыть праздник' : 'Открыть подарок'}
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
  const packagingId =
    prize?.packagingId ??
    [...state.history]
      .reverse()
      .find((h) => lastResult && h.coordinate === lastResult.coordinate)?.packagingId ??
    null
  const verse = prize?.hintVerse ?? hintVerseForPackaging(packagingId)
  const verseAuthor = prize?.hintAuthor ?? hintAuthorForPackaging(packagingId)
  const isHoliday = Boolean(prize?.isGuarantee)
  const isNy = prize?.guaranteeDate?.endsWith('01-01')
  const isBd = prize?.guaranteeDate?.endsWith('01-08')
  const [showLottie, setShowLottie] = useState(false)

  useEffect(() => {
    if (lastResult?.outcome === 'hit') {
      if (isHoliday) fireGuaranteeConfetti()
      else fireHitConfetti()
      setShowLottie(true)
      const t = window.setTimeout(() => setShowLottie(false), isHoliday ? 3200 : 2400)
      return () => window.clearTimeout(t)
    }
    setShowLottie(false)
  }, [lastResult, isHoliday])

  const title = isNy
    ? 'С Новым годом!'
    : isBd
      ? 'С днём рождения!'
      : lastResult?.outcome === 'hit'
        ? 'Новогодняя удача!'
        : 'Это поле пустое'

  const sub = isHoliday
    ? 'Это твой праздничный подарок. Под ёлкой — коробка с номером. Сегодня больше выстрелов нет.'
    : lastResult?.outcome === 'hit'
      ? 'Под ёлкой ждёт коробка. Возьми её и открой сюрприз.'
      : 'Ничего страшного — завтра новая попытка и новый шанс на подарок.'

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
            className={
              isHoliday
                ? 'guarantee-sheet'
                : lastResult.outcome === 'hit'
                  ? 'hit-sheet'
                  : 'miss-sheet'
            }
          >
            <SnowBurst />
            {lastResult.outcome === 'hit' ? (
              <>
                <p className="status-chip ready">
                  {isNy ? 'Новый год' : isBd ? 'День рождения' : 'Попадание!'}
                </p>
                <FestiveGift big />
                <h2
                  className="display"
                  style={{ margin: '4px 0 8px', fontSize: isHoliday ? 34 : 32, textAlign: 'center' }}
                >
                  {title}
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  {sub}
                </p>
                <div style={{ margin: '18px 0', textAlign: 'center' }}>
                  <motion.span
                    className={`packaging-pill${isHoliday ? ' packaging-pill-holiday' : ''}`}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 12 }}
                  >
                    Коробка {packagingId ?? '—'}
                  </motion.span>
                </div>
                {lastResult.outcome === 'hit' && verse && (
                  <motion.div
                    className="gift-hint-block"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                  >
                    <p className="gift-hint-label">{verseAuthor ? 'Стихи' : 'Записка'}</p>
                    <p className="gift-hint-verse">{verse}</p>
                    {verseAuthor && <p className="gift-hint-author">— {verseAuthor}</p>}
                  </motion.div>
                )}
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
                  {title}
                </h2>
                <p className="muted hero-sub" style={{ textAlign: 'center' }}>
                  {sub}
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

/** Старый отдельный claim больше не нужен — гарантия идёт через поле */
export function GuaranteeModal() {
  return null
}
