/** Телефон / тач: без тяжёлого WebGL и лишних анимаций */
export function isLiteVisuals(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (window.matchMedia('(max-width: 720px)').matches) return true
    if (window.matchMedia('(pointer: coarse)').matches) return true
  } catch {
    /* ignore */
  }
  return false
}

export function applyLiteClass(): boolean {
  const lite = isLiteVisuals()
  document.documentElement.classList.toggle('is-lite', lite)
  return lite
}
