<template>
  <div class="home-page">
    <NavHeader />
    <MeshSphere :scroll-progress="scrollProgress" @china-transition="onChinaTransition" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, defineAsyncComponent, onMounted, onUnmounted } from 'vue'
import NavHeader from '../components/NavHeader.vue'
import HeroSection from '../components/HeroSection.vue'
import MeshSphere from '../components/MeshSphere.vue'

const AgentCarousel = defineAsyncComponent(() => import('../components/AgentCarousel.vue'))
const CoreAbility = defineAsyncComponent(() => import('../components/CoreAbility.vue'))
const SceneSection = defineAsyncComponent(() => import('../components/SceneSection.vue'))
const BenefitSection = defineAsyncComponent(() => import('../components/BenefitSection.vue'))
const CtaSection = defineAsyncComponent(() => import('../components/CtaSection.vue'))
const FooterSection = defineAsyncComponent(() => import('../components/FooterSection.vue'))
const ScrollNotice = defineAsyncComponent(() => import('../components/ScrollNotice.vue'))

const scrollProgress = ref(0)
const showCarousel = ref(true)
const heroHidden = ref(false)

function onChinaTransition(active: boolean) {
  heroHidden.value = active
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
