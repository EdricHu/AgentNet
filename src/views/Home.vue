<template>
  <div class="home-page">
    <NavHeader />
    <MeshSphere
      :scroll-progress="scrollProgress"
      @china-transition="onChinaTransition"
      @hover-active="onHoverActive"
      @kg-node-click="onKgNodeClick"
    />
    <main>
      <HeroSection :hidden="heroHidden" />
      <!-- <AgentCarousel v-if="showCarousel" /> -->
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
        <StatsCardFromStore />
      </div>
    </Transition>
    <KgNodePopup :node="selectedKgNode" :top="KG_POPUP_POS.top" :left="KG_POPUP_POS.left" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, defineAsyncComponent, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/layout/NavHeader.vue'
import HeroSection from '../components/sections/HeroSection.vue'
import MeshSphere from '../components/sphere/MeshSphere.vue'
import ChinaKgPopup from '../components/sphere/ChinaKgPopup.vue'
import KgNodePopup from '../components/sphere/KgNodePopup.vue'
import StatsCardFromStore from '../components/common/StatsCardFromStore.vue'
import type { KnowledgeGraphNode } from '../config/agents'
import { useChinaStatsStore } from '../store/chinaStats'

// const AgentCarousel = defineAsyncComponent(() => import('../components/agent/AgentCarousel.vue'))
const CoreAbility = defineAsyncComponent(() => import('../components/sections/CoreAbility.vue'))
const SceneSection = defineAsyncComponent(() => import('../components/sections/SceneSection.vue'))
const BenefitSection = defineAsyncComponent(
  () => import('../components/sections/BenefitSection.vue'),
)
const CtaSection = defineAsyncComponent(() => import('../components/sections/CtaSection.vue'))
const FooterSection = defineAsyncComponent(() => import('../components/layout/FooterSection.vue'))
const ScrollNotice = defineAsyncComponent(() => import('../components/sphere/ScrollNotice.vue'))

const chinaStatsStore = useChinaStatsStore()

const scrollProgress = ref(0)
// const showCarousel = ref(true)
const heroHidden = ref(false)
const hoverActive = ref(false)
const showKgPopup = ref(false)
const selectedKgNode = ref<KnowledgeGraphNode | null>(null)

/**
 * ===== 知识图谱节点弹窗位置配置（手动调整区） =====
 * top  : 距离视窗顶部 px
 * left : 距离视窗左侧 px
 */
const KG_POPUP_POS = {
  top: 120,
  left: 60,
}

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
  if (!active) {
    selectedKgNode.value = null
  }
}

function onHoverActive(active: boolean) {
  hoverActive.value = active
}

function onKgNodeClick(node: KnowledgeGraphNode) {
  selectedKgNode.value = selectedKgNode.value?.id === node.id ? null : node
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
  chinaStatsStore.start()
})
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  clearKgPopupTimers()
  chinaStatsStore.stop()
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
