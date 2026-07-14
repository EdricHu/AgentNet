<template>
  <Teleport to="body">
    <Transition name="kg-drawer">
      <div
        v-if="visible"
        ref="rootRef"
        class="kg-drawer"
        @click.stop
        @pointerdown.stop
        @pointerup.stop
        @mousedown.stop
        @mouseup.stop
        @touchstart.stop
        @touchend.stop
      >
        <button
          type="button"
          class="kg-drawer__close"
          aria-label="关闭"
          @click.stop="emit('close')"
        >
          <img :src="iconClose" alt="" />
        </button>

        <div ref="bodyRef" class="kg-drawer__body">
          <div v-if="loading" class="kg-drawer__state">加载企业知识库…</div>
          <div v-else-if="error" class="kg-drawer__state kg-drawer__state--error">{{ error }}</div>

          <template v-else-if="knowledge">
            <div class="kg-drawer__hero">
              <div class="kg-drawer__logo">
                <img v-if="node?.logoUrl" :src="node?.logoUrl" alt="" class="kg-drawer__logo-img" />
                <span v-else class="kg-drawer__logo-fallback">{{ logoFallback }}</span>
              </div>
              <div class="kg-drawer__hero-text">
                <h3 class="kg-drawer__name">{{ knowledge.name }}</h3>
                <p class="kg-drawer__region">{{ knowledge.region || '—' }}</p>
              </div>

              <div class="kg-drawer__cards">
                <section class="kg-drawer__card">
                  <h4 class="kg-drawer__card-title">企业概述</h4>
                  <p class="kg-drawer__card-text">{{ knowledge.general_strength || '—' }}</p>
                </section>
                <section class="kg-drawer__card">
                  <h4 class="kg-drawer__card-title">企业特色</h4>
                  <p class="kg-drawer__card-text">{{ knowledge.main_business || '—' }}</p>
                </section>
                <section class="kg-drawer__card">
                  <h4 class="kg-drawer__card-title">企业愿景</h4>
                  <p class="kg-drawer__card-text">{{ knowledge.corporate_vision || '—' }}</p>
                </section>
              </div>
            </div>

            <div
              v-if="
                knowledge.product_list.length ||
                knowledge.cooperation_case_list.length ||
                knowledge.honor_cert_list.length
              "
              class="kg-drawer__blocks"
            >
              <section v-if="knowledge.product_list.length" class="kg-drawer__block">
                <h4 class="kg-drawer__block-title">主打产品</h4>
                <div class="kg-drawer__list">
                  <div
                    v-for="(item, idx) in visibleProducts"
                    :key="`p-${idx}`"
                    class="kg-drawer__row"
                    :class="{ 'kg-drawer__row--center': !item.product_desc }"
                  >
                    <div class="kg-drawer__row-icon kg-drawer__row-icon--product">
                      <img :src="iconProduct" alt="" />
                    </div>
                    <div class="kg-drawer__row-main">
                      <div class="kg-drawer__row-title">{{ item.product_name }}</div>
                      <p v-if="item.product_desc" class="kg-drawer__row-desc">
                        {{ item.product_desc }}
                      </p>
                    </div>
                  </div>
                  <button
                    v-if="knowledge.product_list.length > COLLAPSED_COUNT"
                    type="button"
                    class="kg-drawer__more"
                    @click="productsExpanded = !productsExpanded"
                  >
                    <span>{{ productsExpanded ? '收起' : '查看更多' }}</span>
                    <img :src="productsExpanded ? iconUp : iconDown" alt="" />
                  </button>
                </div>
              </section>

              <section v-if="knowledge.cooperation_case_list.length" class="kg-drawer__block">
                <h4 class="kg-drawer__block-title">合作案例</h4>
                <div class="kg-drawer__list">
                  <div
                    v-for="(item, idx) in visibleCases"
                    :key="`c-${idx}`"
                    class="kg-drawer__row"
                    :class="{ 'kg-drawer__row--center': !item.cooperation_case_desc }"
                  >
                    <div class="kg-drawer__row-icon kg-drawer__row-icon--case">
                      <img :src="iconCase" alt="" />
                    </div>
                    <div class="kg-drawer__row-main">
                      <div class="kg-drawer__row-title">{{ item.cooperation_case_name }}</div>
                      <p v-if="item.cooperation_case_desc" class="kg-drawer__row-desc">
                        {{ item.cooperation_case_desc }}
                      </p>
                    </div>
                  </div>
                  <button
                    v-if="knowledge.cooperation_case_list.length > COLLAPSED_COUNT"
                    type="button"
                    class="kg-drawer__more"
                    @click="casesExpanded = !casesExpanded"
                  >
                    <span>{{ casesExpanded ? '收起' : '查看更多' }}</span>
                    <img :src="casesExpanded ? iconUp : iconDown" alt="" />
                  </button>
                </div>
              </section>

              <section v-if="knowledge.honor_cert_list.length" class="kg-drawer__block">
                <h4 class="kg-drawer__block-title">荣誉</h4>
                <div class="kg-drawer__list">
                  <div
                    v-for="(item, idx) in visibleHonors"
                    :key="`h-${idx}`"
                    class="kg-drawer__row kg-drawer__row--center"
                  >
                    <div class="kg-drawer__row-icon kg-drawer__row-icon--honor">
                      <img :src="iconHonor" alt="" />
                    </div>
                    <div class="kg-drawer__row-main">
                      <div class="kg-drawer__row-title">{{ item.honor_cert_name }}</div>
                    </div>
                  </div>
                  <button
                    v-if="knowledge.honor_cert_list.length > COLLAPSED_COUNT"
                    type="button"
                    class="kg-drawer__more"
                    @click="honorsExpanded = !honorsExpanded"
                  >
                    <span>{{ honorsExpanded ? '收起' : '查看更多' }}</span>
                    <img :src="honorsExpanded ? iconUp : iconDown" alt="" />
                  </button>
                </div>
              </section>
            </div>
          </template>
        </div>

        <button
          type="button"
          class="kg-drawer__chat-btn"
          :disabled="!knowledge || loading"
          @click="openChat"
        >
          立即对话
        </button>
      </div>
    </Transition>
  </Teleport>

  <KgChatDialog
    :visible="chatVisible"
    :company-name="knowledge?.name || node?.company || ''"
    :region="knowledge?.region || ''"
    :node-id="knowledge?.id ?? node?.dbId ?? null"
    node-type="company"
    @close="chatVisible = false"
  />
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick, onBeforeUnmount, onActivated, onDeactivated } from 'vue'
import { useRouter } from 'vue-router'
import type { KnowledgeGraphNode } from '../../config/agents'
import { getNodeKnowledge, type NodeKnowledge } from '../../api/knowledgeGraph'
import { lockPageScroll, unlockPageScroll } from '../../utils/pageScrollLock'
import KgChatDialog from './KgChatDialog.vue'
import iconClose from '@/assets/images/kg-drawer/close.svg'
import iconProduct from '@/assets/images/kg-drawer/icon-product.svg'
import iconCase from '@/assets/images/kg-drawer/icon-case.svg'
import iconHonor from '@/assets/images/kg-drawer/icon-honor.svg'
import iconDown from '@/assets/images/kg-drawer/icon-down.svg'
import iconUp from '@/assets/images/kg-drawer/icon-up.svg'

const MOBILE_BREAKPOINT = 768
const COLLAPSED_COUNT = 3

const router = useRouter()

const props = defineProps<{
  node: KnowledgeGraphNode | null
}>()

const emit = defineEmits<{
  close: []
}>()

const rootRef = ref<HTMLDivElement>()
const bodyRef = ref<HTMLDivElement>()
const knowledge = ref<NodeKnowledge | null>(null)
const loading = ref(false)
const error = ref('')
const chatVisible = ref(false)
const productsExpanded = ref(false)
const casesExpanded = ref(false)
const honorsExpanded = ref(false)
/** keep-alive 停用时 Teleport 内容仍在 body，需手动隐藏，避免盖住 H5 对话页 */
const pageActive = ref(true)
let fetchSeq = 0

const visible = computed(() => !!props.node && pageActive.value)

function openChat() {
  const id = knowledge.value?.id ?? props.node?.dbId ?? null
  if (id == null) return

  const query = {
    nodeId: String(id),
    name: knowledge.value?.name || props.node?.company || '',
    region: knowledge.value?.region || '',
    nodeType: 'company',
  }

  if (window.innerWidth <= MOBILE_BREAKPOINT) {
    router.push({ name: 'KgChat', query })
    return
  }

  chatVisible.value = true
}

const logoFallback = computed(() => {
  const text = knowledge.value?.name || props.node?.company || props.node?.logoLabel || ''
  return text.slice(0, 1)
})

const visibleProducts = computed(() => {
  const list = knowledge.value?.product_list || []
  return productsExpanded.value ? list : list.slice(0, COLLAPSED_COUNT)
})

const visibleCases = computed(() => {
  const list = knowledge.value?.cooperation_case_list || []
  return casesExpanded.value ? list : list.slice(0, COLLAPSED_COUNT)
})

const visibleHonors = computed(() => {
  const list = knowledge.value?.honor_cert_list || []
  return honorsExpanded.value ? list : list.slice(0, COLLAPSED_COUNT)
})

async function fetchKnowledge(node: KnowledgeGraphNode) {
  const seq = ++fetchSeq
  loading.value = true
  error.value = ''
  knowledge.value = null
  chatVisible.value = false
  productsExpanded.value = false
  casesExpanded.value = false
  honorsExpanded.value = false

  try {
    const data = await getNodeKnowledge(node.dbId ?? node.id)
    if (seq !== fetchSeq) return
    knowledge.value = data
  } catch (e) {
    if (seq !== fetchSeq) return
    error.value = e instanceof Error ? e.message : '加载失败，请稍后重试'
  } finally {
    if (seq === fetchSeq) loading.value = false
  }
}

function onWheel(ev: WheelEvent) {
  ev.stopPropagation()
  const el = bodyRef.value
  if (!el) {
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

function bindScrollLock() {
  rootRef.value?.addEventListener('wheel', onWheel, { passive: false })
  rootRef.value?.addEventListener('touchmove', onTouchMove, { passive: false })
}

function unbindScrollLock() {
  rootRef.value?.removeEventListener('wheel', onWheel)
  rootRef.value?.removeEventListener('touchmove', onTouchMove)
}

/** 本抽屉是否已持有一次页面滚动锁（节点切换时不要重复 lock） */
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

watch(
  () => props.node,
  (node) => {
    if (!node) {
      knowledge.value = null
      error.value = ''
      loading.value = false
      chatVisible.value = false
      return
    }
    fetchKnowledge(node)
  },
)

watch(
  visible,
  async (show) => {
    unbindScrollLock()
    if (!show) {
      releasePageScroll()
      chatVisible.value = false
      return
    }
    holdPageScroll()
    await nextTick()
    bindScrollLock()
  },
  { flush: 'post' },
)

onActivated(() => {
  pageActive.value = true
})

onDeactivated(() => {
  pageActive.value = false
  chatVisible.value = false
})

onBeforeUnmount(() => {
  unbindScrollLock()
  releasePageScroll()
})
</script>

<style scoped lang="scss">
.kg-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  width: 480px;
  max-width: 100vw;
  background: #03060f;
  border: 1px solid rgba(235, 235, 235, 0.15);
  border-right: none;
  box-shadow: 0 0 60px 0 rgba(255, 255, 255, 0.12);
  pointer-events: auto;
  overscroll-behavior: contain;
  touch-action: manipulation;
  /* 贴齐视口右边缘，盖住页面滚动条位置 */
  margin-right: 0;
  transform: translateZ(0);

  @include mobile {
    width: 100%;
    border-radius: 0;
    border-right: 1px solid rgba(235, 235, 235, 0.15);
    border-bottom: none;
    top: 0;
    height: auto;
  }
}

.kg-drawer__close {
  position: absolute;
  top: 13px;
  right: 13px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;

  img {
    width: 32px;
    height: 32px;
    display: block;
  }

  &:hover {
    opacity: 0.85;
  }
}

.kg-drawer__body {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  /* 右侧少留一点，让滚动条贴抽屉右边缘；底部给悬浮按钮留空 */
  padding: 32px 8px 96px 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.35) transparent;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.35);
  }

  .kg-drawer__hero,
  .kg-drawer__blocks,
  .kg-drawer__state {
    padding-right: 16px;
  }
}

.kg-drawer__state {
  padding: 120px 24px;
  text-align: center;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  line-height: 22px;
  color: rgba(235, 235, 235, 0.6);

  &--error {
    color: #ff8f9f;
  }
}

.kg-drawer__hero,
.kg-drawer__blocks,
.kg-drawer__cards,
.kg-drawer__block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kg-drawer__hero {
  gap: 16px;
  align-items: center;
}

.kg-drawer__logo {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.kg-drawer__logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.kg-drawer__logo-fallback {
  font-family: 'PingFang SC', sans-serif;
  font-size: 28px;
  font-weight: 600;
  color: #ebebeb;
}

.kg-drawer__hero-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.kg-drawer__name {
  margin: 0;
  width: 100%;
  font-family: 'PingFang SC', sans-serif;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.4;
  color: #ebebeb;
  text-align: center;
}

.kg-drawer__region {
  margin: 0;
  width: 100%;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  color: #ebebeb;
  opacity: 0.7;
  text-align: center;
}

.kg-drawer__cards {
  width: 100%;
  gap: 12px;
}

.kg-drawer__card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-radius: 16px;
  background: #18191e;
}

.kg-drawer__card-title {
  margin: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  color: #ebebeb;
}

.kg-drawer__card-text {
  margin: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  color: #ebebeb;
  white-space: pre-wrap;
  word-break: break-word;
}

.kg-drawer__blocks {
  width: 100%;
  gap: 12px;
}

.kg-drawer__block-title {
  margin: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  color: #ebebeb;
}

.kg-drawer__list {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: #18191e;
  overflow: hidden;
}

.kg-drawer__row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;

  /* 分割线左右留间隔 */
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 0;
    height: 0.5px;
    background: #505050;
  }

  &--center {
    align-items: center;

    .kg-drawer__row-main {
      justify-content: center;
    }
  }
}

.kg-drawer__row-icon {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    display: block;
  }

  &--product {
    background: #004144;
  }

  &--case {
    background: #60273d;
  }

  &--honor {
    background: #612b00;
  }
}

.kg-drawer__row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.kg-drawer__row-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  color: #ebebeb;
}

.kg-drawer__row-desc {
  margin: 0;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  color: #a6a6a6;
  white-space: pre-wrap;
  word-break: break-word;
}

.kg-drawer__more {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 100%;
  padding: 12px;
  border: none;
  background: transparent;
  color: #ebebeb;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  cursor: pointer;

  img {
    width: 12px;
    height: 12px;
  }

  &:hover {
    opacity: 0.85;
  }
}

.kg-drawer__empty {
  margin: 0;
  padding: 12px;
  border-radius: 16px;
  background: #18191e;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  line-height: 22px;
  color: rgba(235, 235, 235, 0.45);
}

.kg-drawer__chat-btn {
  position: absolute;
  left: 50%;
  bottom: 28px;
  z-index: 3;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 156px;
  height: 48px;
  padding: 13px 46px;
  border-radius: 99px;
  border: 1px solid #b67cfd;
  background: linear-gradient(180deg, rgba(111, 44, 192, 1) 0%, rgba(181, 96, 237, 1) 100%);
  color: #fff;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  transition:
    transform 0.2s ease,
    opacity 0.2s ease,
    box-shadow 0.2s ease;

  &:hover:not(:disabled) {
    transform: translateX(-50%) translateY(-1px);
    box-shadow: 0 10px 28px rgba(111, 44, 192, 0.35);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.kg-drawer-enter-active,
.kg-drawer-leave-active {
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.kg-drawer-enter-from,
.kg-drawer-leave-to {
  transform: translateX(100%);
}

@include mobile {
  .kg-drawer-enter-from,
  .kg-drawer-leave-to {
    transform: translateY(100%);
  }
}
</style>
