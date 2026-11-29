/**
 * CDN Lottie убран: внешний URL подвисал и валил ErrorBoundary после reveal.
 * Конфетти уже даёт canvas-confetti в ResultModal.
 */
export function CelebrateLottie({ active }: { active: boolean }) {
  if (!active) return null
  return <div className="lottie-burst" aria-hidden />
}
