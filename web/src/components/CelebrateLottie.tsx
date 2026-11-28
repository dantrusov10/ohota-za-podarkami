import { Lottie } from 'lottie-react'

/** Open-source confetti burst from LottieFiles CDN */
const LOTTIE_URL = 'https://assets10.lottiefiles.com/packages/lf20_u4yrau.json'

export function CelebrateLottie({ active }: { active: boolean }) {
  if (!active) return null

  return (
    <div className="lottie-burst" aria-hidden>
      <Lottie src={LOTTIE_URL} autoplay loop={false} className="lottie-burst-inner" />
    </div>
  )
}
