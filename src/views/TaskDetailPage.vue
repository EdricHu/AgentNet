<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'
import type { AgentCategory, StepStatus, TaskResult, TaskStatus } from '@/types/agent'

const route = useRoute()
const router = useRouter()
const store = useAgentNetworkStore()

const taskId = computed(() => String(route.params.id ?? ''))
const task = computed(() => store.tasks.find((t) => t.id === taskId.value))

/* 状态标签映射（header 用 el-tag） */
const STATUS_META: Record<TaskStatus, { type: 'success' | 'primary' | 'danger' | 'info'; label: string }> = {
  done: { type: 'success', label: '已完成' },
  running: { type: 'primary', label: '进行中' },
  failed: { type: 'danger', label: '失败' },
  queued: { type: 'info', label: '排队中' },
}
const statusMeta = computed(() => (task.value ? STATUS_META[task.value.status] : null))

/* 步骤状态 → 节点描边色 / 文案 */
const STEP_COLOR: Record<StepStatus, string> = {
  done: 'var(--c-green)',
  running: 'var(--c-accent)',
  failed: '#f56c6c',
  pending: 'var(--c-text-mute)',
}
const STEP_LABEL: Record<StepStatus, string> = {
  done: '已完成',
  running: '进行中',
  failed: '失败',
  pending: '等待中',
}
const stepColor = (s: StepStatus) => STEP_COLOR[s]
const stepLabel = (s: StepStatus) => STEP_LABEL[s]

/* 智能体分类色：用 agentId 反查 agents 得到 category */
function agentColor(agentId: string): string {
  const a = store.agents.find((x) => x.id === agentId)
  if (!a) return 'var(--c-text-mute)'
  return CATEGORY_META[a.category as AgentCategory]?.color ?? 'var(--c-text-mute)'
}

/* —— 编排流程图布局：横向排列 steps —— */
const NODE_W = 124
const NODE_H = 50
const NODE_Y = 70
const MARGIN_X = 80
const VIEW_W = 720

const nodes = computed(() => {
  const list = task.value?.steps ?? []
  const n = list.length
  const usable = VIEW_W - MARGIN_X * 2
  return list.map((step, i) => {
    const cx = n <= 1 ? VIEW_W / 2 : MARGIN_X + (usable * i) / (n - 1)
    return { step, index: i, cx, cy: NODE_Y }
  })
})

const nodeById = computed<Record<string, (typeof nodes.value)[number]>>(() => {
  const m: Record<string, (typeof nodes.value)[number]> = {}
  for (const node of nodes.value) m[node.step.id] = node
  return m
})

/* 连线：基于 step.dependsOn，体现“哪个智能体调了哪个” */
interface FlowLink {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  status: StepStatus
  label: string
}
const links = computed<FlowLink[]>(() => {
  const res: FlowLink[] = []
  for (const node of nodes.value) {
    const step = node.step
    for (const depId of step.dependsOn ?? []) {
      const from = nodeById.value[depId]
      if (!from) continue
      res.push({
        id: `${depId}->${step.id}`,
        x1: from.cx,
        y1: from.cy + NODE_H / 2,
        x2: node.cx,
        y2: node.cy - NODE_H / 2,
        color: agentColor(step.agentId),
        status: step.status,
        label: `${from.step.agentName} → ${step.agentName}`,
      })
    }
  }
  return res
})

/** 连线样式类：done=实色 / running=流动 / failed=红 / pending=灰静 */
function linkClass(status: StepStatus): string {
  return {
    done: 'flow-link is-done',
    running: 'flow-link is-running',
    failed: 'flow-link is-failed',
    pending: 'flow-link is-pending',
  }[status]
}
function linkStroke(l: FlowLink): string {
  if (l.status === 'failed') return '#f56c6c'
  if (l.status === 'pending') return 'var(--c-text-mute)'
  return l.color
}

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push({ name: 'home' })
}

/* 结构化成果 */
const result = computed<TaskResult | undefined>(() => task.value?.structuredResult)
const showResultPlaceholder = computed(() => task.value?.status === 'running')
</script>

<template>
  <div class="task-detail">
    <!-- 404 -->
    <div v-if="!task" class="not-found glass">
      <p>任务不存在</p>
      <el-button type="primary" plain @click="goBack">返回</el-button>
    </div>

    <template v-else>
      <!-- 顶部 -->
      <header class="head glass">
        <button class="back" type="button" @click="goBack">← 返回</button>
        <h1 class="prompt">{{ task.prompt }}</h1>
        <el-tag v-if="statusMeta" :type="statusMeta.type" effect="dark" round>
          {{ statusMeta.label }}
        </el-tag>
      </header>

      <!-- 编排流程图 -->
      <section class="panel glass">
        <div class="panel-title">
          <span class="bar" />
          编排流程图 · 智能体互调链
        </div>
        <svg class="flow" viewBox="0 0 720 200" role="img" aria-label="任务编排流程图">
          <defs>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
            </marker>
          </defs>

          <!-- 连线（画在节点下） -->
          <g class="links">
            <line
              v-for="l in links"
              :key="l.id"
              :class="linkClass(l.status)"
              :x1="l.x1"
              :y1="l.y1"
              :x2="l.x2"
              :y2="l.y2"
              :stroke="linkStroke(l)"
              marker-end="url(#flow-arrow)"
            >
              <title>{{ l.label }}</title>
            </line>
          </g>

          <!-- 节点 -->
          <g v-for="node in nodes" :key="node.step.id" class="node" :class="`is-${node.step.status}`">
            <circle
              v-if="node.step.status === 'running'"
              class="node-pulse"
              :cx="node.cx"
              :cy="node.cy"
              :r="NODE_W / 2"
              :stroke="stepColor(node.step.status)"
              fill="none"
            />
            <rect
              class="node-box"
              :x="node.cx - NODE_W / 2"
              :y="node.cy - NODE_H / 2"
              :width="NODE_W"
              :height="NODE_H"
              rx="10"
              :stroke="stepColor(node.step.status)"
            />
            <text class="node-idx" :x="node.cx - NODE_W / 2 + 12" :y="node.cy - NODE_H / 2 + 16">
              {{ node.index + 1 }}
            </text>
            <text class="node-name" :x="node.cx" :y="node.cy - 4" text-anchor="middle">
              {{ node.step.agentName }}
            </text>
            <text class="node-act" :x="node.cx" :y="node.cy + 14" text-anchor="middle">
              {{ node.step.action.length > 7 ? node.step.action.slice(0, 7) + '…' : node.step.action }}
            </text>
            <text class="node-cap" :x="node.cx" :y="node.cy + NODE_H / 2 + 16" text-anchor="middle">
              {{ node.step.action }}
            </text>
          </g>
        </svg>
        <p class="legend-hint">
          <span class="dot done" />已完成
          <span class="dot running" />进行中
          <span class="dot pending" />等待
          <span class="dot failed" />失败
          · 箭头表示「上游智能体产出 → 下游智能体消费」
        </p>
      </section>

      <!-- 步骤时间线 -->
      <section class="panel glass">
        <div class="panel-title"><span class="bar" />协作步骤</div>
        <el-timeline class="steps">
          <el-timeline-item
            v-for="(step, i) in task.steps"
            :key="step.id"
            :color="stepColor(step.status)"
            :hollow="step.status === 'pending'"
          >
            <div class="step-row">
              <span class="step-no">#{{ i + 1 }}</span>
              <span class="step-agent">{{ step.agentName }}</span>
              <span class="step-action">{{ step.action }}</span>
              <el-tag size="small" :type="statusMeta && step.status === 'done' ? 'success'
                : step.status === 'running' ? 'primary'
                : step.status === 'failed' ? 'danger' : 'info'" effect="plain" round>
                {{ stepLabel(step.status) }}
              </el-tag>
            </div>
            <p v-if="step.output" class="step-output">{{ step.output }}</p>
            <p v-else class="step-output mute">暂无输出</p>
          </el-timeline-item>
        </el-timeline>
      </section>

      <!-- 结构化成果 -->
      <section class="panel glass">
        <div class="panel-title"><span class="bar" />结构化成果</div>

        <div v-if="showResultPlaceholder" class="placeholder">
          编排进行中，完成后将生成结构化成果…
        </div>

        <template v-else-if="result">
          <h3 class="result-title">{{ result.title }}</h3>
          <p class="result-summary">{{ result.summary }}</p>

          <!-- 比价表 -->
          <table v-if="result.kind === 'comparison' && result.columns && result.rows" class="cmp">
            <thead>
              <tr>
                <th v-for="col in result.columns" :key="col">{{ col }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, ri) in result.rows" :key="ri">
                <td v-for="col in result.columns" :key="col">{{ row[col] }}</td>
              </tr>
            </tbody>
          </table>

          <!-- 行程时间表 -->
          <ul v-else-if="result.kind === 'itinerary' && result.items" class="itinerary">
            <li v-for="(it, idx) in result.items" :key="idx">
              <span class="time">{{ it.time }}</span>
              <div class="it-body">
                <p class="it-title">{{ it.title }}</p>
                <p v-if="it.detail" class="it-detail">{{ it.detail }}</p>
              </div>
            </li>
          </ul>

          <!-- 攻略 DAY 清单 -->
          <ul v-else-if="result.kind === 'guide' && result.items" class="guide">
            <li v-for="(it, idx) in result.items" :key="idx">
              <p class="it-title">{{ it.title }}</p>
              <p v-if="it.detail" class="it-detail">{{ it.detail }}</p>
            </li>
          </ul>

          <!-- 通用列表 -->
          <ul v-else-if="result.items" class="generic">
            <li v-for="(it, idx) in result.items" :key="idx">
              <p class="it-title">{{ it.title }}</p>
              <p v-if="it.detail" class="it-detail">{{ it.detail }}</p>
            </li>
          </ul>
        </template>

        <div v-else class="placeholder">该任务暂无结构化成果。</div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.task-detail {
  max-width: 980px;
  margin: 0 auto;
  padding: 24px 16px 48px;
  box-sizing: border-box;
}

.glass {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
  backdrop-filter: blur(6px);
}

/* 404 */
.not-found {
  padding: 48px 24px;
  text-align: center;
  color: var(--c-text-dim);
}
.not-found p {
  font-size: 18px;
  margin: 0 0 16px;
}

/* 顶部 */
.head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.back {
  background: transparent;
  border: 1px solid var(--c-border);
  color: var(--c-text-dim);
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}
.back:hover {
  color: var(--c-accent);
  border-color: var(--c-accent);
}
.prompt {
  flex: 1;
  min-width: 200px;
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--c-text);
  line-height: 1.4;
}

/* 面板 */
.panel {
  padding: 18px 20px;
  margin-bottom: 18px;
}
.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
  margin-bottom: 16px;
}
.bar {
  width: 4px;
  height: 15px;
  border-radius: 2px;
  background: var(--c-accent);
}

/* 流程图 */
.flow {
  display: block;
  width: 100%;
  height: auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.node-box {
  fill: rgba(255, 255, 255, 0.05);
  stroke-width: 2.5;
}
.node-idx {
  fill: var(--c-text-mute);
  font-size: 11px;
  font-weight: 700;
}
.node-name {
  fill: var(--c-text);
  font-size: 13px;
  font-weight: 600;
}
.node-act {
  fill: var(--c-text-dim);
  font-size: 10px;
}
.node-cap {
  fill: var(--c-text-mute);
  font-size: 10px;
}
.node-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: node-pulse 1.6s ease-out infinite;
}
@keyframes node-pulse {
  0% { transform: scale(1); opacity: 0.5; }
  100% { transform: scale(1.6); opacity: 0; }
}

/* 连线 */
.flow-link {
  stroke-width: 2.5;
  fill: none;
}
.flow-link.is-done { stroke-dasharray: none; }
.flow-link.is-failed { stroke-dasharray: none; }
.flow-link.is-pending {
  stroke-width: 2;
  stroke-dasharray: 4 5;
  opacity: 0.6;
}
.flow-link.is-running {
  stroke-dasharray: 6 6;
  animation: link-flow 0.8s linear infinite;
}
@keyframes link-flow {
  to { stroke-dashoffset: -12; }
}

.legend-hint {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--c-text-mute);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-left: 8px;
}
.dot.done { background: var(--c-green); }
.dot.running { background: var(--c-accent); }
.dot.pending { background: var(--c-text-mute); }
.dot.failed { background: #f56c6c; }

/* 时间线 */
.steps {
  padding-left: 4px;
}
.step-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.step-no {
  color: var(--c-text-mute);
  font-weight: 700;
  font-size: 13px;
}
.step-agent {
  color: var(--c-text);
  font-weight: 600;
}
.step-action {
  color: var(--c-text-dim);
  font-size: 13px;
}
.step-output {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--c-text-dim);
}
.step-output.mute {
  color: var(--c-text-mute);
  font-style: italic;
}

/* 成果 */
.result-title {
  margin: 0 0 6px;
  font-size: 17px;
  color: var(--c-text);
}
.result-summary {
  margin: 0 0 16px;
  color: var(--c-text-dim);
  font-size: 14px;
}
.placeholder {
  padding: 24px;
  text-align: center;
  color: var(--c-text-mute);
  font-size: 14px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed var(--c-border);
  border-radius: 8px;
}

/* 比价表 */
.cmp {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  color: var(--c-text);
}
.cmp th,
.cmp td {
  border: 1px solid var(--c-border);
  padding: 10px 12px;
  text-align: left;
}
.cmp th {
  background: rgba(255, 255, 255, 0.06);
  color: var(--c-text-dim);
  font-weight: 600;
}
.cmp tbody tr:nth-child(odd) {
  background: rgba(255, 255, 255, 0.02);
}

/* 行程 / 攻略 / 通用列表 */
.itinerary,
.guide,
.generic {
  list-style: none;
  margin: 0;
  padding: 0;
}
.itinerary li {
  display: flex;
  gap: 14px;
  padding: 10px 0;
  border-bottom: 1px solid var(--c-border);
}
.itinerary .time {
  flex: 0 0 54px;
  color: var(--c-accent);
  font-weight: 600;
  font-size: 13px;
  padding-top: 2px;
}
.guide li,
.generic li {
  padding: 10px 0;
  border-bottom: 1px solid var(--c-border);
}
.it-title {
  margin: 0 0 4px;
  color: var(--c-text);
  font-weight: 600;
  font-size: 14px;
}
.it-detail {
  margin: 0;
  color: var(--c-text-dim);
  font-size: 13px;
  line-height: 1.6;
}

@media (prefers-reduced-motion: reduce) {
  .node-pulse,
  .flow-link.is-running {
    animation: none;
  }
}
</style>
