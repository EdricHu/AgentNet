<template>
  <div class="home-page">
    <NavHeader :sections="sections" :current-section="currentSection" />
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
import { useRouter } from 'vue-router'
import NavHeader from '../components/NavHeader.vue'
import HeroSection from '../components/HeroSection.vue'
import CoreAbility from '../components/CoreAbility.vue'
import SceneSection from '../components/SceneSection.vue'
import BenefitSection from '../components/BenefitSection.vue'
import CtaSection from '../components/CtaSection.vue'
import FooterSection from '../components/FooterSection.vue'

const router = useRouter()
const currentSection = ref('')

const sections = [
  { id: 'hero', label: '首页' },
  { id: 'core-ability', label: '核心能力' },
  { id: 'scenes', label: '落地场景' },
  { id: 'benefits', label: '获得权益' },
  { id: 'cta', label: '免费试用' },
]

let observer: IntersectionObserver | null = null

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id
          currentSection.value = id
          const hash = id === 'hero' ? '' : `#${id}`
          if (window.location.hash !== hash) {
            router.replace({ hash: hash || undefined })
          }
        }
      }
    },
    { threshold: 0.3 },
  )

  sections.forEach(({ id }) => {
    const el = document.getElementById(id)
    if (el) observer!.observe(el)
  })
})

onUnmounted(() => {
  observer?.disconnect()
})
</script>

<style scoped lang="scss">
.home-page {
  position: relative;
  overflow: hidden;
}
</style>
