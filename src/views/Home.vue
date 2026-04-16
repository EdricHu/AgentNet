<template>
  <div class="home-page">
    <!-- 全局固定背景装饰 -->
    <div class="global-glow-tr"></div>
    <div class="global-glow-bl"></div>
    <div class="global-code-decoration">
      <pre>
update() {
// Player 1 controls
if (this.cursors.left.isDown) {
this.player1.setVelocityX(-200;
} else if (this.cursors.right.isDown) {
this.player1.setVelocityx(200);
}else{
this.player1.setVelocityX(0);
}</pre
      >
    </div>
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
import { getAgentsList, type AgentItem } from '../api/user'

const scrollProgress = ref(0)
const agents = ref<AgentItem[]>([])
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

.global-glow-tr {
  position: fixed;
  right: -200px;
  top: -655px;
  width: 1097px;
  height: 1097px;
  border-radius: 50%;
  background: rgba(96, 48, 255, 0.4);
  filter: blur(300px);
  pointer-events: none;
  z-index: 1;
}

.global-glow-bl {
  position: fixed;
  left: -544px;
  bottom: -200px;
  width: 845px;
  height: 634px;
  border-radius: 50%;
  background: rgba(198, 43, 255, 0.8);
  filter: blur(400px);
  pointer-events: none;
  z-index: 1;
}

.global-code-decoration {
  position: fixed;
  right: 40px;
  top: 128px;
  font-family: 'Pixelify Sans', 'Courier New', monospace;
  font-size: 7px;
  line-height: 2.28;
  letter-spacing: 0.29em;
  color: rgba(96, 96, 96, 0.45);
  white-space: pre;
  pointer-events: none;
  z-index: 1;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}
</style>
