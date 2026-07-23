<script setup lang="ts">
import { computed } from 'vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { OWNER_META } from '@/config/agentCatalog'
import type { BroadcastTask, StepStatus, TaskStatus } from '@/types/agent'

const store = useAgentNetworkStore()

/** 最新 12 张卡片（最新在前） */
const cards = computed<BroadcastTask[]>(() => store.broadcastTasks.slice(0, 12))

const ownerMeta = (t: BroadcastTask) => OWNER_META[t.initiatorType]

const STATE_META: Record<TaskStatus, { label: string; cls: string }> = {
  queued: { label: '排队中', cls: 'queued' },
  running: { label: '进行中', cls: 'running' },
  done: { label: '已完成', cls: 'done' },
  failed: { label: '执行失败', cls: 'failed' },
}

const STEP_META: Record<StepStatus, { label: string; cls: string }> = {
  pending: { label: '待执行', cls: 'pending' },
  running: { label: '进行中', cls: 'running' },
  done: { label: '已完成', cls: 'done' },
  failed: { label: '失败', cls: 'failed' },
}

/** 发起时间：YYYYMMDD */
const fmtDate = (t: number) => {
  const d = new Date(t)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`
}

/** 耗时：≥1000ms 显示 x.xs，否则 xxxms */
const fmtCost = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`)
</script>

<template>
  <section class="live-broadcast">
    <header class="lb-header">
      <div class="lb-title">
        <span class="lb-dot" aria-hidden="true"></span>
        <h3>📣 实时播报</h3>
      </div>
      <span class="lb-status">
        <span class="lb-status-dot" aria-hidden="true"></span>
        在线智能体协作中
      </span>
    </header>

    <div class="lb-list-wrap">
      <TransitionGroup name="bc-list" tag="ul" class="lb-cards">
        <li v-for="t in cards" :key="t.id" class="lb-card">
          <!-- 卡片表头 -->
          <div class="lb-card-head">
            <div class="lb-row1">
              <span class="lb-task-name" :title="t.taskName">{{ t.taskName }}</span>
              <span class="lb-state" :class="STATE_META[t.status].cls">
                <i class="lb-state-dot" />
                {{ STATE_META[t.status].label }}
              </span>
            </div>
            <div class="lb-row2">
              <span class="lb-role lb-role--merchant">🛒 商家</span>
              <span
                class="lb-owner"
                :style="{ color: ownerMeta(t).color, borderColor: ownerMeta(t).color }"
              >
                {{ ownerMeta(t).icon }} {{ ownerMeta(t).short }}
              </span>
              <span class="lb-owner-name" :title="t.initiatorName">{{ t.initiatorName }}</span>
              <span class="lb-time">{{ fmtDate(t.createdAt) }}</span>
            </div>
          </div>

          <!-- 卡片内容：每个智能体一行（状态点 + 名称 + 动作 + 产出 + 耗时 + 状态标签） -->
          <div class="lb-chain">
            <div
              v-for="step in t.steps"
              :key="step.id"
              class="lb-step"
              :class="`is-${step.status}`"
            >
              <span class="lb-step-dot" />
              <div class="lb-step-body">
                <span class="lb-step-name">{{ step.agentName }}</span>
                <span class="lb-step-action">{{ step.action }}</span>
                <span v-if="step.output" class="lb-step-output">
                  <span class="lb-output-label">产出</span>
                  <span class="lb-output-text">{{ step.output }}</span>
                </span>
                <span v-if="step.costMs" class="lb-step-cost">⏱ {{ fmtCost(step.costMs) }}</span>
                <span class="lb-step-tag">{{ STEP_META[step.status].label }}</span>
              </div>
            </div>
          </div>
        </li>
      </TransitionGroup>

      <p v-if="cards.length === 0" class="lb-empty">暂无播报，正在连接互联网络…</p>
    </div>
  </section>
</template>

<style scoped>
.live-broadcast {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-left: 4px solid rgba(247, 183, 51, 0.85);
  border-radius: 14px;
  padding: 14px 16px 16px;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.lb-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.lb-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.lb-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #ffd98a;
  letter-spacing: 0.5px;
}

.lb-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ef4444;
  box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6);
  animation: lb-pulse 1.4s ease-out infinite;
}

@keyframes lb-pulse {
  0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6); }
  70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
  100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

.lb-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--c-text-dim);
}

.lb-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 6px rgba(52, 211, 153, 0.8);
}

.lb-list-wrap {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.lb-cards {
  list-style: none;
  margin: 0;
  padding: 0;
}

/* ===== 单个任务卡片 ===== */
.lb-card {
  padding: 11px 13px;
  margin-bottom: 10px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid var(--c-border);
  border-radius: 11px;
  transition: background 0.2s ease;
}

.lb-card:hover {
  background: rgba(255, 255, 255, 0.07);
}

.lb-card-head {
  margin-bottom: 9px;
}

.lb-row1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 6px;
}

.lb-task-name {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  color: #eef2fb;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lb-state {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid;
}

.lb-state-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.lb-state.running {
  color: #7aa2ff;
  border-color: rgba(91, 140, 255, 0.45);
  background: rgba(91, 140, 255, 0.12);
}
.lb-state.running .lb-state-dot {
  animation: lb-pulse 1.4s ease-out infinite;
}
.lb-state.done {
  color: #4fd6a0;
  border-color: rgba(52, 211, 153, 0.4);
  background: rgba(52, 211, 153, 0.1);
}
.lb-state.failed {
  color: #f78a8a;
  border-color: rgba(239, 68, 68, 0.45);
  background: rgba(239, 68, 68, 0.1);
}
.lb-state.queued {
  color: #b9c2d6;
  border-color: rgba(150, 160, 180, 0.35);
  background: rgba(255, 255, 255, 0.05);
}

.lb-row2 {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lb-owner {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.04);
}

/* 角色标签：商家（需求方，暖橙） */
.lb-role {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid;
  white-space: nowrap;
}
.lb-role--merchant {
  color: #fdba74;
  border-color: rgba(251, 146, 60, 0.5);
  background: rgba(251, 146, 60, 0.16);
}

.lb-owner-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  color: #c6cee0;
}

.lb-time {
  flex: 0 0 auto;
  margin-left: auto;
  font-variant-numeric: tabular-nums;
  font-size: 11.5px;
  color: var(--c-text-mute);
}

/* ===== 智能体调用链 ===== */
.lb-chain {
  display: flex;
  flex-direction: column;
}

.lb-step {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 0 5px 2px;
  min-width: 0;
}

.lb-step-dot {
  flex: 0 0 auto;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid;
  background: #1a1f2e;
}

.lb-step.is-done .lb-step-dot {
  border-color: #34d399;
  background: #34d399;
  box-shadow: 0 0 6px rgba(52, 211, 153, 0.6);
}
.lb-step.is-running .lb-step-dot {
  border-color: #5b8cff;
  background: rgba(91, 140, 255, 0.25);
  animation: lb-pulse 1.4s ease-out infinite;
}
.lb-step.is-failed .lb-step-dot {
  border-color: #ef4444;
  background: #ef4444;
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.6);
}
.lb-step.is-pending .lb-step-dot {
  border-color: #6b7488;
  background: #2a3142;
}

.lb-step-body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  overflow: hidden;
}

.lb-step-name {
  flex: 0 0 auto;
  font-size: 13px;
  font-weight: 600;
  color: #d7deec;
  white-space: nowrap;
}

.lb-step-action {
  flex: 0 0 auto;
  font-size: 12px;
  color: var(--c-text-dim);
  white-space: nowrap;
}

.lb-step-tag {
  flex: 0 0 auto;
  font-size: 10.5px;
  padding: 0 6px;
  border-radius: 6px;
  border: 1px solid var(--c-border);
  color: var(--c-text-mute);
  white-space: nowrap;
}

.lb-step-output {
  flex: 1 1 auto;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #a8b2c7;
  overflow: hidden;
}

.lb-output-label {
  flex: 0 0 auto;
  font-size: 10px;
  font-weight: 600;
  padding: 0 5px;
  border-radius: 4px;
  background: rgba(91, 140, 255, 0.12);
  color: #8fb1ff;
  white-space: nowrap;
}

.lb-output-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lb-step-cost {
  flex: 0 0 auto;
  font-size: 10.5px;
  color: var(--c-text-mute);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.lb-step.is-done .lb-step-tag {
  color: #8fe0b4;
  border-color: rgba(52, 211, 153, 0.35);
}
.lb-step.is-running .lb-step-tag {
  color: #a9c4ff;
  border-color: rgba(91, 140, 255, 0.4);
}
.lb-step.is-failed .lb-step-tag {
  color: #f7a3a3;
  border-color: rgba(239, 68, 68, 0.4);
}

.lb-empty {
  text-align: center;
  color: var(--c-text-mute);
  font-size: 13px;
  padding: 20px 0;
}

/* TransitionGroup 新条目滑入 */
.bc-list-enter-active,
.bc-list-leave-active {
  transition: all 0.35s ease;
}
.bc-list-enter-from {
  opacity: 0;
  transform: translateX(-16px);
}
.bc-list-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
.bc-list-leave-active {
  position: absolute;
  width: calc(100% - 32px);
}

@media (prefers-reduced-motion: reduce) {
  .lb-dot,
  .lb-state.running .lb-state-dot,
  .lb-step.is-running .lb-step-dot { animation: none; }
  .bc-list-enter-active,
  .bc-list-leave-active { transition: none; }
}
</style>
