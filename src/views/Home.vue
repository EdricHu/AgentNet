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
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/NavHeader.vue'
import HeroSection from '../components/HeroSection.vue'
import AgentCarousel from '../components/AgentCarousel.vue'
import CoreAbility from '../components/CoreAbility.vue'
import SceneSection from '../components/SceneSection.vue'
import BenefitSection from '../components/BenefitSection.vue'
import CtaSection from '../components/CtaSection.vue'
import FooterSection from '../components/FooterSection.vue'
import MeshSphere from '../components/MeshSphere.vue'
import ScrollNotice from '../components/ScrollNotice.vue'
import { getSphereAgents } from '../config/agents'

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
