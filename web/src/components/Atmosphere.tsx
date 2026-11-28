import { lazy, Suspense } from 'react'
import stagePainted from '../assets/scene/stage-painted.jpg'
import { AuroraCanvas } from './AuroraCanvas'

const Scene3D = lazy(() => import('./Scene3D').then((m) => ({ default: m.Scene3D })))

export function Atmosphere() {
  return (
    <div className="stage" aria-hidden>
      <div className="stage-painted" style={{ backgroundImage: `url(${stagePainted})` }} />
      <AuroraCanvas />
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
      <div className="stage-vignette" />
      <div className="stage-frame" />
    </div>
  )
}
