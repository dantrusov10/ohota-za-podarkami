import { useMemo } from 'react'
import { Particles, ParticlesProvider } from '@tsparticles/react'
import { loadSlim } from '@tsparticles/slim'
import type { Engine, ISourceOptions } from '@tsparticles/engine'

async function initParticles(engine: Engine) {
  await loadSlim(engine)
}

export function MagicalParticles() {
  const options = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      background: { color: { value: 'transparent' } },
      fpsLimit: 48,
      detectRetina: true,
      particles: {
        number: { value: 70, density: { enable: true } },
        color: { value: ['#ffc857', '#ff3b4a', '#ffb4a2', '#7dffb3', '#b7a7ff', '#fff6ec'] },
        shape: { type: 'circle' },
        opacity: {
          value: { min: 0.25, max: 0.9 },
          animation: { enable: true, speed: 0.8, sync: false },
        },
        size: { value: { min: 1.2, max: 3.6 } },
        move: {
          enable: true,
          speed: { min: 0.25, max: 0.85 },
          direction: 'top',
          outModes: { default: 'out' },
        },
      },
      interactivity: {
        detectsOn: 'window',
        events: {
          onClick: { enable: false },
          onHover: { enable: false },
          resize: { enable: true },
        },
      },
    }),
    [],
  )

  return (
    <div className="particles-layer" aria-hidden>
      <ParticlesProvider init={initParticles}>
        <Particles id="ohota-magic" options={options} style={{ pointerEvents: 'none' }} />
      </ParticlesProvider>
    </div>
  )
}
