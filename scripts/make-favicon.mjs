// Generate the site favicon set from one SVG design: white "IU" monogram on the
// primary blue (#1E3A8A), matching the header brand mark. Run: npm run make:favicon
import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="32" fill="#1E3A8A"/>
  <text x="32" y="42" font-family="Montserrat, Arial, sans-serif" font-size="27" font-weight="700" letter-spacing="1" fill="#FFFFFF" text-anchor="middle">IU</text>
</svg>
`

async function pngAt(size) {
  const sharp = (await import('sharp')).default
  return sharp(Buffer.from(svg)).resize(size, size).png().toBuffer()
}

// Minimal ICO encoder embedding PNG entries (16, 32, 48) — valid in all browsers.
function makeIco(entries) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)
  let offset = 6 + entries.length * 16
  const parts = [header]
  for (const { size, data } of entries) {
    const e = Buffer.alloc(16)
    e[0] = size >= 256 ? 0 : size
    e[1] = size >= 256 ? 0 : size
    e.writeUInt16LE(1, 4) // planes
    e.writeUInt16LE(32, 6) // bit count
    e.writeUInt32LE(data.length, 8)
    e.writeUInt32LE(offset, 12)
    parts.push(e)
    offset += data.length
  }
  for (const { data } of entries) parts.push(data)
  return Buffer.concat(parts)
}

await mkdir(outDir, { recursive: true })
await writeFile(path.join(outDir, 'favicon.svg'), svg)
await writeFile(path.join(outDir, 'favicon-32.png'), await pngAt(32))
await writeFile(path.join(outDir, 'apple-touch-icon.png'), await pngAt(180))
const icoEntries = []
for (const size of [16, 32, 48]) icoEntries.push({ size, data: await pngAt(size) })
await writeFile(path.join(outDir, 'favicon.ico'), makeIco(icoEntries))
console.log('Wrote public/favicon.svg, favicon-32.png, favicon.ico (16/32/48), apple-touch-icon.png (180)')
