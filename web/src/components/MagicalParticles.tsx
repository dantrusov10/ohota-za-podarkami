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
        number: { value: 55, density: { enable: true } },
        color: { value: ['#ffc857', '#ffb4a2', '#ff7a6e', '#b7a7ff', '#fff6ec', '#9ec9ff'] },
        shape: { type: 'circle' },
        opacity: {
          value: { min: 0.2, max: 0.85 },
          animation: { enable: true, speed: 0.7, sync: false },
        },
        size: { value: { min: 1, max: 3.2 } },
        move: {
          enable: true,
          speed: { min: 0.2, max: 0.7 },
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
