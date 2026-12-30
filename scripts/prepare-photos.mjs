// Normalize ./photos/ into web-ready files in public/photos/ and refresh src/data/photos.json.
// Originals in ./photos/ are never modified. Run: npm run prepare:photos
import { readdir, mkdir, rename, writeFile, copyFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'photos')
const outDir = path.join(root, 'public', 'photos')
const manifestPath = path.join(root, 'src', 'data', 'photos.json')

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i

function slugify(name, index) {
  const base = name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base || `photo-${String(index + 1).padStart(2, '0')}`
}

async function main() {
  if (!existsSync(srcDir)) {
    console.log('No ./photos/ folder found. Create it and add images, then re-run.')
    return
  }
  const files = (await readdir(srcDir)).filter((f) => IMAGE_EXT.test(f)).sort()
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

  const photos = []
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const slug = slugify(file, i)
    const outName = `${slug}.webp`
    const from = path.join(srcDir, file)
    const to = path.join(outDir, outName)
    if (sharp) {
      await sharp(from).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(to)
    } else {
      await copyFile(from, to)
    }
    photos.push({
      slug,
      src: `/photos/${outName}`,
      alt: `Photograph ${i + 1} — Ven. Dr. Isaiah J. Uduji (alt text to be confirmed)`,
      caption: `Moment ${i + 1} (caption to be confirmed)`,
      verified: false,
    })
    console.log(`${file} -> public/photos/${outName}`)
  }

  await writeFile(manifestPath, JSON.stringify(photos, null, 2) + '\n')
  console.log(`\nWrote ${photos.length} entries to src/data/photos.json — review captions/alt text there.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
