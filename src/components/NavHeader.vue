<template>
  <header class="nav-header" :class="{ scrolled: isScrolled }">
    <div class="nav-container">
      <div class="logo" @click="scrollTo('hero')">
        <img :src="logoSvg" alt="WANMOL" class="logo-icon" />
        <span class="logo-text">WANMOL</span>
      </div>
      <button class="cta-btn" @click="scrollTo('cta')">
        <span>立即体验</span>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import logoSvg from '@/assets/images/logo.svg'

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
  height: 72px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid transparent;
  transition:
    background 0.4s ease,
    border-color 0.4s ease;

  &.scrolled {
    background: rgba(3, 0, 20, 0.45);
    border-bottom-color: rgba(255, 255, 255, 0.06);
  }
}

.nav-container {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;

  .logo-icon {
    width: 26px;
    height: 20px;
    object-fit: contain;
  }

  .logo-text {
    font-family: 'Goldman', sans-serif;
    font-size: 24px;
    font-weight: 400;
    line-height: 0.917em;
    color: #fff;
  }
}

.cta-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 24px;
  border-radius: 32px;
  border: 1px solid rgba(217, 217, 217, 0.3);
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.57;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.4);
    color: #fff;
  }
}
</style>
