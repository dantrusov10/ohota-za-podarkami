import { lazy, Suspense } from 'react'

const Gift3D = lazy(() => import('./Gift3D').then((m) => ({ default: m.Gift3D })))

/** 3D gift reveal for modals */
export function FestiveGift({ big = false }: { big?: boolean }) {
  return (
    <Suspense fallback={<div className={`gift3d-stage${big ? ' is-big' : ''}`} />}>
      <Gift3D big={big} />
    </Suspense>
  )
}
