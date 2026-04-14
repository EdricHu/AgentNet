<template>
  <header class="nav-header" :class="{ scrolled: isScrolled }">
    <div class="nav-container">
      <div class="logo" @click="scrollTo('hero')">
        <img src="/images/logo.svg" alt="WANMOL" class="logo-icon" />
        <span class="logo-text">WANMOL</span>
      </div>
      <nav class="nav-links">
        <a
          v-for="section in sections"
          :key="section.id"
          :href="`#${section.id}`"
          :class="{ active: currentSection === section.id }"
          @click.prevent="scrollTo(section.id)"
        >
          {{ section.label }}
        </a>
      </nav>
      <button class="cta-btn" @click="scrollTo('cta')">立即体验</button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

defineProps<{
  sections: { id: string; label: string }[]
  currentSection: string
}>()

const isScrolled = ref(false)

const handleScroll = () => {
  isScrolled.value = window.scrollY > 50
}

onMounted(() => window.addEventListener('scroll', handleScroll))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<style scoped lang="scss">
.nav-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding: 0 40px;
  height: 72px;
  display: flex;
  align-items: center;
  transition: all 0.3s ease;

  &.scrolled {
    background: rgba(3, 0, 20, 0.85);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
}

.nav-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;

  .logo-icon {
    width: 28px;
    height: 28px;
  }

  .logo-text {
    font-family: 'Goldman', sans-serif;
    font-size: 24px;
    font-weight: 400;
    color: #fff;
  }
}

.nav-links {
  display: flex;
  gap: 32px;

  a {
    font-size: 14px;
    font-weight: 400;
    color: rgba(255, 255, 255, 0.6);
    transition: color 0.3s;
    position: relative;

    &:hover,
    &.active {
      color: #fff;
    }

    &.active::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 50%;
      transform: translateX(-50%);
      width: 16px;
      height: 2px;
      background: linear-gradient(90deg, #a855f7, #6030ff);
      border-radius: 1px;
    }
  }
}

.cta-btn {
  padding: 8px 24px;
  border-radius: 32px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.3);
  }
}
</style>
