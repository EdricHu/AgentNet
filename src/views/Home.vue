<template>
  <div class="home-page">
    <NavHeader />
    <MeshSphere :scroll-progress="scrollProgress" :agents="agents" />
    <main>
      <HeroSection />
      <CoreAbility />
      <SceneSection />
      <BenefitSection />
      <CtaSection />
    </main>
    <FooterSection />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/NavHeader.vue'
import HeroSection from '../components/HeroSection.vue'
import CoreAbility from '../components/CoreAbility.vue'
import SceneSection from '../components/SceneSection.vue'
import BenefitSection from '../components/BenefitSection.vue'
import CtaSection from '../components/CtaSection.vue'
import FooterSection from '../components/FooterSection.vue'
import MeshSphere from '../components/MeshSphere.vue'
import { getAgentsList, type AgentItem } from '../api/user'

const scrollProgress = ref(0)
const agents = ref<AgentItem[]>([])

const fetchAgents = async () => {
  try {
    const res = await getAgentsList()
    if (res.code === 200) {
      agents.value = res.data
    }
  } catch {
    // fallback: keep empty
  }
}

const handleScroll = () => {
  const heroHeight = window.innerHeight
  scrollProgress.value = Math.min(1, window.scrollY / heroHeight)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  fetchAgents()
})
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped lang="scss">
.home-page {
  position: relative;
}
</style>
