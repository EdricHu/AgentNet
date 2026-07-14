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
        <div
          class="kg-chat__panel"
          role="dialog"
          aria-modal="true"
          :aria-label="displayTitle"
          @click.stop
          @pointerdown.stop
        >
          <header class="kg-chat__header">
            <h3 class="kg-chat__title">{{ displayTitle }}</h3>
            <button
              type="button"
              class="kg-chat__close"
              aria-label="关闭对话"
              @click.stop="emit('close')"
            >
              <img :src="iconClose" alt="" />
            </button>
          </header>

          <div ref="listRef" class="kg-chat__messages">
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="kg-chat__row"
              :class="`kg-chat__row--${msg.role}`"
            >
              <div v-if="msg.role === 'assistant'" class="kg-chat__avatar" aria-hidden="true">
                <img :src="assistantAvatar" alt="" />
              </div>

              <div class="kg-chat__bubble" :class="`kg-chat__bubble--${msg.role}`">
                <div
                  v-if="msg.role === 'assistant' && msg.streaming && !msg.content.trim()"
                  class="kg-chat__typing"
                  aria-label="正在回复"
                >
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <MarkdownStream
                  v-else-if="msg.role === 'assistant'"
                  :content="msg.content"
                  :streaming="msg.streaming"
                />
                <p v-else class="kg-chat__user-text">{{ msg.content }}</p>
                <p v-if="msg.error" class="kg-chat__error">{{ msg.error }}</p>
              </div>
            </div>
          </div>

          <div class="kg-chat__bottom">
            <div class="kg-chat__quick">
              <button
                v-for="item in quickActions"
                :key="item"
                type="button"
                class="kg-chat__chip"
                :disabled="sending"
                @click="sendMessage(item)"
              >
                {{ item }}
              </button>
            </div>

            <div class="kg-chat__input-shell" :class="{ 'has-text': !!draft.trim() }">
              <textarea
                ref="inputRef"
                v-model="draft"
                class="kg-chat__input"
                rows="1"
                placeholder="问问 Wanmol"
                :disabled="sending"
                @keydown="onInputKeydown"
                @input="autoResize"
              />
              <div class="kg-chat__input-actions">
                <button
                  type="button"
                  class="kg-chat__send"
                  :class="{ 'is-active': !!draft.trim() }"
                  :disabled="sending || !draft.trim()"
                  aria-label="发送"
                  @click="sendMessage()"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M8.29598 3.20567C9.23728 2.2647 10.7629 2.26469 11.7042 3.20567L18.3334 9.8349L16.6293 11.539L11.2053 6.11502V17.6694H8.79484V6.11502L3.37085 11.539L1.66675 9.8349L8.29598 3.20567Z"
                      :fill="draft.trim() ? '#FFFFFF' : '#5F5F5F'"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import MarkdownStream from '../common/MarkdownStream.vue'
import { streamNodeChat } from '../../api/knowledgeGraph'
import { lockPageScroll, unlockPageScroll } from '../../utils/pageScrollLock'
import iconClose from '@/assets/images/kg-chat/close.svg'
import assistantAvatar from '@/assets/images/kg-chat/assistant-avatar.png'

type ChatRole = 'user' | 'assistant'

interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  streaming?: boolean
  error?: string
}

const props = withDefaults(
  defineProps<{
    visible: boolean
    companyName?: string
    region?: string
    nodeId?: string | number | null
    nodeType?: string
    nodeKnowledgeBase?: string
  }>(),
  {
    companyName: '',
    region: '',
    nodeId: null,
    nodeType: 'company',
    nodeKnowledgeBase: '',
  },
)

const emit = defineEmits<{
  close: []
}>()

const displayTitle = computed(() => props.companyName || '企业知识问答')

const quickActions = [
  '请介绍下这家企业的基本情况',
  '主营业务有哪些特色？',
  '有哪些合作案例？',
  '获得过哪些荣誉',
]

const messages = ref<ChatMessage[]>([])
const draft = ref('')
const sending = ref(false)
const sessionId = ref('')
const rootRef = ref<HTMLDivElement>()
const listRef = ref<HTMLDivElement>()
const inputRef = ref<HTMLTextAreaElement>()
let abortController: AbortController | null = null
let msgSeq = 0

const INPUT_LINE_HEIGHT = 22
const INPUT_MAX_LINES = 4
const INPUT_MAX_HEIGHT = INPUT_LINE_HEIGHT * INPUT_MAX_LINES

function onWheel(ev: WheelEvent) {
  ev.stopPropagation()
  const el = listRef.value
  if (!el) {
    ev.preventDefault()
    return
  }
  if (!el.contains(ev.target as Node)) {
    ev.preventDefault()
    return
  }
  const { scrollTop, scrollHeight, clientHeight } = el
  const atTop = scrollTop <= 0
  const atBottom = scrollTop + clientHeight >= scrollHeight - 1
  if ((ev.deltaY < 0 && atTop) || (ev.deltaY > 0 && atBottom) || scrollHeight <= clientHeight) {
    ev.preventDefault()
  }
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

/** 本弹窗是否已持有一次页面滚动锁 */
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

/** iOS Safari：用 visualViewport 对齐真实可视高度，避开底部工具栏/键盘遮挡 */
function syncVisualViewport() {
  const root = rootRef.value
  if (!root) return
  const vv = window.visualViewport
  const height = vv?.height ?? window.innerHeight
  const offsetTop = vv?.offsetTop ?? 0
  root.style.setProperty('--kg-vvh', `${height}px`)
  root.style.top = `${offsetTop}px`
  root.style.height = `${height}px`
  root.style.bottom = 'auto'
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
  const root = rootRef.value
  if (!root) return
  root.style.removeProperty('--kg-vvh')
  root.style.top = ''
  root.style.height = ''
  root.style.bottom = ''
}

function uid() {
  msgSeq += 1
  return `m-${Date.now()}-${msgSeq}`
}

function buildWelcome(): ChatMessage[] {
  const name = props.companyName || '该企业'
  return [
    {
      id: uid(),
      role: 'assistant',
      content: `你好，我是 **${name}** 的知识助手，你可以问我企业概述、主营业务、产品、合作案例或荣誉资质等问题。`,
    },
  ]
}

function resetConversation() {
  abortController?.abort()
  abortController = null
  sending.value = false
  sessionId.value = ''
  draft.value = ''
  messages.value = buildWelcome()
}

async function scrollToBottom() {
  await nextTick()
  const el = listRef.value
  if (el) el.scrollTop = el.scrollHeight
}

function autoResize() {
  const el = inputRef.value
  if (!el) return

  // 先清掉高度，让 scrollHeight 反映真实内容高度
  el.style.height = '0px'
  const contentHeight = el.scrollHeight
  const next = Math.min(Math.max(contentHeight, INPUT_LINE_HEIGHT), INPUT_MAX_HEIGHT)
  el.style.height = `${next}px`
  el.style.overflowY = contentHeight > INPUT_MAX_HEIGHT ? 'auto' : 'hidden'
}

function onInputKeydown(ev: KeyboardEvent) {
  if (ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault()
    sendMessage()
  }
}

async function sendMessage(preset?: string) {
  const text = (preset ?? draft.value).trim()
  if (!text || sending.value) return

  draft.value = ''
  nextTick(() => {
    autoResize()
  })

  messages.value.push({
    id: uid(),
    role: 'user',
    content: text,
  })

  const assistantId = uid()
  messages.value.push({
    id: assistantId,
    role: 'assistant',
    content: '',
    streaming: true,
  })

  sending.value = true
  await scrollToBottom()

  abortController?.abort()
  abortController = new AbortController()

  const assistant = () => messages.value.find((m) => m.id === assistantId)

  try {
    await streamNodeChat(
      {
        message: text,
        node_id: props.nodeId ?? undefined,
        node_type: props.nodeType,
        node_knowledge_base: props.nodeKnowledgeBase || undefined,
        session_id: sessionId.value || undefined,
      },
      {
        onSession(id) {
          sessionId.value = id
        },
        onToken(token) {
          const msg = assistant()
          if (!msg) return
          msg.content += token
          scrollToBottom()
        },
        onDone(id) {
          if (id) sessionId.value = id
          const msg = assistant()
          if (msg) {
            msg.streaming = false
            if (!msg.content.trim()) {
              msg.content = '暂未获取到有效回复，请稍后重试。'
            }
          }
        },
        onError(error) {
          const msg = assistant()
          if (msg) {
            msg.streaming = false
            msg.error = error
            if (!msg.content.trim()) {
              msg.content = '回复失败'
            }
          }
        },
      },
      abortController.signal,
    )
  } catch (err) {
    if (!abortController?.signal.aborted) {
      const msg = assistant()
      if (msg) {
        msg.streaming = false
        msg.error = err instanceof Error ? err.message : '发送失败'
        if (!msg.content.trim()) msg.content = '回复失败'
      }
    }
  } finally {
    const msg = assistant()
    if (msg) msg.streaming = false
    sending.value = false
    await scrollToBottom()
    inputRef.value?.focus()
  }
}

watch(draft, async () => {
  await nextTick()
  autoResize()
})

watch(
  () => props.visible,
  async (visible) => {
    unbindScrollIsolation()
    unbindVisualViewport()
    if (visible) {
      holdPageScroll()
      resetConversation()
      await nextTick()
      bindVisualViewport()
      bindScrollIsolation()
      autoResize()
      inputRef.value?.focus()
      scrollToBottom()
    } else {
      releasePageScroll()
      abortController?.abort()
      abortController = null
      sending.value = false
    }
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  unbindScrollIsolation()
  unbindVisualViewport()
  releasePageScroll()
  abortController?.abort()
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

.kg-chat__panel {
  display: flex;
  flex-direction: column;
  width: min(1005px, 100%);
  height: min(716px, calc(100vh - 80px));
  border-radius: 24px;
  background: #212121;
  border: 1px solid rgba(235, 235, 235, 0.15);
  box-shadow: 0 0 60px 0 rgba(255, 255, 255, 0.12);
  overflow: hidden;
  overscroll-behavior: contain;
  pointer-events: auto;
}

.kg-chat__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 64px;
  flex-shrink: 0;
  padding: 14px 24px;
}

.kg-chat__title {
  margin: 0;
  min-width: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  color: #ebebeb;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.kg-chat__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;

  img {
    width: 26px;
    height: 26px;
    display: block;
  }

  &:hover {
    opacity: 0.85;
  }
}

.kg-chat__messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.22) transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.22);
  }
}

.kg-chat__row {
  display: flex;
  align-items: flex-start;
  gap: 8px;

  &--assistant {
    padding-right: 40px;
  }

  &--user {
    justify-content: flex-end;
    padding-left: 40px;
  }
}

.kg-chat__avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 1.6px 9.6px rgba(29, 31, 35, 0.08);
  background: linear-gradient(
    194deg,
    rgba(0, 255, 225, 0.15) 0%,
    rgba(129, 128, 252, 0.15) 88%
  );

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.kg-chat__bubble {
  max-width: 933px;
  padding: 8px 12px;
  border-radius: 12px;

  &--assistant {
    background: #323232;
  }

  &--user {
    background: #8246fa;
  }

  :deep(.md-stream) {
    font-size: 16px;
    line-height: 1.5;
    color: #ebebeb;

    strong {
      font-weight: 500;
      color: #ebebeb;
    }

    p {
      margin: 0 0 0.6em;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.kg-chat__user-text {
  margin: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  color: #ebebeb;
  white-space: pre-wrap;
  word-break: break-word;
}

.kg-chat__error {
  margin: 8px 0 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  line-height: 18px;
  color: #ff8f9f;
}

.kg-chat__typing {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 22px;
  padding: 2px 0;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: rgba(235, 235, 235, 0.75);
    animation: kg-chat-typing 1.2s ease-in-out infinite;

    &:nth-child(2) {
      animation-delay: 0.15s;
    }

    &:nth-child(3) {
      animation-delay: 0.3s;
    }
  }
}

@keyframes kg-chat-typing {
  0%,
  80%,
  100% {
    opacity: 0.25;
    transform: translateY(0);
  }
  40% {
    opacity: 1;
    transform: translateY(-2px);
  }
}

.kg-chat__bottom {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 16px 12px;
}

.kg-chat__quick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.kg-chat__chip {
  padding: 8px 12px;
  border: none;
  border-radius: 12px;
  background: #323232;
  color: #ebebeb;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover:not(:disabled) {
    opacity: 0.88;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.kg-chat__input-shell {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-shrink: 0;
  min-height: 64px;
  padding: 12px 16px;
  border-radius: 12px;
  background: #222528;
  border: 0.5px solid #505050;
  box-shadow: 0 8px 32px rgba(22, 93, 255, 0.12);

  /* 有文字后：文字在上，按钮单独占下一行 */
  &.has-text {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;

    .kg-chat__input {
      flex: none;
      width: 100%;
    }
  }

  &:not(.has-text) {
    .kg-chat__input {
      flex: 1;
      min-width: 0;
    }
  }
}

.kg-chat__input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 22px;
  min-height: 22px;
  max-height: 88px; /* 4 行：22px * 4 */
  resize: none;
  border: none;
  outline: none;
  background: transparent;
  color: #ebebeb;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 22px;
  overflow-x: hidden;
  overflow-y: hidden;
  /* 超过 4 行时隐藏滚动条宽度 */
  scrollbar-width: none;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
  }

  &::placeholder {
    color: rgba(235, 235, 235, 0.35);
  }

  &:disabled {
    cursor: not-allowed;
  }
}

.kg-chat__input-actions {
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
  align-items: center;
}

.kg-chat__send {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #3e2492;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    opacity 0.2s ease,
    transform 0.15s ease,
    background 0.2s ease;

  &.is-active {
    background: #8246fa;
  }

  &:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  &:disabled {
    cursor: not-allowed;
  }
}

.kg-chat-enter-active,
.kg-chat-leave-active {
  transition: opacity 0.25s ease;

  .kg-chat__panel {
    transition:
      transform 0.25s ease,
      opacity 0.25s ease;
  }
}

.kg-chat-enter-from,
.kg-chat-leave-to {
  opacity: 0;

  .kg-chat__panel {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
}

@include mobile {
  .kg-chat {
    padding: 0;
    /* JS 会用 visualViewport 覆盖 height/top；此处作兜底 */
    height: 100vh;
    height: 100dvh;
    height: var(--kg-vvh, 100dvh);
  }

  .kg-chat__panel {
    width: 100%;
    height: 100%;
    max-height: 100%;
    border-radius: 0;
    /* 顶部刘海 / 底部 Home Indicator */
    padding-top: env(safe-area-inset-top, 0px);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    box-sizing: border-box;
  }

  .kg-chat__bottom {
    /* 再留一点间距，避免贴死安全区 */
    padding-bottom: 16px;
  }

  .kg-chat__input-shell {
    min-height: 64px;
  }

  .kg-chat__row--assistant,
  .kg-chat__row--user {
    padding-left: 0;
    padding-right: 0;
  }

  .kg-chat__quick {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .kg-chat__chip {
    flex-shrink: 0;
  }
}
</style>
