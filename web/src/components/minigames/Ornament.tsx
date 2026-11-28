/** Distinct ornament visuals — never identical circles */

export function OrnamentIcon({
  kind,
  size = 28,
  ghost = false,
}: {
  kind: 'star' | 'ball-r' | 'ball-g' | 'ball-b' | 'bow' | 'junk'
  size?: number
  ghost?: boolean
}) {
  const o = ghost ? 0.45 : 1
  if (kind === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <path
          d="M16 3l3.2 8.2H28l-7 5.4 2.7 8.4L16 20.8 8.3 25l2.7-8.4-7-5.4h8.8z"
          fill={ghost ? 'none' : '#ffc857'}
          stroke="#ffc857"
          strokeWidth="2"
          opacity={o}
        />
      </svg>
    )
  }
  if (kind === 'bow') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <ellipse cx="10" cy="14" rx="7" ry="6" fill={ghost ? 'none' : '#ff5d6c'} stroke="#ff5d6c" strokeWidth="2" opacity={o} />
        <ellipse cx="22" cy="14" rx="7" ry="6" fill={ghost ? 'none' : '#ff5d6c'} stroke="#ff5d6c" strokeWidth="2" opacity={o} />
        <circle cx="16" cy="15" r="3.2" fill={ghost ? 'none' : '#ffc857'} stroke="#ffc857" strokeWidth="1.5" opacity={o} />
      </svg>
    )
  }
  if (kind === 'junk') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect x="8" y="10" width="16" height="14" rx="2" fill="#2a1830" stroke="#ffb4a2" strokeWidth="2" />
        <path d="M6 10h20M12 10V8h8v2" stroke="#ffb4a2" strokeWidth="2" fill="none" />
      </svg>
    )
  }
  const color = kind === 'ball-r' ? '#ff5d6c' : kind === 'ball-g' ? '#3dcf7a' : '#5aa8ff'
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="18" r="10" fill={ghost ? 'none' : color} stroke={color} strokeWidth="2.5" opacity={o} />
      <rect x="14" y="5" width="4" height="5" rx="1" fill={ghost ? 'none' : '#ffc857'} stroke="#ffc857" strokeWidth="1.5" opacity={o} />
      {kind === 'ball-r' && !ghost && <path d="M10 16c4 3 8 3 12 0" stroke="#fff6ec" strokeWidth="1.5" fill="none" opacity="0.5" />}
      {kind === 'ball-g' && !ghost && (
        <>
          <circle cx="12" cy="15" r="1.5" fill="#fff6ec" opacity="0.7" />
          <circle cx="20" cy="20" r="1.2" fill="#fff6ec" opacity="0.55" />
        </>
      )}
      {kind === 'ball-b' && !ghost && <path d="M11 20h10M16 12v12" stroke="#fff6ec" strokeWidth="1.4" opacity="0.45" />}
    </svg>
  )
}
