import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useLocation } from 'react-router-dom'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Subtle fade + vertical translation on route changes. */
export function RouteFade({ children, className = '' }) {
  const ref = useRef(null)
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return
    const tween = gsap.fromTo(
      ref.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.24, ease: 'power1.out', clearProps: 'transform' },
    )
    return () => tween.kill()
  }, [pathname])

  return (
    <div ref={ref} className={`route-fade ${className}`}>
      {children}
    </div>
  )
}
