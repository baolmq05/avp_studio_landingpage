// ─── useProducts.js ───────────────────────────────────────────────────────────
// Central data source for AVP STUDIO release & album exhibition.

export const products = [
  {
    id: 1,
    edition: 'EDITION 01',
    name: 'Chroma & Conviction',
    tagline: 'A limited 160-page studio monograph on typographic tension, tactile print craft, and design archives.',
    description:
      'Limited creative edition exploring editorial print, tactile artifacts, and contemporary visual culture. Featuring unreleased studio typography, conceptual sketches, and design archives.',
    category: 'Experimental Studio Monograph',
    spec: 'Hardcover · 160 Pages · 200 Copies Worldwide',
    releaseDate: '2026-12-01',
    releaseTime: '09:00',
    status: 'upcoming',
    coverImage: '/images/products/product-01/banner.png',
    bannerImage: '/images/products/product-01/banner.png',
    album: [
      {
        src: '/images/products/product-01/Artboard 35@4x.png',
        alt: 'Chroma & Conviction — Poster Series',
      },
      {
        src: '/images/products/product-01/Artboard 45@4x.png',
        alt: 'Chroma & Conviction — Editorial Visual',
      },
      {
        src: '/images/products/product-01/Artboard 24@4x.png',
        alt: 'Chroma & Conviction — Color Palette',
      },
      {
        src: '/images/products/product-01/Artboard 25@4x.png',
        alt: 'Chroma & Conviction — Visual Study',
      },
      {
        src: '/images/products/product-01/Artboard 26@4x.png',
        alt: 'Chroma & Conviction — Graphic Artwork',
      },
      {
        src: '/images/products/product-01/Artboard 29@4x.png',
        alt: 'Chroma & Conviction — Layout Study',
      },
      {
        src: '/images/products/product-01/Artboard 31@4x.png',
        alt: 'Chroma & Conviction — Layout Study',
      },
      {
        src: '/images/products/product-01/Artboard 27@4x.png',
        alt: 'Chroma & Conviction — Character Study',
      },
      {
        src: '/images/products/product-01/Artboard 28@4x.png',
        alt: 'Chroma & Conviction — Character Study',
      },
      {
        src: '/images/products/product-01/Artboard 37@4x.png',
        alt: 'Chroma & Conviction — Character Study',
      },
      {
        src: '/images/products/product-01/Artboard 30@4x.png',
        alt: 'Chroma & Conviction — Character Expressions',
      },
      {
        src: '/images/products/product-01/Artboard 32@4x.png',
        alt: 'Chroma & Conviction — Character Expressions',
      },
      {
        src: '/images/products/product-01/Artboard 34@4x.png',
        alt: 'Chroma & Conviction — Artwork',
      },
      {
        src: '/images/products/product-01/Artboard 36@4x.png',
        alt: 'Chroma & Conviction — Artwork',
      },
      {
        src: '/images/products/product-01/Artboard 38@4x.png',
        alt: 'Chroma & Conviction — Artwork',
      },
      {
        src: '/images/products/product-01/Artboard 39@4x.png',
        alt: 'Chroma & Conviction — Wide Spread',
      },
      {
        src: '/images/products/product-01/Artboard 46@4x.png',
        alt: 'Chroma & Conviction — Wide Spread',
      },
      {
        src: '/images/products/product-01/Artboard 22@4x.png',
        alt: 'Chroma & Conviction — Banner Graphic',
      },
      {
        src: '/images/products/product-01/14122d97-88fe-4d4e-b7fd-8ca3b2bcbdb3.png',
        alt: 'Chroma & Conviction — Exhibition Preview',
      },
      {
        src: '/images/products/product-01/7e8796b7-5d08-4796-919c-7e1d07b9df1d.png',
        alt: 'Chroma & Conviction — Exhibition Preview',
      },
      {
        src: '/images/products/product-01/ad4250b5-b510-466c-b24b-a25982169558.png',
        alt: 'Chroma & Conviction — Exhibition Preview',
      },
      {
        src: '/images/products/product-01/c0dd93a2-3bcd-492c-87f2-961a1435d187.png',
        alt: 'Chroma & Conviction — Exhibition Preview',
      },
      {
        src: '/images/products/product-01/feab8e2a-8417-4499-b0e6-c37bc6bad22c.png',
        alt: 'Chroma & Conviction — Exhibition Preview',
      },
    ],
  },
]

// ── Shared date / time helpers ────────────────────────────────────────────────
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export function formatDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-')
  return `${day} ${MONTHS[parseInt(month, 10) - 1] || month} ${year}`
}

export function formatTime(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':')
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 || 12
  return `${String(h12).padStart(2, '0')}:${m} ${ampm}`
}
