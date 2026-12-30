import './style.css'
import { timeline } from './data/timeline'
import photosData from './data/photos.json'

interface Photo {
  slug: string
  src: string
  width?: number
  height?: number
  alt: string
}

const photos = photosData as Photo[]

// ---------- Timeline ----------
const timelineList = document.getElementById('timeline-list')
if (timelineList) {
  timelineList.innerHTML = timeline
    .map(
      (entry) => `
      <li class="timeline-item">
        <span class="timeline-date">${entry.period}</span>
        <span class="timeline-dot" aria-hidden="true"></span>
        <div class="timeline-body">
          <strong>${entry.title}</strong>
          <span>${entry.detail}</span>
        </div>
      </li>`,
    )
    .join('')
}

// ---------- Gallery ----------
const grid = document.getElementById('gallery-grid')

function renderGallery() {
  if (!grid) return
  if (photos.length === 0) {
    grid.innerHTML = `<div class="gallery-empty">
      <p><strong>Photographs coming soon.</strong></p>
      <p>Add images to <code>./photos/</code> and run <code>npm run prepare:photos</code> — they will appear here automatically.</p>
    </div>`
    return
  }
  grid.innerHTML = photos
    .map(
      (photo, i) => `
      <button type="button" class="photo-card" data-index="${i}" aria-label="View photo ${i + 1} enlarged">
        <img src="${photo.src}" alt="${photo.alt}" loading="lazy" decoding="async"${photo.width ? ` width="${photo.width}" height="${photo.height}"` : ''} />
      </button>`,
    )
    .join('')
  grid.querySelectorAll<HTMLButtonElement>('.photo-card').forEach((card) => {
    card.addEventListener('click', () => openLightbox(Number(card.dataset.index)))
  })
}

// ---------- Lightbox ----------
const lightbox = document.getElementById('lightbox') as HTMLElement | null
const lbImg = document.getElementById('lb-img') as HTMLImageElement | null
const lbClose = document.getElementById('lb-close')
const lbPrev = document.getElementById('lb-prev')
const lbNext = document.getElementById('lb-next')
let current = 0
let lastFocused: HTMLElement | null = null

function showPhoto(index: number) {
  if (!photos.length || !lbImg || !lightbox) return
  current = (index + photos.length) % photos.length
  const photo = photos[current]
  lbImg.src = photo.src
  lbImg.alt = photo.alt
  lightbox.setAttribute('aria-label', `Photo ${current + 1} of ${photos.length}: ${photo.alt}`)
}

function openLightbox(index: number) {
  if (!lightbox) return
  lastFocused = document.activeElement as HTMLElement
  showPhoto(index)
  lightbox.hidden = false
  document.body.style.overflow = 'hidden'
  lbClose?.focus()
}

function closeLightbox() {
  if (!lightbox) return
  lightbox.hidden = true
  document.body.style.overflow = ''
  lastFocused?.focus()
}

lbClose?.addEventListener('click', closeLightbox)
lbPrev?.addEventListener('click', () => showPhoto(current - 1))
lbNext?.addEventListener('click', () => showPhoto(current + 1))
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox()
})
document.addEventListener('keydown', (event) => {
  if (!lightbox || lightbox.hidden) return
  if (event.key === 'Escape') closeLightbox()
  if (event.key === 'ArrowLeft') showPhoto(current - 1)
  if (event.key === 'ArrowRight') showPhoto(current + 1)
})

// ---------- Mobile hamburger nav ----------
const navToggle = document.getElementById('nav-toggle') as HTMLButtonElement | null
const siteNav = document.getElementById('site-nav')

function setNavOpen(open: boolean) {
  if (!navToggle || !siteNav) return
  siteNav.classList.toggle('open', open)
  navToggle.setAttribute('aria-expanded', String(open))
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
}

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    setNavOpen(!siteNav.classList.contains('open'))
  })
  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setNavOpen(false))
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('open') && (!lightbox || lightbox.hidden)) {
      setNavOpen(false)
      navToggle.focus()
    }
  })
  document.addEventListener('click', (event) => {
    const header = navToggle.closest('.site-header')
    if (siteNav.classList.contains('open') && header && !header.contains(event.target as Node)) {
      setNavOpen(false)
    }
  })
  // Reset to the desktop layout state when resizing back up
  window.matchMedia('(min-width: 861px)').addEventListener('change', (event) => {
    if (event.matches) setNavOpen(false)
  })
}

// ---------- Misc ----------
const yearEl = document.getElementById('year')
if (yearEl) yearEl.textContent = String(new Date().getFullYear())

renderGallery()
