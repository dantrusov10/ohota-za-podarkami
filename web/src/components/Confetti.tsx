import confetti from 'canvas-confetti'

const palette = ['#ff3b4a', '#ffc857', '#fff6ec', '#7dffb3', '#ff7a6e', '#b7a7ff', '#ffd15a', '#9ec9ff']

export function fireHitConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const burst = (opts: confetti.Options) => {
    void confetti({
      ...opts,
      colors: palette,
      disableForReducedMotion: true,
    })
  }

  burst({
    particleCount: 110,
    spread: 86,
    startVelocity: 48,
    gravity: 0.8,
    scalar: 1.05,
    origin: { y: 0.62 },
  })

  window.setTimeout(() => {
    burst({ particleCount: 40, angle: 60, spread: 58, origin: { x: 0.02, y: 0.72 }, scalar: 0.9 })
    burst({ particleCount: 40, angle: 120, spread: 58, origin: { x: 0.98, y: 0.72 }, scalar: 0.9 })
  }, 140)

  window.setTimeout(() => {
    burst({
      particleCount: 28,
      spread: 360,
      startVelocity: 22,
      ticks: 140,
      gravity: 0.45,
      origin: { x: 0.5, y: 0.4 },
      shapes: ['circle', 'square'],
      scalar: 0.7,
    })
  }, 280)
}

export function fireGuaranteeConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const end = Date.now() + 1600
  const frame = () => {
    void confetti({
      particleCount: 5,
      startVelocity: 30,
      spread: 360,
      ticks: 90,
      gravity: 0.65,
      origin: { x: Math.random(), y: Math.random() * 0.35 },
      colors: palette,
      scalar: 1,
    })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}
