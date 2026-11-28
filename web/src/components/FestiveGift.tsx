import { motion } from 'framer-motion'
import giftHero from '../assets/scene/gift-hero.jpg'

/** Painted gift reveal — illustrated hero art + light motion */
export function FestiveGift({ big = false }: { big?: boolean }) {
  return (
    <div className={`festive-gift-stage${big ? ' is-big' : ''}`} aria-hidden>
      <motion.div
        className="fg-rays"
        initial={{ opacity: 0, scale: 0.55 }}
        animate={{ opacity: [0, 0.55, 0.25], scale: [0.55, 1.15, 1] }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      />
      <motion.div
        className="fg-burst"
        initial={{ scale: 0.12, opacity: 0 }}
        animate={{ scale: 1.5, opacity: [0, 0.7, 0] }}
        transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.div
        className={`festive-gift-photo${big ? ' is-big' : ''}`}
        initial={{ scale: 0.72, y: 28, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 14 }}
      >
        <img src={giftHero} alt="" className="gift-hero-img" />
        <motion.div
          className="fg-shine"
          animate={{ x: ['-130%', '150%'] }}
          transition={{ duration: 2.6, delay: 0.5, repeat: Infinity, repeatDelay: 1.8 }}
        />
      </motion.div>
    </div>
  )
}
