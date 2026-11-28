import { motion } from 'framer-motion'

/** Новогодняя коробка с cinematic unwrap */
export function FestiveGift({ big = false }: { big?: boolean }) {
  return (
    <div className={`festive-gift-stage${big ? ' is-big' : ''}`} aria-hidden>
      <motion.div
        className="fg-rays"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: [0, 0.55, 0.25], scale: [0.6, 1.15, 1] }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      />
      <motion.div
        className="fg-burst"
        initial={{ scale: 0.15, opacity: 0 }}
        animate={{ scale: 1.55, opacity: [0, 0.75, 0] }}
        transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
      />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <motion.span
          key={i}
          className="fg-flake"
          style={{ left: `${8 + i * 11}%` }}
          initial={{ y: 28, opacity: 0, scale: 0.6 }}
          animate={{
            y: [-8, -48 - (i % 4) * 10],
            opacity: [0, 1, 0],
            rotate: 120 + i * 40,
            x: (i % 2 === 0 ? 1 : -1) * (8 + i * 2),
          }}
          transition={{ duration: 1.55, delay: 0.12 + i * 0.05, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className={`festive-gift${big ? ' festive-gift-big' : ''}`}
        initial={{ scale: 0.42, y: 36, opacity: 0, rotate: -14 }}
        animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 13 }}
      >
        <motion.div
          className="fg-spark fg-s1"
          animate={{ opacity: [0.15, 1, 0.15], scale: [0.65, 1.4, 0.65] }}
          transition={{ duration: 1.35, repeat: Infinity }}
        />
        <motion.div
          className="fg-spark fg-s2"
          animate={{ opacity: [0.1, 1, 0.1], scale: [0.55, 1.45, 0.55] }}
          transition={{ duration: 1.65, repeat: Infinity, delay: 0.3 }}
        />
        <motion.div
          className="fg-spark fg-s3"
          animate={{ opacity: [0.12, 0.95, 0.12], scale: [0.7, 1.3, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.65 }}
        />

        <motion.div
          className="fg-lid"
          initial={{ y: 0, rotate: 0, x: 0 }}
          animate={{ y: -32, rotate: -22, x: -6 }}
          transition={{ delay: 0.38, type: 'spring', stiffness: 130, damping: 8 }}
        />
        <div className="fg-box" />
        <motion.div
          className="fg-ribbon-v"
          initial={{ scaleY: 1, opacity: 1 }}
          animate={{ scaleY: 0.2, opacity: 0.35, y: 10 }}
          transition={{ delay: 0.45, duration: 0.45 }}
        />
        <motion.div
          className="fg-ribbon-h"
          initial={{ scaleX: 1, opacity: 1 }}
          animate={{ scaleX: 0.15, opacity: 0.25, x: 18 }}
          transition={{ delay: 0.48, duration: 0.45 }}
        />
        <motion.div
          className="fg-bow"
          initial={{ scale: 0.5, y: 0 }}
          animate={{ scale: [1, 1.12, 1], y: [-2, -6, -2] }}
          transition={{ delay: 0.52, duration: 2.2, repeat: Infinity }}
        />
        <motion.div
          className="fg-glow"
          animate={{ opacity: [0.3, 0.9, 0.3], scale: [0.92, 1.1, 0.92] }}
          transition={{ duration: 2.1, repeat: Infinity }}
        />
        <motion.div
          className="fg-shine"
          animate={{ x: ['-120%', '140%'] }}
          transition={{ duration: 2.4, delay: 0.7, repeat: Infinity, repeatDelay: 1.8 }}
        />
      </motion.div>
    </div>
  )
}
