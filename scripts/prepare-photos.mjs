// Normalize ./photos/ into web-ready files in public/photos/ and refresh src/data/photos.json.
// Originals in ./photos/ are never modified. Exact-duplicate files (same SHA-256) are skipped.
// Run: npm run prepare:photos
import { readdir, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'photos')
const outDir = path.join(root, 'public', 'photos')
const manifestPath = path.join(root, 'src', 'data', 'photos.json')

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i

function slugify(name) {
  return name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Sort WhatsApp-style names chronologically by their timestamp, not lexically.
function timeKey(name) {
  const m = name.match(/(\d{1,2})\.(\d{2})\.(\d{2})\s*(AM|PM)/i)
  if (!m) return 99999
  let h = Number(m[1]) % 12
  if (/pm/i.test(m[4])) h += 12
  return h * 3600 + Number(m[2]) * 60 + Number(m[3])
}

async function main() {
  if (!existsSync(srcDir)) {
    console.log('No ./photos/ folder found. Create it and add images, then re-run.')
    return
  }
  const files = (await readdir(srcDir))
    .filter((f) => IMAGE_EXT.test(f))
    .sort((a, b) => timeKey(a) - timeKey(b) || a.localeCompare(b))
  if (!files.length) {
    console.log('No images found in ./photos/. Nothing to do.')
    return
  }
  await mkdir(outDir, { recursive: true })

  let sharp = null
  try {
    sharp = (await import('sharp')).default
  } catch {
    console.warn('sharp not installed — falling back to plain copies (run npm install).')
  }

  // Preserve any hand-edited alt text from the existing manifest (keyed by slug);
  // caption/verified fields are intentionally never written (no visible captions).
  const existingAlt = new Map()
  if (existsSync(manifestPath)) {
    try {
      for (const p of JSON.parse(await readFile(manifestPath, 'utf8'))) {
        if (p?.slug && p?.alt && !/to be confirmed/i.test(p.alt)) existingAlt.set(p.slug, p.alt)
      }
    } catch { /* start fresh if manifest is unreadable */ }
  }
  const DEFAULT_ALT = 'Church gallery photograph'

  const seen = new Set()
  const photos = []
  const generated = new Set()
  for (const file of files) {
    const from = path.join(srcDir, file)
    const hash = createHash('sha256').update(await readFile(from)).digest('hex')
    if (seen.has(hash)) {
      console.log(`SKIP duplicate: ${file}`)
      continue
    }
    seen.add(hash)

    const slug = slugify(file)
    const outName = `${slug}.webp`
    generated.add(outName)
    const to = path.join(outDir, outName)
    let dims = {}
    if (sharp) {
      const info = await sharp(from)
        .rotate() // honour EXIF orientation, never crop
        .resize({ width: 1200, height: 1600, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(to)
      dims = { width: info.width, height: info.height }
    } else {
      const { copyFile } = await import('node:fs/promises')
      await copyFile(from, to)
    }
    photos.push({
      slug,
      src: `/photos/${outName}`,
      ...dims,
      alt: existingAlt.get(slug) || DEFAULT_ALT,
    })
    console.log(`${file} -> public/photos/${outName}`)
  }

  // Hero portrait: dignified 4:5 top-anchored crop of the convocation photo,
  // regenerated every run so the hero asset always matches its source.
  const HERO_SOURCE = 'WhatsApp Image 2026-12-30 at 11.15.04 AM.jpeg'
  const heroFrom = path.join(srcDir, HERO_SOURCE)
  if (sharp && existsSync(heroFrom)) {
    const meta = await sharp(heroFrom).metadata()
    const cropW = Math.min(meta.width, Math.round(meta.height * 0.8))
    const cropH = Math.round(cropW / 0.8)
    const left = Math.round((meta.width - cropW) / 2)
    await sharp(heroFrom)
      .rotate()
      .extract({ left, top: 0, width: cropW, height: cropH })
      .modulate({ brightness: 1.02, saturation: 1.05 })
      .sharpen()
      .webp({ quality: 85 })
      .toFile(path.join(outDir, 'hero-dr-isaiah-uduji.webp'))
    generated.add('hero-dr-isaiah-uduji.webp')
    console.log(`${HERO_SOURCE} -> public/photos/hero-dr-isaiah-uduji.webp (4:5 hero crop)`)
  }

  // Remove stale generated media (e.g. placeholder SVGs) no longer in the set.
  for (const existing of await readdir(outDir)) {
    if (/\.(webp|svg|jpe?g|png|avif)$/i.test(existing) && !generated.has(existing)) {
      await rm(path.join(outDir, existing))
      console.log(`removed stale: public/photos/${existing}`)
    }
  }

  await writeFile(manifestPath, JSON.stringify(photos, null, 2) + '\n')
  console.log(`\nProcessed ${photos.length} unique photos from ${files.length} files in ./photos/`)
  console.log(`Wrote entries to src/data/photos.json (alt text preserved by slug; no captions).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
