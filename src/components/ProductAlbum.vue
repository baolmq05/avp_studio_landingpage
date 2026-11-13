<script setup>
/**
 * ProductAlbum.vue
 * Minimalist editorial exhibition view for AVP STUDIO releases.
 * Features a clean back header, centered title/slogan/justified description,
 * and an uncropped Hierarchical Grid with full-screen lightbox.
 */
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
  savedScrollY: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['close'])

// ── Close & Restore Scroll ───────────────────────────────────────────────────
function handleClose() {
  document.body.style.overflow = ''
  emit('close')
  requestAnimationFrame(() => {
    window.scrollTo({ top: props.savedScrollY, behavior: 'instant' })
  })
}

// ── Extract & Deduplicate Album Images ───────────────────────────────────────
// Supports both flat items ({ src, alt, caption }) and legacy layout blocks.
const rawImages = computed(() => {
  const list = []
  const seen = new Set()

  const addImage = (img) => {
    if (!img?.src || seen.has(img.src)) return
    seen.add(img.src)
    list.push({
      src: img.src,
      alt: img.alt || props.product?.name || 'AVP Studio Artwork',
      caption: img.caption || img.title || '',
    })
  }

  if (!props.product) return list

  if (props.product.coverImage) {
    addImage({
      src: props.product.coverImage,
      alt: `${props.product.name} — Cover Artwork`,
      caption: '',
    })
  }

  for (const block of props.product.album || []) {
    if (block.src) {
      addImage({
        src: block.src,
        alt: block.alt,
        caption: block.caption || block.title,
      })
    } else if (block.layout === 'asymmetric') {
      addImage(block.primary)
      addImage(block.secondary)
    } else if (block.layout === 'horizontal' && Array.isArray(block.items)) {
      block.items.forEach(addImage)
    } else if (block.layout === 'overlap') {
      addImage(block.base)
      addImage(block.overlay)
    }
  }

  return list
})

// Gracefully exclude missing/404 image assets so broken icons never pollute the grid
const brokenSrcs = ref(new Set())

function handleImgError(src) {
  const next = new Set(brokenSrcs.value)
  next.add(src)
  brokenSrcs.value = next
}

const validImages = computed(() =>
  rawImages.value.filter((img) => !brokenSrcs.value.has(img.src))
)

// ── Hierarchical Grid Span Assignment (6-column system) ──────────────────────
// Tier 1 (Hero): span 6 (full width, natural aspect ratio)
// Tier 2 (Medium Pair): span 3 (50% each)
// Tier 3 (Supporting Trio): span 2 (33.3% each)
// Remainder items adapt automatically so no row leaves orphan empty space.
const hierarchicalItems = computed(() => {
  const items = validImages.value
  const total = items.length
  if (!total) return []

  const spans = new Array(total).fill(3)
  spans[0] = 6 // First image always leads as full-width Hero

  let cursor = 1
  let preferTrio = false

  while (cursor < total) {
    const rem = total - cursor
    if (rem === 1) {
      spans[cursor] = 6
      cursor += 1
    } else if (rem === 2) {
      spans[cursor] = 3
      spans[cursor + 1] = 3
      cursor += 2
    } else if (rem === 3) {
      spans[cursor] = 2
      spans[cursor + 1] = 2
      spans[cursor + 2] = 2
      cursor += 3
    } else if (rem === 4) {
      spans[cursor] = 3
      spans[cursor + 1] = 3
      cursor += 2
    } else if (preferTrio) {
      spans[cursor] = 2
      spans[cursor + 1] = 2
      spans[cursor + 2] = 2
      cursor += 3
      preferTrio = false
    } else {
      spans[cursor] = 3
      spans[cursor + 1] = 3
      cursor += 2
      preferTrio = true
    }
  }

  return items.map((item, idx) => ({
    ...item,
    index: idx,
    span: spans[idx],
    tier: spans[idx] === 6 ? 'hero' : spans[idx] === 3 ? 'medium' : 'small',
  }))
})

// ── Lightbox State & Navigation ──────────────────────────────────────────────
const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

const activeLightboxImage = computed(() => {
  return validImages.value[lightboxIndex.value] || null
})

function openLightbox(idx) {
  if (idx < 0 || idx >= validImages.value.length) return
  lightboxIndex.value = idx
  lightboxOpen.value = true
  document.body.style.overflow = 'hidden'
}

function closeLightbox() {
  lightboxOpen.value = false
  document.body.style.overflow = ''
}

function nextLightbox() {
  if (!validImages.value.length) return
  lightboxIndex.value = (lightboxIndex.value + 1) % validImages.value.length
}

function prevLightbox() {
  if (!validImages.value.length) return
  lightboxIndex.value = (lightboxIndex.value - 1 + validImages.value.length) % validImages.value.length
}

// ── Keyboard Controls ────────────────────────────────────────────────────────
function handleKeyDown(e) {
  if (lightboxOpen.value) {
    if (e.key === 'ArrowRight') nextLightbox()
    if (e.key === 'ArrowLeft') prevLightbox()
    if (e.key === 'Escape') closeLightbox()
  } else {
    if (e.key === 'Escape') handleClose()
  }
}

// ── Lightbox Touch Swipe ─────────────────────────────────────────────────────
let lbTouchStartX = 0
let lbTouchStartY = 0

function handleLbTouchStart(e) {
  if (!e.touches?.[0]) return
  lbTouchStartX = e.touches[0].clientX
  lbTouchStartY = e.touches[0].clientY
}

function handleLbTouchEnd(e) {
  if (!e.changedTouches?.[0]) return
  const deltaX = e.changedTouches[0].clientX - lbTouchStartX
  const deltaY = e.changedTouches[0].clientY - lbTouchStartY
  if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
    if (deltaX < 0) nextLightbox()
    else prevLightbox()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  window.scrollTo({ top: 0, behavior: 'instant' })
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="album-view" role="dialog" aria-modal="true" :aria-label="`${product.name} Album`">
    <!-- ── Simple Back Header ─────────────────────────────────────────────── -->
    <header class="album-header">
      <div class="album-header__inner">
        <button
          type="button"
          class="album-header__back-btn"
          aria-label="Back to homepage"
          @click="handleClose"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>Back</span>
        </button>
      </div>
    </header>

    <main class="album-content">
      <!-- ── Product Title, Slogan & Description ──────────────────────────── -->
      <section class="album-hero" aria-labelledby="album-product-title">
        <div class="album-hero__container">
          <h1 id="album-product-title" class="album-hero__title">
            {{ product.name }}
          </h1>

          <p v-if="product.tagline" class="album-hero__slogan">
            {{ product.tagline }}
          </p>

          <p v-if="product.description" class="album-hero__description">
            {{ product.description }}
          </p>
        </div>
      </section>

      <!-- ── Album Section: Hierarchical Grid ─────────────────────────────── -->
      <section class="album-gallery" aria-labelledby="album-section-heading">
        <div class="album-gallery__container">
          <h2 id="album-section-heading" class="album-gallery__heading">Album</h2>

          <div v-if="hierarchicalItems.length" class="album-grid">
            <figure
              v-for="item in hierarchicalItems"
              :key="item.src"
              class="album-card"
              :class="[`album-card--span-${item.span}`, `album-card--${item.tier}`]"
              role="button"
              tabindex="0"
              :aria-label="`View ${item.alt} in full screen`"
              @click="openLightbox(item.index)"
              @keydown.enter="openLightbox(item.index)"
              @keydown.space.prevent="openLightbox(item.index)"
            >
              <div class="album-card__media">
                <img
                  :src="item.src"
                  :alt="item.alt"
                  class="album-card__img"
                  :loading="item.index === 0 ? 'eager' : 'lazy'"
                  @error="handleImgError(item.src)"
                />
                <div class="album-card__overlay" aria-hidden="true">
                  <span class="album-card__zoom-cue">View Full ↗</span>
                </div>
              </div>
              <figcaption v-if="item.caption" class="album-card__caption">
                {{ item.caption }}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </main>

    <!-- ── Full-Screen Lightbox ───────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="lightboxOpen"
        class="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Expanded Artwork View"
        @click.self="closeLightbox"
        @touchstart="handleLbTouchStart"
        @touchend="handleLbTouchEnd"
      >
        <button
          type="button"
          class="lightbox__close-btn"
          aria-label="Close Lightbox (Escape)"
          @click="closeLightbox"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <button
          v-if="validImages.length > 1"
          type="button"
          class="lightbox__nav-btn lightbox__nav-btn--prev"
          aria-label="Previous artwork (Arrow Left)"
          @click.stop="prevLightbox"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <button
          v-if="validImages.length > 1"
          type="button"
          class="lightbox__nav-btn lightbox__nav-btn--next"
          aria-label="Next artwork (Arrow Right)"
          @click.stop="nextLightbox"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div class="lightbox__stage" @click.self="closeLightbox">
          <transition name="lb-fade" mode="out-in">
            <div :key="lightboxIndex" class="lightbox__figure">
              <img
                :src="activeLightboxImage?.src"
                :alt="activeLightboxImage?.alt || 'Artwork detail'"
                class="lightbox__img"
              />
            </div>
          </transition>
        </div>

        <div class="lightbox__caption-bar">
          <span class="lightbox__counter">
            {{ String(lightboxIndex + 1).padStart(2, '0') }} / {{ String(validImages.length).padStart(2, '0') }}
          </span>
          <p class="lightbox__caption-text">
            {{ activeLightboxImage?.caption || activeLightboxImage?.alt }}
          </p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
/* ─── Page Shell ───────────────────────────────────────────── */
.album-view {
  min-height: 100vh;
  background: var(--white);
  color: var(--charcoal);
  position: relative;
  overflow-x: hidden;
}

/* ─── Simple Sticky Header ─────────────────────────────────── */
.album-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(23, 23, 23, 0.08);
  padding: var(--space-3) 0;
}

.album-header__inner {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-pad);
  display: flex;
  align-items: center;
}

.album-header__back-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 8px 14px;
  background: transparent;
  border: 1px solid rgba(23, 23, 23, 0.16);
  border-radius: 4px;
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--charcoal);
  cursor: pointer;
  transition:
    background var(--duration-fast) var(--ease-out-expo),
    border-color var(--duration-fast) var(--ease-out-expo),
    color var(--duration-fast) var(--ease-out-expo);
}

.album-header__back-btn:hover {
  background: var(--charcoal);
  border-color: var(--charcoal);
  color: var(--white);
}

/* ─── Content Intro: Title, Slogan, Description ────────────── */
.album-content {
  padding-bottom: var(--space-24);
}

.album-hero {
  padding: var(--space-16) 0 var(--space-12);
}

.album-hero__container {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-pad);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.album-hero__title {
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 6vw, 5.2rem);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  text-align: center;
  color: var(--charcoal);
  margin: 0 0 var(--space-4);
}

.album-hero__slogan {
  font-family: var(--font-accent);
  font-style: italic;
  font-size: clamp(1.15rem, 2vw, 1.5rem);
  line-height: 1.5;
  text-align: center;
  color: var(--charcoal);
  opacity: 0.6;
  max-width: 58ch;
  margin: 0 auto var(--space-8);
}

.album-hero__description {
  font-family: var(--font-body);
  font-size: clamp(0.98rem, 1.15vw, 1.08rem);
  line-height: 1.75;
  color: var(--ink-secondary);
  text-align: justify;
  max-width: 70ch;
  width: 100%;
  margin: 0 auto;
}

/* ─── Album Section & Hierarchical Grid ────────────────────── */
.album-gallery {
  padding-top: var(--space-8);
}

.album-gallery__container {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-pad);
}

.album-gallery__heading {
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-align: center;
  color: var(--charcoal);
  margin: 0 0 var(--space-10);
  position: relative;
  padding-bottom: var(--space-4);
}

.album-gallery__heading::after {
  content: '';
  display: block;
  width: 48px;
  height: 2px;
  background: var(--brand-red);
  margin: var(--space-3) auto 0;
}

/* 6-Column Hierarchical Grid */
.album-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: var(--space-6);
  align-items: stretch;
}

.album-card {
  margin: 0;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  min-width: 0;
}

.album-card--span-6 {
  grid-column: span 6;
}

.album-card--span-3 {
  grid-column: span 3;
}

.album-card--span-2 {
  grid-column: span 2;
}

/* Gallery Mat Frame: 0% Cropping for Mixed Image Dimensions */
.album-card__media {
  position: relative;
  width: 100%;
  background: #f5f5f4;
  border: 1px solid rgba(23, 23, 23, 0.08);
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    border-color var(--duration-fast) var(--ease-out-expo),
    box-shadow var(--duration-base) var(--ease-out-expo);
}

/* Tier 1 Hero: Full width, natural ratio, zero letterbox */
.album-card--hero .album-card__media {
  padding: 0;
  background: transparent;
}

.album-card--hero .album-card__img {
  width: 100%;
  height: auto;
  display: block;
}

/* Tier 2 & 3: Framed uncropped gallery slots so mixed ratios align crisply */
.album-card--medium .album-card__media,
.album-card--small .album-card__media {
  aspect-ratio: 4 / 3;
  padding: clamp(12px, 1.8vw, 22px);
}

.album-card--medium .album-card__img,
.album-card--small .album-card__img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.album-card__img {
  transition: transform var(--duration-slow) var(--ease-out-expo);
}

.album-card:hover .album-card__media {
  border-color: rgba(201, 62, 39, 0.35);
  box-shadow: 0 16px 36px -12px rgba(23, 23, 23, 0.12);
}

.album-card:hover .album-card__img {
  transform: scale(1.015);
}

.album-card__overlay {
  position: absolute;
  inset: 0;
  background: rgba(23, 23, 23, 0.32);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast) var(--ease-out-expo);
  pointer-events: none;
}

.album-card:hover .album-card__overlay,
.album-card:focus-visible .album-card__overlay {
  opacity: 1;
}

.album-card__zoom-cue {
  padding: 8px 16px;
  background: var(--white);
  color: var(--charcoal);
  border-radius: 4px;
  font-family: var(--font-display);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
}

.album-card__caption {
  margin-top: var(--space-3);
  font-family: var(--font-body);
  font-size: 0.86rem;
  line-height: 1.5;
  color: var(--ink-secondary);
}

/* ─── Lightbox Overlay ─────────────────────────────────────── */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(10, 10, 10, 0.96);
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.lightbox__close-btn {
  position: absolute;
  top: 24px;
  right: 24px;
  width: 44px;
  height: 44px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition:
    background var(--duration-fast) ease,
    border-color var(--duration-fast) ease;
}

.lightbox__close-btn:hover {
  background: var(--brand-red);
  border-color: var(--brand-red);
}

.lightbox__nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 48px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition:
    background var(--duration-fast) ease,
    border-color var(--duration-fast) ease;
}

.lightbox__nav-btn:hover {
  background: var(--brand-red);
  border-color: var(--brand-red);
}

.lightbox__nav-btn--prev {
  left: 24px;
}

.lightbox__nav-btn--next {
  right: 24px;
}

.lightbox__stage {
  max-width: 90vw;
  max-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox__figure {
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox__img {
  max-width: 90vw;
  max-height: 80vh;
  object-fit: contain;
  display: block;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.8);
}

.lightbox__caption-bar {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  background: rgba(23, 23, 23, 0.82);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 10px 20px;
  border-radius: 4px;
  max-width: 82vw;
}

.lightbox__counter {
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  color: var(--brand-red);
  flex-shrink: 0;
}

.lightbox__caption-text {
  font-size: 0.88rem;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ─── Lightbox Transition ─────────────────────────────────── */
.lb-fade-enter-active,
.lb-fade-leave-active {
  transition: opacity 0.25s ease;
}

.lb-fade-enter-from,
.lb-fade-leave-to {
  opacity: 0;
}

/* ─── Responsive Breakpoints ─────────────────────────────── */
@media (max-width: 900px) {
  .album-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-5);
  }

  .album-card--span-6 {
    grid-column: span 2;
  }

  .album-card--span-3,
  .album-card--span-2 {
    grid-column: span 1;
  }
}

@media (max-width: 640px) {
  .album-hero {
    padding: var(--space-12) 0 var(--space-8);
  }

  .album-grid {
    grid-template-columns: 1fr;
    gap: var(--space-6);
  }

  .album-card--span-6,
  .album-card--span-3,
  .album-card--span-2 {
    grid-column: span 1;
  }

  /* On single-column mobile, show every image at its natural ratio without extra padding */
  .album-card--medium .album-card__media,
  .album-card--small .album-card__media {
    aspect-ratio: auto;
    padding: 0;
    background: transparent;
  }

  .album-card--medium .album-card__img,
  .album-card--small .album-card__img {
    width: 100%;
    height: auto;
    max-height: none;
    box-shadow: none;
  }

  .lightbox__nav-btn--prev {
    left: 10px;
  }

  .lightbox__nav-btn--next {
    right: 10px;
  }
}

/* ─── Reduced Motion ─────────────────────────────────────── */
@media (prefers-reduced-motion: reduce) {
  .album-card__img,
  .album-card__overlay {
    transition: none !important;
    transform: none !important;
  }
}
</style>
