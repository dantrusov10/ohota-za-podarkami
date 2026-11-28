import { type ReactNode, useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { gameAudio } from '../../lib/audio'

type Stage = 'rules' | 'play' | 'success'

export function MinigameFrame({
  rules,
  children,
  onSuccess,
  successTitle = 'Чудо свершилось!',
  successText = 'Можно открывать клетку на поле.',
}: {
  rules: string[]
  children: (win: () => void) => ReactNode
  onSuccess: () => void
  successTitle?: string
  successText?: string
}) {
  const [stage, setStage] = useState<Stage>('rules')

  const win = useCallback(() => {
    gameAudio.playHit()
    setStage('success')
  }, [])

  if (stage === 'rules') {
    return (
      <div className="mg-rules">
        <p className="mg-rules-title">Как играть</p>
        <ul className="mg-rules-list">
          {rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 12 }}
          onClick={() => {
            gameAudio.playSelect()
            setStage('play')
          }}
        >
          Начать
        </button>
      </div>
    )
  }

  if (stage === 'success') {
    return (
      <motion.div
        className="mg-success"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
      >
        <div className="mg-success-burst" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{ ['--i' as string]: i }} />
          ))}
        </div>
        <p className="mg-success-emoji" aria-hidden>
          ✦
        </p>
        <h3 className="display" style={{ margin: '0 0 6px', fontSize: 28 }}>
          {successTitle}
        </h3>
        <p className="muted hero-sub" style={{ marginBottom: 16 }}>
          {successText}
        </p>
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() => {
            gameAudio.playOpen()
            onSuccess()
          }}
        >
          Дальше
        </button>
      </motion.div>
    )
  }

  return <>{children(win)}</>
}
