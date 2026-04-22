<template>
  <section id="hero" class="hero-section">
    <!-- 首屏文案区域 -->
    <div class="hero-content" :class="{ 'hero-content--hidden': hidden }">
      <div class="content-inner">
        <h1 class="hero-title">
          全球首个<br />
          产业智能体互联网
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
})

const totalAgents = 3523
const MAX_COUNT = 4986
const BUMP_INTERVAL = 3000
const displayCount = ref(0)
const isPumping = ref(false)
let countTimer: ReturnType<typeof requestAnimationFrame> | null = null
let bumpTimer: ReturnType<typeof setTimeout> | null = null

function animateCount(target: number, duration = 2000) {
  if (countTimer) {
    cancelAnimationFrame(countTimer)
    countTimer = null
  }
  const start = performance.now()
  const from = displayCount.value

  function tick(now: number) {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -3 * progress)
    displayCount.value = Math.max(0, Math.round(from + (target - from) * eased))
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
    if (displayCount.value >= MAX_COUNT) return
    const increment = Math.floor(Math.random() * 8) + 2
    const next = Math.min(Math.max(displayCount.value, totalAgents) + increment, MAX_COUNT)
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
      animateCount(totalAgents)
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

onMounted(() => {
  displayCount.value = 0
  animateCount(totalAgents)
  startBumpCycle()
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
    left: 24px;
    right: 24px;
    top: auto;
    bottom: 38%;
    justify-content: flex-start;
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
    font-size: 32px;
    line-height: 44px;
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

.hero-cta-area {
  display: flex;
  justify-content: center;
  margin-top: 14px;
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
    font-size: 15px;
    line-height: 26px;
    text-align: left;
  }
}

.hero-stats__count {
  display: inline-block;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
</style>
