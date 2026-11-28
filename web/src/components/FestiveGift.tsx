import { motion } from 'framer-motion'

/** Праздничная CSS-коробка вместо тяжёлого/слабого 3D */
export function FestiveGift({ big = false }: { big?: boolean }) {
  return (
    <motion.div
      className={`festive-gift${big ? ' festive-gift-big' : ''}`}
      initial={{ scale: 0.7, y: 18, opacity: 0, rotate: -6 }}
      animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 14 }}
      aria-hidden
    >
      <motion.div
        className="fg-spark fg-s1"
        animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
        transition={{ duration: 1.6, repeat: Infinity }}
      />
      <motion.div
        className="fg-spark fg-s2"
        animate={{ opacity: [0.1, 0.9, 0.1], scale: [0.7, 1.3, 0.7] }}
        transition={{ duration: 1.9, repeat: Infinity, delay: 0.4 }}
      />
      <motion.div
        className="fg-lid"
        initial={{ y: 0, rotate: 0 }}
        animate={{ y: -18, rotate: -12 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 120, damping: 10 }}
      />
      <div className="fg-box" />
      <div className="fg-ribbon-v" />
      <div className="fg-ribbon-h" />
      <div className="fg-bow" />
      <motion.div
        className="fg-glow"
        animate={{ opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 2.2, repeat: Infinity }}
      />
    </motion.div>
  )
}
