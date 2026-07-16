<template>
  <Teleport to="body">
    <Transition name="kg-chat">
      <div
        v-if="visible"
        ref="rootRef"
        class="kg-chat"
        @click.stop="emit('close')"
        @pointerdown.stop
        @pointerup.stop
        @pointermove.stop
        @mousedown.stop
        @mouseup.stop
        @touchstart.stop
        @touchend.stop
        @wheel.stop
      >
        <div class="kg-chat__shell" @click.stop @pointerdown.stop>
          <KgChatPanel
            :company-name="companyName"
            :region="region"
            :node-id="nodeId"
            :node-type="nodeType"
            :node-knowledge-base="nodeKnowledgeBase"
            :api-path="apiPath"
            :chat-mode="chatMode"
            :title="title"
            :welcome="welcome"
            :quick-actions="quickActions"
            :placeholder="placeholder"
            variant="dialog"
            @close="emit('close')"
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { lockPageScroll, unlockPageScroll } from '../../utils/pageScrollLock'
import KgChatPanel from './KgChatPanel.vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
    companyName?: string
    region?: string
    nodeId?: string | number | null
    nodeType?: string
    nodeKnowledgeBase?: string
    apiPath?: string
    chatMode?: 'sse' | 'bargain'
    title?: string
    welcome?: string
    quickActions?: string[]
    placeholder?: string
  }>(),
  {
    companyName: '',
    region: '',
    nodeId: null,
    nodeType: 'company',
    nodeKnowledgeBase: '',
    apiPath: '/waic/api/chat/stream',
    chatMode: 'sse',
    title: '',
    welcome: '',
    quickActions: undefined,
    placeholder: '问问 Wanmol',
  },
)

const emit = defineEmits<{
  close: []
}>()

const rootRef = ref<HTMLDivElement>()
let holdingPageScroll = false

function holdPageScroll() {
  if (holdingPageScroll) return
  lockPageScroll()
  holdingPageScroll = true
}

function releasePageScroll() {
  if (!holdingPageScroll) return
  unlockPageScroll()
  holdingPageScroll = false
}

function onWheel(ev: WheelEvent) {
  ev.stopPropagation()
}

function onTouchMove(ev: TouchEvent) {
  ev.stopPropagation()
}

function bindScrollIsolation() {
  rootRef.value?.addEventListener('wheel', onWheel, { passive: false })
  rootRef.value?.addEventListener('touchmove', onTouchMove, { passive: false })
}

function unbindScrollIsolation() {
  rootRef.value?.removeEventListener('wheel', onWheel)
  rootRef.value?.removeEventListener('touchmove', onTouchMove)
}

watch(
  () => props.visible,
  async (visible) => {
    unbindScrollIsolation()
    if (visible) {
      holdPageScroll()
      await nextTick()
      bindScrollIsolation()
    } else {
      releasePageScroll()
    }
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  unbindScrollIsolation()
  releasePageScroll()
})
</script>

<style scoped lang="scss">
.kg-chat {
  position: fixed;
  inset: 0;
  z-index: 1003;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  background: rgba(4, 8, 18, 0.62);
  backdrop-filter: blur(8px);
  overscroll-behavior: contain;
  touch-action: manipulation;
}

.kg-chat__shell {
  width: min(1005px, 100%);
  max-height: calc(100vh - 80px);
}

.kg-chat-enter-active,
.kg-chat-leave-active {
  transition: opacity 0.25s ease;

  .kg-chat__shell {
    transition:
      transform 0.25s ease,
      opacity 0.25s ease;
  }
}

.kg-chat-enter-from,
.kg-chat-leave-to {
  opacity: 0;

  .kg-chat__shell {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
}
</style>
