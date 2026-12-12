/** Formatting and small browser helpers used across features. */

const dateTimeFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const dateFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export function formatDateTime(value) {
  if (!value) return '—'
  return dateTimeFormatter.format(new Date(value))
}

export function formatDate(value) {
  if (!value) return '—'
  return dateFormatter.format(new Date(value))
}

export function timeAgo(value) {
  if (!value) return '—'
  const diff = Date.now() - new Date(value).getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(value)
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export const MAX_UPLOAD_MB = 5
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024 // 5 MB limit
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_IMAGE_DIMENSION = 1280
const COMPRESS_ABOVE_BYTES = 150 * 1024

function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The image could not be read. Try another file.'))
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(blob)
  })
}

/** Resizes/compresses large browser images so state payloads stay fast in Supabase. */
async function compressImageDataUrl(file, rawDataUrl) {
  if (
    file.size <= COMPRESS_ABOVE_BYTES ||
    typeof document === 'undefined' ||
    typeof Image === 'undefined'
  ) {
    return { previewUrl: rawDataUrl, type: file.type, size: file.size }
  }

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Image decode failed'))
      el.src = rawDataUrl
    })

    const maxSide = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)
    const scale = maxSide > MAX_IMAGE_DIMENSION ? MAX_IMAGE_DIMENSION / maxSide : 1
    const width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale))
    const height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return { previewUrl: rawDataUrl, type: file.type, size: file.size }
    ctx.drawImage(img, 0, 0, width, height)

    const outputType = file.type === 'image/png' ? 'image/webp' : file.type
    const compressedUrl = canvas.toDataURL(outputType, 0.78)
    if (!compressedUrl.startsWith('data:image/') || compressedUrl.length >= rawDataUrl.length) {
      return { previewUrl: rawDataUrl, type: file.type, size: file.size }
    }

    const base64Length = compressedUrl.split(',')[1]?.length ?? 0
    const approxBytes = Math.round((base64Length * 3) / 4)
    return { previewUrl: compressedUrl, type: outputType, size: approxBytes }
  } catch {
    return { previewUrl: rawDataUrl, type: file.type, size: file.size }
  }
}

/** Reads an image file into a compressed data URL with type + size validation. */
export async function readImageFile(file) {
  if (!file) throw new Error('No file selected.')
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Use a PNG, JPG or WebP image.')
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`Images must be ${MAX_UPLOAD_MB} MB or smaller.`)
  }
  const rawDataUrl = await readBlobAsDataUrl(file)
  const optimized = await compressImageDataUrl(file, rawDataUrl)
  return {
    name: file.name,
    type: optimized.type,
    size: optimized.size,
    previewUrl: optimized.previewUrl,
  }
}

export function formatFileSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / 1024).toFixed(0)} KB`
}

/** Builds a CSV string from rows (array of arrays) with basic escaping. */
export function toCsv(rows) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? '' : String(cell)
          return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
        })
        .join(','),
    )
    .join('\r\n')
}

export function downloadTextFile(filename, text, type = 'text/csv;charset=utf-8;') {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function downloadDataUrl(filename, dataUrl) {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export const ROLE_LABELS = {
  student: 'Student',
  faculty: 'Faculty',
  personnel: 'Service Personnel',
  admin: 'Administrator',
}

export const ROLE_HOME = {
  student: '/app',
  faculty: '/app',
  personnel: '/personnel',
  admin: '/admin',
}
