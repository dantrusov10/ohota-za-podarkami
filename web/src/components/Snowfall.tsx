import { useMemo } from 'react'

function FlakeSvg({ variant, size }: { variant: number; size: number }) {
  if (variant === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <path d="M16 2v28M2 16h28M6.5 6.5l19 19M25.5 6.5l-19 19" />
          <path d="M16 6l3 3-3 1.5L13 9l3-3zm0 17l3 3-3 1.5-3-1.5 3-3z" />
          <path d="M7 16l3-3 1.5 3L10 19 7 16zm15 0l3-3 1.5 3L25 19l-3-3z" />
          <path d="M9 9l2.5.8-.8 2.5M23 9l-2.5.8.8 2.5M9 23l2.5-.8-.8-2.5M23 23l-2.5-.8.8-2.5" />
        </g>
        <circle cx="16" cy="16" r="1.8" fill="currentColor" />
      </svg>
    )
  }
  if (variant === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 3v26M4 16h24" />
          <path d="M16 3l4 7H12L16 3zm0 19l4 7H12l4-7z" />
          <path d="M4 16l7-4v8L4 16zm17 0l7-4v8l-7-4z" />
          <path d="M7 7l5 2-2 5M25 7l-5 2 2 5M7 25l5-2-2-5M25 25l-5-2 2-5" />
        </g>
        <circle cx="16" cy="16" r="2" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        <path d="M16 2v28M3 10l26 12M29 10 3 22" />
        <path d="M16 2l2.8 5.2H13.2L16 2zM16 24.8l2.8 5.2h-5.6L16 24.8z" />
        <path d="M5.2 11.2l5.5 1.4-1.4 5.5M26.8 11.2l-5.5 1.4 1.4 5.5" />
        <path d="M8 8.5l3 1-1 3M24 8.5l-3 1 1 3" />
      </g>
      <circle cx="16" cy="16" r="1.6" fill="currentColor" />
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
  layer: number
}

export function Snowfall() {
  const flakes = useMemo<Flake[]>(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const layer = i % 3
        return {
          id: i,
          left: (i * 13 + (i % 7) * 5) % 100,
          delay: -((i * 0.41) % 14),
          duration: (layer === 0 ? 14 : layer === 1 ? 11 : 8) + (i % 5) * 0.9,
          size: layer === 0 ? 10 + (i % 4) * 2 : layer === 1 ? 14 + (i % 3) * 3 : 18 + (i % 4) * 3,
          opacity: layer === 0 ? 0.35 : layer === 1 ? 0.55 : 0.75,
          drift: 20 + (i % 9) * 10,
          variant: i % 3,
          blur: layer === 0 ? 0.8 : 0,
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
            opacity: f.opacity,
            color: 'rgba(255,246,236,0.95)',
            filter: f.blur ? `blur(${f.blur}px)` : undefined,
            zIndex: 3 + f.layer,
            ['--drift' as string]: `${f.drift}px`,
            ['--spin' as string]: `${f.id % 2 === 0 ? 400 : -400}deg`,
          }}
        >
          <FlakeSvg variant={f.variant} size={f.size} />
        </span>
      ))}
    </div>
  )
}
