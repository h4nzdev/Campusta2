import { useEffect, useState } from 'react'

/**
 * Short first-paint loading state so dashboards can show accessible skeletons.
 * No data is fetched; this only covers the initial render of mock statistics.
 */
export function useSimulatedLoading(delay = 260) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), delay)
    return () => window.clearTimeout(timer)
  }, [delay])
  return loading
}
