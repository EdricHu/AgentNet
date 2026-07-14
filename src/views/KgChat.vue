<template>
  <Teleport to="body">
    <div ref="rootRef" class="kg-chat-page">
      <KgChatPanel
        v-if="nodeId"
        ref="panelRef"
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
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import KgChatPanel from '../components/sphere/KgChatPanel.vue'
import { lockPageScroll, unlockPageScroll } from '../utils/pageScrollLock'

const route = useRoute()
const router = useRouter()
const rootRef = ref<HTMLDivElement>()
const panelRef = ref<{ scrollToBottom: () => Promise<void> } | null>(null)

/** 键盘未弹起时锁定的屏幕高度，避免被 visualViewport 压扁 */
let baseHeight = 0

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

function measureBaseHeight() {
  const vv = window.visualViewport
  // 取布局视口与可视视口较大值，避免键盘态把基准高度写小
  return Math.max(window.innerHeight, vv?.height ?? 0)
}

/**
 * 固定页面为手机屏幕高度；键盘弹出时整体 translateY 上移，
 * 把输入框顶到键盘上方，消息区仍可内部滚动（不再压缩整页）。
 */
function syncKeyboardLayout() {
  const root = rootRef.value
  if (!root) return

  const vv = window.visualViewport
  const vvHeight = vv?.height ?? window.innerHeight
  const offsetTop = vv?.offsetTop ?? 0

  // 键盘收起时刷新基准高度（旋转 / 地址栏变化）
  const covered = Math.max(0, (baseHeight || window.innerHeight) - (vvHeight + offsetTop))
  if (covered < 40) {
    baseHeight = measureBaseHeight()
  }
  if (!baseHeight) {
    baseHeight = measureBaseHeight()
  }

  root.style.height = `${baseHeight}px`
  root.style.top = '0px'
  root.style.bottom = 'auto'

  // 页面底边对齐 visualViewport 底边 → 整体上移
  const visibleBottom = offsetTop + vvHeight
  const shift = Math.max(0, baseHeight - visibleBottom)
  root.style.transform = shift > 0 ? `translate3d(0, ${-shift}px, 0)` : 'none'
  root.classList.toggle('is-keyboard', shift > 0)

  if (shift > 0) {
    nextTick(() => {
      panelRef.value?.scrollToBottom()
    })
  }
}

function onFocusIn(ev: FocusEvent) {
  const target = ev.target
  if (!(target instanceof HTMLElement)) return
  if (target.tagName !== 'TEXTAREA' && target.tagName !== 'INPUT') return
  // 阻止 iOS 再把页面滚一遍，避免和 translate 叠加错位
  window.setTimeout(() => {
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
    syncKeyboardLayout()
    panelRef.value?.scrollToBottom()
  }, 50)
}

function bindVisualViewport() {
  baseHeight = measureBaseHeight()
  syncKeyboardLayout()
  window.visualViewport?.addEventListener('resize', syncKeyboardLayout)
  window.visualViewport?.addEventListener('scroll', syncKeyboardLayout)
  window.addEventListener('resize', syncKeyboardLayout)
  window.addEventListener('focusin', onFocusIn)
}

function unbindVisualViewport() {
  window.visualViewport?.removeEventListener('resize', syncKeyboardLayout)
  window.visualViewport?.removeEventListener('scroll', syncKeyboardLayout)
  window.removeEventListener('resize', syncKeyboardLayout)
  window.removeEventListener('focusin', onFocusIn)
  const root = rootRef.value
  if (!root) return
  root.style.height = ''
  root.style.top = ''
  root.style.bottom = ''
  root.style.transform = ''
  root.classList.remove('is-keyboard')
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
  background: #212121;
  overflow: hidden;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  box-sizing: border-box;
  will-change: transform;

  &.is-keyboard {
    /* 键盘顶起时底部安全区由键盘接管，避免重复留白 */
    padding-bottom: 0;
  }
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
