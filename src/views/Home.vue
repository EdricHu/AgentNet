<template>
  <div class="home">
    <NavHeader @nav-scroll-to="scrollToSection" />

    <!-- 首屏：左=实时播报，中=智能体星际网络，右=任务运行调用情况 -->
    <section id="hero" class="hero">
      <div class="hero-glow" aria-hidden="true" />
      <div class="hero-inner">
        <div class="hero-head">
          <span class="hero-badge">
            <i class="hb-dot" /> 实时互联 · {{ agentStore.onlineAgents }} 个智能体在线协作
          </span>
          <h1 class="hero-title">
            欢迎来到 <span class="grad-text">智能体互联网</span>
          </h1>
          <p class="hero-desc">
            从发现能力、协商方案到执行交付，一个入口连接全网智能体，让复杂任务不再需要跨平台反复操作。
          </p>
        </div>

        <!-- 平台实况汇总 -->
        <div class="stat-grid hero-stats">
          <div v-for="s in stats" :key="s.label" class="stat-card">
            <span class="stat-icon">{{ s.icon }}</span>
            <div class="stat-main">
              <div class="stat-num">{{ s.value }}</div>
              <div class="stat-label">{{ s.label }}</div>
            </div>
          </div>
        </div>

        <!-- 行业标签（demo：仅 UI 选中态） -->
        <div class="industry-tabs" role="tablist" aria-label="行业筛选">
          <button
            v-for="tag in industryTags"
            :key="tag"
            type="button"
            role="tab"
            class="industry-tab"
            :class="{ active: activeIndustry === tag }"
            :aria-selected="activeIndustry === tag"
            @click="activeIndustry = tag"
          >
            {{ tag }}
          </button>
        </div>

        <div id="demo" class="hero-grid">
          <div class="hero-col hero-col--demo">
            <CollaborationDemo
              :active-industry="activeIndustry"
              @start-task="startDemandTask"
              @step-change="handleDemoStepChange"
              @scenario-change="handleDemoScenarioChange"
            />
          </div>
          <div class="hero-col hero-col--universe">
            <AgentUniverse
              :demo-agent-ids="demoAgentIds"
              :active-demo-agent-id="activeDemoAgentId"
              :demo-complete="demoComplete"
              @join-network="joinAsProvider"
            />
          </div>
        </div>

        <button class="scroll-hint" type="button" @click="scrollToSection('composer')" aria-label="向下滚动">
          <span />
        </button>
      </div>
    </section>

    <!-- 网络脉搏：持续展示需求执行、任务成果与服务商收益 -->
    <section id="live" class="network-pulse-section">
      <div class="network-pulse-glow" aria-hidden="true" />
      <div class="network-pulse-inner">
        <header class="network-pulse-head">
          <div>
            <span class="network-pulse-kicker"><i /> LIVE NETWORK PULSE</span>
            <h2>智能体网络此刻正在发生什么</h2>
            <p>左侧持续展示网络正在处理的需求，右侧同步呈现商家获得的结果和智能体完成任务后的收益。</p>
          </div>
          <div class="network-pulse-legend" aria-label="实时动态类型">
            <span><i class="is-task" />需求执行</span>
            <span><i class="is-result" />商家成果</span>
            <span><i class="is-earning" />服务商收益</span>
          </div>
        </header>

        <div class="network-pulse-grid">
          <LiveBroadcast />
          <TaskActivityPanel />
        </div>

        <p class="network-pulse-note">
          最新动态会自动进入窗口顶部，窗口内可滚动浏览更早记录。
        </p>
      </div>
    </section>

    <!-- 第二屏：平台生态示意图 -->
    <PlatformEcosystem />

    <!-- 智能体广场 -->
    <section id="plaza" class="section-shell">
      <div class="section-head section-head--row">
        <div>
          <h2 class="section-title">智能体广场</h2>
          <p class="section-desc">
            平台上的每一个节点都是可调用、可协作的智能体。点击卡片查看能力、调用示例与定价；创建智能体请前往开发者中心。
          </p>
        </div>
        <button class="more-link" type="button" @click="goPlaza">
          更多 <span class="more-arrow">›</span>
        </button>
      </div>
      <AgentPlaza />
    </section>

    <!-- 智能体收益排行榜 -->
    <section id="rank" class="section-shell">
      <div class="section-head">
        <h2 class="section-title">智能体收益排行榜</h2>
        <p class="section-desc">
          智能体在平台上被调用即可产生收益。切换日 / 周 / 月 / 季度 / 年榜，看哪些节点最赚钱。
        </p>
      </div>
      <AgentEarningsRank />
    </section>

    <FooterSection />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import NavHeader from '@/components/layout/NavHeader.vue'
import FooterSection from '@/components/layout/FooterSection.vue'
import LiveBroadcast from '@/components/agent/LiveBroadcast.vue'
import TaskActivityPanel from '@/components/agent/TaskActivityPanel.vue'
import AgentUniverse from '@/components/agent/AgentUniverse.vue'
import AgentPlaza from '@/components/agent/AgentPlaza.vue'
import AgentEarningsRank from '@/components/agent/AgentEarningsRank.vue'
import PlatformEcosystem from '@/components/home/PlatformEcosystem.vue'
import CollaborationDemo from '@/components/home/CollaborationDemo.vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'

const agentStore = useAgentNetworkStore()
const router = useRouter()

const industryTags = [
  '生产制造',
  '电商零售',
  '金融服务',
  '医疗健康',
  '教育培训',
  '交通物流',
  '文旅酒店',
  '能源化工',
  '建筑地产',
  '互联网科技',
  '专业服务',
] as const

const activeIndustry = ref<(typeof industryTags)[number]>('生产制造')
const demoAgentIds = ref(['agent-supply', 'mp-tax-compliance', 'agent-compare', 'agent-contract'])
const activeDemoAgentId = ref<string | null>(demoAgentIds.value[0])
const demoComplete = ref(false)

const stats = computed(() => [
  { icon: '🟢', label: '在线智能体', value: agentStore.onlineAgents },
  { icon: '✅', label: '今日完成任务', value: agentStore.todayCompleted },
  { icon: '🔗', label: '协作调用次数', value: agentStore.collaborationCalls },
])

function startDemandTask() {
  router.push('/console')
}

function joinAsProvider() {
  router.push('/developer')
}

function handleDemoStepChange(state: { agentId: string | null; complete: boolean }) {
  activeDemoAgentId.value = state.agentId
  demoComplete.value = state.complete
}

function handleDemoScenarioChange(state: { agentIds: string[] }) {
  demoAgentIds.value = state.agentIds
  activeDemoAgentId.value = state.agentIds[0] ?? null
  demoComplete.value = false
}

function goPlaza() {
  router.push('/agents')
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

onMounted(() => {
  agentStore.startAmbient()
})
</script>

<style scoped>
.home {
  width: 100%;
}

/* ===== 首屏 Hero ===== */
.hero {
  position: relative;
  padding: 72px 24px 48px;
  overflow: hidden;
  background:
    radial-gradient(1100px 620px at 18% -8%, #14224a 0%, transparent 60%),
    radial-gradient(900px 560px at 88% 0%, #2a1850 0%, transparent 58%),
    linear-gradient(180deg, #070b18 0%, #05070f 100%);
}

.hero-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(420px 420px at 78% 30%, rgba(122, 92, 255, 0.18), transparent 70%),
    radial-gradient(380px 380px at 20% 70%, rgba(91, 140, 255, 0.16), transparent 70%);
  pointer-events: none;
}

.hero-inner {
  position: relative;
  max-width: 1520px;
  margin: 0 auto;
}

.hero-head {
  text-align: center;
  margin-bottom: 22px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  color: #cdd9ff;
  background: rgba(122, 92, 255, 0.12);
  border: 1px solid rgba(122, 92, 255, 0.32);
  margin-bottom: 16px;
  white-space: nowrap;
}

.hb-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c-green);
  box-shadow: 0 0 8px var(--c-green);
}

.hero-title {
  margin: 0;
  font-size: clamp(38px, 4.1vw, 58px);
  font-weight: 800;
  line-height: 1.14;
  color: #fff;
  letter-spacing: -1.2px;
  text-wrap: balance;
}

.hero-desc {
  max-width: 760px;
  margin: 16px auto 0;
  color: #a9b7ce;
  font-size: 15px;
  line-height: 1.75;
  text-wrap: balance;
}


.grad-text {
  background: var(--c-grad);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(410px, 0.9fr) minmax(520px, 1.1fr);
  gap: 18px;
  align-items: stretch;
}

.hero-stats {
  max-width: 760px;
  margin: 0 auto 20px;
}

.industry-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  max-width: 1100px;
  margin: 0 auto 24px;
}

.industry-tab {
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13px;
  line-height: 1.2;
  color: var(--c-text-dim);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--c-border);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.industry-tab:hover {
  color: var(--c-text);
  border-color: var(--c-border-strong);
  background: rgba(255, 255, 255, 0.06);
}

.industry-tab.active {
  color: #fff;
  background: rgba(122, 92, 255, 0.22);
  border-color: rgba(122, 92, 255, 0.55);
  box-shadow: 0 0 0 1px rgba(122, 92, 255, 0.18);
}

.hero-col {
  height: 560px;
  min-height: 0;
}

.hero-col :deep(.live-broadcast),
.hero-col :deep(.task-activity) {
  height: 100%;
  max-height: 560px;
}

.hero-col--universe {
  min-width: 0;
}

.scroll-hint {
  position: relative;
  display: block;
  margin: 36px auto 0;
  width: 24px;
  height: 38px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-radius: 14px;
  background: transparent;
  cursor: pointer;
}

.scroll-hint span {
  position: absolute;
  top: 7px;
  left: 50%;
  width: 4px;
  height: 8px;
  margin-left: -2px;
  border-radius: 2px;
  background: #cdd9ff;
  animation: scroll-bob 1.6s ease-in-out infinite;
}

@keyframes scroll-bob {
  0%,
  100% { transform: translateY(0); opacity: 1; }
  50% { transform: translateY(10px); opacity: 0.3; }
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 14px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
}

.stat-icon {
  font-size: 18px;
  line-height: 1;
}

.stat-num {
  font-size: 21px;
  font-weight: 750;
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.stat-label {
  font-size: 11.5px;
  color: var(--c-text-dim);
  margin-top: 2px;
}

@media (max-width: 1050px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .hero-col--demo { height: auto; }
  .hero-col--universe {
    height: 540px;
  }
  .hero-title {
    font-size: clamp(34px, 6vw, 48px);
  }
}

@media (max-width: 760px) {
  .hero {
    padding: 88px 16px 36px;
  }
  .hero-head {
    margin-bottom: 18px;
  }
  .hero-badge {
    margin-bottom: 13px;
    font-size: 11px;
  }
  .hero-title {
    font-size: clamp(32px, 9.5vw, 42px);
    line-height: 1.18;
    letter-spacing: -0.7px;
  }
  .hero-desc {
    margin-top: 13px;
    font-size: 14px;
    line-height: 1.65;
  }
  .hero-stats {
    margin-bottom: 16px;
  }
  .hero-col--universe {
    height: 460px;
  }
  .industry-tabs {
    flex-wrap: nowrap;
    justify-content: flex-start;
    max-width: none;
    margin-right: -16px;
    margin-left: -16px;
    padding: 0 16px 5px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .industry-tabs::-webkit-scrollbar {
    display: none;
  }
  .industry-tab {
    flex: 0 0 auto;
  }
}

@media (max-width: 560px) {
  .stat-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 7px;
  }
  .stat-card {
    justify-content: center;
    gap: 6px;
    padding: 10px 6px;
  }
  .stat-icon {
    font-size: 14px;
  }
  .stat-num {
    font-size: 17px;
  }
  .stat-label {
    overflow: hidden;
    font-size: 9px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .industry-tabs {
    gap: 8px;
  }
  .industry-tab {
    padding: 6px 12px;
    font-size: 12px;
  }
  .hero-col--universe {
    height: 400px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scroll-hint span {
    animation: none;
  }
}

/* ===== 网络脉搏：实时运行证明层 ===== */
.network-pulse-section {
  position: relative;
  padding: 70px 24px 76px;
  overflow: hidden;
  background:
    radial-gradient(760px 420px at 12% 24%, rgba(247, 183, 51, 0.07), transparent 64%),
    radial-gradient(760px 440px at 88% 35%, rgba(86, 216, 179, 0.07), transparent 66%),
    linear-gradient(180deg, #05070f, #080a16 54%, #050710);
  border-top: 1px solid rgba(255, 255, 255, 0.04);
}

.network-pulse-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(104, 128, 255, 0.025), transparent);
}

.network-pulse-inner {
  position: relative;
  max-width: 1380px;
  margin: 0 auto;
}

.network-pulse-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  margin-bottom: 24px;
}

.network-pulse-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #7da9e8;
  font-size: 10px;
  letter-spacing: 2px;
}

.network-pulse-kicker i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #55e2b9;
  box-shadow: 0 0 11px #55e2b9;
  animation: pulse-breathe 1.8s ease-in-out infinite;
}

@keyframes pulse-breathe {
  50% { opacity: 0.4; transform: scale(0.72); }
}

.network-pulse-head h2 {
  margin: 7px 0 7px;
  color: #f3f6fd;
  font-size: 30px;
  line-height: 1.25;
}

.network-pulse-head p {
  max-width: 720px;
  margin: 0;
  color: #8e9bb0;
  font-size: 13px;
  line-height: 1.7;
}

.network-pulse-legend {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px 13px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.025);
}

.network-pulse-legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #8f9cb1;
  font-size: 10px;
  white-space: nowrap;
}

.network-pulse-legend i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.network-pulse-legend .is-task { background: #f5b93f; box-shadow: 0 0 8px #f5b93f; }
.network-pulse-legend .is-result { background: #45d7a7; box-shadow: 0 0 8px #45d7a7; }
.network-pulse-legend .is-earning { background: #947cff; box-shadow: 0 0 8px #947cff; }

.network-pulse-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 18px;
  height: 430px;
}

.network-pulse-grid :deep(.live-broadcast),
.network-pulse-grid :deep(.task-activity) {
  height: 100%;
  min-height: 0;
}

.network-pulse-grid :deep(.live-broadcast),
.network-pulse-grid :deep(.ta-sub) {
  backdrop-filter: blur(12px);
}

.network-pulse-note {
  margin: 13px 0 0;
  color: #59677d;
  font-size: 10px;
  text-align: right;
}

@media (max-width: 900px) {
  .network-pulse-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }

  .network-pulse-grid {
    grid-template-columns: 1fr;
    height: auto;
  }

  .network-pulse-grid :deep(.live-broadcast) {
    height: 420px;
  }

  .network-pulse-grid :deep(.task-activity) {
    height: 620px;
  }
}

@media (max-width: 560px) {
  .network-pulse-section {
    padding: 52px 16px 58px;
  }

  .network-pulse-head h2 {
    font-size: 25px;
  }

  .network-pulse-legend {
    width: 100%;
    justify-content: space-between;
    gap: 7px;
    padding: 9px 11px;
  }

  .network-pulse-grid :deep(.live-broadcast) {
    height: 390px;
  }

  .network-pulse-grid :deep(.task-activity) {
    height: 560px;
  }

  .network-pulse-note {
    text-align: left;
    line-height: 1.6;
  }
}

@media (prefers-reduced-motion: reduce) {
  .network-pulse-kicker i {
    animation: none;
  }
}
</style>
