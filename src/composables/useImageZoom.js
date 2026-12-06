import { ref, computed, onUnmounted } from 'vue'

/**
 * useImageZoom
 * Shared zoom & pan controller for full-screen image viewers.
 * Supports toolbar +/-/reset, mouse wheel, double-click toggle, pointer drag-pan, and mobile pinch.
 */
export function useImageZoom({ minScale = 1, maxScale = 4, step = 0.5 } = {}) {
  const scale = ref(1)
  const panX = ref(0)
  const panY = ref(0)
  const isDragging = ref(false)
  const didDrag = ref(false)

  const isZoomed = computed(() => scale.value > 1.01)
  const zoomPercent = computed(() => Math.round(scale.value * 100))

  let dragStartX = 0
  let dragStartY = 0
  let originPanX = 0
  let originPanY = 0
  let activeImgEl = null

  // Two-finger pinch tracking
  let pinchStartDist = 0
  let pinchStartScale = 1

  function clampScale(val) {
    return Math.min(maxScale, Math.max(minScale, Number(val.toFixed(2))))
  }

  function clampPan(nx, ny, nextScale, imgEl = activeImgEl) {
    if (nextScale <= 1) return { x: 0, y: 0 }
    const baseW = imgEl?.clientWidth || 600
    const baseH = imgEl?.clientHeight || 600
    const maxX = Math.max(60, (baseW * (nextScale - 1)) / 2 + 40)
    const maxY = Math.max(60, (baseH * (nextScale - 1)) / 2 + 40)
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    }
  }

  function setScale(nextScale) {
    const clamped = clampScale(nextScale)
    scale.value = clamped
    if (clamped <= 1) {
      panX.value = 0
      panY.value = 0
    } else {
      const clampedPan = clampPan(panX.value, panY.value, clamped)
      panX.value = clampedPan.x
      panY.value = clampedPan.y
    }
  }

  function zoomIn() {
    setScale(scale.value + step)
  }

  function zoomOut() {
    setScale(scale.value - step)
  }

  function resetZoom() {
    scale.value = 1
    panX.value = 0
    panY.value = 0
    isDragging.value = false
    didDrag.value = false
  }

  function toggleZoom() {
    if (isZoomed.value) {
      resetZoom()
    } else {
      setScale(2.2)
    }
  }

  function handleWheel(e) {
    const delta = e.deltaY < 0 ? 0.25 : -0.25
    setScale(scale.value + delta)
  }

  function onWindowPointerMove(e) {
    if (!isDragging.value) return
    const dx = e.clientX - dragStartX
    const dy = e.clientY - dragStartY
    if (Math.hypot(dx, dy) > 4) {
      didDrag.value = true
    }
    const clamped = clampPan(originPanX + dx, originPanY + dy, scale.value)
    panX.value = clamped.x
    panY.value = clamped.y
  }

  function onWindowPointerUp() {
    isDragging.value = false
    window.removeEventListener('pointermove', onWindowPointerMove)
    window.removeEventListener('pointerup', onWindowPointerUp)
    window.removeEventListener('pointercancel', onWindowPointerUp)
    // Reset didDrag right after the click event loop finishes
    setTimeout(() => {
      didDrag.value = false
    }, 0)
  }

  function handlePointerDown(e) {
    if (e.pointerType === 'touch' && e.isPrimary === false) return
    if (!isZoomed.value) return
    e.preventDefault()
    activeImgEl = e.currentTarget
    isDragging.value = true
    didDrag.value = false
    dragStartX = e.clientX
    dragStartY = e.clientY
    originPanX = panX.value
    originPanY = panY.value
    window.addEventListener('pointermove', onWindowPointerMove)
    window.addEventListener('pointerup', onWindowPointerUp)
    window.addEventListener('pointercancel', onWindowPointerUp)
  }

  function handleTouchStartPinch(e) {
    if (e.touches?.length === 2) {
      const [t1, t2] = e.touches
      pinchStartDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)
      pinchStartScale = scale.value
    }
  }

  function handleTouchMovePinch(e) {
    if (e.touches?.length === 2 && pinchStartDist > 0) {
      e.preventDefault()
      const [t1, t2] = e.touches
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)
      setScale(pinchStartScale * (dist / pinchStartDist))
    }
  }

  function handleTouchEndPinch(e) {
    if (!e.touches || e.touches.length < 2) {
      pinchStartDist = 0
    }
  }

  const imageStyle = computed(() => ({
    transform: `translate3d(${panX.value}px, ${panY.value}px, 0) scale(${scale.value})`,
    transition: isDragging.value ? 'none' : 'transform 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
    cursor: isZoomed.value ? (isDragging.value ? 'grabbing' : 'grab') : 'zoom-in',
    touchAction: isZoomed.value ? 'none' : 'pan-y',
  }))

  onUnmounted(() => {
    window.removeEventListener('pointermove', onWindowPointerMove)
    window.removeEventListener('pointerup', onWindowPointerUp)
    window.removeEventListener('pointercancel', onWindowPointerUp)
  })

  return {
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
  }
}
