<template>
  <Teleport to="body">
    <div class="kg-chat-page">
      <KgChatPanel
        title="商贸智能体"
        company-name="商贸智能体"
        api-path="/waic/api/chat/stream2"
        :welcome="TRADE_WELCOME"
        :quick-actions="TRADE_QUICK_ACTIONS"
        placeholder="问问商贸智能体"
        variant="page"
        @close="onClose"
      />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import KgChatPanel from '../components/sphere/KgChatPanel.vue'
import { lockPageScroll, unlockPageScroll } from '../utils/pageScrollLock'

const TRADE_WELCOME =
  '你好，我是 **商贸智能体**。你可以描述采购需求、询价条件或供应商匹配诉求，我会帮你协同完成交易侧的智能响应。'

const TRADE_QUICK_ACTIONS = [
  '我想买1000套液压传感器，要求国标A级',
  '帮我筛选有现货且信誉好的供应商',
]

const router = useRouter()

function onClose() {
  const position = window.history.state?.position
  if (typeof position === 'number' && position > 0) {
    router.back()
    return
  }
  router.replace('/')
}

onMounted(() => {
  lockPageScroll()
})

onBeforeUnmount(() => {
  unlockPageScroll()
})
</script>

<style scoped lang="scss">
.kg-chat-page {
  position: fixed;
  inset: 0;
  z-index: 1100;
  width: 100%;
  height: 100%;
  height: 100dvh;
  max-height: 100dvh;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  background: #212121;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: 0;
  box-sizing: border-box;
}
</style>
