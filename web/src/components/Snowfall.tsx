import { useMemo } from 'react'

const FLAKE_PATHS = [
  // classic 6-point
  'M12 2v20M2 12h20M4.5 4.5l15 15M19.5 4.5l-15 15M12 2l2.2 4.2L12 6.2 9.8 6.2 12 2zm0 15.6l2.2 4.2-2.2-2.2-2.2 2.2 2.2-4.2z',
  // ornate
  'M12 1.5v21M1.5 12h21M4 4l16 16M20 4 4 20M12 1.5l3 5.5h-6L12 1.5zm0 15.5l3 5.5h-6L12 17zM3.5 9.5l4 1.2-1.2 4M20.5 9.5l-4 1.2 1.2 4',
  // crystal
  'M12 2v20M3 7.5l18 9M21 7.5l-18 9M12 2l4 7H8l4-7zm0 13l4 7H8l4-7z',
]

function FlakeSvg({ variant, size }: { variant: number; size: number }) {
  const path = FLAKE_PATHS[variant % FLAKE_PATHS.length]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  )
}

type Flake = {
  id: number
  left: number
  delay: number
  duration: number
  size: number
  opacity: number
  drift: number
  variant: number
  blur: number
}

export function Snowfall() {
  const flakes = useMemo<Flake[]>(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: (i * 17 + (i % 5) * 7) % 100,
        delay: -((i * 0.37) % 12),
        duration: 10 + (i % 8) * 1.4,
        size: i % 6 === 0 ? 18 + (i % 3) * 4 : 9 + (i % 5) * 2,
        opacity: 0.35 + (i % 5) * 0.1,
        drift: 18 + (i % 7) * 8,
        variant: i % 3,
        blur: i % 9 === 0 ? 0.6 : 0,
      })),
    [],
  )

  return (
    <div className="snowfall" aria-hidden>
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.duration}s`,
            opacity: f.opacity,
            color: 'rgba(255,246,236,0.92)',
            filter: f.blur ? `blur(${f.blur}px)` : undefined,
            ['--drift' as string]: `${f.drift}px`,
            ['--spin' as string]: `${f.id % 2 === 0 ? 360 : -360}deg`,
          }}
        >
          <FlakeSvg variant={f.variant} size={f.size} />
        </span>
      ))}
    </div>
  )
}
