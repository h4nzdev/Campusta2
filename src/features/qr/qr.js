/**
 * QR helpers: encoding location codes into scan URLs, and validating pasted /
 * scanned input against the app origin and the location repository.
 */

export const REPORT_PATH = '/app/report'

// Public URL of the deployed app, e.g. https://campusta2.vercel.app.
// Printed stickers must encode a host a phone can reach, so a QR generated while
// developing on localhost uses this value instead of window.location.origin.
const CONFIGURED_APP_URL = String(import.meta.env.VITE_APP_URL ?? '')
  .trim()
  .replace(/\/+$/, '')

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'])

/** True when the URL points at this machine, which a separate phone cannot open. */
export function isLocalOrigin(value) {
  try {
    return LOCAL_HOSTNAMES.has(new URL(value).hostname)
  } catch {
    return false
  }
}

/** The public app URL configured for QR links, without a trailing slash. */
export function getConfiguredAppUrl() {
  return CONFIGURED_APP_URL
}

/**
 * Origin a QR code should point at. A real deployment origin always wins;
 * a localhost dev origin falls back to the configured public URL.
 */
export function getAppOrigin(fallback = window.location.origin) {
  if (CONFIGURED_APP_URL && isLocalOrigin(fallback)) return CONFIGURED_APP_URL
  return fallback
}

export function buildScanUrl(code, origin = getAppOrigin()) {
  return `${origin}${REPORT_PATH}?location=${encodeURIComponent(code)}`
}

/**
 * Resolve raw scanner / paste input.
 *
 * @returns {{ status: 'ok'|'invalid'|'unknown'|'inactive'|'external'|'empty',
 *             code: string|null, location: object|null, message: string }}
 */
export function resolveLocationInput(raw, { origin, locations = [] }) {
  const empty = { status: 'empty', code: null, location: null, message: 'Enter a location code or paste a CAMPUSTA QR link.' }
  if (!raw || !String(raw).trim()) return empty
  const input = String(raw).trim()

  let code = input
  if (/^https?:\/\//i.test(input)) {
    let url
    try {
      url = new URL(input)
    } catch {
      return { status: 'invalid', code: null, location: null, message: 'That link is not a valid URL.' }
    }
    // A sticker printed from the deployed site carries that URL, so accept the
    // configured public origin as well as the origin the app is running on.
    const allowedOrigins = new Set([origin, CONFIGURED_APP_URL].filter(Boolean))
    if (allowedOrigins.size > 0 && !allowedOrigins.has(url.origin)) {
      return {
        status: 'external',
        code: null,
        location: null,
        message: 'This QR code points to another site. Only CAMPUSTA links are accepted.',
      }
    }
    if (url.pathname !== REPORT_PATH) {
      return { status: 'invalid', code: null, location: null, message: 'This link is not a CAMPUSTA location QR code.' }
    }
    code = url.searchParams.get('location') ?? ''
  }

  code = String(code).trim().toUpperCase()
  if (!code) {
    return { status: 'invalid', code: null, location: null, message: 'The QR code does not contain a location code.' }
  }

  const location = locations.find((loc) => loc.code.toUpperCase() === code)
  if (!location) {
    return { status: 'unknown', code, location: null, message: `No location matches “${code}”. Check the code and try again.` }
  }
  // Only a location that is explicitly active can be scanned; a missing flag is not enough.
  if (location.active !== true) {
    return {
      status: 'inactive',
      code,
      location,
      message: `${location.facilityName} is currently inactive and cannot receive reports.`,
    }
  }
  return { status: 'ok', code, location, message: `Location confirmed: ${location.facilityName}.` }
}

/** Extracts a location code from a URL string when the value happens to be one. */
export function locationCodeFromValue(value) {
  try {
    const url = new URL(value)
    return url.searchParams.get('location')
  } catch {
    return null
  }
}
