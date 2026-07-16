<template>
  <div
    ref="rootRef"
    class="kg-chat-panel"
    :class="`kg-chat-panel--${variant}`"
    role="dialog"
    aria-modal="true"
    :aria-label="displayTitle"
  >
    <header class="kg-chat-panel__header">
      <h3 class="kg-chat-panel__title">{{ displayTitle }}</h3>
      <button
        type="button"
        class="kg-chat-panel__close"
        aria-label="关闭对话"
        @click.stop="emit('close')"
      >
        <img :src="iconClose" alt="" />
      </button>
    </header>

    <div ref="listRef" class="kg-chat-panel__messages">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="kg-chat-panel__row"
        :class="`kg-chat-panel__row--${msg.role}`"
      >
        <div v-if="msg.role === 'assistant'" class="kg-chat-panel__avatar" aria-hidden="true">
          <img :src="assistantAvatar" alt="" />
        </div>

        <div class="kg-chat-panel__bubble" :class="`kg-chat-panel__bubble--${msg.role}`">
          <div
            v-if="msg.role === 'assistant' && msg.streaming && !msg.content.trim()"
            class="kg-chat-panel__typing"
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
          <p v-else class="kg-chat-panel__user-text">{{ msg.content }}</p>
          <p v-if="msg.error" class="kg-chat-panel__error">{{ msg.error }}</p>
          <div
            v-if="msg.role === 'assistant' && msg.earn && !msg.streaming"
            class="kg-chat-panel__earn"
          >
            <span class="kg-chat-panel__earn-icon" aria-hidden="true">💰</span>
            <span class="kg-chat-panel__earn-text">
              {{ formatEarnPrice(msg.earn.deal_price) }}元/吨 · 收益{{
                formatEarnMoney(msg.earn.money)
              }}元 · 利润率{{ formatEarnRatio(msg.earn.ratio) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="kg-chat-panel__bottom">
      <div v-if="resolvedQuickActions.length" class="kg-chat-panel__quick">
        <button
          v-for="item in resolvedQuickActions"
          :key="item"
          type="button"
          class="kg-chat-panel__chip"
          :disabled="sending"
          @click="sendMessage(item)"
        >
          {{ item }}
        </button>
      </div>

      <div class="kg-chat-panel__input-shell" :class="{ 'has-text': !!draft.trim() }">
        <textarea
          ref="inputRef"
          v-model="draft"
          class="kg-chat-panel__input"
          rows="1"
          :placeholder="placeholder"
          :disabled="sending"
          @keydown="onInputKeydown"
          @input="autoResize"
          @focus="onInputFocus"
        />
        <div class="kg-chat-panel__input-actions">
          <button
            type="button"
            class="kg-chat-panel__send"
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
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import MarkdownStream from '../common/MarkdownStream.vue'
import {
  streamChat,
  postBargainChat,
  type BargainEarn,
} from '../../api/knowledgeGraph'
import iconClose from '@/assets/images/kg-chat/close.svg'
import assistantAvatar from '@/assets/images/kg-chat/assistant-avatar.png'

type ChatRole = 'user' | 'assistant'

interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  streaming?: boolean
  error?: string
  /** 卖方谈判收益，仅 bargain 模式有值时展示状态条 */
  earn?: BargainEarn | null
}

const DEFAULT_QUICK_ACTIONS = [
  '请介绍下这家企业的基本情况',
  '主营业务有哪些特色',
  '企业所属细分赛道',
  '主营产品有哪些',
]

const props = withDefaults(
  defineProps<{
    companyName?: string
    region?: string
    nodeId?: string | number | null
    nodeType?: string
    nodeKnowledgeBase?: string
    /** dialog：桌面弹层内；page：H5 独立页 */
    variant?: 'dialog' | 'page'
    /** SSE 接口路径，默认企业知识库问答（chatMode=sse 时生效） */
    apiPath?: string
    /** sse：流式；bargain：卖方谈判 POST /waic/api/bargin/chat */
    chatMode?: 'sse' | 'bargain'
    /** 自定义标题，默认取 companyName */
    title?: string
    /** 自定义欢迎语（支持 markdown） */
    welcome?: string
    /** 快捷问题，传空数组可隐藏 */
    quickActions?: string[]
    placeholder?: string
  }>(),
  {
    companyName: '',
    region: '',
    nodeId: null,
    nodeType: 'company',
    nodeKnowledgeBase: '',
    variant: 'dialog',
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

const displayTitle = computed(() => props.title || props.companyName || '企业知识问答')

const resolvedQuickActions = computed(() =>
  props.quickActions === undefined ? DEFAULT_QUICK_ACTIONS : props.quickActions,
)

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
const INPUT_MAX_HEIGHT = INPUT_LINE_HEIGHT * 4
const isPage = computed(() => props.variant === 'page')

function uid() {
  msgSeq += 1
  return `m-${Date.now()}-${msgSeq}`
}

function formatEarnPrice(value: number) {
  if (!Number.isFinite(value)) return '0'
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

function formatEarnMoney(value: number) {
  if (!Number.isFinite(value)) return '0'
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

/** ratio 为小数（如 0.0523 → 5.23%） */
function formatEarnRatio(value: number) {
  if (!Number.isFinite(value)) return '0.00%'
  return `${(value * 100).toFixed(2)}%`
}

function buildWelcome(): ChatMessage[] {
  const content =
    props.welcome ||
    `你好，我是 **${props.companyName || '该企业'}** 的知识助手，你可以问我企业概述、主营业务、产品、合作案例或荣誉资质等问题。`
  return [
    {
      id: uid(),
      role: 'assistant',
      content,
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

function getPageScroller(): HTMLElement | null {
  return rootRef.value?.closest('.kg-chat-page') as HTMLElement | null
}

async function scrollToBottom() {
  await nextTick()
  if (isPage.value) {
    const scroller = getPageScroller()
    if (scroller) {
      scroller.scrollTop = scroller.scrollHeight
    }
    // 键盘唤起时尽量把输入框滚进可视区
    inputRef.value?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    return
  }
  const el = listRef.value
  if (el) el.scrollTop = el.scrollHeight
}

function onInputFocus() {
  if (!isPage.value) return
  window.setTimeout(() => {
    inputRef.value?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, 80)
}

function autoResize() {
  const el = inputRef.value
  if (!el) return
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
    if (props.chatMode === 'bargain') {
      const data = await postBargainChat({ message: text }, abortController.signal)
      const msg = assistant()
      if (msg) {
        msg.content = data.reply || '暂未获取到有效回复，请稍后重试。'
        msg.earn = data.earn
        msg.streaming = false
      }
    } else {
      await streamChat(
        props.apiPath,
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
    }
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
    if (!isPage.value) {
      inputRef.value?.focus()
    }
  }
}

watch(draft, async () => {
  await nextTick()
  autoResize()
})

onMounted(async () => {
  resetConversation()
  await nextTick()
  autoResize()
  // H5 独立页不自动 focus，避免一进页就弹键盘导致布局错乱
  if (!isPage.value) {
    inputRef.value?.focus()
  }
  scrollToBottom()
})

onBeforeUnmount(() => {
  abortController?.abort()
})

defineExpose({
  scrollToBottom,
})
</script>

<style scoped lang="scss">
.kg-chat-panel {
  display: flex;
  flex-direction: column;
  background: #03060f;
  overflow: hidden;
  overscroll-behavior: contain;
  pointer-events: auto;
  box-sizing: border-box;

  &--dialog {
    width: min(1005px, 100%);
    height: min(716px, calc(100vh - 80px));
    border-radius: 24px;
    border: 1px solid rgba(235, 235, 235, 0.15);
    box-shadow: 0 0 60px 0 rgba(255, 255, 255, 0.12);
  }

  /* H5：整页自然文档流，输入区不吸底；短内容时撑满一屏，长内容随页面增高滚动 */
  &--page {
    width: 100%;
    height: auto;
    min-height: 100%;
    border-radius: 0;
    border: none;
    box-shadow: none;
    overflow: visible;

    .kg-chat-panel__header {
      position: sticky;
      top: 0;
      z-index: 2;
      background: #212121;
    }

    .kg-chat-panel__messages {
      flex: 1 0 auto;
      min-height: 0;
      overflow: visible;
    }

    .kg-chat-panel__bottom {
      flex-shrink: 0;
      margin-top: auto;
      padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
    }

    .kg-chat-panel__row--assistant,
    .kg-chat-panel__row--user {
      padding-left: 0;
      padding-right: 0;
    }

    .kg-chat-panel__quick {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    .kg-chat-panel__chip {
      flex-shrink: 0;
    }
  }
}

.kg-chat-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 64px;
  flex-shrink: 0;
  padding: 14px 24px;
}

.kg-chat-panel__title {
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

.kg-chat-panel__close {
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

.kg-chat-panel__messages {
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

.kg-chat-panel__row {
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

.kg-chat-panel__avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 1.6px 9.6px rgba(29, 31, 35, 0.08);
  background: linear-gradient(194deg, rgba(0, 255, 225, 0.15) 0%, rgba(129, 128, 252, 0.15) 88%);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.kg-chat-panel__bubble {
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

.kg-chat-panel__user-text {
  margin: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  color: #ebebeb;
  white-space: pre-wrap;
  word-break: break-word;
}

.kg-chat-panel__error {
  margin: 8px 0 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  line-height: 18px;
  color: #ff8f9f;
}

.kg-chat-panel__earn {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.kg-chat-panel__earn-icon {
  flex-shrink: 0;
  font-size: 14px;
  line-height: 18px;
}

.kg-chat-panel__earn-text {
  flex: 1;
  min-width: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  color: #9a9a9a;
  word-break: break-word;
}

@include mobile {
  .kg-chat-panel__earn {
    gap: 4px;
    margin-top: 8px;
    padding-top: 8px;
  }

  .kg-chat-panel__earn-icon {
    font-size: 13px;
    line-height: 17px;
  }

  .kg-chat-panel__earn-text {
    font-size: 11px;
    line-height: 17px;
  }
}

.kg-chat-panel__typing {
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

.kg-chat-panel__bottom {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 16px 12px;
}

.kg-chat-panel__quick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.kg-chat-panel__chip {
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

.kg-chat-panel__input-shell {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-shrink: 0;
  min-height: 64px;
  padding: 12px 16px;
  border-radius: 20px;
  background: #222528;
  box-shadow: 0 8px 32px rgba(22, 93, 255, 0.12);

  &.has-text {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;

    .kg-chat-panel__input {
      flex: none;
      width: 100%;
    }
  }

  &:not(.has-text) {
    .kg-chat-panel__input {
      flex: 1;
      min-width: 0;
    }
  }
}

.kg-chat-panel__input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 22px;
  min-height: 22px;
  max-height: 88px;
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

.kg-chat-panel__input-actions {
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
  align-items: center;
}

.kg-chat-panel__send {
  width: 32px;
  height: 32px;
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

@include mobile {
  .kg-chat-panel--dialog {
    .kg-chat-panel__row--assistant,
    .kg-chat-panel__row--user {
      padding-left: 0;
      padding-right: 0;
    }

    .kg-chat-panel__quick {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    .kg-chat-panel__chip {
      flex-shrink: 0;
    }
  }
}
</style>
