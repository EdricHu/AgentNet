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

const props = defineProps({
  chinaMode: { type: Boolean, default: false },
})

interface AgentNotice {
  from: string
  connector: string
  to: string
  action: string
  isTrade?: boolean
}

const globeNotices: AgentNotice[] = [
  {
    from: '华东***粮油贸易有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4634 个节点',
  },
  {
    from: '天博***信息科技有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4635 个节点',
  },
  {
    from: '远洋***供应链管理有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4636 个节点',
  },
  {
    from: '新创***智能装备有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4637 个节点',
  },
  {
    from: '中联***化工集团有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4638 个节点',
  },
  {
    from: '鼎盛***新能源科技有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4639 个节点',
  },
  {
    from: '锦程***国际物流有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4640 个节点',
  },
  {
    from: '宏图***电子商务有限公司',
    connector: '',
    to: '',
    action: '成为产业智能体互联网第 4641 个节点',
  },
]

const chinaNotices: AgentNotice[] = [
  {
    from: '宏达材料公司智能体',
    connector: '->',
    to: '华成橡胶公司智能体',
    action: '发出采购需求消息',
  },
  {
    from: '嘉禾物流公司智能体',
    connector: '-',
    to: '华成橡胶公司智能体',
    action: '发出采购需求消息',
  },
  {
    from: '嘉禾物流公司智能体',
    connector: '与',
    to: '华成橡胶公司智能体',
    action: '完成交易！',
    isTrade: true,
  },
  { from: '华成橡胶公司智能体', connector: '->', to: '启明贸易公司智能体', action: '发出询价消息' },
  { from: '华成橡胶公司智能体', connector: '->', to: '昆山电子公司智能体', action: '发出询价消息' },
  { from: '华成橡胶公司智能体', connector: '->', to: '远桥贸易公司智能体', action: '发出询价消息' },
  {
    from: '东莞注塑互联公司智能体',
    connector: '-',
    to: '嘉远机加公司智能体',
    action: '发出协同消息',
  },
  {
    from: '远桥贸易公司智能体',
    connector: '与',
    to: '昆山电子公司智能体',
    action: '完成交易！',
    isTrade: true,
  },
  { from: '启明贸易公司智能体', connector: '->', to: '嘉禾物流公司智能体', action: '发出报价消息' },
  {
    from: '华成橡胶公司智能体',
    connector: '与',
    to: '远桥贸易公司智能体',
    action: '完成交易！',
    isTrade: true,
  },
]

const notices = computed(() => (props.chinaMode ? chinaNotices : globeNotices))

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
  () => props.chinaMode,
  () => {
    offset.value = 0
    trackStyle.value = { transform: 'translateY(0)', transition: 'none' }
  },
)

function scrollUp() {
  if (isTransitioning || notices.value.length <= VISIBLE_COUNT) return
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
