/**
 * QR helpers: encoding location codes into scan URLs, and validating pasted /
 * scanned input against the app origin and the location repository.
 */

export const REPORT_PATH = '/app/report'

export function buildScanUrl(code, origin = window.location.origin) {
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
    if (origin && url.origin !== origin) {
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
  if (location.active === false) {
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
