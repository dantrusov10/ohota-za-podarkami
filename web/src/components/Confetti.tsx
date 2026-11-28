import confetti from 'canvas-confetti'

const palette = ['#ff7a6e', '#ffb4a2', '#ffc857', '#b7a7ff', '#9ec9ff', '#fff6ec', '#e889b0']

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
    particleCount: 70,
    spread: 78,
    startVelocity: 42,
    gravity: 0.85,
    scalar: 0.95,
    origin: { y: 0.62 },
  })

  window.setTimeout(() => {
    burst({ particleCount: 28, angle: 60, spread: 52, origin: { x: 0.05, y: 0.7 }, scalar: 0.8 })
    burst({ particleCount: 28, angle: 120, spread: 52, origin: { x: 0.95, y: 0.7 }, scalar: 0.8 })
  }, 160)

  window.setTimeout(() => {
    burst({
      particleCount: 18,
      spread: 360,
      startVelocity: 18,
      ticks: 120,
      gravity: 0.5,
      origin: { x: 0.5, y: 0.45 },
      shapes: ['circle'],
      scalar: 0.6,
    })
  }, 280)
}

export function fireGuaranteeConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const end = Date.now() + 1400
  const frame = () => {
    void confetti({
      particleCount: 4,
      startVelocity: 26,
      spread: 360,
      ticks: 80,
      gravity: 0.7,
      origin: { x: Math.random(), y: Math.random() * 0.35 },
      colors: palette,
      scalar: 0.9,
    })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}
