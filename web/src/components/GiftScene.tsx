import { FestiveGift } from './FestiveGift'

/** Совместимость: вместо R3F — праздничная CSS-коробка */
export function GiftScene(_props: { open?: boolean; className?: string }) {
  return (
    <div className={_props.className ?? 'gift-canvas'}>
      <FestiveGift big />
    </div>
  )
}
