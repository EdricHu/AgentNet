<template>
  <div class="scroll-notice">
    <div class="scroll-track" :style="trackStyle">
      <div
        v-for="(item, idx) in visibleSlice"
        :key="item._uid"
        class="notice-item"
        :class="{ bright: idx === 0, trade: item.isTrade }"
      >
        <span class="notice-dot"></span>
        <div class="notice-text">
          <span class="notice-agents">{{ item.from }}{{ item.connector }}{{ item.to }}</span>
          <span class="notice-action">{{ item.action }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { RecentNode } from '@/api/user'

const props = defineProps({
  chinaMode: { type: Boolean, default: false },
  recentNodes: { type: Array as () => RecentNode[], default: () => [] },
})

interface AgentNotice {
  _uid: number
  from: string
  connector: string
  to: string
  action: string
  isTrade?: boolean
}

const ACTIONS = ['发出采购需求消息', '发出询价消息', '发出报价消息', '发出协同消息']
const VISIBLE_COUNT = 5
const ITEM_HEIGHT = 48
const BASE_INTERVAL = 1000
const FAST_INTERVAL = 600
const RENDER_COUNT = VISIBLE_COUNT + 1

let uidCounter = 0

interface GlobeNotice extends AgentNotice {
  nodeIndex: number
}

function toGlobeNotice(node: RecentNode): GlobeNotice {
  return {
    _uid: uidCounter++,
    from: node.companyName,
    connector: '',
    to: '',
    action: `成为产业智能体协同应用平台第 ${node.nodeIndex} 个节点`,
    nodeIndex: node.nodeIndex,
  }
}

function buildChinaNotices(names: string[]): AgentNotice[] {
  if (names.length < 2) return []
  const list: AgentNotice[] = []
  for (let i = 0; i < names.length - 1 && list.length < 30; i++) {
    const fromName = names[i]
    const toName = names[(i + 5) % names.length]
    const isTrade = i % 5 === 3
    list.push({
      _uid: uidCounter++,
      from: `${fromName}智能体`,
      connector: isTrade ? '与' : '->',
      to: `${toName}智能体`,
      action: isTrade ? '完成交易！' : ACTIONS[i % ACTIONS.length],
      isTrade,
    })
  }
  return list
}

const globeRing = ref<GlobeNotice[]>([])
const chinaRing = ref<AgentNotice[]>([])

const ring = computed<AgentNotice[]>(() => (props.chinaMode ? chinaRing.value : globeRing.value))

const visibleSlice = computed(() => ring.value.slice(0, RENDER_COUNT))

const trackStyle = ref({ transform: 'translateY(0)', transition: 'none' })
let scrollTimeout: ReturnType<typeof setTimeout> | null = null
let isTransitioning = false

function ensureMinLength<T extends AgentNotice>(arr: T[]): T[] {
  if (arr.length === 0) return arr
  if (arr.length >= RENDER_COUNT) return arr
  const result: T[] = []
  while (result.length < RENDER_COUNT) {
    for (const item of arr) {
      result.push({ ...item, _uid: uidCounter++ } as T)
      if (result.length >= RENDER_COUNT) break
    }
  }
  return result
}

function feedGlobe(notices: GlobeNotice[]) {
  const sorted = [...notices].sort((a, b) => a.nodeIndex - b.nodeIndex)
  if (globeRing.value.length === 0) {
    globeRing.value = sorted
    return
  }
  const maxIdx = Math.max(...globeRing.value.map((n) => n.nodeIndex))
  const fresh = sorted.filter((n) => n.nodeIndex > maxIdx)
  if (fresh.length > 0) {
    globeRing.value.push(...fresh)
  }
}

function feedChina(notices: AgentNotice[]) {
  const expanded = ensureMinLength(notices)
  if (chinaRing.value.length === 0) {
    chinaRing.value = expanded
  } else {
    chinaRing.value.push(...expanded)
  }
}

watch(
  () => props.recentNodes,
  (nodes) => {
    if (!nodes || nodes.length === 0) return
    feedGlobe(nodes.map(toGlobeNotice))
    feedChina(buildChinaNotices(nodes.map((n) => n.companyName)))
  },
  { immediate: true },
)

watch(
  () => props.chinaMode,
  () => {
    trackStyle.value = { transform: 'translateY(0)', transition: 'none' }
  },
)

function getScrollInterval(): number {
  const r = props.chinaMode ? chinaRing : globeRing
  const backlog = r.value.length - RENDER_COUNT
  if (backlog > 20) return FAST_INTERVAL
  if (backlog > 10) return 900
  return BASE_INTERVAL
}

function scheduleNextScroll() {
  if (scrollTimeout) clearTimeout(scrollTimeout)
  scrollTimeout = setTimeout(scrollUp, getScrollInterval())
}

function scrollUp() {
  const r = props.chinaMode ? chinaRing : globeRing
  if (isTransitioning || r.value.length < 2) {
    scheduleNextScroll()
    return
  }

  isTransitioning = true
  const interval = getScrollInterval()
  const transitionDuration = Math.min(350, interval * 0.4)

  trackStyle.value = {
    transform: `translateY(-${ITEM_HEIGHT}px)`,
    transition: `transform ${transitionDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
  }

  setTimeout(() => {
    r.value.shift()
    trackStyle.value = { transform: 'translateY(0)', transition: 'none' }
    isTransitioning = false
    scheduleNextScroll()
  }, transitionDuration + 50)
}

onMounted(() => {
  scheduleNextScroll()
})

onUnmounted(() => {
  if (scrollTimeout) clearTimeout(scrollTimeout)
})
</script>

<style scoped lang="scss">
.scroll-notice {
  position: fixed;
  left: 72px;
  bottom: 60px;
  width: 321px;
  height: #{48 * 2}px;
  overflow: hidden;
  z-index: 20;
  pointer-events: none;

  @include mobile {
    position: absolute;
    left: 16px;
    bottom: auto;
    top: calc(100dvh - 96px - 16px - env(safe-area-inset-bottom, 0px));
    width: calc(100vw - 32px);
    max-width: 321px;
  }
}

.scroll-track {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notice-item {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  height: 36px;
  flex-shrink: 0;
}

.notice-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #4b4b4b;
  margin-top: 7px;
  flex-shrink: 0;
}

.notice-text {
  display: flex;
  flex-direction: column;
  text-align: left;
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.5em;
  letter-spacing: 0.17em;
  color: #68676b;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
  flex: 1;
}

.notice-agents {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notice-action {
  font-size: 12px;
}

.notice-item.bright .notice-dot {
  background: #bdbbc9;
}

.notice-item.bright .notice-text {
  color: #e0e0e3;
}

.notice-item.trade .notice-dot {
  font-weight: bolder;
}

.notice-item.trade .notice-text {
  color: #e0e0e3;
}

.notice-item.trade .notice-action {
  font-weight: 600;
  font-size: 16px;
}
</style>
