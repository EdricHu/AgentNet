<template>
  <section id="hero" class="hero-section">
    <!-- 首屏文案区域 -->
    <div class="hero-content" :class="{ 'hero-content--hidden': hidden }">
      <div class="content-inner">
        <!-- prettier-ignore -->
        <h1 class="hero-title">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="42"
            height="42"
            viewBox="0 0 42 42"
            fill="none"
            class="hero-decor-svg"
          >
            <path
              d="M16.5881 33.9694C13.8084 34.1322 12.5245 35.4824 12.9245 36.4624C13.3278 37.4428 16.1612 39.9041 20.9239 40.5616C25.683 41.2193 30.3955 40.9191 32.1936 40.9191C33.9883 40.9191 36.1125 40.6766 35.0169 39.7858C32.469 37.8157 29.5726 36.2914 26.463 35.2847C22.2851 33.9662 19.3643 33.8002 16.5881 33.9662V33.9694ZM6.69303 22.2342C6.88126 23.377 8.12822 26.2885 11.7246 28.4976C14.5815 30.2598 17.8417 31.5209 21.3137 32.1976C23.8917 32.7146 26.3284 33.4201 25.5218 31.9836C24.7152 30.5471 21.986 26.9812 18.0401 24.4752C14.0941 21.9692 12.0136 21.6723 10.2591 21.3211C8.50131 20.97 6.50482 21.0977 6.69303 22.2374V22.2342ZM7.90301 10.4224C6.45439 10.4224 6.55186 11.6929 6.93838 12.7847C7.32829 13.8701 8.9853 17.1104 11.8456 19.0833C13.7547 20.3953 16.1713 21.535 19.0954 22.4991C18.4434 18.9715 17.0452 16.1974 14.9008 14.1798C11.6876 11.1502 9.35166 10.4255 7.90301 10.4255V10.4224ZM14.4 1.01761C13.9335 0.974766 13.466 1.08888 13.0791 1.34004C12.9019 1.45333 12.7519 1.60092 12.6389 1.77312C12.526 1.94531 12.4526 2.13825 12.4237 2.33926L12.3632 2.9011C12.2019 4.70799 12.4976 6.52129 13.227 8.2324C14.3361 10.8182 16.0032 12.8709 18.2215 14.3777C18.6585 12.9986 18.9307 11.8557 19.0282 10.9427C19.1761 9.57 19.1761 8.33135 18.2215 5.19963C17.798 3.80775 16.8771 2.54995 15.4655 1.42624C15.1622 1.1904 14.7906 1.04788 14.4 1.01761Z"
              fill="#CEBCF1"
            />
          </svg>全新首发<svg
            xmlns="http://www.w3.org/2000/svg"
            width="42"
            height="42"
            viewBox="0 0 42 42"
            fill="none"
            class="hero-decor-svg hero-decor-svg--left"
          >
            <path
              d="M25.4119 33.9694C28.1916 34.1322 29.4755 35.4824 29.0755 36.4624C28.6722 37.4428 25.8388 39.9041 21.0761 40.5616C16.317 41.2193 11.6045 40.9191 9.80636 40.9191C8.01174 40.9191 5.88749 40.6766 6.98311 39.7858C9.53097 37.8157 12.4274 36.2914 15.537 35.2847C19.7149 33.9662 22.6357 33.8002 25.4119 33.9662V33.9694ZM35.307 22.2342C35.1187 23.377 33.8718 26.2885 30.2754 28.4976C27.4185 30.2598 24.1583 31.5209 20.6863 32.1976C18.1083 32.7146 15.6716 33.4201 16.4782 31.9836C17.2848 30.5471 20.014 26.9812 23.9599 24.4752C27.9059 21.9692 29.9864 21.6723 31.7409 21.3211C33.4987 20.97 35.4952 21.0977 35.307 22.2374V22.2342ZM34.097 10.4224C35.5456 10.4224 35.4481 11.6929 35.0616 12.7847C34.6717 13.8701 33.0147 17.1104 30.1544 19.0833C28.2453 20.3953 25.8287 21.535 22.9046 22.4991C23.5566 18.9715 24.9548 16.1974 27.0992 14.1798C30.3124 11.1502 32.6483 10.4255 34.097 10.4255V10.4224ZM27.6 1.01761C28.0665 0.974766 28.534 1.08888 28.9209 1.34004C29.0981 1.45333 29.2481 1.60092 29.3611 1.77312C29.474 1.94531 29.5474 2.13825 29.5763 2.33926L29.6368 2.9011C29.7981 4.70799 29.5024 6.52129 28.773 8.2324C27.6639 10.8182 25.9968 12.8709 23.7785 14.3777C23.3415 12.9986 23.0693 11.8557 22.9718 10.9427C22.8239 9.57 22.8239 8.33135 23.7785 5.19963C24.202 3.80775 25.1229 2.54995 26.5345 1.42624C26.8378 1.1904 27.2094 1.04788 27.6 1.01761Z"
              fill="#CEBCF1"
            />
          </svg>
          <br />
          产业智能体协同应用平台
        </h1>
        <p class="hero-stats">
          已有
          <span class="hero-stats__count">
            {{ displayCount.toLocaleString() }}
          </span>
          家企业开启专属经纪人智能体
        </p>

        <!-- CTA 按钮区域：多层光晕 + 渐变背景 -->
        <div class="hero-cta-area">
          <div class="cta-wrapper">
            <!-- 按钮底部多彩渐变模糊光晕 -->
            <div class="cta-blur-glow"></div>
            <!-- 按钮底部紫色椭圆光晕 -->
            <div class="cta-purple-glow"></div>
            <button class="hero-cta-btn" @click="scrollToCta">
              <span class="cta-text">立即启用</span>
              <img :src="ctaArrow" alt="" class="cta-arrow" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import ctaArrow from '@/assets/images/cta-arrow.svg'

const props = defineProps({
  hidden: { type: Boolean, default: false },
  totalCompanyCount: { type: Number, default: 0 },
})

const totalAgents = ref(0)
const BUMP_INTERVAL = 2000
const displayCount = ref(0)
const isPumping = ref(false)
let countTimer: ReturnType<typeof requestAnimationFrame> | null = null
let bumpTimer: ReturnType<typeof setTimeout> | null = null

function animateCount(target: number, duration = 2000) {
  if (countTimer) {
    cancelAnimationFrame(countTimer)
    countTimer = null
  }
  const clamped = Math.min(target, totalAgents.value)
  const start = performance.now()
  const from = displayCount.value

  function tick(now: number) {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -3 * progress)
    displayCount.value = Math.max(0, Math.round(from + (clamped - from) * eased))
    if (progress < 1) {
      countTimer = requestAnimationFrame(tick)
    } else {
      countTimer = null
    }
  }
  countTimer = requestAnimationFrame(tick)
}

function startBumpCycle() {
  stopBumpCycle()
  bumpTimer = setTimeout(function bump() {
    const gap = totalAgents.value - displayCount.value
    if (gap <= 0) {
      bumpTimer = setTimeout(bump, BUMP_INTERVAL)
      return
    }
    const increment = Math.min(gap, Math.floor(Math.random() * 3) + 1)
    const next = displayCount.value + increment
    isPumping.value = true
    animateCount(next, 600)
    setTimeout(() => {
      isPumping.value = false
    }, 600)
    bumpTimer = setTimeout(bump, BUMP_INTERVAL)
  }, BUMP_INTERVAL)
}

function stopBumpCycle() {
  if (bumpTimer) {
    clearTimeout(bumpTimer)
    bumpTimer = null
  }
}

const scrollToCta = () => {
  document.getElementById('cta')?.scrollIntoView({ behavior: 'smooth' })
}

watch(
  () => props.hidden,
  (newVal, oldVal) => {
    if (oldVal && !newVal) {
      stopBumpCycle()
      if (countTimer) {
        cancelAnimationFrame(countTimer)
        countTimer = null
      }
      displayCount.value = 0
      animateCount(totalAgents.value)
      startBumpCycle()
    } else if (newVal) {
      stopBumpCycle()
      if (countTimer) {
        cancelAnimationFrame(countTimer)
        countTimer = null
      }
    }
  },
)

watch(
  () => props.totalCompanyCount,
  (val, oldVal) => {
    if (val > 0 && val !== oldVal) {
      const isFirst = totalAgents.value === 0
      totalAgents.value = val
      stopBumpCycle()
      animateCount(val, isFirst ? 2000 : 1200)
      startBumpCycle()
    }
  },
)

onMounted(() => {
  if (props.totalCompanyCount > 0) {
    totalAgents.value = props.totalCompanyCount
    animateCount(totalAgents.value)
    startBumpCycle()
  }
})

onUnmounted(() => {
  if (countTimer) cancelAnimationFrame(countTimer)
  stopBumpCycle()
})
</script>

<style scoped lang="scss">
.hero-section {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 800px;
  max-height: 960px;

  @include mobile {
    min-height: 100dvh;
    max-height: none;
    height: 100dvh;
  }
  user-select: none;
  pointer-events: none;
  overflow: hidden;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-content {
  position: absolute;
  left: 72px;
  right: 0;
  top: 33%;
  z-index: 10;
  width: auto;
  display: flex;
  justify-content: flex-start;
  pointer-events: none;
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);

  @include mobile {
    left: 0;
    right: 0;
    top: auto;
    bottom: 20%;
    justify-content: center;
    text-align: center;
  }
}

.hero-content--hidden {
  opacity: 0;
  transform: translateY(-40px);
  pointer-events: none !important;

  * {
    pointer-events: none !important;
  }
}

.content-inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  pointer-events: auto;

  @include mobile {
    align-items: center;
  }
}

.hero-title {
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  font-size: 56px;
  font-weight: 600;
  line-height: 80px;

  @include mobile {
    font-size: 36px;
    line-height: 48px;

    @media (max-width: 374px) {
      font-size: 28px;
      line-height: 38px;
    }
  }
  background: linear-gradient(
    90deg,
    rgba(234, 217, 254, 1) 6%,
    rgba(255, 255, 255, 1) 53%,
    rgba(235, 246, 255, 1) 93%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: none;
  filter: drop-shadow(0 8px 48px rgba(0, 0, 0, 1));
}

.hero-decor-svg {
  vertical-align: middle;

  @include mobile {
    width: 28px;
    height: 28px;
  }
}

.hero-decor-svg--left {
  margin-left: -4px;

  @include mobile {
    margin-left: -2px;
  }
}

.hero-cta-area {
  display: flex;
  justify-content: center;
  margin-top: 14px;

  @include mobile {
    margin-top: 20px;
  }
}

.cta-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

// 多彩渐变模糊光晕（按钮后方）
.cta-blur-glow {
  position: absolute;
  width: 188px;
  height: 48px;
  border-radius: 32px;
  background: linear-gradient(
    232deg,
    rgba(21, 255, 169, 1) 0%,
    rgba(76, 246, 255, 1) 14%,
    rgba(131, 234, 255, 1) 45%,
    rgba(195, 90, 255, 1) 78%,
    rgba(198, 43, 255, 1) 100%
  );
  filter: blur(24px);
  pointer-events: none;
}

// 紫色椭圆光晕（按钮正下方）
.cta-purple-glow {
  position: absolute;
  width: 144px;
  height: 13px;
  bottom: -8px;
  border-radius: 50%;
  background: #9886ff;
  filter: blur(32px);
  pointer-events: none;
}

.hero-cta-btn {
  position: relative;
  display: flex;
  width: 188px;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  gap: 10px;
  height: 48px;
  padding: 12px 24px;
  border-radius: 32px;
  border: 1px solid #fff;
  // 设计稿渐变：紫 → 粉 → 玫红
  background: linear-gradient(90deg, #c7bfff 0%, #fadfff 57%, #ffabf1 100%);
  box-shadow: inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6);
  color: #171519;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6),
      0 8px 40px rgba(96, 48, 255, 0.3);
  }
}

.cta-arrow {
  width: 18px;
  height: 10px;
}

.hero-stats {
  font-family: 'PingFang SC', sans-serif;
  font-size: 18px;
  font-weight: 400;
  line-height: 32px;
  color: #ffffff;
  text-align: center;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 0.8);

  @include mobile {
    font-size: 18px;
    line-height: 32px;
    text-align: center;
  }
}

.hero-stats__count {
  display: inline-block;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
</style>
