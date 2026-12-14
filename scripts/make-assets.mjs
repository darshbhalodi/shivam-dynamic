// Builds every image the site uses from the two portraits in PHOTOS.
// Run: npm run assets
import sharp from 'sharp'
import { writeFile, mkdir } from 'node:fs/promises'

const ROOT = new URL('..', import.meta.url)
import { fileURLToPath } from 'node:url'
const p = rel => fileURLToPath(new URL(rel, ROOT))

const PAPER = [241, 235, 225]
const W = 1280
const H = 720

await mkdir(p('public/team'), { recursive: true })
await mkdir(p('public/hero'), { recursive: true })
await mkdir(p('public/logo'), { recursive: true })

/* ------------------------------------------------------------------ portraits */

// Square crops for avatars and team cards
await sharp(p('PHOTOS/DARSH.jpeg')).resize(640, 640).webp({ quality: 84 }).toFile(p('public/team/darsh.webp'))
await sharp(p('PHOTOS/AYUSH.png'))
  .extract({ left: 150, top: 70, width: 800, height: 800 })
  .resize(640, 640)
  .webp({ quality: 84 })
  .toFile(p('public/team/ayush.webp'))

/* ------------------------------------------------------------- hero portraits */

// One square portrait per partner, built from the background-free cutouts in PHOTOS/cutout
// (made by scripts/cutout.py). Both are framed the same way: whole head with headroom,
// shoulders, the body fading out towards the bottom, so the two read as a matched pair.
const S = 1000 // canvas size
const HEAD = 470 // hair-top to chin, px on the canvas
const TOP = 112 // where the top of the hair lands

const PEOPLE = [
  // headHeight: hair-top to chin in the source photo; faceX: middle of the face in the source
  { name: 'darsh', headHeight: 650, faceX: 640, ink: 1.05 },
  { name: 'ayush', headHeight: 380, faceX: 552, ink: 1.4 }
]

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

for (const person of PEOPLE) {
  const src = p(`PHOTOS/cutout/${person.name}.png`)
  const meta = await sharp(src).metadata()
  const raw = await sharp(src).ensureAlpha().raw().toBuffer()

  // Top of the hair: first row near the face's column with solid alpha
  let hairTop = 0
  scan: for (let y = 0; y < meta.height; y++) {
    for (let x = person.faceX - 60; x < person.faceX + 60; x++) {
      if (raw[(y * meta.width + x) * 4 + 3] > 160) {
        hairTop = y
        break scan
      }
    }
  }

  const scale = HEAD / person.headHeight
  const w = Math.round(meta.width * scale)
  const h = Math.round(meta.height * scale)
  const img = await sharp(src).ensureAlpha().resize(w, h).raw().toBuffer()
  const ox = Math.round(S / 2 - person.faceX * scale)
  const oy = Math.round(TOP - hairTop * scale)
  const bottom = Math.min(S, oy + h)
  const fadeEnd = bottom - 6
  const fadeStart = fadeEnd - 250

  const rgb = new Float32Array(S * S * 3)
  const alpha = new Float32Array(S * S)
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const sx = x - ox
      const sy = y - oy
      if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue
      const si = (sy * w + sx) * 4
      const di = y * S + x
      rgb[di * 3] = img[si]
      rgb[di * 3 + 1] = img[si + 1]
      rgb[di * 3 + 2] = img[si + 2]
      // Body dissolves downward; photo and canvas edges are feathered so nothing ends in a hard line
      const edges = smooth(0, 36, sx) * (1 - smooth(w - 36, w, sx)) * smooth(0, 40, x) * (1 - smooth(S - 40, S, x))
      alpha[di] = (img[si + 3] / 255) * (1 - smooth(fadeStart, fadeEnd, y)) * edges
    }
  }

  // Real photo with transparency (shown through the lens)
  const real = Buffer.alloc(S * S * 4)
  for (let i = 0; i < S * S; i++) {
    for (let c = 0; c < 3; c++) real[i * 4 + c] = Math.round(rgb[i * 3 + c])
    real[i * 4 + 3] = Math.round(alpha[i] * 255)
  }
  await sharp(real, { raw: { width: S, height: S, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 90 })
    .toFile(p(`public/hero/${person.name}-real.webp`))

  // Pencil sketch: colour-dodge the greyscale image with its blurred negative,
  // then keep only the graphite as ink on a transparent sheet
  const grey = Buffer.alloc(S * S)
  for (let i = 0; i < S * S; i++) {
    const g = 0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2]
    grey[i] = Math.round(g * alpha[i] + 255 * (1 - alpha[i]))
  }
  const blurredNeg = await sharp(grey, { raw: { width: S, height: S, channels: 1 } })
    .negate()
    .blur(8)
    .extractChannel(0)
    .raw()
    .toBuffer()

  const sketch = Buffer.alloc(S * S * 4)
  for (let i = 0; i < S * S; i++) {
    const base = grey[i]
    const blend = blurredNeg[i]
    let v = blend >= 255 ? 255 : Math.min(255, (base * 255) / (255 - blend))
    v = 255 * Math.pow(v / 255, 2.4)
    v = v * 0.84 + base * 0.16
    const ink = (1 - v / 255) * Math.min(1, alpha[i] * 1.3)
    sketch[i * 4] = 38
    sketch[i * 4 + 1] = 32
    sketch[i * 4 + 2] = 26
    sketch[i * 4 + 3] = Math.round(Math.min(1, ink * person.ink) * 255)
  }
  await sharp(sketch, { raw: { width: S, height: S, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(p(`public/hero/${person.name}-sketch.webp`))

  console.log(person.name, { hairTop, scale: scale.toFixed(3), ox, oy, bottom })
}

/* -------------------------------------------------------------------- logo */

const ticks = (r1, r2, step, color, width) =>
  Array.from({ length: 360 / step }, (_, k) => {
    const a = (k * step * Math.PI) / 180
    const x1 = 256 + r1 * Math.cos(a)
    const y1 = 256 + r1 * Math.sin(a)
    const x2 = 256 + r2 * Math.cos(a)
    const y2 = 256 + r2 * Math.sin(a)
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${width}"/>`
  }).join('')

const D_PATH = 'M172 150 H186 A106 106 0 0 1 186 362 H172 Z'
const S_PATH = 'M341 179 A50 50 0 1 0 300 258 A50 50 0 1 1 259 337'
const RING_TEXT = 'SHIVAM DYNAMIC • ENGINEERED SINCE 2023 • '

function seal({ ink = '#1f1b16', paper = '#f1ebe1', accent = '#ffae21', mono = false } = {}) {
  return `
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="256" cy="256" r="244" stroke="${ink}" stroke-width="7"/>
    <circle cx="256" cy="256" r="232" stroke="${ink}" stroke-width="1.5"/>
    <circle cx="256" cy="256" r="188" stroke="${ink}" stroke-width="2.5"/>
    ${ticks(180, 188, 6, ink, 1.5)}
    <g font-family="Courier Prime, Courier New, monospace" font-weight="700" font-size="28" fill="${ink}" stroke="none" text-anchor="middle">
      ${[...RING_TEXT]
        .map((ch, k) => `<text x="256" y="56" transform="rotate(${((k * 360) / RING_TEXT.length).toFixed(2)} 256 256)">${ch === ' ' ? '' : ch}</text>`)
        .join('')}
    </g>
    <circle cx="256" cy="256" r="140" stroke="${ink}" stroke-width="1.2" stroke-dasharray="4 7" opacity="0.6"/>
    <line x1="80" y1="256" x2="432" y2="256" stroke="${ink}" stroke-width="1" opacity="0.45"/>
    <line x1="256" y1="80" x2="256" y2="432" stroke="${ink}" stroke-width="1" opacity="0.45"/>
    ${mono ? '' : `<circle cx="252" cy="256" r="92" fill="${accent}" stroke="none" opacity="0.55"/>`}
    <path d="${D_PATH}" stroke="${ink}" stroke-width="22"/>
    <path d="${S_PATH}" stroke="${paper}" stroke-width="40"/>
    <path d="${S_PATH}" stroke="${ink}" stroke-width="22"/>
    <circle cx="256" cy="256" r="4" fill="${ink}" stroke="none"/>
  </g>`
}

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" width="512" height="512">
  <title>Shivam Dynamic</title>${seal()}
</svg>`
await writeFile(p('public/logo/shivam-dynamic.svg'), logoSvg)

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#1b3a8c"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="256" cy="256" r="196" stroke="#f1ebe1" stroke-width="10" opacity="0.9"/>
    <path d="${D_PATH}" stroke="#f1ebe1" stroke-width="30"/>
    <path d="${S_PATH}" stroke="#1b3a8c" stroke-width="56"/>
    <path d="${S_PATH}" stroke="#ffae21" stroke-width="30"/>
  </g>
</svg>`
await writeFile(p('src/app/icon.svg'), iconSvg)

// Rubber stamp: blue ink, worn by noise, seal centred where the hero expects it (36% / 48%)
const stampSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="768" height="512" viewBox="0 0 768 512">
  <defs>
    <filter id="wear" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="holes"/>
      <feComposite in="SourceGraphic" in2="holes" operator="in" result="worn"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="8" result="w"/>
      <feDisplacementMap in="worn" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <g filter="url(#wear)" opacity="0.88">
    <g transform="translate(276 246) scale(0.86) translate(-256 -256)">${seal({ ink: '#1b3a8c', paper: 'rgba(0,0,0,0)', mono: true })}</g>
  </g>
</svg>`
await sharp(Buffer.from(stampSvg)).webp({ quality: 90, alphaQuality: 100 }).toFile(p('public/hero/stamp.webp'))

// Social preview: seal on blueprint
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630">
  <defs><pattern id="g" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#4f74d8" stroke-opacity=".35"/></pattern></defs>
  <rect width="1200" height="630" fill="#1b3a8c"/><rect width="1200" height="630" fill="url(#g)"/>
  <g transform="translate(90 85) scale(0.9)">${seal({ ink: '#f1ebe1', paper: '#1b3a8c', accent: '#ffae21' })}</g>
  <text x="600" y="300" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="96" fill="#f1ebe1">SHIVAM</text>
  <text x="600" y="395" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="96" fill="#f1ebe1">DYNAMIC</text>
  <text x="604" y="455" font-family="Courier New, monospace" font-size="28" fill="#ffae21">Graphics to software, since 2023</text>
</svg>`
await sharp(Buffer.from(ogSvg)).png().toFile(p('src/app/opengraph-image.png'))

console.log('assets done')
