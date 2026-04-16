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

const scrollProgress = ref(0)

const agents = [
  { id: 'yuqing', name: '舆情追踪', iconType: 'search', size: 48 },
  { id: 'chanye', name: '产业问数', iconType: 'chart', size: 56 },
  { id: 'green', name: '供应链管理', iconType: 'leaf', size: 46 },
  { id: 'gold', name: '智能采购', iconType: 'tag', size: 44 },
  { id: 'baojia', name: '智能报价', iconType: 'money', size: 52 },
  { id: 'data', name: '数据分析', iconType: 'line-chart', size: 43 },
  { id: 'logistics', name: '物流调度', iconType: 'truck', size: 42 },
  { id: 'contract', name: '合同审核', iconType: 'clipboard', size: 38 },
  { id: 'marketing', name: '市场营销', iconType: 'megaphone', size: 44 },
  { id: 'finance', name: '金融风控', iconType: 'bank', size: 40 },
]

const handleScroll = () => {
  const heroHeight = window.innerHeight
  scrollProgress.value = Math.min(1, window.scrollY / heroHeight)
}

onMounted(() => window.addEventListener('scroll', handleScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped lang="scss">
.home-page {
  position: relative;
}
</style>
