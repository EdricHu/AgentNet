<template>
  <div class="home-page">
    <NavHeader @nav-scroll-to="onNavScrollTo" />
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
      :data-nodes="kgNodes"
      :data-edges="kgEdges"
      :key="dataVersion"
      @node-click="onCanvasNodeClick"
      @back-to-globe="onBackToGlobe"
      @scroll-to-cta="onScrollToCta"
    />
    <main :style="{ pointerEvents: showKnowledgeGraph ? 'none' : 'auto' }">
      <HeroSection
        :hidden="heroHidden"
        :total-company-count="totalCompanyCount"
        @enter-knowledge-graph="onEnterKnowledgeGraph"
      />
      <CoreAbility />
      <SceneSection />
      <BenefitSection />
      <CtaSection />
    </main>
    <FooterSection />
    <ScrollNotice
      v-show="!(isMobile && showKnowledgeGraph)"
      :china-mode="heroHidden"
      :recent-nodes="recentNodes"
    />
    <ChinaKgPopup :visible="showKgPopup" />
    <KgNodePopup :node="showKnowledgeGraph ? selectedKgNode : null" @close="deselectNode" />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Home' })

import { ref, computed, watch, defineAsyncComponent, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/layout/NavHeader.vue'
import HeroSection from '../components/sections/HeroSection.vue'
import MeshSphere from '../components/sphere/MeshSphere.vue'
import ChinaKgPopup from '../components/sphere/ChinaKgPopup.vue'
import KgNodePopup from '../components/sphere/KgNodePopup.vue'
import KnowledgeGraphCanvas from '../components/sphere/KnowledgeGraphCanvas.vue'
import type { KnowledgeGraphNode } from '../config/agents'
import { getCurStat, type RecentNode } from '../api/user'
import { useKnowledgeGraph } from '../composables/useKnowledgeGraph'

const CoreAbility = defineAsyncComponent(() => import('../components/sections/CoreAbility.vue'))
const SceneSection = defineAsyncComponent(() => import('../components/sections/SceneSection.vue'))
const BenefitSection = defineAsyncComponent(
  () => import('../components/sections/BenefitSection.vue'),
)
const CtaSection = defineAsyncComponent(() => import('../components/sections/CtaSection.vue'))
const FooterSection = defineAsyncComponent(() => import('../components/layout/FooterSection.vue'))
const ScrollNotice = defineAsyncComponent(() => import('../components/sphere/ScrollNotice.vue'))

const {
  kgNodes,
  kgEdges,
  selectedNode: selectedKgNode,
  dataVersion,
  loadGraphData,
  selectNode,
  deselectNode,
  isManualUpstream,
} = useKnowledgeGraph()

const windowWidth = ref(window.innerWidth)
const isMobile = computed(() => windowWidth.value < 768)

const scrollProgress = ref(0)
const heroHidden = ref(false)
const totalCompanyCount = ref(0)
const recentNodes = ref<RecentNode[]>([])
const hoverActive = ref(false)
const showKgPopup = ref(false)
const showKnowledgeGraph = ref(false)
const meshSphereRef = ref<InstanceType<typeof MeshSphere> | null>(null)

let pendingScrollTarget: string | null = null

function onChinaTransition(active: boolean) {
  heroHidden.value = active
  if (active) {
    loadGraphData()
  } else {
    deselectNode()
    showKnowledgeGraph.value = false
    if (pendingScrollTarget) {
      const targetId = pendingScrollTarget
      pendingScrollTarget = null
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
      }, 600)
    }
  }
}

function onGlobeDisappeared() {
  if (kgNodes.value.length > 0) {
    showKnowledgeGraph.value = true
  }
}

function onBackToGlobe() {
  showKnowledgeGraph.value = false
  deselectNode()
  meshSphereRef.value?.revertFromChina()
}

/** 首屏「进入网络」：进入中国视角过渡并打开知识图谱 */
function onEnterKnowledgeGraph() {
  if (showKnowledgeGraph.value) return

  const start = () => {
    if (heroHidden.value) {
      if (kgNodes.value.length > 0) {
        showKnowledgeGraph.value = true
      } else {
        loadGraphData()
      }
      return
    }
    meshSphereRef.value?.enterChina()
  }

  if (window.scrollY > 10) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    window.setTimeout(start, 450)
    return
  }
  start()
}

function onScrollToCta() {
  pendingScrollTarget = 'cta'
  onBackToGlobe()
}

function onNavScrollTo(sectionId: string) {
  if (showKnowledgeGraph.value || heroHidden.value) {
    pendingScrollTarget = sectionId === 'hero' ? null : sectionId
    onBackToGlobe()
  } else {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function onHoverActive(active: boolean) {
  hoverActive.value = active
  showKgPopup.value = active && !heroHidden.value && scrollProgress.value === 0
}

function onKgNodeClick(node: KnowledgeGraphNode) {
  selectedKgNode.value = selectedKgNode.value?.id === node.id ? null : node
}

function onCanvasNodeClick(node: {
  id: string
  company: string
  drillDown?: boolean
  openIntro?: boolean
  logoUrl?: string
}) {
  if (node.openIntro) {
    selectNode(node)
    return
  }
  if (node.drillDown && !isManualUpstream(node.id)) {
    loadGraphData(node.id, node.logoUrl)
  }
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

const handleResize = () => {
  windowWidth.value = window.innerWidth
}

const POLL_INTERVAL = 5000
let pollTimer: ReturnType<typeof setTimeout> | null = null

async function fetchCurStat() {
  try {
    const res = await getCurStat({
      lastTotal: totalCompanyCount.value,
    })
    if (res.succeed && res.model) {
      totalCompanyCount.value = res.model.totalCompanyCount
      recentNodes.value = res.model.recentNodes || []
    }
  } catch {
    // 接口失败时保留上次数据
  }
}

function startPolling() {
  stopPolling()
  pollTimer = setTimeout(async function poll() {
    await fetchCurStat()
    pollTimer = setTimeout(poll, POLL_INTERVAL)
  }, POLL_INTERVAL)
}

function stopPolling() {
  if (pollTimer) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleResize, { passive: true })
  await fetchCurStat()
  startPolling()
})
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleResize)
  stopPolling()
})
</script>

<style scoped lang="scss">
.home-page {
  position: relative;
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden;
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
