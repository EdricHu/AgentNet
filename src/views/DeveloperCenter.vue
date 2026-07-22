<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'
import type { Agent, AgentStatus } from '@/types/agent'
import CreateAgentDialog from '@/components/agent/CreateAgentDialog.vue'

const router = useRouter()
const store = useAgentNetworkStore()

const createVisible = ref(false)

/** 概念原型：以 createdByUser 表示「当前用户」自己创建的智能体 */
const myAgents = computed<Agent[]>(() => store.agents.filter((a) => a.createdByUser))

const totalCalls = computed(() =>
  myAgents.value.reduce((n, a) => n + (a.callsCount ?? 0), 0),
)
const totalEarnings = computed(() =>
  myAgents.value.reduce((n, a) => n + (a.earnings ?? 0), 0),
)

const STATUS_TEXT: Record<AgentStatus, string> = {
  idle: '空闲中',
  busy: '协作中',
  offline: '离线',
}

const meta = (a: Agent) => CATEGORY_META[a.category]
const fmtCalls = (n: number) =>
  n >= 10000
    ? `${(n / 10000).toFixed(1)}w`
    : n >= 1000
      ? `${(n / 1000).toFixed(1)}k`
      : String(n)
const fmtEarn = (n: number) => `¥${n.toLocaleString('zh-CN')}`

function goHome() {
  router.push('/')
}
function openAgent(a: Agent) {
  router.push(`/agents/${a.id}`)
}
</script>

<template>
  <div class="dev-center">
    <header class="dc-head">
      <button class="dc-back" type="button" @click="goHome">← 返回首页</button>
      <div class="dc-title-wrap">
        <h1 class="dc-title">开发者中心</h1>
        <p class="dc-sub">管理你发布的智能体，查看调用与收益</p>
      </div>
      <el-button type="primary" class="dc-create" @click="createVisible = true">
        ＋ 创建智能体
      </el-button>
    </header>

    <section class="dc-stats">
      <article class="stat-card glass">
        <span class="stat-label">我的智能体</span>
        <span class="stat-value">{{ myAgents.length }}</span>
        <span class="stat-foot">已发布节点</span>
      </article>
      <article class="stat-card glass">
        <span class="stat-label">总调用次数</span>
        <span class="stat-value">{{ fmtCalls(totalCalls) }}</span>
        <span class="stat-foot">累计被调用</span>
      </article>
      <article class="stat-card glass">
        <span class="stat-label">累计收益</span>
        <span class="stat-value accent">{{ fmtEarn(totalEarnings) }}</span>
        <span class="stat-foot">平台结算（元）</span>
      </article>
    </section>

    <section class="dc-list">
      <h2 class="dc-list-title">我的智能体</h2>

      <el-empty
        v-if="myAgents.length === 0"
        description="还没有智能体，点击右上角创建"
        class="dc-empty"
      />

      <div v-else class="dc-grid">
        <article
          v-for="a in myAgents"
          :key="a.id"
          class="agent-card"
          :style="{ '--cat': meta(a).color }"
          @click="openAgent(a)"
        >
          <div class="ac-top">
            <div class="ac-icon">{{ meta(a).icon }}</div>
            <div class="ac-head">
              <h3 class="ac-name">{{ a.name }}</h3>
              <div class="ac-badges">
                <span class="ac-type" :class="a.type">{{
                  a.type === 'remote' ? '远程' : '本机'
                }}</span>
                <span class="ac-status" :class="a.status">
                  <i class="ac-dot" />
                  {{ STATUS_TEXT[a.status] }}
                </span>
              </div>
            </div>
          </div>

          <p class="ac-desc">{{ a.description }}</p>

          <div class="ac-tags">
            <span class="ac-tag">{{ meta(a).label }}</span>
            <span v-for="c in a.capabilities.slice(0, 3)" :key="c" class="ac-cap">{{ c }}</span>
          </div>

          <div class="ac-foot">
            <span class="ac-calls">📈 累计调用 {{ fmtCalls(a.callsCount) }}</span>
            <span class="ac-earn">¥{{ (a.earnings ?? 0).toLocaleString('zh-CN') }}</span>
          </div>
        </article>
      </div>
    </section>

    <CreateAgentDialog v-model:visible="createVisible" />
  </div>
</template>

<style scoped>
.dev-center {
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 28px 24px 48px;
  color: var(--c-text);
}

.dc-head {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 26px;
}

.dc-back {
  flex: 0 0 auto;
  background: transparent;
  border: 1px solid var(--c-border);
  color: var(--c-text-dim);
  font-size: 13px;
  padding: 7px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
  font-family: inherit;
}
.dc-back:hover {
  color: var(--c-text);
  border-color: var(--c-accent);
}

.dc-title-wrap {
  flex: 1 1 auto;
  min-width: 0;
}
.dc-title {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 0.5px;
}
.dc-sub {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--c-text-dim);
}

.dc-create {
  flex: 0 0 auto;
}

.dc-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 34px;
}

.glass {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px 22px;
}
.stat-label {
  font-size: 13px;
  color: var(--c-text-dim);
}
.stat-value {
  font-size: 30px;
  font-weight: 800;
  line-height: 1.1;
}
.stat-value.accent {
  color: var(--c-accent);
}
.stat-foot {
  font-size: 12px;
  color: var(--c-text-dim);
  opacity: 0.75;
}

.dc-list-title {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 700;
}

.dc-empty {
  padding: 60px 0;
}

.dc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(248px, 1fr));
  gap: 18px;
}

.agent-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  text-align: left;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
  font-family: inherit;
  color: inherit;
}

.agent-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(120deg, var(--cat), transparent 60%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.22s ease;
  pointer-events: none;
}

.agent-card:hover {
  transform: translateY(-5px);
  border-color: color-mix(in srgb, var(--cat) 55%, transparent);
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.5);
}
.agent-card:hover::before {
  opacity: 0.9;
}

.ac-top {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ac-icon {
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  font-size: 22px;
  border-radius: 13px;
  background: color-mix(in srgb, var(--cat) 18%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 40%, transparent);
}
.ac-head {
  min-width: 0;
}
.ac-name {
  margin: 0 0 5px;
  font-size: 16px;
  font-weight: 700;
  color: var(--c-text);
}
.ac-badges {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ac-type {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid var(--c-border);
  color: var(--c-text-dim);
}
.ac-type.local {
  color: #9fd0ff;
  border-color: rgba(91, 140, 255, 0.45);
  background: rgba(91, 140, 255, 0.1);
}
.ac-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--c-text-dim);
}
.ac-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6b7488;
}
.ac-status.idle .ac-dot {
  background: #6b7488;
}
.ac-status.busy {
  color: #7ee0b0;
}
.ac-status.busy .ac-dot {
  background: #34d399;
  animation: ac-pulse 1.4s ease-out infinite;
}
.ac-status.offline {
  color: #6b7488;
}
@keyframes ac-pulse {
  0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); }
  70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); }
  100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

.ac-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--c-text-dim);
  min-height: 42px;
}

.ac-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ac-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 7px;
  color: var(--cat);
  background: color-mix(in srgb, var(--cat) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 35%, transparent);
}
.ac-cap {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 7px;
  color: var(--c-text-dim);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--c-border);
}

.ac-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--c-border);
}
.ac-calls {
  font-size: 12px;
  color: var(--c-text-dim);
}
.ac-earn {
  font-size: 12px;
  font-weight: 700;
  color: var(--c-accent);
}

@media (prefers-reduced-motion: reduce) {
  .ac-status.busy .ac-dot {
    animation: none;
  }
  .agent-card {
    transition: none;
  }
}
</style>
