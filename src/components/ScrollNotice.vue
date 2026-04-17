<template>
  <div class="scroll-notice">
    <div class="scroll-track" :style="trackStyle">
      <div
        v-for="(item, idx) in displayItems"
        :key="`${item.company}-${idx}`"
        class="notice-item"
        :class="{ dimmed: idx % 2 === 1 }"
      >
        <div class="notice-text">
          <span>| {{ item.company }} |</span>
          <span>成为产业智能体互联网第 {{ item.nodeIndex }}个节点</span>
        </div>
        <span class="notice-dot" :class="{ 'dot-bright': idx % 2 === 0 }"></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface ScrollNotice {
  company: string
  nodeIndex: number
}

const notices = ref<ScrollNotice[]>([
  { company: '华东***粮油贸易有限公司', nodeIndex: 4634 },
  { company: '兴达***金属材料有限公司', nodeIndex: 4635 },
  { company: '浙江***机械科技有限公司', nodeIndex: 4636 },
  { company: '广州***化工贸易有限公司', nodeIndex: 4637 },
  { company: '上海***数字营销有限公司', nodeIndex: 4638 },
  { company: '深圳***电子科技有限公司', nodeIndex: 4639 },
  { company: '北京***人工智能有限公司', nodeIndex: 4640 },
  { company: '杭州***供应链管理有限公司', nodeIndex: 4641 },
])
const offset = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let isTransitioning = false

const VISIBLE_COUNT = 2
const ITEM_HEIGHT = 60

const displayItems = computed(() => {
  if (notices.value.length === 0) return []
  const items: ScrollNotice[] = []
  const total = notices.value.length
  for (let i = 0; i < VISIBLE_COUNT + 1; i++) {
    items.push(notices.value[(offset.value + i) % total])
  }
  return items
})

const trackStyle = ref({ transform: 'translateY(0)', transition: 'none' })

function scrollUp() {
  if (isTransitioning || notices.value.length <= VISIBLE_COUNT) return
  isTransitioning = true
  trackStyle.value = {
    transform: `translateY(-${ITEM_HEIGHT}px)`,
    transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  }
  setTimeout(() => {
    offset.value = (offset.value + 1) % notices.value.length
    trackStyle.value = { transform: 'translateY(0)', transition: 'none' }
    isTransitioning = false
  }, 600)
}

onMounted(() => {
  timer = setInterval(scrollUp, 3000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped lang="scss">
.scroll-notice {
  position: fixed;
  right: 40px;
  bottom: 60px;
  width: 237px;
  height: 120px;
  overflow: hidden;
  z-index: 0;
  pointer-events: none;
}

.scroll-track {
  display: flex;
  flex-direction: column;
}

.notice-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  height: 60px;
  flex-shrink: 0;
}

.notice-text {
  display: flex;
  flex-direction: column;
  text-align: right;
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.67;
  letter-spacing: 0.08em;
  color: #a7a6aa;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
  flex: 1;
}

.notice-item.dimmed .notice-text {
  color: #68676b;
}

.notice-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #68676b;
  margin-top: 17px;
  flex-shrink: 0;
}

.notice-dot.dot-bright {
  background: #908ea0;
}
</style>
