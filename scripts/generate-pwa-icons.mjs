// Generates the CAMPUSTA PWA icons (PNG) with no image dependencies.
// Run: node scripts/generate-pwa-icons.mjs
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const OUT_DIR = 'public/icons'

const crcTable = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let c = 0xffffffff
  for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

function encodePng(size, rgba) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // bit depth
  header[9] = 6 // RGBA
  const stride = size * 4 + 1
  const raw = Buffer.alloc(stride * size)
  for (let y = 0; y < size; y += 1) {
    raw[y * stride] = 0 // filter: none
    rgba.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const mix = (a, b, t) => Math.round(a + (b - a) * t)

/** Branded app icon: blue gradient tile with a white "C" ring, in the CAMPUSTA palette. */
function drawIcon(size, { glyphScale, radiusScale }) {
  const pixels = Buffer.alloc(size * size * 4)
  const samples = 3
  const center = size / 2
  const outer = size * glyphScale
  const inner = outer * radiusScale
  const gap = (42 * Math.PI) / 180 // opening on the right side

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let cCoverage = 0
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const px = x + (sx + 0.5) / samples - center
          const py = y + (sy + 0.5) / samples - center
          const distance = Math.hypot(px, py)
          if (distance < inner || distance > outer) continue
          const angle = Math.abs(Math.atan2(py, px))
          if (angle < gap) continue
          cCoverage += 1
        }
      }
      const c = cCoverage / (samples * samples)
      const t = y / size
      const baseR = mix(36, 28, t)
      const baseG = mix(88, 70, t)
      const baseB = mix(198, 163, t)
      const index = (y * size + x) * 4
      pixels[index] = mix(baseR, 255, c)
      pixels[index + 1] = mix(baseG, 255, c)
      pixels[index + 2] = mix(baseB, 255, c)
      pixels[index + 3] = 255
    }
  }
  return encodePng(size, pixels)
}

mkdirSync(OUT_DIR, { recursive: true })

const targets = [
  { file: `${OUT_DIR}/icon-192.png`, size: 192, glyphScale: 0.31, radiusScale: 0.62 },
  { file: `${OUT_DIR}/icon-512.png`, size: 512, glyphScale: 0.31, radiusScale: 0.62 },
  { file: `${OUT_DIR}/icon-maskable-512.png`, size: 512, glyphScale: 0.24, radiusScale: 0.62 },
  { file: `${OUT_DIR}/apple-touch-icon.png`, size: 180, glyphScale: 0.31, radiusScale: 0.62 },
]

for (const { file, size, glyphScale, radiusScale } of targets) {
  writeFileSync(file, drawIcon(size, { glyphScale, radiusScale }))
  console.log(`wrote ${file} (${size}x${size})`)
}
