import { lazy, memo, Suspense, useEffect, useState } from 'react'
import stagePainted from '../assets/scene/stage-painted.jpg'
import { applyLiteClass, isLiteVisuals } from '../lib/device'
import { AuroraCanvas } from './AuroraCanvas'
import { SoftBoundary } from './SoftBoundary'

const Scene3D = lazy(() => import('./Scene3D').then((m) => ({ default: m.Scene3D })))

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
        <SoftBoundary>
          <AuroraCanvas />
        </SoftBoundary>
      )}
      {/* 3D всегда — на телефоне облегчённая сцена внутри Scene3D */}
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
