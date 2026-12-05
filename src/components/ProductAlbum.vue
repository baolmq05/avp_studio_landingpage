<script setup>
/**
 * ProductAlbum.vue
 * Trang trình diễn từng phần sản phẩm cho AVP STUDIO:
 * - Header tối giản với nút quay lại trang chủ
 * - Giới thiệu sản phẩm: Logo tiêu đề + 3 đoạn mô tả căn giữa
 * - Chuỗi từng phần trình diễn (Concept, Nhân vật, Truyện, Bộ thẻ thông điệp, Poster, Ấn phẩm tặng quà, Ấn phẩm sự kiện)
 * - Lightbox phóng to toàn màn hình & Modal Thông tin chi tiết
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

// ── Quay lại trang chủ & khôi phục vị trí cuộn ──────────────────────────────
function handleClose() {
  document.body.style.overflow = ''
  emit('close')
  requestAnimationFrame(() => {
    window.scrollTo({ top: props.savedScrollY, behavior: 'instant' })
  })
}

const descriptionParagraphs = computed(() => {
  if (!props.product?.description) return []
  return props.product.description
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
})

const sections = computed(() => props.product?.sections || [])

// ── Gom toàn bộ ảnh theo đúng thứ tự các phần để dùng Lightbox ───────────────
const allImages = computed(() => {
  const list = []
  for (const sec of sections.value) {
    if (sec.image?.src) {
      list.push(sec.image)
    } else if (Array.isArray(sec.images)) {
      for (const img of sec.images) {
        if (img?.src) list.push(img)
      }
    }
  }
  return list
})

// ── Modal Thông tin chi tiết (cho phần Truyện & Bộ thẻ thông điệp) ───────────
const activeDetailSection = ref(null)

function openDetailModal(section) {
  if (!section?.details) return
  activeDetailSection.value = section
  document.body.style.overflow = 'hidden'
}

function closeDetailModal() {
  activeDetailSection.value = null
  document.body.style.overflow = ''
}

// ── Lightbox toàn màn hình ───────────────────────────────────────────────────
const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

const activeLightboxImage = computed(() => {
  return allImages.value[lightboxIndex.value] || null
})

function openLightboxBySrc(src) {
  const idx = allImages.value.findIndex((img) => img.src === src)
  if (idx === -1) return
  openLightboxAt(idx)
}

function openLightboxAt(idx) {
  if (!allImages.value.length || idx < 0 || idx >= allImages.value.length) return
  lightboxIndex.value = idx
  lightboxOpen.value = true
  document.body.style.overflow = 'hidden'
}

function closeLightbox() {
  lightboxOpen.value = false
  if (!activeDetailSection.value) {
    document.body.style.overflow = ''
  }
}

function nextLightbox() {
  if (!allImages.value.length) return
  lightboxIndex.value = (lightboxIndex.value + 1) % allImages.value.length
}

function prevLightbox() {
  if (!allImages.value.length) return
  lightboxIndex.value = (lightboxIndex.value - 1 + allImages.value.length) % allImages.value.length
}

// ── Điều khiển bàn phím ──────────────────────────────────────────────────────
function handleKeyDown(e) {
  if (lightboxOpen.value) {
    if (e.key === 'ArrowRight') nextLightbox()
    if (e.key === 'ArrowLeft') prevLightbox()
    if (e.key === 'Escape') closeLightbox()
  } else if (activeDetailSection.value) {
    if (e.key === 'Escape') closeDetailModal()
  } else {
    if (e.key === 'Escape') handleClose()
  }
}

// ── Vuốt chạm trên Lightbox ──────────────────────────────────────────────────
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
  <div class="album-view" role="dialog" aria-modal="true" :aria-label="`Album ${product.name}`">
    <!-- ── Header đơn giản để quay lại trang chủ ────────────────────────── -->
    <header class="album-header">
      <div class="album-header__inner">
        <button
          type="button"
          class="album-header__back-btn"
          aria-label="Quay lại trang chủ"
          @click="handleClose"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>Quay lại</span>
        </button>

        <button
          v-if="allImages.length"
          type="button"
          class="album-header__view-all-btn"
          aria-label="Xem toàn bộ ảnh album"
          @click="openLightboxAt(0)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>Xem toàn bộ</span>
        </button>
      </div>
    </header>

    <main class="album-content">
      <!-- ── Tiêu đề hình ảnh sản phẩm & Mô tả ────────────────────────────── -->
      <section class="album-hero" aria-labelledby="album-product-title">
        <div class="album-hero__container">
          <h1 id="album-product-title" class="album-hero__title">
            <img
              v-if="product.titleImage"
              :src="product.titleImage"
              :alt="product.name"
              class="album-hero__title-img"
            />
            <span v-else>{{ product.name }}</span>
          </h1>

          <div v-if="descriptionParagraphs.length" class="album-hero__description">
            <p v-for="(para, idx) in descriptionParagraphs" :key="idx">
              {{ para }}
            </p>
          </div>
        </div>
      </section>

      <!-- ── Chuỗi trình diễn từng phần Album ─────────────────────────────── -->
      <div class="album-showcase">
        <section
          v-for="sec in sections"
          :key="sec.id"
          class="album-step"
          :class="{ 'album-step--green': sec.theme === 'green' }"
          :aria-labelledby="`step-heading-${sec.id}`"
        >
          <div class="album-step__container">
            <h2 :id="`step-heading-${sec.id}`" class="album-step__heading">
              {{ sec.title }}
            </h2>

            <!-- 1 cột 1 hàng (Concept, Ấn phẩm tặng quà, Ấn phẩm sự kiện) -->
            <div v-if="sec.layout === 'single'" class="album-step__single">
              <div
                v-for="img in sec.images"
                :key="img.src"
                class="album-media-card"
                role="button"
                tabindex="0"
                :aria-label="img.alt"
                @click="openLightboxBySrc(img.src)"
                @keydown.enter="openLightboxBySrc(img.src)"
                @keydown.space.prevent="openLightboxBySrc(img.src)"
              >
                <img :src="img.src" :alt="img.alt" class="album-media-card__img" loading="lazy" />
              </div>
            </div>

            <!-- 2 cột ảnh (Nhân vật) -->
            <div v-else-if="sec.layout === 'two-col'" class="album-step__two-col">
              <div
                v-for="img in sec.images"
                :key="img.src"
                class="album-media-card"
                role="button"
                tabindex="0"
                :aria-label="img.alt"
                @click="openLightboxBySrc(img.src)"
                @keydown.enter="openLightboxBySrc(img.src)"
                @keydown.space.prevent="openLightboxBySrc(img.src)"
              >
                <img :src="img.src" :alt="img.alt" class="album-media-card__img" loading="lazy" />
              </div>
            </div>

            <!-- 2 cột: Ảnh bên trái + Content & Button bên phải (Truyện, Bộ thẻ thông điệp) -->
            <div v-else-if="sec.layout === 'split-feature'" class="album-step__split">
              <div
                v-if="sec.image"
                class="album-media-card album-step__split-media"
                role="button"
                tabindex="0"
                :aria-label="sec.image.alt"
                @click="openLightboxBySrc(sec.image.src)"
                @keydown.enter="openLightboxBySrc(sec.image.src)"
                @keydown.space.prevent="openLightboxBySrc(sec.image.src)"
              >
                <img :src="sec.image.src" :alt="sec.image.alt" class="album-media-card__img" loading="lazy" />
              </div>

              <div class="album-step__split-body">
                <p class="album-step__split-text">
                  {{ sec.content }}
                </p>
                <button
                  type="button"
                  class="album-step__detail-btn"
                  @click="openDetailModal(sec)"
                >
                  <span>Thông tin chi tiết</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- 1 cột nhiều hàng (Poster: 4 hàng dọc liên tiếp) -->
            <div v-else-if="sec.layout === 'stack'" class="album-step__stack">
              <div
                v-for="img in sec.images"
                :key="img.src"
                class="album-media-card"
                role="button"
                tabindex="0"
                :aria-label="img.alt"
                @click="openLightboxBySrc(img.src)"
                @keydown.enter="openLightboxBySrc(img.src)"
                @keydown.space.prevent="openLightboxBySrc(img.src)"
              >
                <img :src="img.src" :alt="img.alt" class="album-media-card__img" loading="lazy" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- ── Modal Thông tin chi tiết ───────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="activeDetailSection"
        class="detail-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="activeDetailSection.details.title"
        @click.self="closeDetailModal"
      >
        <div class="detail-modal__card">
          <button
            type="button"
            class="detail-modal__close"
            aria-label="Đóng thông tin chi tiết"
            @click="closeDetailModal"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <h3 class="detail-modal__title">{{ activeDetailSection.details.title }}</h3>
          <p class="detail-modal__desc">{{ activeDetailSection.details.description }}</p>

          <dl class="detail-modal__specs">
            <div
              v-for="spec in activeDetailSection.details.specs"
              :key="spec.label"
              class="detail-modal__spec-row"
            >
              <dt class="detail-modal__dt">{{ spec.label }}</dt>
              <dd class="detail-modal__dd">{{ spec.value }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </Teleport>

    <!-- ── Lightbox toàn màn hình ─────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="lightboxOpen"
        class="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Xem ảnh phóng to"
        @click.self="closeLightbox"
        @touchstart="handleLbTouchStart"
        @touchend="handleLbTouchEnd"
      >
        <button
          type="button"
          class="lightbox__close-btn"
          aria-label="Đóng ảnh (Escape)"
          @click="closeLightbox"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <button
          v-if="allImages.length > 1"
          type="button"
          class="lightbox__nav-btn lightbox__nav-btn--prev"
          aria-label="Ảnh trước (Mũi tên trái)"
          @click.stop="prevLightbox"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <button
          v-if="allImages.length > 1"
          type="button"
          class="lightbox__nav-btn lightbox__nav-btn--next"
          aria-label="Ảnh tiếp theo (Mũi tên phải)"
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
                :alt="activeLightboxImage?.alt || 'Chi tiết tác phẩm'"
                class="lightbox__img"
              />
            </div>
          </transition>
        </div>

        <div class="lightbox__caption-bar">
          <span class="lightbox__counter">
            {{ String(lightboxIndex + 1).padStart(2, '0') }} / {{ String(allImages.length).padStart(2, '0') }}
          </span>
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

/* ─── Header tối giản ──────────────────────────────────────── */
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
  justify-content: space-between;
  gap: var(--space-4);
}

.album-header__back-btn,
.album-header__view-all-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 6px 12px;
  background: transparent;
  border: 1px solid rgba(23, 23, 23, 0.16);
  border-radius: 4px;
  font-family: var(--font-display);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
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

.album-header__view-all-btn {
  background: var(--brand-red);
  border-color: var(--brand-red);
  color: var(--white);
}

.album-header__view-all-btn:hover {
  background: var(--brand-red-dark);
  border-color: var(--brand-red-dark);
}

/* ─── Giới thiệu sản phẩm ──────────────────────────────────── */
.album-content {
  padding-bottom: 0;
}

.album-hero {
  padding: var(--space-12) 0 var(--space-12);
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
  font-size: clamp(1.9rem, 3.6vw, 3.1rem);
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  text-align: center;
  color: var(--charcoal);
  margin: 0 0 var(--space-8);
  display: flex;
  justify-content: center;
  width: 100%;
}

.album-hero__title-img {
  width: 100%;
  max-width: clamp(260px, 42vw, 460px);
  height: auto;
  display: block;
}

.album-hero__description {
  font-family: var(--font-body);
  font-size: clamp(0.98rem, 1.15vw, 1.08rem);
  line-height: 1.7;
  color: var(--charcoal);
  font-weight: 500;
  text-align: center;
  max-width: 78ch;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.album-hero__description p {
  margin: 0;
  text-align: center;
}

/* ─── Chuỗi các phần trình diễn ────────────────────────────── */
.album-showcase {
  display: flex;
  flex-direction: column;
}

.album-step {
  padding: var(--space-12) 0;
  border-top: 1px solid rgba(23, 23, 23, 0.07);
}

.album-step--green {
  background-color: #37630a;
  border-top-color: rgba(255, 255, 255, 0.14);
}

.album-step--green:last-child {
  padding-bottom: var(--space-20);
}

.album-step--green .album-step__heading {
  color: var(--white);
}

.album-step--green .album-step__heading::after {
  background: rgba(255, 255, 255, 0.75);
}

.album-step__container {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-pad);
}

.album-step__heading {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.5vw, 2.15rem);
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-align: center;
  color: var(--charcoal);
  margin: 0 0 var(--space-10);
}

.album-step__heading::after {
  content: '';
  display: block;
  width: 44px;
  height: 2px;
  background: var(--brand-red);
  margin: var(--space-3) auto 0;
}

/* Media Card dùng chung (hiển thị đầy đủ 100%, không cắt xén) */
.album-media-card {
  position: relative;
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  background: transparent;
  transition:
    transform var(--duration-base) var(--ease-out-expo),
    box-shadow var(--duration-base) var(--ease-out-expo);
}

.album-media-card:hover {
  box-shadow: 0 18px 40px -12px rgba(23, 23, 23, 0.16);
}

.album-media-card__img {
  width: 100%;
  height: auto;
  display: block;
  transition: transform var(--duration-slow) var(--ease-out-expo);
}

.album-media-card:hover .album-media-card__img {
  transform: scale(1.01);
}

/* Layout 1: 1 cột 1 hàng */
.album-step__single {
  width: 100%;
}

/* Layout 2: 2 cột ảnh */
.album-step__two-col {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-6);
  align-items: start;
}

/* Layout 3: 2 cột (ảnh trái, content + button phải) */
.album-step__split {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: var(--space-12);
  align-items: center;
}

.album-step__split-media .album-media-card__img {
  max-height: 480px;
  width: 100%;
  object-fit: contain;
}

.album-step__split-body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-6);
}

.album-step__split-text {
  font-family: var(--font-body);
  font-size: clamp(0.98rem, 1.15vw, 1.08rem);
  line-height: 1.75;
  color: var(--ink-secondary);
  text-align: justify;
  margin: 0;
}

.album-step__detail-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0.85rem 1.75rem;
  background: var(--brand-red);
  color: var(--white);
  border: none;
  border-radius: 8px;
  font-family: var(--font-display);
  font-size: 0.86rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(201, 62, 39, 0.24);
  transition:
    background var(--duration-fast) var(--ease-out-expo),
    transform var(--duration-fast) var(--ease-out-expo),
    box-shadow var(--duration-fast) var(--ease-out-expo);
}

.album-step__detail-btn:hover {
  background: var(--brand-red-dark);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(201, 62, 39, 0.34);
}

.album-step__detail-btn svg {
  transition: transform var(--duration-fast) var(--ease-out-expo);
}

.album-step__detail-btn:hover svg {
  transform: translateX(3px);
}

/* Layout 4: 1 cột 4 hàng dọc (Poster) */
.album-step__stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

/* ─── Modal Thông tin chi tiết ─────────────────────────────── */
.detail-modal {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(15, 15, 15, 0.72);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
}

.detail-modal__card {
  position: relative;
  width: 100%;
  max-width: 580px;
  background: var(--white);
  color: var(--charcoal);
  border-radius: 12px;
  padding: var(--space-8);
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.35);
}

.detail-modal__close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  border-radius: 6px;
  border: 1px solid rgba(23, 23, 23, 0.14);
  background: transparent;
  color: var(--charcoal);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.detail-modal__close:hover {
  background: var(--charcoal);
  border-color: var(--charcoal);
  color: var(--white);
}

.detail-modal__title {
  font-family: var(--font-display);
  font-size: 1.45rem;
  font-weight: 900;
  line-height: 1.3;
  color: var(--charcoal);
  margin: 0 var(--space-8) var(--space-3) 0;
}

.detail-modal__desc {
  font-family: var(--font-body);
  font-size: 0.96rem;
  line-height: 1.68;
  color: var(--ink-secondary);
  margin: 0 0 var(--space-6);
}

.detail-modal__specs {
  display: flex;
  flex-direction: column;
  border-top: 1px solid rgba(23, 23, 23, 0.1);
  margin: 0;
}

.detail-modal__spec-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-4);
  padding: var(--space-3) 0;
  border-bottom: 1px solid rgba(23, 23, 23, 0.08);
  font-size: 0.92rem;
}

.detail-modal__dt {
  font-weight: 700;
  color: var(--charcoal);
  flex-shrink: 0;
}

.detail-modal__dd {
  margin: 0;
  text-align: right;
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
  justify-content: center;
  background: rgba(23, 23, 23, 0.82);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 8px 16px;
  border-radius: 4px;
}

.lightbox__counter {
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  color: var(--brand-red);
  flex-shrink: 0;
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
  .album-step__two-col,
  .album-step__split {
    grid-template-columns: 1fr;
    gap: var(--space-8);
  }

  .album-step__split-body {
    align-items: center;
    text-align: center;
  }

  .album-step__split-text {
    text-align: justify;
  }
}

@media (max-width: 640px) {
  .album-step {
    padding: var(--space-10) 0;
  }

  .album-step__heading {
    margin-bottom: var(--space-6);
  }

  .detail-modal__card {
    padding: var(--space-6);
  }

  .detail-modal__spec-row {
    flex-direction: column;
    gap: 2px;
  }

  .detail-modal__dd {
    text-align: left;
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
  .album-media-card__img {
    transition: none !important;
    transform: none !important;
  }
}
</style>
