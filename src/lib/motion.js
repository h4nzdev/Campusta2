/** Motion preference helper shared by GSAP animations. */
export function prefersReducedMotion() {
  if (typeof window === 'undefined') return true
  const media = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const setting = document.documentElement.dataset.reduceMotion === 'true'
  return media || setting
}
