/** Лёгкий CSS-подарок для модалки — без второго WebGL (он ломал reveal на телефоне). */
export function FestiveGift({ big = false }: { big?: boolean }) {
  return (
    <div className={`festive-gift${big ? ' is-big' : ''}`} aria-hidden>
      <div className="festive-gift-glow" />
      <div className="festive-gift-box">
        <div className="festive-gift-lid" />
        <div className="festive-gift-body">
          <span className="festive-gift-ribbon-v" />
          <span className="festive-gift-ribbon-h" />
        </div>
        <div className="festive-gift-bow">
          <span />
          <span />
          <i />
        </div>
      </div>
    </div>
  )
}
