<template>
  <div class="scroll-notice">
    <div class="scroll-track" :style="trackStyle">
      <div
        v-for="(item, idx) in displayItems"
        :key="`${item.from}-${item.to}-${idx}`"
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
import { SCROLL_NOTICE_COMPANIES } from '../../config/scrollNoticeData'
import type { RecentNode } from '@/api/user'

const props = defineProps({
  chinaMode: { type: Boolean, default: false },
  recentNodes: { type: Array as () => RecentNode[], default: () => [] },
})

interface AgentNotice {
  from: string
  connector: string
  to: string
  action: string
  isTrade?: boolean
}

const companies = SCROLL_NOTICE_COMPANIES

const fallbackGlobeNotices: AgentNotice[] = companies.map((name, i) => ({
  from: name,
  connector: '',
  to: '',
  action: `成为产业智能体互联网第 ${3534 + i} 个节点`,
}))

const globeQueue = ref<AgentNotice[]>([...fallbackGlobeNotices])
const seenNodeIndexes = new Set<number>()

function toGlobeNotice(node: RecentNode): AgentNotice {
  return {
    from: node.companyName,
    connector: '',
    to: '',
    action: `成为产业智能体互联网第 ${node.nodeIndex} 个节点`,
  }
}

const ACTIONS = ['发出采购需求消息', '发出询价消息', '发出报价消息', '发出协同消息']

function buildChinaNotices(src: string[]): AgentNotice[] {
  const list: AgentNotice[] = []
  for (let i = 0; i < src.length - 1 && list.length < 30; i++) {
    const fromName = src[i]
    const toName = src[(i + 5) % src.length]
    const isTrade = i % 5 === 3
    list.push({
      from: `${fromName}智能体`,
      connector: isTrade ? '与' : '->',
      to: `${toName}智能体`,
      action: isTrade ? '完成交易！' : ACTIONS[i % ACTIONS.length],
      isTrade,
    })
  }
  return list
}

const chinaQueue = ref<AgentNotice[]>(buildChinaNotices(companies))

const notices = computed(() => (props.chinaMode ? chinaQueue.value : globeQueue.value))

const offset = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let isTransitioning = false

const VISIBLE_COUNT = 5
const ITEM_HEIGHT = 48

const displayItems = computed(() => {
  const list = notices.value
  if (list.length === 0) return []
  const items: AgentNotice[] = []
  const total = list.length
  for (let i = 0; i < VISIBLE_COUNT + 1; i++) {
    items.push(list[(offset.value + i) % total])
  }
  return items
})

const trackStyle = ref({ transform: 'translateY(0)', transition: 'none' })

watch(
  () => props.recentNodes,
  (nodes) => {
    if (!nodes || nodes.length === 0) return

    if (seenNodeIndexes.size === 0) {
      globeQueue.value = nodes.map(toGlobeNotice)
      nodes.forEach((n) => seenNodeIndexes.add(n.nodeIndex))
      const names = nodes.map((n) => n.companyName)
      chinaQueue.value = buildChinaNotices(names)
      offset.value = offset.value % Math.max(globeQueue.value.length, 1)
      return
    }

    const newNodes = nodes.filter((n) => !seenNodeIndexes.has(n.nodeIndex))
    if (newNodes.length > 0) {
      newNodes.forEach((n) => {
        seenNodeIndexes.add(n.nodeIndex)
        globeQueue.value.push(toGlobeNotice(n))
      })
      const allNames = nodes.map((n) => n.companyName)
      chinaQueue.value = buildChinaNotices(allNames)
    }
  },
)

watch(
  () => props.chinaMode,
  () => {
    offset.value = 0
    trackStyle.value = { transform: 'translateY(0)', transition: 'none' }
  },
)

function scrollUp() {
  if (isTransitioning || notices.value.length < 2) return
  isTransitioning = true
  trackStyle.value = {
    transform: `translateY(-${ITEM_HEIGHT}px)`,
    transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  }
  setTimeout(() => {
    offset.value = (offset.value + 1) % notices.value.length
    trackStyle.value = { transform: 'translateY(0)', transition: 'none' }
    isTransitioning = false
  }, 400)
}

onMounted(() => {
  timer = setInterval(scrollUp, 1500)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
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
