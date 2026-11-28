import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP)

export function useCinematicReveal(active: boolean) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!active || !ref.current) return
      const ctx = gsap.context(() => {
        gsap.fromTo(
          ref.current,
          { y: 48, opacity: 0, rotateX: 8, scale: 0.94, filter: 'blur(8px)' },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.7,
            ease: 'power3.out',
          },
        )
        const pill = ref.current?.querySelector('.packaging-pill')
        if (pill) {
          gsap.fromTo(
            pill,
            { scale: 0.6, opacity: 0, y: 16 },
            { scale: 1, opacity: 1, y: 0, duration: 0.55, delay: 0.28, ease: 'back.out(1.7)' },
          )
        }
      }, ref)
      return () => ctx.revert()
    },
    { dependencies: [active] },
  )

  return ref
}
