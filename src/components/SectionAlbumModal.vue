<script setup>
/**
 * SectionAlbumModal.vue
 * Trình xem album ảnh riêng cho từng section (phong cách Zalo):
 * - Ảnh chính kích thước lớn ở trung tâm (hiển thị đầy đủ, không cắt xén)
 * - Dải thumbnail 1 hàng ngang bên dưới, bấm để chuyển ảnh
 * - Tự động sắp xếp ảnh theo số thứ tự trong tên file (1 -> 2 -> 10)
 * - Hỗ trợ phím mũi tên, Escape và vuốt chạm trên mobile
 */
import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
import { useImageZoom } from '../composables/useImageZoom.js'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  images: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['close'])

// Trích xuất giá trị số ở đầu tên file (ví dụ 1.png, 2_abc.png, 10.png) để sắp xếp tăng dần
function extractNumericOrder(src) {
  if (!src) return Number.MAX_SAFE_INTEGER
  const cleanPath = src.split('?')[0].split('#')[0]
  const fileName = cleanPath.split('/').pop() || ''
  const match = fileName.match(/^(\d+)(?=[_.\-\s]|$)/)
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER
}

const sortedImages = computed(() => {
  const list = (props.images || [])
    .map((item, originalIndex) => {
      const normalized = typeof item === 'string' ? { src: item, alt: '' } : item
      return {
        src: normalized?.src || '',
        alt: normalized?.alt || `${props.title} — Ảnh ${originalIndex + 1}`,
        order: extractNumericOrder(normalized?.src),
        originalIndex,
      }
    })
    .filter((item) => Boolean(item.src))

  return list.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order
    return a.originalIndex - b.originalIndex
  })
})

const currentIndex = ref(0)
const thumbRefs = ref([])

const {
  scale,
  isZoomed,
  zoomPercent,
  didDrag,
  imageStyle,
  zoomIn,
  zoomOut,
  resetZoom,
  toggleZoom,
  handleWheel,
  handlePointerDown,
  handleTouchStartPinch,
  handleTouchMovePinch,
  handleTouchEndPinch,
} = useImageZoom()

const activeImage = computed(() => sortedImages.value[currentIndex.value] || null)

function getThumbSrc(src) {
  if (!src || !src.includes('res.cloudinary.com')) return src
  return src.replace('/image/upload/f_auto,q_auto,w_2000,c_limit/', '/image/upload/f_auto,q_auto,w_240,c_limit/')
}

function selectImage(index) {
  if (index < 0 || index >= sortedImages.value.length) return
  resetZoom()
  currentIndex.value = index
}

function prevImage() {
  if (sortedImages.value.length <= 1) return
  resetZoom()
  currentIndex.value = (currentIndex.value - 1 + sortedImages.value.length) % sortedImages.value.length
}

function nextImage() {
  if (sortedImages.value.length <= 1) return
  resetZoom()
  currentIndex.value = (currentIndex.value + 1) % sortedImages.value.length
}

function handleClose() {
  resetZoom()
  emit('close')
}

function handleStageClick() {
  if (didDrag.value) return
  handleClose()
}

// Tự động cuộn thumbnail đang chọn vào giữa hàng
watch(currentIndex, async (idx) => {
  await nextTick()
  const el = thumbRefs.value[idx]
  if (el && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
})

// Reset về ảnh đầu tiên & khóa cuộn nền khi mở modal
function handleKeyDown(e) {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.stopPropagation()
    handleClose()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    nextImage()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    prevImage()
  } else if (e.key === '+' || e.key === '=') {
    e.preventDefault()
    zoomIn()
  } else if (e.key === '-') {
    e.preventDefault()
    zoomOut()
  } else if (e.key === '0') {
    e.preventDefault()
    resetZoom()
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      currentIndex.value = 0
      resetZoom()
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      resetZoom()
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  },
  { immediate: true }
)

watch(
  () => props.images,
  () => {
    currentIndex.value = 0
    resetZoom()
  }
)

// Hỗ trợ vuốt trái/phải trên thiết bị di động (chỉ khi không đang zoom)
let touchStartX = 0
let touchStartY = 0
let touchWasMulti = false

function handleTouchStart(e) {
  if (e.touches?.length >= 2) {
    touchWasMulti = true
    handleTouchStartPinch(e)
    return
  }
  touchWasMulti = false
  if (!e.touches?.[0] || isZoomed.value) return
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}

function handleTouchMove(e) {
  if (e.touches?.length === 2) {
    handleTouchMovePinch(e)
  }
}

function handleTouchEnd(e) {
  handleTouchEndPinch(e)
  if (touchWasMulti || isZoomed.value || !e.changedTouches?.[0]) return
  const deltaX = e.changedTouches[0].clientX - touchStartX
  const deltaY = e.changedTouches[0].clientY - touchStartY
  if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
    if (deltaX < 0) nextImage()
    else prevImage()
  }
}

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  if (props.open) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="zalo-fade">
      <div
        v-if="open && sortedImages.length"
        class="zalo-viewer"
        role="dialog"
        aria-modal="true"
        :aria-label="`Album ${title}`"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
      >
        <!-- Thanh tiêu đề, điều khiển zoom & nút đóng -->
        <header class="zalo-viewer__header">
          <div class="zalo-viewer__meta">
            <h3 class="zalo-viewer__title">{{ title }}</h3>
            <span class="zalo-viewer__counter">
              {{ String(currentIndex + 1).padStart(2, '0') }} / {{ String(sortedImages.length).padStart(2, '0') }}
            </span>
          </div>

          <div class="zalo-viewer__actions">
            <div class="zalo-viewer__zoom-group" role="group" aria-label="Phóng to thu nhỏ ảnh">
              <button
                type="button"
                class="zalo-viewer__zoom-btn"
                aria-label="Thu nhỏ"
                :disabled="scale <= 1"
                @click="zoomOut"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M5 12h14" stroke-linecap="round" />
                </svg>
              </button>

              <button
                type="button"
                class="zalo-viewer__zoom-reset"
                aria-label="Đặt lại kích thước mặc định 100%"
                title="Đặt lại 100%"
                @click="resetZoom"
              >
                {{ zoomPercent }}%
              </button>

              <button
                type="button"
                class="zalo-viewer__zoom-btn"
                aria-label="Phóng to"
                :disabled="scale >= 4"
                @click="zoomIn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              class="zalo-viewer__close"
              aria-label="Đóng trình xem ảnh"
              @click="handleClose"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </header>

        <!-- Khu vực hiển thị ảnh chính -->
        <div class="zalo-viewer__stage" @click.self="handleStageClick" @wheel.prevent="handleWheel">
          <button
            v-if="sortedImages.length > 1"
            type="button"
            class="zalo-viewer__nav zalo-viewer__nav--prev"
            aria-label="Ảnh trước"
            @click.stop="prevImage"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <div class="zalo-viewer__image-wrap" @click.self="handleStageClick">
            <Transition name="zalo-img-fade" mode="out-in">
              <img
                :key="activeImage?.src"
                :src="activeImage?.src"
                :alt="activeImage?.alt"
                class="zalo-viewer__main-img"
                :style="imageStyle"
                draggable="false"
                @dblclick="toggleZoom"
                @pointerdown="handlePointerDown"
              />
            </Transition>
          </div>

          <button
            v-if="sortedImages.length > 1"
            type="button"
            class="zalo-viewer__nav zalo-viewer__nav--next"
            aria-label="Ảnh tiếp theo"
            @click.stop="nextImage"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <!-- Hàng thumbnail ngang bên dưới -->
        <footer class="zalo-viewer__thumbs-bar" aria-label="Danh sách ảnh thu nhỏ">
          <div class="zalo-viewer__thumbs-scroll">
            <div class="zalo-viewer__thumbs-track">
              <button
                v-for="(img, idx) in sortedImages"
                :key="img.src"
                :ref="(el) => { if (el) thumbRefs[idx] = el }"
                type="button"
                class="zalo-viewer__thumb"
                :class="{ 'zalo-viewer__thumb--active': idx === currentIndex }"
                :aria-label="`Chọn ảnh ${idx + 1}`"
                :aria-current="idx === currentIndex ? 'true' : undefined"
                @click="selectImage(idx)"
              >
                <img :src="getThumbSrc(img.src)" :alt="img.alt" class="zalo-viewer__thumb-img" loading="lazy" decoding="async" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ─── Full-screen Viewer Overlay ───────────────────────────── */
.zalo-viewer {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(14, 14, 14, 0.96);
  backdrop-filter: blur(18px);
  display: flex;
  flex-direction: column;
  color: var(--white);
}

/* ─── Top Bar ──────────────────────────────────────────────── */
.zalo-viewer__header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 12px clamp(1rem, 3vw, 2rem);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(14, 14, 14, 0.75);
}

.zalo-viewer__meta {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-width: 0;
}

.zalo-viewer__title {
  font-family: var(--font-display);
  font-size: clamp(0.95rem, 1.5vw, 1.15rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--white);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.zalo-viewer__counter {
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--brand-red-light);
  flex-shrink: 0;
}

.zalo-viewer__actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-shrink: 0;
}

.zalo-viewer__zoom-group {
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 6px;
  overflow: hidden;
}

.zalo-viewer__zoom-btn,
.zalo-viewer__zoom-reset {
  height: 36px;
  background: transparent;
  border: none;
  color: var(--white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background var(--duration-fast) ease,
    opacity var(--duration-fast) ease;
}

.zalo-viewer__zoom-btn {
  width: 34px;
}

.zalo-viewer__zoom-reset {
  min-width: 52px;
  padding: 0 8px;
  font-family: var(--font-display);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.zalo-viewer__zoom-btn:hover:not(:disabled),
.zalo-viewer__zoom-reset:hover {
  background: rgba(255, 255, 255, 0.12);
}

.zalo-viewer__zoom-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.zalo-viewer__close {
  width: 38px;
  height: 38px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background var(--duration-fast) ease,
    border-color var(--duration-fast) ease;
}

.zalo-viewer__close:hover {
  background: var(--brand-red);
  border-color: var(--brand-red);
}

/* ─── Main Image Stage ─────────────────────────────────────── */
.zalo-viewer__stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(12px, 2.5vw, 28px) clamp(48px, 6vw, 84px);
}

.zalo-viewer__image-wrap {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zalo-viewer__main-img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
  border-radius: 6px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
  user-select: none;
}

.zalo-viewer__nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 2;
  transition:
    background var(--duration-fast) ease,
    border-color var(--duration-fast) ease;
}

.zalo-viewer__nav:hover {
  background: var(--brand-red);
  border-color: var(--brand-red);
}

.zalo-viewer__nav--prev {
  left: clamp(8px, 2vw, 24px);
}

.zalo-viewer__nav--next {
  right: clamp(8px, 2vw, 24px);
}

/* ─── Bottom Horizontal Thumbnail Strip ────────────────────── */
.zalo-viewer__thumbs-bar {
  flex-shrink: 0;
  background: rgba(10, 10, 10, 0.9);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: 12px clamp(0.75rem, 3vw, 2rem);
}

.zalo-viewer__thumbs-scroll {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
  -webkit-overflow-scrolling: touch;
}

.zalo-viewer__thumbs-track {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: max-content;
  min-width: 100%;
  padding: 4px 2px;
}

.zalo-viewer__thumb {
  position: relative;
  flex: 0 0 auto;
  width: 76px;
  height: 58px;
  padding: 0;
  border-radius: 6px;
  border: 2px solid transparent;
  background: #1f1f1f;
  overflow: hidden;
  cursor: pointer;
  opacity: 0.5;
  transition:
    opacity var(--duration-fast) ease,
    border-color var(--duration-fast) ease,
    transform var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}

.zalo-viewer__thumb:hover {
  opacity: 0.85;
}

.zalo-viewer__thumb--active {
  opacity: 1;
  border-color: var(--brand-red);
  box-shadow: 0 0 0 2px rgba(201, 62, 39, 0.35);
  transform: translateY(-2px);
}

.zalo-viewer__thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* ─── Transitions ──────────────────────────────────────────── */
.zalo-fade-enter-active,
.zalo-fade-leave-active {
  transition: opacity 0.2s ease;
}

.zalo-fade-enter-from,
.zalo-fade-leave-to {
  opacity: 0;
}

.zalo-img-fade-enter-active,
.zalo-img-fade-leave-active {
  transition: opacity 0.16s ease;
}

.zalo-img-fade-enter-from,
.zalo-img-fade-leave-to {
  opacity: 0;
}

/* ─── Mobile Responsive ────────────────────────────────────── */
@media (max-width: 640px) {
  .zalo-viewer__zoom-btn,
  .zalo-viewer__zoom-reset,
  .zalo-viewer__close {
    height: 32px;
  }

  .zalo-viewer__zoom-btn,
  .zalo-viewer__close {
    width: 32px;
  }

  .zalo-viewer__zoom-reset {
    min-width: 44px;
    padding: 0 6px;
    font-size: 0.72rem;
  }

  .zalo-viewer__stage {
    padding: 12px;
  }

  .zalo-viewer__nav {
    width: 36px;
    height: 36px;
    background: rgba(14, 14, 14, 0.65);
  }

  .zalo-viewer__thumbs-bar {
    padding: 10px 12px;
  }

  .zalo-viewer__thumb {
    width: 64px;
    height: 50px;
  }
}

/* ─── Reduced Motion ─────────────────────────────────────── */
@media (prefers-reduced-motion: reduce) {
  .zalo-fade-enter-active,
  .zalo-fade-leave-active,
  .zalo-img-fade-enter-active,
  .zalo-img-fade-leave-active,
  .zalo-viewer__thumb {
    transition: none !important;
  }
}
</style>
