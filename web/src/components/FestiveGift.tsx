import { motion } from 'framer-motion'

/** Cinematic gift unwrap — layered box, foil, bow, lid */
export function FestiveGift({ big = false }: { big?: boolean }) {
  return (
    <div className={`festive-gift-stage${big ? ' is-big' : ''}`} aria-hidden>
      <motion.div
        className="fg-rays"
        initial={{ opacity: 0, scale: 0.55 }}
        animate={{ opacity: [0, 0.6, 0.28], scale: [0.55, 1.2, 1] }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      />
      <motion.div
        className="fg-burst"
        initial={{ scale: 0.12, opacity: 0 }}
        animate={{ scale: 1.65, opacity: [0, 0.8, 0] }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <motion.span
          key={i}
          className="fg-flake"
          style={{ left: `${8 + i * 11}%` }}
          initial={{ y: 30, opacity: 0, scale: 0.5 }}
          animate={{
            y: [-10, -55 - (i % 4) * 12],
            opacity: [0, 1, 0],
            rotate: 140 + i * 35,
            x: (i % 2 === 0 ? 1 : -1) * (10 + i * 2),
          }}
          transition={{ duration: 1.6, delay: 0.1 + i * 0.05, ease: 'easeOut' }}
        />
      ))}

      <motion.div
        className={`festive-gift${big ? ' festive-gift-big' : ''}`}
        initial={{ scale: 0.4, y: 40, opacity: 0, rotate: -12 }}
        animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 210, damping: 13 }}
      >
        <motion.div
          className="fg-spark fg-s1"
          animate={{ opacity: [0.15, 1, 0.15], scale: [0.65, 1.45, 0.65] }}
          transition={{ duration: 1.35, repeat: Infinity }}
        />
        <motion.div
          className="fg-spark fg-s2"
          animate={{ opacity: [0.1, 1, 0.1], scale: [0.55, 1.5, 0.55] }}
          transition={{ duration: 1.65, repeat: Infinity, delay: 0.3 }}
        />
        <motion.div
          className="fg-spark fg-s3"
          animate={{ opacity: [0.12, 0.95, 0.12], scale: [0.7, 1.35, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.65 }}
        />

        <div className="fg-shadow" />

        <motion.div
          className="fg-lid"
          initial={{ y: 0, rotate: 0, x: 0 }}
          animate={{ y: -38, rotate: -26, x: -10 }}
          transition={{ delay: 0.42, type: 'spring', stiffness: 120, damping: 9 }}
        >
          <span className="fg-lid-top" />
          <span className="fg-lid-lip" />
        </motion.div>

        <div className="fg-box">
          <span className="fg-box-face" />
          <span className="fg-box-side" />
          <span className="fg-foil" />
          <span className="fg-pattern" />
        </div>

        <motion.div
          className="fg-ribbon-v"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0.85 }}
        />
        <motion.div className="fg-ribbon-h" />

        <motion.div
          className="fg-bow"
          initial={{ scale: 0.45, y: 4 }}
          animate={{ scale: [1, 1.1, 1], y: [-4, -8, -4] }}
          transition={{ delay: 0.55, duration: 2.2, repeat: Infinity }}
        >
          <span className="fg-bow-l" />
          <span className="fg-bow-r" />
          <span className="fg-bow-knot" />
        </motion.div>

        <motion.div
          className="fg-glow"
          animate={{ opacity: [0.28, 0.9, 0.28], scale: [0.9, 1.12, 0.9] }}
          transition={{ duration: 2.1, repeat: Infinity }}
        />
        <motion.div
          className="fg-shine"
          animate={{ x: ['-130%', '150%'] }}
          transition={{ duration: 2.5, delay: 0.75, repeat: Infinity, repeatDelay: 1.6 }}
        />
      </motion.div>
    </div>
  )
}
