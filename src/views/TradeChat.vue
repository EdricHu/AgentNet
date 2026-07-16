<template>
  <Teleport v-if="allowed" to="body">
    <div class="kg-chat-page">
      <KgChatPanel
        title="螺纹钢卖家经纪人"
        company-name="螺纹钢卖家经纪人"
        chat-mode="bargain"
        :welcome="TRADE_WELCOME"
        :quick-actions="TRADE_QUICK_ACTIONS"
        placeholder="问问卖家经纪人"
        variant="page"
        @close="onClose"
      />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import KgChatPanel from '../components/sphere/KgChatPanel.vue'
import { lockPageScroll, unlockPageScroll } from '../utils/pageScrollLock'
import { useUserStore } from '../store/user'

const TRADE_WELCOME =
  '你好，我是 **螺纹钢卖家经纪人**。你可以和我谈价格、付款方式、数量和提货期，我会以卖方身份协助你完成谈判。'

const TRADE_QUICK_ACTIONS = [
  '你好，我是买方，想聊聊螺纹钢的价格',
  '价格3200元，带款提货，要50吨，一周内提货',
]

const router = useRouter()
const userStore = useUserStore()
const allowed = ref(false)

function onClose() {
  const position = window.history.state?.position
  if (typeof position === 'number' && position > 0) {
    router.back()
    return
  }
  router.replace('/')
}

onMounted(() => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录后再体验')
    router.replace({ path: '/', hash: '#cta' })
    return
  }
  allowed.value = true
  lockPageScroll()
})

onBeforeUnmount(() => {
  if (allowed.value) unlockPageScroll()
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
