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
      fpsLimit: 55,
      detectRetina: true,
      particles: {
        number: { value: 58, density: { enable: true, width: 900, height: 900 } },
        color: { value: ['#ffc857', '#ff5d6c', '#ffb4a2', '#fff6ec', '#c9b8ff'] },
        shape: { type: 'circle' },
        opacity: {
          value: { min: 0.18, max: 0.85 },
          animation: { enable: true, speed: 0.5, sync: false },
        },
        size: { value: { min: 1, max: 3.4 } },
        move: {
          enable: true,
          speed: { min: 0.18, max: 0.65 },
          direction: 'bottom',
          random: true,
          straight: false,
          outModes: { default: 'out' },
        },
        twinkle: {
          particles: { enable: true, frequency: 0.07, opacity: 1 },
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
