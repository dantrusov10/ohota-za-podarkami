export function Garland({ lit, total }: { lit: number; total: number }) {
  return (
    <div className="garland" aria-label={`День ${lit} из ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`garland-bulb${i < lit ? ' on' : ''}`} />
      ))}
    </div>
  )
}
