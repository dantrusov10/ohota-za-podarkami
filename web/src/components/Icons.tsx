import { useId } from 'react'

type IconProps = { className?: string }

export function IconBoard({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="14" y="3" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="3" y="14" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect
        x="14"
        y="14"
        width="7"
        height="7"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        opacity="0.35"
      />
    </svg>
  )
}

export function IconTrophy({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 5h10v3a5 5 0 0 1-10 0V5Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.5 4" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17 6h2.5a2.5 2.5 0 0 1-2.5 4" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 13.5h4L13 19h-2l-1-5.5Z" fill="currentColor" opacity="0.85" />
      <path d="M8.5 19h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconRules({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 4.5h9.5L18 7.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V6A1.5 1.5 0 0 1 6 4.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8.5 10h7M8.5 13.5h7M8.5 17h4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function IconFinale({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.5 13.8 9h5.7l-4.6 3.4 1.8 5.6L12 14.8 7.3 18l1.8-5.6L4.5 9h5.7L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconAdmin({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="9" cy="11" r="3.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 11h7.5M17 11v3.5M19.5 11v2.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function MarkGift() {
  const id = useId().replace(/:/g, '')
  const box = `${id}-box`
  const lid = `${id}-lid`
  return (
    <svg className="mark-gift" viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect x="8" y="18" width="32" height="22" rx="4" fill={`url(#${box})`} />
      <rect x="6" y="12" width="36" height="10" rx="3" fill={`url(#${lid})`} />
      <rect x="21" y="12" width="6" height="28" fill="#ffe0a3" />
      <rect x="8" y="22" width="32" height="5" fill="#ffe0a3" />
      <path d="M18 12c0-4 3-7 6-7 2 0 3 1.5 3 3.5S25 12 24 12h-6Z" fill="#ffc857" />
      <path d="M30 12c0-4-3-7-6-7-2 0-3 1.5-3 3.5S23 12 24 12h6Z" fill="#ffb14a" />
      <defs>
        <linearGradient id={box} x1="8" y1="18" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff9a8b" />
          <stop offset="1" stopColor="#c45d8a" />
        </linearGradient>
        <linearGradient id={lid} x1="6" y1="12" x2="42" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffd27a" />
          <stop offset="1" stopColor="#ff8a5a" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function MarkMiss() {
  return (
    <svg className="mark-miss" viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle cx="24" cy="24" r="14" stroke="#9ec9ff" strokeWidth="2" opacity="0.85" />
      <circle cx="24" cy="24" r="7" stroke="#9ec9ff" strokeWidth="1.5" opacity="0.45" />
      <path
        d="M14 34 L34 14"
        stroke="#9ec9ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  )
}
