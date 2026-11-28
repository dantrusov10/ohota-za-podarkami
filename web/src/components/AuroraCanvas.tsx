import { useEffect, useRef } from 'react'

/** Continuous aurora — soft video-like wash behind the UI */
export function AuroraCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const ribbons = [
      { hue: 150, sat: 70, y: 0.18, amp: 0.08, speed: 0.18, thick: 0.14, phase: 0 },
      { hue: 280, sat: 65, y: 0.28, amp: 0.1, speed: 0.14, thick: 0.16, phase: 1.7 },
      { hue: 190, sat: 60, y: 0.22, amp: 0.07, speed: 0.22, thick: 0.12, phase: 3.1 },
      { hue: 330, sat: 55, y: 0.34, amp: 0.09, speed: 0.11, thick: 0.13, phase: 4.4 },
      { hue: 45, sat: 70, y: 0.16, amp: 0.05, speed: 0.16, thick: 0.09, phase: 2.2 },
    ]

    const t0 = performance.now()
    const draw = (now: number) => {
      const t = (now - t0) / 1000
      ctx.clearRect(0, 0, w, h)

      // vertical night wash
      const sky = ctx.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, 'rgba(18, 10, 40, 0.15)')
      sky.addColorStop(0.45, 'rgba(10, 6, 24, 0)')
      sky.addColorStop(1, 'rgba(6, 4, 14, 0.2)')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)

      ctx.globalCompositeOperation = 'screen'
      for (const r of ribbons) {
        const baseY = h * r.y
        const amp = h * r.amp
        const thick = h * r.thick
        ctx.beginPath()
        for (let x = 0; x <= w; x += 8) {
          const n1 = Math.sin(x * 0.004 + t * r.speed + r.phase)
          const n2 = Math.sin(x * 0.009 - t * r.speed * 0.7 + r.phase * 1.3)
          const y = baseY + n1 * amp + n2 * amp * 0.45
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        for (let x = w; x >= 0; x -= 8) {
          const n1 = Math.sin(x * 0.004 + t * r.speed + r.phase)
          const n2 = Math.sin(x * 0.009 - t * r.speed * 0.7 + r.phase * 1.3)
          const y = baseY + n1 * amp + n2 * amp * 0.45 + thick
          ctx.lineTo(x, y)
        }
        ctx.closePath()
        const g = ctx.createLinearGradient(0, baseY - amp, 0, baseY + thick + amp)
        g.addColorStop(0, `hsla(${r.hue}, ${r.sat}%, 62%, 0)`)
        g.addColorStop(0.35, `hsla(${r.hue}, ${r.sat}%, 68%, 0.35)`)
        g.addColorStop(0.55, `hsla(${r.hue + 20}, ${r.sat}%, 72%, 0.42)`)
        g.addColorStop(1, `hsla(${r.hue}, ${r.sat}%, 55%, 0)`)
        ctx.fillStyle = g
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'

      // soft bloom pulses
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.4)
      const bloom = ctx.createRadialGradient(w * 0.35, h * 0.2, 0, w * 0.35, h * 0.2, w * 0.55)
      bloom.addColorStop(0, `rgba(120, 220, 180, ${0.08 + pulse * 0.06})`)
      bloom.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = bloom
      ctx.fillRect(0, 0, w, h * 0.55)

      const bloom2 = ctx.createRadialGradient(w * 0.7, h * 0.25, 0, w * 0.7, h * 0.25, w * 0.45)
      bloom2.addColorStop(0, `rgba(180, 140, 255, ${0.07 + (1 - pulse) * 0.05})`)
      bloom2.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = bloom2
      ctx.fillRect(0, 0, w, h * 0.55)

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="aurora-canvas" aria-hidden />
}
