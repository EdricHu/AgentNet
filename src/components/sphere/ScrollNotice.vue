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
const ITEM_HEIGHT = 48
const SCROLL_INTERVAL = 1200
const RENDER_COUNT = 6

let uidCounter = 0
let maxGlobeIdx = -1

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

const globeQueue = ref<GlobeNotice[]>([])
const chinaQueue = ref<AgentNotice[]>([])

const queue = computed<AgentNotice[]>(() => (props.chinaMode ? chinaQueue.value : globeQueue.value))
const visibleSlice = computed(() => queue.value.slice(0, RENDER_COUNT))

const trackStyle = ref({ transform: 'translateY(0)', transition: 'none' })
let scrollTimeout: ReturnType<typeof setTimeout> | null = null
let isTransitioning = false

function feedGlobe(notices: GlobeNotice[]) {
  const sorted = [...notices].sort((a, b) => a.nodeIndex - b.nodeIndex)
  const fresh = sorted.filter((n) => n.nodeIndex > maxGlobeIdx)
  if (fresh.length > 0) {
    maxGlobeIdx = fresh[fresh.length - 1].nodeIndex
    globeQueue.value.push(...fresh)
    tryScroll()
  }
}

function feedChina(notices: AgentNotice[]) {
  if (notices.length === 0) return
  chinaQueue.value.push(...notices)
  tryScroll()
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

function tryScroll() {
  if (scrollTimeout || isTransitioning) return
  const q = props.chinaMode ? chinaQueue : globeQueue
  if (q.value.length < 2) return
  scrollTimeout = setTimeout(scrollUp, SCROLL_INTERVAL)
}

function scrollUp() {
  scrollTimeout = null
  const q = props.chinaMode ? chinaQueue : globeQueue

  if (isTransitioning || q.value.length < 2) return

  isTransitioning = true
  trackStyle.value = {
    transform: `translateY(-${ITEM_HEIGHT}px)`,
    transition: 'transform 350ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  }

  setTimeout(() => {
    q.value.shift()
    trackStyle.value = { transform: 'translateY(0)', transition: 'none' }
    isTransitioning = false

    if (q.value.length >= 2) {
      scrollTimeout = setTimeout(scrollUp, SCROLL_INTERVAL)
    }
  }, 400)
}

onMounted(() => {
  tryScroll()
})

onUnmounted(() => {
  if (scrollTimeout) {
    clearTimeout(scrollTimeout)
    scrollTimeout = null
  }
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
