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
        const root = ref.current!
        gsap.fromTo(
          root,
          { y: 64, opacity: 0, rotateX: 12, scale: 0.9, filter: 'blur(10px)' },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.85,
            ease: 'power3.out',
          },
        )
        const chip = root.querySelector('.status-chip')
        if (chip) {
          gsap.fromTo(
            chip,
            { y: -10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.4, delay: 0.12, ease: 'power2.out' },
          )
        }
        const title = root.querySelector('h2')
        if (title) {
          gsap.fromTo(
            title,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, delay: 0.22, ease: 'power2.out' },
          )
        }
        const pill = root.querySelector('.packaging-pill')
        if (pill) {
          gsap.fromTo(
            pill,
            { scale: 0.5, opacity: 0, y: 20 },
            { scale: 1, opacity: 1, y: 0, duration: 0.65, delay: 0.4, ease: 'back.out(1.8)' },
          )
        }
      }, ref)
      return () => ctx.revert()
    },
    { dependencies: [active] },
  )

  return ref
}
