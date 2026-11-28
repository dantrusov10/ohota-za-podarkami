import { motion } from 'framer-motion'
import { gameAudio } from '../lib/audio'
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
      onClick={() => {
        void (async () => {
          const first = !gameAudio.isReady
          await gameAudio.unlock()
          // Первый тап только «будит» аудио, не выключает
          if (first && state.config.soundEnabled) {
            gameAudio.setEnabled(true)
            gameAudio.playTap()
            return
          }
          toggleSound()
        })()
      }}
      whileTap={{ scale: 0.92 }}
    >
      <span className="sound-toggle-wave" />
      <span className="sound-toggle-label">{on ? '♪' : '×'}</span>
    </motion.button>
  )
}
