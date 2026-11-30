import { lazy, memo, Suspense, useEffect, useState } from 'react'
import stagePainted from '../assets/scene/stage-painted.jpg'
import { applyLiteClass, isLiteVisuals } from '../lib/device'
import { AuroraCanvas } from './AuroraCanvas'
import { SoftBoundary } from './SoftBoundary'

const Scene3D = lazy(() =>
  import('./Scene3D')
    .then((m) => ({ default: m.Scene3D }))
    .catch((err) => {
      console.error('Scene3D chunk failed', err)
      return {
        default: function Scene3DFallback() {
          return <div className="scene3d-layer" />
        },
      }
    }),
)

/** memo: не пересоздаём WebGL при каждом выстреле / setState игры */
export const Atmosphere = memo(function Atmosphere() {
  const [lite, setLite] = useState(() => isLiteVisuals())

  useEffect(() => {
    setLite(applyLiteClass())
    const onResize = () => setLite(applyLiteClass())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className={`stage${lite ? ' stage-lite' : ''}`} aria-hidden>
      <div className="stage-painted" style={{ backgroundImage: `url(${stagePainted})` }} />
      {!lite && (
        <SoftBoundary label="aurora">
          <AuroraCanvas />
        </SoftBoundary>
      )}
      {/* host с размером — иначе SoftBoundary-обёртка схлопывалась */}
      <div className="scene3d-host">
        <SoftBoundary label="scene3d">
          <Suspense fallback={null}>
            <Scene3D />
          </Suspense>
        </SoftBoundary>
      </div>
      <div className="stage-vignette" />
      <div className="stage-frame" />
    </div>
  )
})
