import { useMemo } from 'react'
import stageBg from '../assets/stage-bg.jpg'
import { MagicalParticles } from './MagicalParticles'

export function Atmosphere() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 5) % 100}%`,
        top: `${(i * 23 + 3) % 100}%`,
        delay: `${(i % 9) * 0.35}s`,
        size: i % 4 === 0 ? 3.5 : 2.2,
      })),
    [],
  )

  return (
    <div className="stage" aria-hidden>
      <div className="stage-photo" style={{ backgroundImage: `url(${stageBg})` }} />
      <div className="stage-rays" />
      <div className="stage-vignette" />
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
      <MagicalParticles />
      <div className="stage-frame" />
    </div>
  )
}
