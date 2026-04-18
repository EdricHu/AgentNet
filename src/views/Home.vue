<template>
  <div class="home-page">
    <NavHeader />
    <MeshSphere
      :scroll-progress="scrollProgress"
      :agents="agents"
      @agent-click="handleAgentClick"
    />
    <main>
      <HeroSection />
      <AgentCarousel v-if="showCarousel" />
      <CoreAbility />
      <SceneSection />
      <BenefitSection />
      <CtaSection />
    </main>
    <FooterSection />
    <ScrollNotice />
  </div>
</template>

<script setup lang="ts">
import { ref, defineAsyncComponent, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/NavHeader.vue'
import HeroSection from '../components/HeroSection.vue'
import MeshSphere from '../components/MeshSphere.vue'
import { getSphereAgents } from '../config/agents'

const AgentCarousel = defineAsyncComponent(() => import('../components/AgentCarousel.vue'))
const CoreAbility = defineAsyncComponent(() => import('../components/CoreAbility.vue'))
const SceneSection = defineAsyncComponent(() => import('../components/SceneSection.vue'))
const BenefitSection = defineAsyncComponent(() => import('../components/BenefitSection.vue'))
const CtaSection = defineAsyncComponent(() => import('../components/CtaSection.vue'))
const FooterSection = defineAsyncComponent(() => import('../components/FooterSection.vue'))
const ScrollNotice = defineAsyncComponent(() => import('../components/ScrollNotice.vue'))

const scrollProgress = ref(0)
const agents = getSphereAgents()
/** 智能体轮播默认展示；点击球体智能体由 MeshSphere 内切换为局域网络图谱 */
const showCarousel = ref(true)

function handleAgentClick(_agentId: string) {
  void _agentId
  console.log('handleAgentClick', _agentId)
  // 转场由 MeshSphere 内 startNetworkTransition 处理；可在此扩展埋点等
}

const handleScroll = () => {
  const heroHeight = window.innerHeight
  scrollProgress.value = Math.min(1, window.scrollY / heroHeight)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped lang="scss">
.home-page {
  position: relative;
}
</style>
