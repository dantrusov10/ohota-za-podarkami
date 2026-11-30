import { lazy, memo, Suspense } from 'react'
import stagePainted from '../assets/scene/stage-painted.jpg'
import { AuroraCanvas } from './AuroraCanvas'
import { SoftBoundary } from './SoftBoundary'

const Scene3D = lazy(() => import('./Scene3D').then((m) => ({ default: m.Scene3D })))

/** memo: не пересоздаём WebGL при каждом выстреле / setState игры */
export const Atmosphere = memo(function Atmosphere() {
  return (
    <div className="stage" aria-hidden>
      <div className="stage-painted" style={{ backgroundImage: `url(${stagePainted})` }} />
      <SoftBoundary>
        <AuroraCanvas />
      </SoftBoundary>
      <SoftBoundary>
        <Suspense fallback={null}>
          <Scene3D />
        </Suspense>
      </SoftBoundary>
      <div className="stage-vignette" />
      <div className="stage-frame" />
    </div>
  )
})
