<template>
  <Teleport to="body">
    <div ref="rootRef" class="kg-chat-page">
      <KgChatPanel
        v-if="nodeId"
        :company-name="companyName"
        :region="region"
        :node-id="nodeId"
        :node-type="nodeType"
        variant="page"
        @close="onClose"
      />
      <div v-else class="kg-chat-page__empty">
        <p>缺少企业信息，无法开始对话</p>
        <button type="button" class="kg-chat-page__back" @click="onClose">返回</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import KgChatPanel from '../components/sphere/KgChatPanel.vue'
import { lockPageScroll, unlockPageScroll } from '../utils/pageScrollLock'

const route = useRoute()
const router = useRouter()
const rootRef = ref<HTMLDivElement>()

const nodeId = computed(() => {
  const raw = route.query.nodeId
  const value = Array.isArray(raw) ? raw[0] : raw
  return value ? String(value) : ''
})

const companyName = computed(() => {
  const raw = route.query.name
  const value = Array.isArray(raw) ? raw[0] : raw
  return value ? String(value) : ''
})

const region = computed(() => {
  const raw = route.query.region
  const value = Array.isArray(raw) ? raw[0] : raw
  return value ? String(value) : ''
})

const nodeType = computed(() => {
  const raw = route.query.nodeType
  const value = Array.isArray(raw) ? raw[0] : raw
  return value ? String(value) : 'company'
})

function onClose() {
  const position = window.history.state?.position
  if (typeof position === 'number' && position > 0) {
    router.back()
    return
  }
  router.replace('/')
}

function syncVisualViewport() {
  const root = rootRef.value
  if (!root) return
  const vv = window.visualViewport
  const height = vv?.height ?? window.innerHeight
  const offsetTop = vv?.offsetTop ?? 0
  root.style.setProperty('--kg-vvh', `${height}px`)
  root.style.top = `${offsetTop}px`
  root.style.height = `${height}px`
}

function bindVisualViewport() {
  syncVisualViewport()
  window.visualViewport?.addEventListener('resize', syncVisualViewport)
  window.visualViewport?.addEventListener('scroll', syncVisualViewport)
  window.addEventListener('resize', syncVisualViewport)
}

function unbindVisualViewport() {
  window.visualViewport?.removeEventListener('resize', syncVisualViewport)
  window.visualViewport?.removeEventListener('scroll', syncVisualViewport)
  window.removeEventListener('resize', syncVisualViewport)
}

onMounted(() => {
  lockPageScroll()
  bindVisualViewport()
})

onBeforeUnmount(() => {
  unbindVisualViewport()
  unlockPageScroll()
})
</script>

<style scoped lang="scss">
.kg-chat-page {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 1100;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  height: var(--kg-vvh, 100dvh);
  background: #212121;
  overflow: hidden;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  box-sizing: border-box;
}

.kg-chat-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  height: 100%;
  color: rgba(235, 235, 235, 0.72);
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
}

.kg-chat-page__back {
  border: 1px solid rgba(235, 235, 235, 0.25);
  background: transparent;
  color: #ebebeb;
  border-radius: 10px;
  padding: 10px 18px;
  font-size: 14px;
  cursor: pointer;
}
</style>
