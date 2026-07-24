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
            让每个智能体都成为<span class="grad-text">互联节点</span>
          </h1>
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

        <div class="hero-grid">
          <div class="hero-col">
            <LiveBroadcast />
          </div>
          <div class="hero-col hero-col--universe">
            <AgentUniverse :active-industry="activeIndustry" />
          </div>
          <div class="hero-col">
            <TaskActivityPanel />
          </div>
        </div>

        <button class="scroll-hint" type="button" @click="scrollToSection('composer')" aria-label="向下滚动">
          <span />
        </button>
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

    <!-- 平台实况：协作网络图 + 智能体日志 -->
    <section id="platform" class="section-shell">
      <div class="section-head">
        <h2 class="section-title">协作网络与实时日志</h2>
        <p class="section-desc">智能体在平台上持续互联协作，调用链路实时流动，过程全程留痕。</p>
      </div>
      <div class="realtime-grid">
        <div class="glass realtime-graph">
          <div class="panel-label">🔗 协作网络图</div>
          <AgentNetworkGraph />
        </div>
        <div class="glass realtime-log">
          <div class="panel-label">📝 智能体日志</div>
          <AgentLog />
        </div>
      </div>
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
import AgentNetworkGraph from '@/components/agent/AgentNetworkGraph.vue'
import AgentLog from '@/components/agent/AgentLog.vue'
import PlatformEcosystem from '@/components/home/PlatformEcosystem.vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'

const agentStore = useAgentNetworkStore()
const router = useRouter()

const industryTags = [
  '全部',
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

const activeIndustry = ref<(typeof industryTags)[number]>('全部')

const totalCalls = computed(() => agentStore.agents.reduce((n, a) => n + a.callsCount, 0))

const stats = computed(() => [
  { icon: '🟢', label: '在线智能体', value: agentStore.onlineAgents },
  { icon: '✅', label: '今日完成任务', value: agentStore.todayCompleted },
  { icon: '🔗', label: '协作调用次数', value: agentStore.collaborationCalls },
  { icon: '🛰', label: '互联节点', value: agentStore.agents.length },
  { icon: '⚡', label: '实时协作中', value: agentStore.activeCallCount },
  { icon: '📈', label: '累计调用', value: totalCalls.value },
])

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
  margin-bottom: 18px;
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
  font-size: 38px;
  font-weight: 800;
  line-height: 1.18;
  color: #fff;
  letter-spacing: 0.5px;
  white-space: nowrap;
}

.grad-text {
  background: var(--c-grad);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(285px, 0.88fr) minmax(430px, 1.35fr) minmax(285px, 0.88fr);
  gap: 18px;
  align-items: stretch;
}

.hero-stats {
  max-width: 980px;
  margin: 0 auto 18px;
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
  grid-template-columns: repeat(6, 1fr);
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

/* ===== 区块通用 ===== */
.realtime-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.realtime-graph,
.realtime-log {
  padding: 18px 20px;
  min-width: 0;
}

.panel-label {
  font-size: 14px;
  font-weight: 650;
  color: var(--c-text);
  margin-bottom: 12px;
}

.realtime-log :deep(.agent-log) {
  max-height: 340px;
}

@media (max-width: 1180px) {
  .hero-grid {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  .hero-col--universe {
    grid-column: 1 / -1;
    grid-row: 1;
  }
  .hero-col {
    height: 440px;
  }
  .hero-col--universe {
    height: 500px;
  }
  .hero-col :deep(.live-broadcast),
  .hero-col :deep(.task-activity) {
    max-height: 440px;
  }
  .hero-title {
    font-size: 32px;
  }
  .realtime-grid {
    grid-template-columns: 1fr;
  }
  .stat-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 760px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
  .hero-col--universe {
    grid-column: auto;
  }
}

@media (max-width: 560px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .industry-tabs {
    gap: 8px;
    justify-content: flex-start;
  }
  .industry-tab {
    padding: 6px 12px;
    font-size: 12px;
  }
  .composer-bottom {
    flex-direction: column;
    align-items: stretch;
  }
  .composer-send {
    padding: 10px 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scroll-hint span {
    animation: none;
  }
}
</style>

