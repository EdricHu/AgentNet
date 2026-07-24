<template>
  <header class="nav-header" :class="{ scrolled: isScrolled, 'menu-open': isMenuOpen }">
    <div class="nav-container">
      <div class="logo" @click="onLogo">
        <img :src="logoSvg" alt="WANMOL" class="logo-icon" />
      </div>
      <nav class="nav-links">
        <a
          v-for="item in navItems"
          :key="item.id"
          class="nav-link"
          :class="{ active: activeSection === item.id }"
          @click="onNav(item.id)"
        >
          {{ item.label }}
        </a>
      </nav>
      <div class="nav-actions">
        <div class="user-area">
          <button type="button" class="avatar-btn" @click="toggleUserMenu">
            <span class="avatar avatar--default">{{ avatarText }}</span>
          </button>
          <div v-show="userMenuOpen" class="user-menu-backdrop" @click="userMenuOpen = false" />
          <div v-show="userMenuOpen" class="user-menu">
            <div class="um-head">
              <span class="um-name">{{ displayName }}</span>
              <span class="um-role">{{ isLoggedIn ? '已登录' : '体验用户' }}</span>
            </div>
            <button type="button" class="um-item" @click="go('/developer')">🛠 开发者中心</button>
            <button type="button" class="um-item" @click="goTasks">📋 我的任务</button>
            <button v-if="isLoggedIn" type="button" class="um-item um-item--danger" @click="doLogout">退出登录</button>
            <button v-else type="button" class="um-item" @click="scrollTo('cta')">登录 / 注册</button>
          </div>
        </div>
      </div>
      <button
        type="button"
        class="nav-menu-toggle"
        :aria-expanded="isMenuOpen"
        aria-label="打开菜单"
        @click="toggleMenu"
      >
        <span class="nav-menu-toggle__bar" />
        <span class="nav-menu-toggle__bar" />
        <span class="nav-menu-toggle__bar" />
      </button>
    </div>
    <div
      v-show="isMenuOpen"
      class="nav-mobile-backdrop"
      aria-hidden="true"
      @click="closeMenu"
    />
    <div class="nav-mobile-panel" :class="{ 'nav-mobile-panel--open': isMenuOpen }">
      <nav class="nav-mobile-links">
        <a
          v-for="item in navItems"
          :key="`m-${item.id}`"
          class="nav-mobile-link"
          :class="{ active: activeSection === item.id }"
          @click="onNav(item.id)"
        >
          {{ item.label }}
        </a>
      </nav>
      <div class="nav-mobile-actions">
        <button type="button" class="nav-mobile-cta nav-mobile-cta--primary" @click="go('/console')">
          提出一个需求
        </button>
        <button type="button" class="nav-mobile-cta" @click="go('/developer')">接入我的智能体</button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import logoSvg from '@/assets/images/logo.svg'

const navItems: { id: string; label: string }[] = [
  // { id: 'hero', label: '关于' },
  // { id: 'core-ability', label: '核心能力' },
  // { id: 'scenes', label: '应用场景' },
  // { id: 'benefits', label: '获得权益' },
]

const isScrolled = ref(false)
const activeSection = ref('hero')
const isMenuOpen = ref(false)

const sectionIds = navItems.map((item) => item.id)

const updateActiveSection = () => {
  const offset = 150
  for (let i = sectionIds.length - 1; i >= 0; i--) {
    const el = document.getElementById(sectionIds[i])
    if (el && el.getBoundingClientRect().top <= offset) {
      activeSection.value = sectionIds[i]
      return
    }
  }
  activeSection.value = 'hero'
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 50
  updateActiveSection()
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu() {
  isMenuOpen.value = false
}

watch(isMenuOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => window.addEventListener('scroll', handleScroll, { passive: true }))
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.body.style.overflow = ''
})

const emit = defineEmits<{ navScrollTo: [sectionId: string] }>()

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const isLoggedIn = computed(() => userStore.isLoggedIn)
const userInfo = computed(() => userStore.userInfo)
const displayName = computed(
  () => userInfo.value?.userName || userInfo.value?.moerUserName || '体验用户',
)
const avatarText = computed(() => displayName.value.slice(0, 1))
const userMenuOpen = ref(false)

function toggleUserMenu() {
  userMenuOpen.value = !userMenuOpen.value
}
function go(path: string) {
  userMenuOpen.value = false
  router.push(path)
}
function goTasks() {
  userMenuOpen.value = false
  router.push('/console')
}
function doLogout() {
  userMenuOpen.value = false
  userStore.logout()
}
function onLogo() {
  if (route.path !== '/') router.push('/')
  else scrollTo('hero')
}
function onNav(id: string) {
  closeMenu()
  if (route.path !== '/') {
    router.push('/')
    window.setTimeout(() => emit('navScrollTo', id), 350)
  } else {
    emit('navScrollTo', id)
  }
}

const scrollTo = (id: string) => {
  closeMenu()
  emit('navScrollTo', id)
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
    background: rgba(3, 0, 20, 0.1);
    backdrop-filter: blur(60px);
    -webkit-backdrop-filter: blur(60px);
  }

  &.menu-open {
    .nav-menu-toggle__bar:nth-child(1) {
      transform: translateY(8px) rotate(45deg);
    }
    .nav-menu-toggle__bar:nth-child(2) {
      opacity: 0;
    }
    .nav-menu-toggle__bar:nth-child(3) {
      transform: translateY(-8px) rotate(-45deg);
    }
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

  @include mobile {
    padding: 0 16px;
  }
}

.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
  z-index: 1002;

  .logo-icon {
    height: 32px;
    width: auto;
    display: block;
    object-fit: contain;
  }
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 32px;

  @include mobile {
    display: none;
  }
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 9px;

  @include mobile {
    display: none;
  }
}

.nav-link {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: color 0.3s;
  white-space: nowrap;
  user-select: none;

  &:hover {
    color: rgba(255, 255, 255, 0.9);
  }

  &.active {
    color: #fff;
    font-weight: 500;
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
  line-height: 22px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.4);
    color: #fff;
  }

  @include mobile {
    display: none;
  }
}

.nav-menu-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  width: 44px;
  height: 44px;
  padding: 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  z-index: 1002;
  -webkit-tap-highlight-color: transparent;

  @include mobile {
    display: flex;
  }
}

.nav-menu-toggle__bar {
  display: block;
  height: 2px;
  width: 100%;
  background: #fff;
  border-radius: 1px;
  transition:
    transform 0.25s ease,
    opacity 0.25s ease;
}

.nav-mobile-backdrop {
  display: none;
  position: fixed;
  inset: 0;
  top: 72px;
  background: rgba(0, 0, 0, 0.55);
  z-index: 1000;

  @include mobile {
    display: block;
  }
}

.nav-mobile-panel {
  display: none;
  position: fixed;
  top: 72px;
  left: 0;
  right: 0;
  padding: 24px 16px 32px;
  background: rgba(3, 0, 20, 0.98);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  z-index: 1001;
  transform: translateY(-100%);
  opacity: 0;
  pointer-events: none;
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;

  @include mobile {
    display: block;
  }

  &--open {
    transform: translateY(0);
    opacity: 1;
    pointer-events: auto;
  }
}

.nav-mobile-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-mobile-link {
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.75);
  padding: 14px 12px;
  border-radius: 12px;
  cursor: pointer;
  user-select: none;
  transition: background 0.2s, color 0.2s;

  &:hover,
  &.active {
    color: #fff;
    background: rgba(255, 255, 255, 0.06);
  }

  &.active {
    font-weight: 500;
  }
}

.nav-mobile-cta {
  width: 100%;
  height: 44px;
  border-radius: 32px;
  border: 1px solid rgba(217, 217, 217, 0.35);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  font-family: 'PingFang SC', sans-serif;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
}

.nav-mobile-actions {
  display: grid;
  gap: 10px;
  margin-top: 20px;
}

.nav-mobile-cta--primary {
  border-color: rgba(132, 166, 255, 0.55);
  background: linear-gradient(105deg, #4f7ef0, #7457df);
}

.user-area {
  position: relative;
  display: flex;
  align-items: center;

  @include mobile {
    display: none;
  }
}

.avatar-btn {
  width: 38px;
  height: 38px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 50%;
}

.avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.avatar--default {
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #5b8cff, #8b5bff);
}

.user-menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1090;
}

.user-menu {
  position: absolute;
  top: 48px;
  right: 0;
  width: 200px;
  padding: 8px;
  background: rgba(10, 8, 26, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(20px);
  z-index: 1091;
}

.um-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 6px;
}

.um-name {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.um-role {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.um-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.82);
  font-size: 14px;
  border-radius: 9px;
  cursor: pointer;
  transition: background 0.18s;
}

.um-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.um-item--danger {
  color: #f78a8a;
}
</style>
