import { motion } from 'framer-motion'

/** Яркая новогодняя коробка с unwrap-анимацией */
export function FestiveGift({ big = false }: { big?: boolean }) {
  return (
    <div className={`festive-gift-stage${big ? ' is-big' : ''}`} aria-hidden>
      <motion.div
        className="fg-burst"
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: 1.4, opacity: [0, 0.7, 0] }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.span
          key={i}
          className="fg-flake"
          style={{ left: `${12 + i * 14}%` }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: [-10, -40 - i * 6], opacity: [0, 1, 0], rotate: 180 }}
          transition={{ duration: 1.4, delay: 0.15 + i * 0.07, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className={`festive-gift${big ? ' festive-gift-big' : ''}`}
        initial={{ scale: 0.55, y: 28, opacity: 0, rotate: -10 }}
        animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 14 }}
      >
        <motion.div
          className="fg-spark fg-s1"
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.7, 1.35, 0.7] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        <motion.div
          className="fg-spark fg-s2"
          animate={{ opacity: [0.1, 1, 0.1], scale: [0.6, 1.4, 0.6] }}
          transition={{ duration: 1.7, repeat: Infinity, delay: 0.35 }}
        />
        <motion.div
          className="fg-spark fg-s3"
          animate={{ opacity: [0.15, 0.95, 0.15], scale: [0.8, 1.25, 0.8] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
        />
        <motion.div
          className="fg-lid"
          initial={{ y: 0, rotate: 0 }}
          animate={{ y: -26, rotate: -18 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 140, damping: 9 }}
        />
        <div className="fg-box" />
        <div className="fg-ribbon-v" />
        <div className="fg-ribbon-h" />
        <motion.div
          className="fg-bow"
          initial={{ scale: 0.6 }}
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ delay: 0.55, duration: 1.8, repeat: Infinity }}
        />
        <motion.div
          className="fg-glow"
          animate={{ opacity: [0.35, 0.85, 0.35], scale: [0.95, 1.08, 0.95] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.div>
    </div>
  )
}
