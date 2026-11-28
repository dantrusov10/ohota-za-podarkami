import { useMemo } from 'react'
import { AuroraCanvas } from './AuroraCanvas'
import { SceneProps } from './SceneProps'
import { Snowfall } from './Snowfall'

export function Atmosphere() {
  const stars = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + (i % 9) * 7) % 100}%`,
        top: `${(i * 11 + 3) % 58}%`,
        size: i % 8 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.2,
        delay: `${(i % 12) * 0.35}s`,
        dur: `${2.4 + (i % 6) * 0.4}s`,
      })),
    [],
  )

  const bulbs = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        color: ['#ff5d6c', '#ffc857', '#7dffb3', '#9ec9ff', '#ffb4a2', '#b7a7ff'][i % 6],
        delay: `${i * 0.16}s`,
      })),
    [],
  )

  return (
    <div className="stage" aria-hidden>
      <div className="stage-sky" />
      <AuroraCanvas />
      <div className="stage-stars-field">
        {stars.map((s) => (
          <span
            key={s.id}
            className="star"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              animationDuration: s.dur,
            }}
          />
        ))}
      </div>
      <div className="stage-moon" />
      <div className="stage-string">
        {bulbs.map((b) => (
          <span
            key={b.id}
            className="stage-bulb"
            style={{ background: b.color, animationDelay: b.delay, color: b.color }}
          />
        ))}
      </div>
      <SceneProps />
      <div className="stage-ground" />
      <Snowfall />
      <div className="stage-vignette" />
      <div className="stage-frame" />
    </div>
  )
}
