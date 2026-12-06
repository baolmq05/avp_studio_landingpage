<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { products } from '../composables/useProducts.js'

const emit = defineEmits(['open-album'])

const sectionRef = ref(null)
const visible = ref(false)

let observer

onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        visible.value = true
        observer.disconnect()
      }
    },
    { threshold: 0.08 }
  )
  if (sectionRef.value) observer.observe(sectionRef.value)
})

onUnmounted(() => {
  observer?.disconnect()
})

// Thống kê Studio
const stats = [
  { number: '2+', label: 'Năm hoạt động' },
  { number: '2', label: 'Giải thưởng ngành' },
]

function triggerOpenAlbum(product) {
  emit('open-album', product)
}

const featuredProduct = products[0]
</script>

<template>
  <div ref="sectionRef" class="about" :class="{ 'about--visible': visible }">
    <!-- ─── Top: Giới thiệu Studio ──────────────────────────────────────────── -->
    <section id="studio" class="studio-intro" aria-labelledby="about-heading">
      <span id="about" class="about__anchor" aria-hidden="true"></span>

      <!-- Dải nền đen xéo bên trái -->
      <div class="studio-intro__bg-stripe" aria-hidden="true"></div>

      <div class="about__container">
        <div class="about__intro-grid">
          <!-- Cột trái: Linh vật Studio -->
          <div class="about__left">
            <div class="about__mascot-card">
              <img src="https://res.cloudinary.com/dztcimwoe/image/upload/f_auto,q_auto,w_1000,c_limit/v1796554368/mascot_bsuprb.png" alt="Linh vật AVP Studio" class="about__mascot-img" loading="lazy" decoding="async" />
            </div>
          </div>

          <!-- Cột phải: Câu chuyện & Thống kê -->
          <div class="about__right">
            <h2 id="about-heading" class="about__heading">
              Một studio <span class="nowrap">dựng xây</span><br />
              từ <em>niềm tin</em>
            </h2>

            <div class="about__body">
              <p>
                AVP STUDIO là studio thiết kế sáng tạo được hình thành từ niềm tin rằng thiết kế tốt
                không chỉ truyền tải thông điệp — mà còn tạo nên sự chuyển hóa. Chúng tôi hoạt động
                đa lĩnh vực từ nhận diện thương hiệu, biên tập ấn phẩm, chuyển động đến thiết kế số
                để kiến tạo những giá trị thị giác bền vững.
              </p>
              <p>
                Ra đời với tinh thần nghệ sĩ và con mắt biên tập sắc bén, các tác phẩm của chúng tôi
                luôn giàu tính vui tươi nhưng không hời hợt, táo bạo nhưng có chủ đích. Mọi chi tiết
                đều mang trọn tâm huyết sáng tạo.
              </p>
            </div>

            <!-- Số liệu -->
            <dl class="about__stats">
              <div v-for="(stat, i) in stats" :key="stat.label" class="about__stat"
                :style="{ '--delay': `${i * 80}ms` }">
                <dt class="about__stat-label">{{ stat.label }}</dt>
                <dd class="about__stat-number">{{ stat.number }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── Bottom: Sản phẩm nổi bật ────────────────────────────────────────── -->
    <section id="products" class="products" aria-labelledby="products-heading">
      <span id="work" class="products__anchor" aria-hidden="true"></span>
      <span id="releases" class="products__anchor" aria-hidden="true"></span>
      <div class="products__container">
        <!-- Cột trái: Tiêu đề & Mô tả -->
        <div class="products__left-col">
          <h2 id="products-heading" class="products__heading">
            Sản phẩm <em class="products__heading-em">Nổi bật</em>
          </h2>
          <p class="products__intro">
            Các ấn phẩm minh họa, bộ sưu tập thiết kế và chiến dịch sáng tạo được studio đầu tư chỉn chu
            từ nội dung đến trải nghiệm thị giác.
          </p>
        </div>

        <!-- Cột phải: Thẻ sản phẩm duy nhất -->
        <div class="products__right-col">
          <div class="products__stage">
            <article class="product-card">
              <!-- Ảnh bìa sản phẩm -->
              <div class="product-card__visual" role="button" tabindex="0"
                :aria-label="`Mở album ${featuredProduct.name}`" @click.stop="triggerOpenAlbum(featuredProduct)"
                @keydown.enter="triggerOpenAlbum(featuredProduct)"
                @keydown.space.prevent="triggerOpenAlbum(featuredProduct)">
                <img :src="featuredProduct.coverImage"
                  :alt="`${featuredProduct.name} — Ảnh bìa`" class="product-card__img" loading="lazy" />
                <div class="product-card__overlay" aria-hidden="true">
                  <span class="product-card__hover-cue">
                    <span>XEM ALBUM</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      stroke-width="2.5">
                      <path d="M7 17L17 7M17 7H7M17 7V17" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              <!-- Nội dung & Nút Xem Album -->
              <div class="product-card__body">
                <div class="product-card__info">
                  <h3 class="product-card__name">{{ featuredProduct.name }}</h3>
                  <p class="product-card__desc">
                    {{ featuredProduct.tagline || featuredProduct.description }}
                  </p>
                </div>

                <div class="product-card__action">
                  <button type="button" class="product-card__btn" :aria-label="`Xem album ${featuredProduct.name}`"
                    @click.stop="triggerOpenAlbum(featuredProduct)">
                    <span>Xem Album</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      stroke-width="2.2">
                      <path d="M5 12h14M12 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ─── Section Root ────────────────────────────────────────── */
.about {
  background: var(--white);
  position: relative;
  overflow: hidden;
}

.about__anchor,
.products__anchor {
  position: absolute;
  top: -80px;
  left: 0;
  height: 1px;
  width: 1px;
  opacity: 0;
  pointer-events: none;
}

/* ─── Studio Story Container ─────────────────────────────── */
.studio-intro {
  padding: var(--space-24) 0 var(--space-20);
  background: var(--cream);
  position: relative;
  overflow: hidden;
}

/* ─── Left Diagonal Background Stripe (Mirrors Hero Section) ─── */
.studio-intro__bg-stripe {
  position: absolute;
  top: 0;
  left: 0;
  width: 48%;
  height: 100%;
  background: var(--charcoal);
  clip-path: polygon(0 0, 100% 0, 88% 100%, 0 100%);
  z-index: 0;
}

.about__container {
  position: relative;
  z-index: 1;
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-pad);
}

/* ─── Intro Grid (Story & Mascot) ────────────────────────── */
.about__intro-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-12);
  align-items: center;
}

/* Left Column: Visual Placement on Dark Stripe */
.about__left {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  opacity: 0;
  transform: translateX(-24px);
  transition:
    opacity var(--duration-slow) var(--ease-out-expo),
    transform var(--duration-slow) var(--ease-out-expo);
}

.about--visible .about__left {
  opacity: 1;
  transform: none;
}

.about__mascot-card {
  position: relative;
  width: 100%;
  max-width: 420px;
  aspect-ratio: 1;
  border-radius: 16px;
  overflow: hidden;
  margin: 0 auto;
  transform: translateX(-40px);
  transition:
    transform var(--duration-medium) var(--ease-out-expo),
    box-shadow var(--duration-medium) var(--ease-out-expo);
}

.about__mascot-card:hover {
  transform: translateX(-40px) translateY(-6px) scale(1.01);
  transition: all 0.3s ease-in-out;
}

.about__mascot-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Right Narrative */
.about__right {
  opacity: 0;
  transform: translateX(24px);
  transition:
    opacity var(--duration-slow) var(--ease-out-expo) 150ms,
    transform var(--duration-slow) var(--ease-out-expo) 150ms;
}

.about--visible .about__right {
  opacity: 1;
  transform: none;
}

.about__heading {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 2.9vw, 2.75rem);
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: var(--charcoal);
  margin-bottom: var(--space-8);
}

.nowrap {
  white-space: nowrap;
}

.about__heading em {
  font-family: var(--font-display);
  font-style: normal;
  font-weight: 900;
  font-size: 1em;
  color: var(--brand-red);
  letter-spacing: inherit;
  text-transform: uppercase;
  white-space: nowrap;
}

.about__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-bottom: var(--space-12);
}

.about__body p {
  font-size: 1.05rem;
  line-height: 1.72;
  color: var(--ink-secondary);
  max-width: 60ch;
}

/* Stats */
.about__stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-6) var(--space-8);
  border-top: 1px solid rgba(23, 23, 23, 0.12);
  padding-top: var(--space-8);
}

.about__stat {
  opacity: 0;
  transform: translateY(12px);
  transition:
    opacity var(--duration-slow) var(--ease-out-expo) calc(300ms + var(--delay)),
    transform var(--duration-slow) var(--ease-out-expo) calc(300ms + var(--delay));
}

.about--visible .about__stat {
  opacity: 1;
  transform: none;
}

.about__stat-number {
  display: block;
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.5vw, 3rem);
  font-weight: 900;
  color: var(--brand-red);
  line-height: 1;
  letter-spacing: -0.03em;
}

.about__stat-label {
  display: block;
  font-family: var(--font-body);
  font-size: 0.85rem;
  color: var(--ink-secondary);
  margin-bottom: var(--space-1);
  order: -1;
}

/* ─── Products Section (2 Columns: Title Left, 1-Card Slider Right) ── */
.products {
  padding: var(--space-20) 0 var(--space-24);
  border-top: 1px solid rgba(23, 23, 23, 0.08);
  background: var(--white);
  position: relative;
  overflow: hidden;
}

.products__container {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-pad);
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: var(--space-12);
  align-items: center;
}

/* Left Column: Title & Description */
.products__left-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  z-index: 2;
  padding-right: var(--space-4);
}

.products__kicker {
  font-family: var(--font-display);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--brand-red);
  margin: 0;
}

.products__heading {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 2.6vw, 2.4rem);
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: var(--charcoal);
  margin: 0;
}

.products__heading-em {
  font-family: var(--font-display);
  font-style: normal;
  font-weight: 900;
  font-size: 1em;
  color: var(--brand-red);
  letter-spacing: inherit;
  text-transform: uppercase;
  white-space: nowrap;
}

.products__intro {
  font-size: 1.02rem;
  line-height: 1.7;
  color: var(--ink-secondary);
  margin: 0;
  max-width: 32ch;
}

/* Right Column: Single Product Stage */
.products__right-col {
  min-width: 0;
  position: relative;
}

.products__stage {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 16px;
}

/* Product Card: Wide Landscape Rectangle (100% of stage, 1 card shown) */
.product-card {
  width: 100%;
  flex-shrink: 0;
  background: var(--white);
  border-radius: 16px;
  border: 1px solid rgba(23, 23, 23, 0.12);
  box-shadow: 0 16px 40px -12px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(23, 23, 23, 0.04);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition:
    box-shadow var(--duration-base) var(--ease-out-expo),
    border-color var(--duration-base) var(--ease-out-expo);
}

.product-card:hover {
  border-color: rgba(201, 62, 39, 0.35);
  box-shadow: 0 24px 50px -12px rgba(201, 62, 39, 0.14);
}

/* Visual: Full uncropped image preserving original aspect ratio */
.product-card__visual {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: var(--white);
  border-bottom: 1px solid rgba(23, 23, 23, 0.08);
  cursor: pointer;
}

.product-card__img {
  width: 100%;
  height: auto;
  display: block;
  transition: transform var(--duration-slow) var(--ease-out-expo);
}

.product-card:hover .product-card__img {
  transform: scale(1.01);
}

.product-card__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(23, 23, 23, 0.42);
  opacity: 0;
  transition: opacity var(--duration-base) var(--ease-out-expo);
  pointer-events: none;
}

.product-card:hover .product-card__overlay {
  opacity: 1;
}

.product-card__hover-cue {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--white);
  font-family: var(--font-display);
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border-bottom: 2px solid var(--white);
  padding-bottom: 3px;
  transform: translateY(6px);
  transition: transform var(--duration-base) var(--ease-out-expo);
}

.product-card:hover .product-card__hover-cue {
  transform: translateY(0);
}

/* Card Body: Sleek Horizontal Layout (Info on Left, Button on Right) */
.product-card__body {
  padding: var(--space-6) var(--space-8);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  background: var(--white);
  position: relative;
  z-index: 2;
}

.product-card__info {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  flex: 1;
  min-width: 0;
}

.product-card__name {
  font-family: var(--font-display);
  font-size: clamp(1.3rem, 1.8vw, 1.75rem);
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  color: var(--charcoal);
  margin: 0;
}

.product-card__desc {
  font-family: var(--font-body);
  font-size: 0.98rem;
  line-height: 1.6;
  color: var(--charcoal);
  font-weight: 400;
  margin: 0;
  max-width: 54ch;
}

.product-card__action {
  flex-shrink: 0;
}

.product-card__btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0.85rem 1.8rem;
  background: var(--brand-red);
  color: var(--white);
  border: none;
  border-radius: 10px;
  font-family: var(--font-display);
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(201, 62, 39, 0.22);
  transition:
    background var(--duration-fast) var(--ease-out-expo),
    transform var(--duration-fast) var(--ease-out-expo),
    box-shadow var(--duration-fast) var(--ease-out-expo);
  white-space: nowrap;
}

.product-card__btn:hover {
  background: var(--brand-red-dark);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(201, 62, 39, 0.32);
}

.product-card__btn svg {
  transition: transform var(--duration-fast) var(--ease-out-expo);
}

.product-card__btn:hover svg {
  transform: translateX(3px);
}

/* ─── Responsive Breakpoints ─────────────────────────────── */
@media (max-width: 1024px) {
  .products__container {
    grid-template-columns: 1fr;
    gap: var(--space-8);
  }

  .products__left-col {
    padding-right: 0;
  }

  .products__intro {
    max-width: 60ch;
  }
}

@media (max-width: 900px) {
  .studio-intro__bg-stripe {
    display: none;
  }

  .about__intro-grid {
    grid-template-columns: 1fr;
    gap: var(--space-10);
  }

  .about__left {
    max-width: 320px;
    margin: 0 auto;
  }

  .about__mascot-card {
    max-width: 320px;
    transform: none;
  }
}

@media (max-width: 640px) {
  .products {
    padding: var(--space-16) 0 var(--space-20);
  }

  .products__heading {
    font-size: 1.9rem;
  }

  .product-card__body {
    flex-direction: column;
    align-items: stretch;
    padding: var(--space-5);
    gap: var(--space-4);
  }

  .product-card__btn {
    width: 100%;
    justify-content: center;
  }
}

/* ─── Reduced Motion ─────────────────────────────────────── */
@media (prefers-reduced-motion: reduce) {

  .about__left,
  .about__right,
  .about__stat,
  .product-card,
  .product-card__img {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}
</style>
