import { motion } from 'framer-motion'

export function Garland({ lit, total }: { lit: number; total: number }) {
  return (
    <div className="garland" aria-label={`День ${lit} из ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const on = i < lit
        return (
          <motion.span
            key={i}
            className={`garland-bulb${on ? ' on' : ''}`}
            initial={false}
            animate={
              on
                ? { opacity: [0.75, 1, 0.75], scaleY: [1.4, 1.7, 1.4] }
                : { opacity: 0.35, scaleY: 1 }
            }
            transition={
              on
                ? { duration: 1.8 + (i % 5) * 0.15, repeat: Infinity, delay: (i % 7) * 0.12 }
                : { duration: 0.3 }
            }
          />
        )
      })}
    </div>
  )
}
