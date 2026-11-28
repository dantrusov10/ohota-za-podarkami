import { useMemo } from 'react'
import flake from '../assets/scene/flake-ornate.jpg'

type Flake = {
  id: number
  left: number
  delay: number
  duration: number
  size: number
  opacity: number
  drift: number
  layer: number
}

export function Snowfall() {
  const flakes = useMemo<Flake[]>(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const layer = i % 3
        return {
          id: i,
          left: (i * 19 + (i % 5) * 9) % 100,
          delay: -((i * 0.53) % 16),
          duration: (layer === 0 ? 16 : layer === 1 ? 12 : 9) + (i % 4) * 1.1,
          size: layer === 0 ? 18 + (i % 3) * 4 : layer === 1 ? 28 + (i % 3) * 6 : 40 + (i % 3) * 8,
          opacity: layer === 0 ? 0.35 : layer === 1 ? 0.55 : 0.72,
          drift: 24 + (i % 8) * 12,
          layer,
        }
      }),
    [],
  )

  return (
    <div className="snowfall" aria-hidden>
      {flakes.map((f) => (
        <span
          key={f.id}
          className={`snowflake snow-layer-${f.layer}`}
          style={{
            left: `${f.left}%`,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.duration}s`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            zIndex: 3 + f.layer,
            ['--drift' as string]: `${f.drift}px`,
            ['--spin' as string]: `${f.id % 2 === 0 ? 360 : -360}deg`,
          }}
        >
          <img src={flake} alt="" className="flake-img" />
        </span>
      ))}
    </div>
  )
}
