<template>
  <div class="home-page">
    <NavHeader />
    <MeshSphere
      ref="meshSphereRef"
      :scroll-progress="scrollProgress"
      @china-transition="onChinaTransition"
      @hover-active="onHoverActive"
      @kg-node-click="onKgNodeClick"
      @globe-disappeared="onGlobeDisappeared"
    />
    <KnowledgeGraphCanvas
      :visible="showKnowledgeGraph"
      @node-click="onKgNodeClick"
      @back-to-globe="onBackToGlobe"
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
    <!-- <Transition name="back-fade">
      <button v-if="showKnowledgeGraph" class="back-to-globe-btn" @click="onBackToGlobe">
        ← 返回地球
      </button>
    </Transition> -->
  </div>
</template>

<script setup lang="ts">
import { ref, watch, defineAsyncComponent, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/layout/NavHeader.vue'
import HeroSection from '../components/sections/HeroSection.vue'
import MeshSphere from '../components/sphere/MeshSphere.vue'
import ChinaKgPopup from '../components/sphere/ChinaKgPopup.vue'
import KgNodePopup from '../components/sphere/KgNodePopup.vue'
import KnowledgeGraphCanvas from '../components/sphere/KnowledgeGraphCanvas.vue'
import StatsCardFromStore from '../components/common/StatsCardFromStore.vue'
import type { KnowledgeGraphNode } from '../config/agents'
import { useChinaStatsStore } from '../store/chinaStats'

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
const heroHidden = ref(false)
const hoverActive = ref(false)
const showKgPopup = ref(false)
const showKnowledgeGraph = ref(false)
const selectedKgNode = ref<KnowledgeGraphNode | null>(null)
const meshSphereRef = ref<InstanceType<typeof MeshSphere> | null>(null)

const KG_POPUP_POS = {
  top: 120,
  left: 60,
}

function onChinaTransition(active: boolean) {
  heroHidden.value = active
  if (!active) {
    selectedKgNode.value = null
    showKnowledgeGraph.value = false
  }
}

function onGlobeDisappeared() {
  showKnowledgeGraph.value = true
}

function onBackToGlobe() {
  showKnowledgeGraph.value = false
  selectedKgNode.value = null
  meshSphereRef.value?.revertFromChina()
}

function onHoverActive(active: boolean) {
  hoverActive.value = active
  showKgPopup.value = active && !heroHidden.value && scrollProgress.value === 0
}

function onKgNodeClick(node: KnowledgeGraphNode) {
  selectedKgNode.value = selectedKgNode.value?.id === node.id ? null : node
}

watch([scrollProgress, heroHidden], () => {
  if (scrollProgress.value > 0 || heroHidden.value) {
    showKgPopup.value = false
  }
})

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

.back-to-globe-btn {
  position: fixed;
  top: 24px;
  left: 24px;
  z-index: 30;
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(7, 11, 20, 0.8);
  backdrop-filter: blur(12px);
  color: #e8edf7;
  font-family: 'PingFang SC', sans-serif;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 20px;
  border-radius: 12px;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.15s ease;

  &:hover {
    background: rgba(56, 189, 248, 0.12);
    border-color: rgba(56, 189, 248, 0.4);
    transform: translateY(-1px);
  }
}

.back-fade-enter-active,
.back-fade-leave-active {
  transition:
    opacity 0.4s ease,
    transform 0.4s ease;
}

.back-fade-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.back-fade-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
