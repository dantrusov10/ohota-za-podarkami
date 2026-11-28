/** Foreground festive props: trees + snowman (SVG, crisp) */

export function SceneProps() {
  return (
    <div className="scene-props" aria-hidden>
      <svg className="prop-tree prop-tree-l" viewBox="0 0 120 180" fill="none">
        <ellipse cx="60" cy="168" rx="36" ry="8" fill="rgba(255,246,236,0.12)" />
        <rect x="54" y="140" width="12" height="28" rx="2" fill="#4a2e1a" />
        <path d="M60 18 L96 70 H24 Z" fill="url(#tg1)" />
        <path d="M60 42 L104 102 H16 Z" fill="url(#tg2)" />
        <path d="M60 72 L112 148 H8 Z" fill="url(#tg3)" />
        <circle cx="48" cy="88" r="3.2" fill="#ff5d6c" />
        <circle cx="72" cy="78" r="2.8" fill="#ffc857" />
        <circle cx="58" cy="110" r="3" fill="#9ec9ff" />
        <circle cx="78" cy="118" r="2.6" fill="#ffb4a2" />
        <circle cx="40" cy="120" r="2.4" fill="#7dffb3" />
        <path d="M60 12 L63 20 H57 Z" fill="#ffc857" />
        <defs>
          <linearGradient id="tg1" x1="60" y1="18" x2="60" y2="70" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2f8f5b" />
            <stop offset="1" stopColor="#1a5c3a" />
          </linearGradient>
          <linearGradient id="tg2" x1="60" y1="42" x2="60" y2="102" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2a7d50" />
            <stop offset="1" stopColor="#164a30" />
          </linearGradient>
          <linearGradient id="tg3" x1="60" y1="72" x2="60" y2="148" gradientUnits="userSpaceOnUse">
            <stop stopColor="#246b45" />
            <stop offset="1" stopColor="#123628" />
          </linearGradient>
        </defs>
      </svg>

      <svg className="prop-tree prop-tree-r" viewBox="0 0 120 180" fill="none">
        <ellipse cx="60" cy="168" rx="32" ry="7" fill="rgba(255,246,236,0.1)" />
        <rect x="55" y="142" width="10" height="24" rx="2" fill="#3f2716" />
        <path d="M60 28 L90 72 H30 Z" fill="#245c3c" />
        <path d="M60 50 L100 108 H20 Z" fill="#1d4d33" />
        <path d="M60 78 L108 150 H12 Z" fill="#163d29" />
        <circle cx="50" cy="95" r="2.5" fill="#ffc857" />
        <circle cx="74" cy="100" r="2.8" fill="#ff5d6c" />
        <circle cx="62" cy="126" r="2.4" fill="#b7a7ff" />
        <path d="M60 22 L62.5 28 H57.5 Z" fill="#ffe08a" />
      </svg>

      <svg className="prop-snowman" viewBox="0 0 140 180" fill="none">
        <ellipse cx="70" cy="168" rx="40" ry="9" fill="rgba(255,246,236,0.14)" />
        {/* body */}
        <circle cx="70" cy="128" r="32" fill="url(#sn1)" />
        <circle cx="70" cy="78" r="24" fill="url(#sn2)" />
        <circle cx="70" cy="42" r="18" fill="url(#sn3)" />
        {/* coal */}
        <circle cx="70" cy="112" r="3" fill="#2a1830" />
        <circle cx="70" cy="126" r="3" fill="#2a1830" />
        <circle cx="70" cy="140" r="3" fill="#2a1830" />
        {/* face */}
        <circle cx="63" cy="38" r="2.2" fill="#2a1830" />
        <circle cx="77" cy="38" r="2.2" fill="#2a1830" />
        <path d="M70 44 L86 48 L70 50 Z" fill="#ff8a3d" />
        <path d="M60 52 Q70 58 80 52" stroke="#2a1830" strokeWidth="1.6" strokeLinecap="round" />
        {/* hat */}
        <rect x="52" y="18" width="36" height="6" rx="2" fill="#2a1830" />
        <rect x="58" y="4" width="24" height="16" rx="2" fill="#1a1024" />
        <rect x="58" y="14" width="24" height="5" fill="#ff5d6c" />
        {/* scarf */}
        <path
          d="M52 58 Q70 68 88 58 L90 78 Q78 72 70 86 Q62 72 50 78 Z"
          fill="#ff5d6c"
          opacity="0.95"
        />
        {/* arms */}
        <path d="M40 100 L18 82" stroke="#5a3a22" strokeWidth="3" strokeLinecap="round" />
        <path d="M100 100 L122 84" stroke="#5a3a22" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 82 L12 76 M18 82 L14 88 M18 82 L22 74" stroke="#5a3a22" strokeWidth="2" strokeLinecap="round" />
        <defs>
          <radialGradient id="sn1" cx="40%" cy="35%" r="65%">
            <stop stopColor="#fff6ec" />
            <stop offset="1" stopColor="#d8c8b8" />
          </radialGradient>
          <radialGradient id="sn2" cx="40%" cy="35%" r="65%">
            <stop stopColor="#fff8f0" />
            <stop offset="1" stopColor="#e0d0c0" />
          </radialGradient>
          <radialGradient id="sn3" cx="40%" cy="35%" r="65%">
            <stop stopColor="#fffaf4" />
            <stop offset="1" stopColor="#e8d8c8" />
          </radialGradient>
        </defs>
      </svg>

      <svg className="prop-gifts" viewBox="0 0 100 70" fill="none">
        <rect x="8" y="28" width="32" height="28" rx="4" fill="#ff5d6c" />
        <rect x="20" y="28" width="8" height="28" fill="#ffc857" />
        <rect x="8" y="38" width="32" height="7" fill="#ffc857" />
        <rect x="48" y="34" width="26" height="22" rx="3" fill="#b7a7ff" />
        <rect x="58" y="34" width="6" height="22" fill="#ffe08a" />
        <rect x="70" y="40" width="22" height="18" rx="3" fill="#2f8f5b" />
        <rect x="78" y="40" width="6" height="18" fill="#ffb4a2" />
      </svg>
    </div>
  )
}
