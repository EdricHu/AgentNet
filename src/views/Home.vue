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
      <AgentCarousel v-if="showCarousel" ref="carouselRef" />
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
import { ref, defineAsyncComponent, nextTick, onMounted, onUnmounted } from 'vue'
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
const carouselRef = ref<InstanceType<typeof AgentCarousel>>()
const showCarousel = ref(false)

async function handleAgentClick(agentId: string) {
  showCarousel.value = true
  await nextTick()
  const el = document.getElementById('agent-carousel')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
  carouselRef.value?.scrollToAgent(agentId)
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
