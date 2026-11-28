import { useMemo } from 'react'
import { Snowfall } from './Snowfall'

export function Atmosphere() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 5) % 100}%`,
        top: `${(i * 23 + 3) % 55}%`,
        delay: `${(i % 9) * 0.35}s`,
        size: i % 4 === 0 ? 3.2 : 2,
      })),
    [],
  )

  const bulbs = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        color: ['#ff5d6c', '#ffc857', '#7dffb3', '#9ec9ff', '#ffb4a2'][i % 5],
        delay: `${i * 0.18}s`,
      })),
    [],
  )

  return (
    <div className="stage" aria-hidden>
      <div className="stage-sky" />
      <div className="stage-aurora stage-aurora-a" />
      <div className="stage-aurora stage-aurora-b" />
      <div className="stage-stars" />
      <div className="stage-moon" />
      <div className="stage-tree stage-tree-l" />
      <div className="stage-tree stage-tree-r" />
      <div className="stage-ground" />
      <div className="stage-string">
        {bulbs.map((b) => (
          <span
            key={b.id}
            className="stage-bulb"
            style={{ background: b.color, animationDelay: b.delay, color: b.color }}
          />
        ))}
      </div>
      <div className="stage-rays" />
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />
      {sparks.map((s) => (
        <span
          key={s.id}
          className="spark"
          style={{
            left: s.left,
            top: s.top,
            animationDelay: s.delay,
            width: s.size,
            height: s.size,
          }}
        />
      ))}
      <Snowfall />
      <div className="stage-vignette" />
      <div className="stage-frame" />
    </div>
  )
}
