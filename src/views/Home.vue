<template>
  <div class="home">
    <NavHeader @nav-scroll-to="scrollToSection" />

    <!-- 首屏：左=实时播报，右=任务运行调用情况 -->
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

        <div class="hero-grid">
          <div class="hero-col">
            <LiveBroadcast />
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

    <!-- 第二屏：下达任务（独立模块） -->
    <section id="composer" class="section-shell composer-screen">
      <div class="section-head composer-head">
        <h2 class="section-title">下达你的任务</h2>
        <p class="section-desc">
          描述你想做的事，平台自动编排多个智能体协作完成。可指定调用的智能体，也可交给平台自动调度。
        </p>
      </div>

      <div class="hero-composer">
        <div class="composer-top">
          <el-select
            v-model="selectedAgents"
            multiple
            collapse-tags
            collapse-tags-tooltip
            :max-collapse-tags="3"
            placeholder="🤖 选择要调用的智能体（可不选，自动编排）"
            class="composer-agents"
            popper-class="agent-select-popper"
          >
            <el-option v-for="a in agentStore.agents" :key="a.id" :label="a.name" :value="a.id">
              <span class="opt-icon">{{ CATEGORY_META[a.category]?.icon }}</span>
              <span class="opt-name">{{ a.name }}</span>
              <span class="opt-tag" :style="{ color: CATEGORY_META[a.category]?.color }">
                {{ CATEGORY_META[a.category]?.label }}
              </span>
            </el-option>
          </el-select>
        </div>

        <el-input
          v-model="prompt"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 5 }"
          resize="none"
          class="composer-input"
          placeholder="描述你想做的事，例如：帮我规划北京3日游并预订酒店和餐厅……"
          @keydown.enter.exact.prevent="onComposerSubmit"
        />

        <div class="composer-bottom">
          <span class="composer-hint">
            可多选智能体 · <kbd>Enter</kbd> 发送 · <kbd>Shift</kbd>+<kbd>Enter</kbd> 换行
          </span>
          <el-button type="primary" class="composer-send" @click="onComposerSubmit">
            下达任务 <span class="send-arrow">➜</span>
          </el-button>
        </div>
      </div>

    </section>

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
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import NavHeader from '@/components/layout/NavHeader.vue'
import FooterSection from '@/components/layout/FooterSection.vue'
import LiveBroadcast from '@/components/agent/LiveBroadcast.vue'
import TaskActivityPanel from '@/components/agent/TaskActivityPanel.vue'
import AgentPlaza from '@/components/agent/AgentPlaza.vue'
import AgentEarningsRank from '@/components/agent/AgentEarningsRank.vue'
import AgentNetworkGraph from '@/components/agent/AgentNetworkGraph.vue'
import AgentLog from '@/components/agent/AgentLog.vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'

const agentStore = useAgentNetworkStore()
const router = useRouter()

const prompt = ref('')
const selectedAgents = ref<string[]>([])

const totalCalls = computed(() => agentStore.agents.reduce((n, a) => n + a.callsCount, 0))

const stats = computed(() => [
  { icon: '🟢', label: '在线智能体', value: agentStore.onlineAgents },
  { icon: '✅', label: '今日完成任务', value: agentStore.todayCompleted },
  { icon: '🔗', label: '协作调用次数', value: agentStore.collaborationCalls },
  { icon: '🛰', label: '互联节点', value: agentStore.agents.length },
  { icon: '⚡', label: '实时协作中', value: agentStore.activeCallCount },
  { icon: '📈', label: '累计调用', value: totalCalls.value },
])

function onComposerSubmit() {
  const p = prompt.value.trim()
  if (!p) {
    ElMessage.warning('请先描述你想做的事')
    return
  }
  agentStore.submitTask(p, selectedAgents.value.length ? selectedAgents.value : undefined)
  prompt.value = ''
  router.push('/console')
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
  max-width: 1200px;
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
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: stretch;
}

.hero-stats {
  max-width: 980px;
  margin: 0 auto 24px;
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

/* ===== 第二屏：下达任务 ===== */
.composer-screen {
  max-width: 860px;
}

.composer-head {
  text-align: center;
  margin-bottom: 24px;
}

/* WorkBuddy 风格任务输入框：更高、可多选智能体、发送按钮内嵌 */
.hero-composer {
  margin: 0 auto 32px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.03));
  border: 1px solid var(--c-border);
  border-radius: 16px;
  padding: 14px 16px;
  box-shadow: var(--shadow);
}

.composer-top {
  margin-bottom: 10px;
}

.composer-agents {
  width: 100%;
}

.composer-agents :deep(.el-select__wrapper) {
  background: rgba(255, 255, 255, 0.06);
  box-shadow: none;
  border: 1px solid var(--c-border);
  border-radius: 10px;
  min-height: 38px;
}

.composer-agents :deep(.el-select__placeholder) {
  color: var(--c-text-dim);
}

.composer-input :deep(.el-textarea__inner) {
  background: rgba(255, 255, 255, 0.04);
  box-shadow: none;
  border: 1px solid var(--c-border);
  border-radius: 12px;
  color: #eef2fb;
  font-size: 14px;
  line-height: 1.6;
  padding: 12px 14px;
  resize: none;
}

.composer-input :deep(.el-textarea__inner)::placeholder {
  color: var(--c-text-mute);
}

.composer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  gap: 12px;
}

.composer-hint {
  font-size: 11.5px;
  color: var(--c-text-mute);
}

.composer-hint kbd {
  font-family: inherit;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--c-border);
  border-radius: 5px;
  padding: 0 5px;
  font-size: 11px;
  color: var(--c-text-dim);
}

.composer-send {
  border-radius: 10px;
  padding: 0 20px;
  background: var(--c-grad);
  border: none;
  font-weight: 600;
  flex: 0 0 auto;
}

.composer-send:hover {
  filter: brightness(1.08);
}

.send-arrow {
  margin-left: 4px;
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

@media (max-width: 920px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .hero-col {
    height: 440px;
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

@media (max-width: 560px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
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

<!-- el-select 下拉浮层被 teleport 到 body，scoped 样式无法命中，单独用非 scoped 块 -->
<style>
.agent-select-popper .el-select-dropdown__item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.agent-select-popper .opt-icon {
  font-size: 15px;
}

.agent-select-popper .opt-name {
  font-weight: 500;
  color: #1f2733;
}

.agent-select-popper .opt-tag {
  margin-left: auto;
  font-size: 12px;
  opacity: 0.75;
}
</style>
