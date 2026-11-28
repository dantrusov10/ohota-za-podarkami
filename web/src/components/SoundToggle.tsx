import { motion } from 'framer-motion'
import { useGame } from '../game/GameContext'

export function SoundToggle() {
  const { state, toggleSound } = useGame()
  const on = state.config.soundEnabled

  return (
    <motion.button
      type="button"
      className={`sound-toggle${on ? ' is-on' : ''}`}
      aria-label={on ? 'Выключить звук' : 'Включить звук'}
      title={on ? 'Звук вкл' : 'Звук выкл'}
      onClick={() => toggleSound()}
      whileTap={{ scale: 0.92 }}
    >
      <span className="sound-toggle-wave" />
      <span className="sound-toggle-label">{on ? '♪' : '×'}</span>
    </motion.button>
  )
}
