/** Premium ornament SVGs — soft gradients, metal caps, glass shine */

export function OrnamentIcon({
  kind,
  size = 28,
  ghost = false,
}: {
  kind: 'star' | 'ball-r' | 'ball-g' | 'ball-b' | 'bow' | 'junk'
  size?: number
  ghost?: boolean
}) {
  const o = ghost ? 0.4 : 1
  const uid = `orn-${kind}-${size}`

  if (kind === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe9a8" />
            <stop offset="55%" stopColor="#ffc857" />
            <stop offset="100%" stopColor="#e09a20" />
          </linearGradient>
        </defs>
        <path
          d="M16 3l3.2 8.2H28l-7 5.4 2.7 8.4L16 20.8 8.3 25l2.7-8.4-7-5.4h8.8z"
          fill={ghost ? 'none' : `url(#${uid}-g)`}
          stroke="#ffc857"
          strokeWidth="1.6"
          opacity={o}
          filter={ghost ? undefined : 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))'}
        />
      </svg>
    )
  }

  if (kind === 'bow') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff8a9a" />
            <stop offset="100%" stopColor="#c23048" />
          </linearGradient>
        </defs>
        <ellipse cx="10" cy="14" rx="7" ry="6" fill={ghost ? 'none' : `url(#${uid}-g)`} stroke="#ff5d6c" strokeWidth="1.5" opacity={o} />
        <ellipse cx="22" cy="14" rx="7" ry="6" fill={ghost ? 'none' : `url(#${uid}-g)`} stroke="#ff5d6c" strokeWidth="1.5" opacity={o} />
        <circle cx="16" cy="15" r="3.4" fill={ghost ? 'none' : '#ffc857'} stroke="#e0a830" strokeWidth="1.2" opacity={o} />
      </svg>
    )
  }

  if (kind === 'junk') {
    // уголёк — выглядит как «игрушка», без подписи «лишнее»
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <defs>
          <radialGradient id={`${uid}-g`} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#5a5a62" />
            <stop offset="100%" stopColor="#1a1a22" />
          </radialGradient>
        </defs>
        <ellipse cx="16" cy="18" rx="10" ry="9" fill={ghost ? 'none' : `url(#${uid}-g)`} stroke="#3a3a44" strokeWidth="1.4" opacity={o} />
        <ellipse cx="12" cy="15" rx="2" ry="1.2" fill="#8a8a96" opacity={ghost ? 0 : 0.35} />
        <path d="M10 22c2 2 10 2 12-1" stroke="#0c0c10" strokeWidth="1.2" fill="none" opacity={o * 0.5} />
      </svg>
    )
  }

  const palette =
    kind === 'ball-r'
      ? { a: '#ff8a9a', b: '#e03550', stroke: '#ff5d6c' }
      : kind === 'ball-g'
        ? { a: '#7dffb3', b: '#2f8f5b', stroke: '#3dcf7a' }
        : { a: '#9ec9ff', b: '#3d6fb8', stroke: '#5aa8ff' }

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <radialGradient id={`${uid}-g`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff6ec" stopOpacity="0.55" />
          <stop offset="35%" stopColor={palette.a} />
          <stop offset="100%" stopColor={palette.b} />
        </radialGradient>
      </defs>
      <circle
        cx="16"
        cy="18"
        r="10"
        fill={ghost ? 'none' : `url(#${uid}-g)`}
        stroke={palette.stroke}
        strokeWidth="1.6"
        opacity={o}
      />
      <rect
        x="14"
        y="5"
        width="4"
        height="5"
        rx="1"
        fill={ghost ? 'none' : '#ffc857'}
        stroke="#e0a830"
        strokeWidth="1"
        opacity={o}
      />
      {!ghost && (
        <ellipse cx="12.5" cy="14.5" rx="2.2" ry="1.4" fill="#fff6ec" opacity="0.55" />
      )}
    </svg>
  )
}
