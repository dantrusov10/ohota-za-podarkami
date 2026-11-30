import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, type ReactNode } from 'react'
import { useGame } from '../game/GameContext'
import { getGuaranteeForDate } from '../game/logic'
import { hintAuthorForPackaging, hintVerseForPackaging } from '../game/seed'
import { fireGuaranteeConfetti, fireHitConfetti } from './Confetti'
import { FestiveGift } from './FestiveGift'

function ResultSheet({ children, className }: { children: ReactNode; className: string }) {
  return <div className={`modal-sheet ${className} result-sheet-safe`}>{children}</div>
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
            initial={{ y: 64, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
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
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => confirmShot()}
              >
                {isHoliday ? 'Открыть праздник' : 'Открыть подарок'}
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

  useEffect(() => {
    if (!lastResult || lastResult.outcome !== 'hit') return
    const t = window.setTimeout(() => {
      try {
        if (isHoliday) fireGuaranteeConfetti()
        else fireHitConfetti()
      } catch {
        /* confetti optional */
      }
    }, 60)
    return () => window.clearTimeout(t)
  }, [lastResult, isHoliday])

  if (!lastResult) return null

  const title = isNy
    ? 'С Новым годом!'
    : isBd
      ? 'С днём рождения!'
      : lastResult.outcome === 'hit'
        ? 'Новогодняя удача!'
        : 'Это поле пустое'

  const sub = isHoliday
    ? 'Это твой праздничный подарок. Под ёлкой — коробка с номером. Сегодня больше выстрелов нет.'
    : lastResult.outcome === 'hit'
      ? 'Под ёлкой ждёт коробка. Возьми её и открой сюрприз.'
      : 'Ничего страшного — завтра новая попытка и новый шанс на подарок.'

  return (
    <div className="modal-backdrop">
      <ResultSheet
        className={
          isHoliday ? 'guarantee-sheet' : lastResult.outcome === 'hit' ? 'hit-sheet' : 'miss-sheet'
        }
      >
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
              <span className={`packaging-pill${isHoliday ? ' packaging-pill-holiday' : ''}`}>
                Коробка {packagingId ?? '—'}
              </span>
            </div>
            {verse && (
              <div className="gift-hint-block">
                <p className="gift-hint-label">{verseAuthor ? 'Стихи' : 'Записка'}</p>
                <p className="gift-hint-verse">{verse}</p>
                {verseAuthor && <p className="gift-hint-author">— {verseAuthor}</p>}
              </div>
            )}
          </>
        ) : (
          <>
            <p className="status-chip">Мимо</p>
            <div className="miss-ring" />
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
    </div>
  )
}

/** Старый отдельный claim больше не нужен — гарантия идёт через поле */
export function GuaranteeModal() {
  return null
}
