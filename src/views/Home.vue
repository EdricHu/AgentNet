<template>
  <div class="home-page">
    <NavHeader />
    <MeshSphere
      :scroll-progress="scrollProgress"
      @china-transition="onChinaTransition"
      @hover-active="onHoverActive"
    />
    <main>
      <HeroSection :hidden="heroHidden" />
      <AgentCarousel v-if="showCarousel" />
      <CoreAbility />
      <SceneSection />
      <BenefitSection />
      <CtaSection />
    </main>
    <FooterSection />
    <ScrollNotice :china-mode="heroHidden" />
    <ChinaKgPopup :visible="showKgPopup" />
    <Transition name="stats-fade">
      <div v-if="heroHidden" class="china-stats-overlay">
        <StatsCard :items="chinaStatsItems" />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, defineAsyncComponent, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/NavHeader.vue'
import HeroSection from '../components/HeroSection.vue'
import MeshSphere from '../components/MeshSphere.vue'
import ChinaKgPopup from '../components/ChinaKgPopup.vue'
import StatsCard from '../components/StatsCard.vue'
import type { StatsItem } from '../components/StatsCard.vue'

const AgentCarousel = defineAsyncComponent(() => import('../components/AgentCarousel.vue'))
const CoreAbility = defineAsyncComponent(() => import('../components/CoreAbility.vue'))
const SceneSection = defineAsyncComponent(() => import('../components/SceneSection.vue'))
const BenefitSection = defineAsyncComponent(() => import('../components/BenefitSection.vue'))
const CtaSection = defineAsyncComponent(() => import('../components/CtaSection.vue'))
const FooterSection = defineAsyncComponent(() => import('../components/FooterSection.vue'))
const ScrollNotice = defineAsyncComponent(() => import('../components/ScrollNotice.vue'))

const CHINA_STATS_BASE = [
  { label: '撮合成单量', value: 324, unit: '单', max: 50000, increment: [5, 30] },
  { label: '成单金额', value: 96000, unit: '万', max: 5000000, increment: [200, 1200] },
] as const

const chinaStatsItems = reactive<StatsItem[]>(
  CHINA_STATS_BASE.map((s) => ({ label: s.label, value: 0, unit: s.unit })),
)

const chinaStatsDisplay = reactive<number[]>(CHINA_STATS_BASE.map(() => 0))
const chinaCountTimers: (ReturnType<typeof requestAnimationFrame> | null)[] = [null, null]
let chinaBumpTimer: ReturnType<typeof setTimeout> | null = null

function animateStatsValue(index: number, target: number, duration = 600) {
  if (chinaCountTimers[index]) {
    cancelAnimationFrame(chinaCountTimers[index]!)
    chinaCountTimers[index] = null
  }
  const start = performance.now()
  const from = chinaStatsDisplay[index]

  function tick(now: number) {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
    const val = Math.max(0, Math.round(from + (target - from) * eased))
    chinaStatsDisplay[index] = val
    chinaStatsItems[index].value = val
    if (progress < 1) {
      chinaCountTimers[index] = requestAnimationFrame(tick)
    } else {
      chinaCountTimers[index] = null
    }
  }
  chinaCountTimers[index] = requestAnimationFrame(tick)
}

function startChinaStatsBump() {
  stopChinaStatsBump()
  chinaBumpTimer = setTimeout(function bump() {
    CHINA_STATS_BASE.forEach((cfg, i) => {
      if (chinaStatsDisplay[i] >= cfg.max) return
      const [lo, hi] = cfg.increment
      const inc = Math.floor(Math.random() * (hi - lo + 1)) + lo
      const next = Math.min(Math.max(chinaStatsDisplay[i], cfg.value) + inc, cfg.max)
      animateStatsValue(i, next, 600)
    })
    chinaBumpTimer = setTimeout(bump, 3000)
  }, 3000)
}

function stopChinaStatsBump() {
  if (chinaBumpTimer) {
    clearTimeout(chinaBumpTimer)
    chinaBumpTimer = null
  }
  chinaCountTimers.forEach((t, i) => {
    if (t) {
      cancelAnimationFrame(t)
      chinaCountTimers[i] = null
    }
  })
}

const scrollProgress = ref(0)
const showCarousel = ref(true)
const heroHidden = ref(false)
const hoverActive = ref(false)
const showKgPopup = ref(false)

let kgPopupCloseTimer: ReturnType<typeof setTimeout> | null = null
let kgPopupReopenTimer: ReturnType<typeof setTimeout> | null = null
let kgThrottleTimer: ReturnType<typeof setTimeout> | null = null
let kgThrottleLocked = false

function clearKgPopupTimers() {
  if (kgPopupCloseTimer) {
    clearTimeout(kgPopupCloseTimer)
    kgPopupCloseTimer = null
  }
  if (kgPopupReopenTimer) {
    clearTimeout(kgPopupReopenTimer)
    kgPopupReopenTimer = null
  }
  if (kgThrottleTimer) {
    clearTimeout(kgThrottleTimer)
    kgThrottleTimer = null
  }
}

function pauseKgPopup() {
  clearKgPopupTimers()
  showKgPopup.value = false
  kgThrottleLocked = false
}

function startKgPopupCycle() {
  clearKgPopupTimers()
  const canRun = scrollProgress.value === 0 && !heroHidden.value && !hoverActive.value
  if (!canRun) {
    showKgPopup.value = false
    return
  }
  showKgPopup.value = true
  kgPopupCloseTimer = setTimeout(() => {
    showKgPopup.value = false
    kgPopupReopenTimer = setTimeout(() => {
      startKgPopupCycle()
    }, 3000)
  }, 3000)
}

function scheduleKgRestart() {
  if (kgThrottleLocked) return
  kgThrottleLocked = true
  kgThrottleTimer = setTimeout(() => {
    kgThrottleLocked = false
    startKgPopupCycle()
  }, 3000)
}

function onChinaTransition(active: boolean) {
  heroHidden.value = active
  if (active) {
    CHINA_STATS_BASE.forEach((cfg, i) => {
      chinaStatsDisplay[i] = 0
      animateStatsValue(i, cfg.value, 2000)
    })
    startChinaStatsBump()
  } else {
    stopChinaStatsBump()
  }
}

function onHoverActive(active: boolean) {
  hoverActive.value = active
}

watch(
  [scrollProgress, heroHidden, hoverActive],
  () => {
    if (scrollProgress.value > 0 || heroHidden.value || hoverActive.value) {
      pauseKgPopup()
      return
    }
    scheduleKgRestart()
  },
  { immediate: true },
)

const handleScroll = () => {
  const heroHeight = window.innerHeight
  scrollProgress.value = Math.min(1, window.scrollY / heroHeight)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  clearKgPopupTimers()
  stopChinaStatsBump()
})
</script>

<style scoped lang="scss">
.home-page {
  position: relative;
}

.china-stats-overlay {
  position: fixed;
  top: 150px;
  right: 60px;
  z-index: 20;
  pointer-events: none;
}

.stats-fade-enter-active,
.stats-fade-leave-active {
  transition: opacity 0.5s ease;
}

.stats-fade-enter-from,
.stats-fade-leave-to {
  opacity: 0;
}
</style>
