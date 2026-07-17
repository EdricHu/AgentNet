<template>
  <section id="scenes" class="scene-section">
    <div class="section-container">
      <!-- 顶部标签：渐变边框 + 渐变文字 -->
      <div class="section-badge">
        <img :src="sceneBadgeIcon" alt="" class="badge-icon" />
        <span class="badge-text">落地场景</span>
      </div>

      <h2 class="section-title">不止一面，方方面面</h2>

      <div class="scenes-list">
        <div
          v-for="(scene, index) in scenes"
          :key="index"
          class="scene-card"
          :class="{ 'scene-card--with-cta': !!scene.cta }"
        >
          <!-- 卡片底部渐变光晕 -->
          <div class="card-bottom-glow"></div>
          <div class="card-bottom-line"></div>

          <!-- 左上角场景图标 -->
          <div class="scene-icon-wrapper">
            <img :src="scene.icon" :alt="scene.title" class="scene-icon" />
          </div>

          <!-- 卡片内容区 -->
          <div class="scene-inner">
            <h3 class="scene-name">{{ scene.title }}</h3>

            <div class="scene-flow">
              <!-- 意图列 -->
              <div class="flow-col flow-left">
                <div class="flow-header">
                  <img :src="iconTask" alt="" class="flow-badge-icon" />
                  <span class="flow-label">意图</span>
                </div>
                <p class="flow-text intent">{{ scene.intent }}</p>
              </div>

              <!-- 中间虚线分隔：SVG 叠加 -->
              <div class="flow-divider">
                <img :src="cairdLine" alt="" class="divider-line" />
                <img :src="flowingGlow" alt="" class="divider-glow" />
              </div>

              <!-- 响应列 -->
              <div class="flow-col flow-right">
                <div class="flow-header">
                  <img :src="iconPublish" alt="" class="flow-badge-icon" />
                  <span class="flow-label">响应</span>
                </div>
                <p class="flow-text response">{{ scene.response }}</p>
              </div>
            </div>

            <div v-if="scene.cta" class="scene-cta">
              <div class="scene-cta__main">
                <span v-if="scene.cta.title" class="scene-cta__title">{{ scene.cta.title }}</span>
                <p class="scene-cta__text">{{ scene.cta.text }}</p>
              </div>
              <button type="button" class="scene-cta__btn" @click="onSceneCta(scene)">
                <span>{{ scene.cta.btnText }}</span>
                <svg
                  class="scene-cta__arrow"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 8h9M8.5 4l4 4-4 4"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <KgChatDialog
      :visible="tradeChatVisible"
      title="螺纹钢卖家经纪人"
      company-name="螺纹钢卖家经纪人"
      chat-mode="bargain"
      :welcome="TRADE_WELCOME"
      :quick-actions="TRADE_QUICK_ACTIONS"
      placeholder="问问卖家经纪人"
      @close="tradeChatVisible = false"
    />
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import sceneBadgeIcon from '@/assets/images/scene-badge-icon.svg'
import iconTask from '@/assets/images/icon-task.svg'
import iconPublish from '@/assets/images/icon-publish.svg'
import sceneIcon1 from '@/assets/images/scene-icon-1.png'
import sceneIcon2 from '@/assets/images/scene-icon-2.png'
import sceneIcon3 from '@/assets/images/scene-icon-3.png'
import sceneIcon4 from '@/assets/images/scene-icon-4.png'
import cairdLine from '@/assets/images/caird-line.svg'
import flowingGlow from '@/assets/images/flowing.svg'
import { isMobileClient, navigateTo } from '@/utils/navigate'
import {
  consumePendingTradeChat,
  setPendingTradeChat,
} from '@/utils/pendingTradeChat'
import { useUserStore } from '@/store/user'
import KgChatDialog from '../sphere/KgChatDialog.vue'

type SceneCta = {
  title?: string
  text: string
  action: 'broker' | 'trade-chat',
  btnText: string
}

const TRADE_WELCOME =
  '你好，我是 **螺纹钢卖家经纪人**。你可以和我谈价格、付款方式、数量和提货期，我会以卖方身份协助你完成谈判。'

const TRADE_QUICK_ACTIONS = [
  '你好，我是买方，想聊聊螺纹钢的价格',
  '价格3200元，带款提货，要50吨，一周内提货',
]

const router = useRouter()
const userStore = useUserStore()
const tradeChatVisible = ref(false)

/** 企服经纪人体验页：复用 index.html window.getEnv；dev/test → 开发域，uat/prod → 正式域 */
function resolveBrokerBotUrl(intent?: string) {
  const env = window.getEnv?.() || 'dev'
  const base =
    env === 'prod' || env === 'uat'
      ? 'https://broker.wdsheng.com/bot'
      : 'https://dev-broker.wdsheng.com/bot'
  if (!intent?.trim()) return base
  const url = new URL(base)
  url.searchParams.set('broker-query', intent.trim())
  return url.toString()
}

function openTradeChat() {
  if (isMobileClient()) {
    router.push({ name: 'TradeChat' })
    return
  }
  tradeChatVisible.value = true
}

function tryOpenPendingTradeChat() {
  if (!userStore.isLoggedIn) return
  if (!consumePendingTradeChat()) return
  openTradeChat()
}

function redirectToLogin() {
  setPendingTradeChat()
  ElMessage.warning('请先登录后再体验')
  const el = document.getElementById('cta')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  router.push({ path: '/', hash: '#cta' })
}

function onSceneCta(scene: { intent: string; cta?: SceneCta }) {
  const cta = scene.cta
  if (!cta) return

  if (cta.action === 'broker') {
    navigateTo(resolveBrokerBotUrl(scene.intent))
    return
  }

  if (cta.action === 'trade-chat') {
    if (!userStore.isLoggedIn) {
      redirectToLogin()
      return
    }
    openTradeChat()
  }
}

onMounted(() => {
  // 仅监听本次点击后的登录成功；刷新时 pending 已在 util 加载时清除
  window.addEventListener('auth:login', tryOpenPendingTradeChat)
})

onBeforeUnmount(() => {
  window.removeEventListener('auth:login', tryOpenPendingTradeChat)
})

const scenes: Array<{
  title: string
  icon: string
  intent: string
  response: string
  cta?: SceneCta
}> = [
  {
    title: '商贸交易',
    icon: sceneIcon1,
    intent: '我想买1000套液压传感器，要求国标A级，预算不超过80元/套。',
    response:
      '全网50多家供应商的“销售智能体”实时收到了广播。您的"采购智能体”自动剔除了不符合标准和预算的回复，锁定了3家有现货且信誉极佳的供应商，并生成了详细的意向单。您只需在手机上轻轻一点，采购流程瞬间闭环。',
    cta: {
      title: '螺纹钢卖家经纪人',
      text: '核心谈判能力：1 宏观经济形势讨论。2 微观价格真实论据支撑。3 钢联数据实时 text2sql 理解。4 谈判指令遵循。5 交互体验优化。',
      action: 'trade-chat',
      btnText: '一键登录体验',
    },
  },
  {
    title: '企业服务',
    icon: sceneIcon2,
    intent:
      '我新开了一家工业品网店，急需全套视觉设计(Logo、详情页、海报)，预算3000元以内，要求3天内出初稿。',
    response:
      '全网100多家设计工作室的“接单智能体”瞬间响应。您的“创意智能体”自动刷掉了画风不符、预算超标、档期太满的，给您推荐了3个做过工业品、好评率98%的团队。',
    cta: {
      title: '企服经纪人',
      text: '企服经纪人的探索提高了企业服务的全域协同效能，以自然语言交互为入口，由 AI 中枢智能统筹调度全平台能力，实现企业需求高效直达。',
      action: 'broker',
      btnText: '一键体验',
    },
  },
  {
    title: '物流货运',
    icon: sceneIcon3,
    intent:
      '明天下午有15吨五金件从温州发往宁波北仑港，需要9.6米高栏车，要回程车价，运费总预算不超过2800元。',
    response:
      '货运平台上正在温州卸货的司机智能体收到了广播。您的“物流调度智能体”帮您谈下了一辆顺路回港的空车，在符合您预算标准的前提下，价格比市场均价低了15%。',
  },
  {
    title: '金融服务',
    icon: sceneIcon4,
    intent:
      '我们最近订单量暴增，原材料采购出现了200万的资金缺口。想用现在的未结订单做抵押，看看哪家银行利息最低。',
    response:
      '您的“金融智能体”自动聚合了过往真实的交易存证，向银行的“授信智能体”发起信用广播。5分钟内，智能体给出了3个定制化方案，且匹配到合适的银行。',
  },
]
</script>

<style scoped lang="scss">
.scene-section {
  position: relative;
  padding: 120px 40px;
  overflow: hidden;

  @include mobile {
    padding: 60px 16px;
  }
}

.section-container {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}

// 标签：渐变边框 + 渐变文字（复用 CoreAbility 相同样式）
.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 9px 24px;
  border-radius: 70px;
  background: rgba(205, 150, 217, 0.09);
  position: relative;
  margin-bottom: 32px;
  backdrop-filter: blur(28px);

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 70px;
    padding: 0.5px;
    background: linear-gradient(90deg, #6e52ff 0%, #e169ff 49%, #fe5874 100%);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    pointer-events: none;
  }
}

.badge-icon {
  width: 24px;
  height: 24px;
}

.badge-text {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  background: linear-gradient(112deg, #8e71ff 7%, #e899ff 61%, #ffb1c4 94%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-title {
  font-size: 42px;
  font-weight: 600;
  line-height: 42px;
  margin-bottom: 64px;
  background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @include mobile {
    font-size: 28px;
    line-height: 36px;
    margin-bottom: 40px;
  }
}

.scenes-list {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

// 场景卡片：深色背景 + 毛玻璃 + 底部光晕
.scene-card {
  position: relative;
  width: 100%;
  height: 340px;
  border-radius: 24px;
  backdrop-filter: blur(48px);
  overflow: hidden;
  text-align: left;
  transition: transform 0.3s;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 24px;
    opacity: 0.6;
    z-index: 0;
  }

  &:hover {
    transform: translateY(-4px);
  }

  @include mobile {
    height: auto;
    min-height: 0;
  }

  &--with-cta {
    height: auto;
    min-height: 340px;
  }
}

// 卡片底部渐变光晕
.card-bottom-glow {
  position: absolute;
  left: 113px;
  bottom: -104px;
  width: 974px;
  height: 148px;
  border-radius: 50%;
  background: rgba(44, 33, 102, 0.6);
  filter: blur(60px);
  z-index: 1;
}

// 卡片底部紫色光线
.card-bottom-line {
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 540px;
  height: 17px;
  border-radius: 50%;
  background: #8770ff;
  filter: blur(48px);
  z-index: 1;
}

// 左上角场景图标
.scene-icon-wrapper {
  position: absolute;
  left: 30px;
  top: 48px;
  width: 72px;
  height: 72px;
  z-index: 2;
  will-change: transform;

  @include mobile {
    left: 2px;
    top: 18px;
    width: 56px;
    height: 56px;
  }
}

.scene-icon {
  width: 100%;
  height: 100%;
}

// 卡片内容区域
.scene-inner {
  position: relative;
  z-index: 2;
  padding: 50px 48px;
  height: 100%;
  display: flex;
  flex-direction: column;

  @include mobile {
    padding: 24px 16px;
    height: auto;
  }
}

.scene-name {
  font-family: 'PingFang SC', sans-serif;
  font-size: 28px;
  font-weight: 600;
  color: #fff;
  line-height: 42px;
  margin-left: 66px;
  margin-bottom: 31px;

  @include mobile {
    margin-left: 44px;
    margin-bottom: 26px;
    font-size: 20px;
    line-height: 28px;
    padding-left: 0;
  }
}

// 意图/响应 双栏布局
.scene-flow {
  display: flex;
  align-items: flex-start;
  gap: 0;
  flex: 1;

  @include mobile {
    flex-direction: row;
    gap: 0;
  }
}

.flow-col {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.flow-left {
  width: 380px;
  flex-shrink: 0;

  @include mobile {
    width: 50%;
    flex-shrink: 0;
  }
}

.flow-right {
  flex: 1;
  margin-left: 16px;

  @include mobile {
    margin-left: 8px;
  }
}

.flow-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.flow-badge-icon {
  width: 24px;
  height: 24px;

  @include mobile {
    width: 18px;
    height: 18px;
  }
}

.flow-label {
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  line-height: 24px;

  @include mobile {
    font-size: 13px;
    line-height: 18px;
  }
}

.flow-text {
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  line-height: 28px;

  &.intent {
    font-weight: 500;
    color: #fff;
    width: 340px;

    @include mobile {
      width: 80%;
      font-size: 13px;
      line-height: 22px;
    }
  }

  &.response {
    font-weight: 400;
    color: #a7a6aa;

    @include mobile {
      font-size: 13px;
      line-height: 22px;
    }
  }
}

// 中间虚线分隔：caird-line.svg + flowing.svg 叠加
.flow-divider {
  position: absolute;
  left: 120px;
  width: 312px;
  flex-shrink: 0;
  align-self: flex-start;
  margin-top: 12px;

  @include mobile {
    display: block;
    left: 73px;
    width: 35%;
    top: 74px;
  }

  .divider-line {
    display: block;
    width: 100%;
    height: 3px;

    @include mobile {
      height: 2px;
    }
  }

  .divider-glow {
    position: absolute;
    top: -2px;
    left: 50%;
    transform: translateX(-50%);
    width: 56px;
    height: 7px;
    pointer-events: none;
  }
}

.scene-cta {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-top: 28px;
  padding: 16px 24px;
  border-radius: 12px;
  background: rgba(30, 20, 50, 0.28);
  border: 1px solid rgba(157, 92, 255, 0.22);
  backdrop-filter: blur(18px);

  @include mobile {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
    margin-top: 20px;
    padding: 14px 16px;
    border-radius: 12px;
  }
}

.scene-cta__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  text-align: left;
}

.scene-cta__title {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border-radius: 8px;
  background: rgba(157, 92, 255, 0.16);
  border: 1px solid rgba(157, 92, 255, 0.35);
  color: #e8d9ff;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.scene-cta__text {
  margin: 0;
  width: 100%;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 28px;
  color: #a7a6aa;

  @include mobile {
    font-size: 13px;
    line-height: 22px;
  }
}

.scene-cta__btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 18px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(90deg, #9d5cff 0%, #ff4fa1 100%);
  color: #fff;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    filter 0.2s ease,
    box-shadow 0.2s ease;
  box-shadow: 0 8px 22px rgba(157, 92, 255, 0.25);

  &:hover {
    transform: translateY(-1px);
    filter: brightness(1.06);
  }

  &:active {
    transform: translateY(0);
  }

  @include mobile {
    width: 100%;
    height: 40px;
  }
}

.scene-cta__arrow {
  display: block;
  flex-shrink: 0;
}
</style>
