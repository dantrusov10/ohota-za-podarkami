import confetti from 'canvas-confetti'

const palette = ['#ff3b4a', '#ffc857', '#fff6ec', '#7dffb3', '#ff7a6e', '#b7a7ff', '#ffd15a', '#9ec9ff']

export function fireHitConfetti() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const burst = (opts: confetti.Options) => {
      try {
        void confetti({
          ...opts,
          colors: palette,
          disableForReducedMotion: true,
        })
      } catch {
        /* confetti optional */
      }
    }

    burst({
      particleCount: 90,
      spread: 80,
      startVelocity: 42,
      gravity: 0.85,
      scalar: 1,
      origin: { y: 0.62 },
    })

    window.setTimeout(() => {
      burst({ particleCount: 28, angle: 60, spread: 55, origin: { x: 0.02, y: 0.72 }, scalar: 0.85 })
      burst({ particleCount: 28, angle: 120, spread: 55, origin: { x: 0.98, y: 0.72 }, scalar: 0.85 })
    }, 140)
  } catch {
    /* confetti optional */
  }
}

export function fireGuaranteeConfetti() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const end = Date.now() + 1200
    const frame = () => {
      try {
        void confetti({
          particleCount: 4,
          startVelocity: 28,
          spread: 360,
          ticks: 80,
          gravity: 0.65,
          origin: { x: Math.random(), y: Math.random() * 0.35 },
          colors: palette,
          scalar: 0.95,
        })
      } catch {
        return
      }
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  } catch {
    /* confetti optional */
  }
}
