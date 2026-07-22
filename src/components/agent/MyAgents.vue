<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META, OWNER_META } from '@/config/agentCatalog'
import type { Agent } from '@/types/agent'

const store = useAgentNetworkStore()

/** 当前用户创建的智能体（排除平台官方与市场智能体） */
const myAgents = computed<Agent[]>(() => store.agents.filter((a) => a.createdByUser))

const expanded = ref<Record<string, boolean>>({})

function toggle(id: string) {
  expanded.value[id] = !expanded.value[id]
}

function meta(a: Agent) {
  return CATEGORY_META[a.category]
}
function owner(a: Agent) {
  return OWNER_META[a.provider?.type ?? 'official']
}

/** 成功率：成功 / (成功 + 失败) */
function successRate(a: Agent): string {
  const total = (a.successCount ?? 0) + (a.failCount ?? 0)
  if (total === 0) return '—'
  return `${Math.round(((a.successCount ?? 0) / total) * 100)}%`
}

function agentLogs(id: string) {
  return store.logs.filter((l) => l.agentId === id)
}

const fmt = (t: number) => new Date(t).toLocaleTimeString('zh-CN', { hour12: false })
const fmtNum = (n: number) =>
  n >= 10000 ? `${(n / 10000).toFixed(1)}w` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
</script>

<template>
  <div class="my-agents">
    <p v-if="myAgents.length === 0" class="ma-empty">
      你还没有创建智能体。前往开发者中心即可创建你的远程 / 本机智能体。
    </p>

    <article
      v-for="a in myAgents"
      :key="a.id"
      class="ma-card glass"
      :style="{ '--cat': meta(a).color }"
    >
      <div class="ma-head">
        <div class="ma-title">
          <span class="ma-icon">{{ meta(a).icon }}</span>
          <div>
            <div class="ma-name">
              {{ a.name }}
              <span class="ma-owner" :style="{ color: owner(a).color, borderColor: owner(a).color }">
                {{ owner(a).short }}
              </span>
              <span class="ma-type" :class="a.type">{{ a.type === 'remote' ? '远程' : '本机' }}</span>
            </div>
            <div class="ma-sub">{{ meta(a).label }} · {{ a.description }}</div>
          </div>
        </div>
        <span class="ma-status" :class="a.status">
          <i class="ma-dot" /> {{ a.status === 'busy' ? '协作中' : a.status === 'offline' ? '离线' : '空闲' }}
        </span>
      </div>

      <div class="ma-stats">
        <div class="ma-stat">
          <span class="ma-stat-num">{{ fmtNum(a.callsCount) }}</span>
          <span class="ma-stat-label">调用次数</span>
        </div>
        <div class="ma-stat">
          <span class="ma-stat-num">{{ a.successCount ?? 0 }}</span>
          <span class="ma-stat-label">成功</span>
        </div>
        <div class="ma-stat">
          <span class="ma-stat-num">{{ a.failCount ?? 0 }}</span>
          <span class="ma-stat-label">失败</span>
        </div>
        <div class="ma-stat">
          <span class="ma-stat-num">{{ successRate(a) }}</span>
          <span class="ma-stat-label">完成率</span>
        </div>
        <div class="ma-stat">
          <span class="ma-stat-num ma-earn">¥{{ a.earnings ?? 0 }}</span>
          <span class="ma-stat-label">累计收益</span>
        </div>
      </div>

      <div class="ma-fail" :class="{ on: (a.failCount ?? 0) > 0 }">
        <span class="ma-fail-label">最近失败原因</span>
        <span class="ma-fail-text">{{ a.lastFailureReason ?? '暂无失败记录' }}</span>
      </div>

      <div class="ma-foot">
        <span class="ma-result">最近：{{ a.lastResult ?? '尚未执行' }}</span>
        <button class="ma-logbtn" type="button" @click="toggle(a.id)">
          {{ expanded[a.id] ? '收起日志' : `查看日志 (${agentLogs(a.id).length})` }}
        </button>
      </div>

      <div v-if="expanded[a.id]" class="ma-logs">
        <p v-if="agentLogs(a.id).length === 0" class="ma-log-empty">暂无该智能体的执行日志。</p>
        <ul v-else class="ma-log-list">
          <li v-for="log in agentLogs(a.id)" :key="log.id" class="ma-log-item">
            <span class="ma-log-time">{{ fmt(log.createdAt) }}</span>
            <span class="ma-log-text">{{ log.text }}</span>
          </li>
        </ul>
      </div>
    </article>
  </div>
</template>

<style scoped>
.my-agents {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ma-empty {
  margin: 0;
  padding: 28px;
  text-align: center;
  color: var(--c-text-mute);
  font-size: 13.5px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px dashed var(--c-border);
  border-radius: var(--radius-sm);
}

.ma-card {
  padding: 18px 20px;
}

.ma-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.ma-title {
  display: flex;
  gap: 12px;
  align-items: center;
}

.ma-icon {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  font-size: 21px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--cat) 18%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 40%, transparent);
}

.ma-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--c-text);
  display: flex;
  align-items: center;
  gap: 8px;
}

.ma-type {
  font-size: 10.5px;
  padding: 1px 7px;
  border-radius: 6px;
  font-weight: 500;
  color: var(--c-text-dim);
  border: 1px solid var(--c-border-strong);
}

.ma-owner {
  font-size: 10.5px;
  padding: 1px 7px;
  border-radius: 6px;
  font-weight: 500;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.04);
}

.ma-type.local {
  color: #9fd0ff;
  border-color: rgba(91, 140, 255, 0.45);
  background: rgba(91, 140, 255, 0.1);
}

.ma-sub {
  font-size: 12px;
  color: var(--c-text-dim);
  margin-top: 3px;
  max-width: 520px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ma-status {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--c-text-mute);
}

.ma-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #6b7488;
}

.ma-status.busy {
  color: #7ee0b0;
}

.ma-status.busy .ma-dot {
  background: var(--c-green);
  box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.6);
  animation: ma-pulse 1.4s ease-out infinite;
}

@keyframes ma-pulse {
  0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); }
  70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); }
  100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

.ma-stats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin: 16px 0 14px;
}

.ma-stat {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  text-align: center;
}

.ma-stat-num {
  font-size: 19px;
  font-weight: 700;
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.ma-earn {
  color: #ffd98a;
}

.ma-stat-label {
  font-size: 11px;
  color: var(--c-text-dim);
}

.ma-fail {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--c-border);
  font-size: 12.5px;
}

.ma-fail.on {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.32);
}

.ma-fail-label {
  flex: 0 0 auto;
  color: var(--c-text-dim);
}

.ma-fail-text {
  color: #f1a8a8;
  font-weight: 500;
}

.ma-fail:not(.on) .ma-fail-text {
  color: var(--c-text-mute);
  font-weight: 400;
}

.ma-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
}

.ma-result {
  font-size: 12px;
  color: var(--c-text-mute);
}

.ma-logbtn {
  font-size: 12.5px;
  color: #cdd9ff;
  background: rgba(122, 92, 255, 0.12);
  border: 1px solid rgba(122, 92, 255, 0.32);
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.ma-logbtn:hover {
  background: rgba(122, 92, 255, 0.22);
}

.ma-logs {
  margin-top: 12px;
  border-top: 1px solid var(--c-border);
  padding-top: 12px;
}

.ma-log-empty {
  margin: 0;
  font-size: 12.5px;
  color: var(--c-text-mute);
}

.ma-log-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 220px;
  overflow-y: auto;
}

.ma-log-item {
  display: flex;
  gap: 10px;
  padding: 7px 8px;
  font-size: 12.5px;
  border-radius: 8px;
}

.ma-log-item:nth-child(odd) {
  background: rgba(255, 255, 255, 0.03);
}

.ma-log-time {
  flex: 0 0 auto;
  color: var(--c-text-mute);
  font-variant-numeric: tabular-nums;
}

.ma-log-text {
  color: #d7deec;
  word-break: break-word;
}

@media (max-width: 720px) {
  .ma-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .ma-sub {
    max-width: 200px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ma-status.busy .ma-dot {
    animation: none;
  }
}
</style>
