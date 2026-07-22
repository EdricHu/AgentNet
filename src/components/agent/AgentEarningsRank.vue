<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META, OWNER_META } from '@/config/agentCatalog'
import type { Agent } from '@/types/agent'

const store = useAgentNetworkStore()
const router = useRouter()

type Period = 'day' | 'week' | 'month' | 'quarter' | 'year'
const PERIODS: { key: Period; label: string; factor: number }[] = [
  { key: 'day', label: '日榜', factor: 0.011 },
  { key: 'week', label: '周榜', factor: 0.052 },
  { key: 'month', label: '月榜', factor: 0.23 },
  { key: 'quarter', label: '季度榜', factor: 0.66 },
  { key: 'year', label: '年榜', factor: 1.0 },
]
const active = ref<Period>('week')

/** 确定性伪随机：同一智能体同一周期收益稳定，不同周期有差异 */
function hash(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h
}
function periodEarnings(a: Agent, factor: number): number {
  const jitter = 0.82 + (hash(a.id + active.value) % 1000) / 1000 * 0.36
  return Math.round((a.earnings ?? 0) * factor * jitter)
}

const ranked = computed(() => {
  const factor = PERIODS.find((p) => p.key === active.value)!.factor
  return [...store.agents]
    .filter((a) => (a.earnings ?? 0) > 0)
    .map((a) => ({ agent: a, earn: periodEarnings(a, factor) }))
    .sort((x, y) => y.earn - x.earn)
    .slice(0, 8)
})

const meta = (a: Agent) => CATEGORY_META[a.category]
const owner = (a: Agent) => OWNER_META[a.provider?.type ?? 'official']
const fmt = (n: number) => `¥${n.toLocaleString('zh-CN')}`

function goDetail(a: Agent) {
  router.push(`/agents/${a.id}`)
}
</script>

<template>
  <div class="earn-rank">
    <div class="er-tabs">
      <button
        v-for="p in PERIODS"
        :key="p.key"
        class="er-tab"
        :class="{ active: active === p.key }"
        type="button"
        @click="active = p.key"
      >
        {{ p.label }}
      </button>
    </div>

    <ul class="er-list">
      <li
        v-for="(item, i) in ranked"
        :key="item.agent.id"
        class="er-item"
        :class="{ top: i < 3 }"
        @click="goDetail(item.agent)"
      >
        <span class="er-rank" :class="`rk-${i + 1}`">{{ i + 1 }}</span>
        <span class="er-icon" :style="{ background: meta(item.agent).color + '22', borderColor: meta(item.agent).color + '55' }">
          {{ meta(item.agent).icon }}
        </span>
        <div class="er-info">
          <div class="er-name-row">
            <span class="er-name">{{ item.agent.name }}</span>
            <span
              class="er-owner"
              :style="{ color: owner(item.agent).color, borderColor: owner(item.agent).color }"
            >{{ owner(item.agent).short }}</span>
          </div>
          <div class="er-sub">{{ owner(item.agent).label }} · 累计调用 {{ (item.agent.callsCount ?? 0).toLocaleString('zh-CN') }}</div>
        </div>
        <div class="er-earn">
          <span class="er-earn-num">{{ fmt(item.earn) }}</span>
          <span class="er-earn-label">本期收益</span>
        </div>
      </li>
    </ul>

    <p class="er-foot">平台按调用计费结算，企业智能体在收益榜中占据多数 —— 智能体经济正在平台成型。</p>
  </div>
</template>

<style scoped>
.earn-rank {
  width: 100%;
}

.er-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.er-tab {
  padding: 7px 18px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--c-text-dim);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--c-border);
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
  font-family: inherit;
}
.er-tab:hover {
  color: var(--c-text);
  border-color: var(--c-border-strong);
}
.er-tab.active {
  color: #fff;
  background: var(--c-grad);
  border-color: transparent;
  font-weight: 600;
}

.er-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.er-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.er-item:hover {
  transform: translateY(-3px);
  border-color: rgba(106, 160, 255, 0.5);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.4);
}
.er-item.top {
  background: linear-gradient(180deg, rgba(247, 183, 51, 0.1), rgba(255, 255, 255, 0.025));
  border-color: rgba(247, 183, 51, 0.3);
}

.er-rank {
  flex: 0 0 auto;
  width: 28px;
  text-align: center;
  font-size: 17px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--c-text-mute);
}
.er-rank.rk-1 { color: #ffd76a; }
.er-rank.rk-2 { color: #d7e0f0; }
.er-rank.rk-3 { color: #e0a96a; }

.er-icon {
  flex: 0 0 auto;
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  font-size: 20px;
  border-radius: 12px;
  border: 1px solid;
}

.er-info {
  flex: 1 1 auto;
  min-width: 0;
}
.er-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.er-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--c-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.er-owner {
  flex: 0 0 auto;
  font-size: 10.5px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.04);
}
.er-sub {
  margin-top: 3px;
  font-size: 12px;
  color: var(--c-text-dim);
}

.er-earn {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}
.er-earn-num {
  font-size: 17px;
  font-weight: 800;
  color: var(--c-amber);
  font-variant-numeric: tabular-nums;
}
.er-earn-label {
  font-size: 11px;
  color: var(--c-text-mute);
}

.er-foot {
  margin: 18px 0 0;
  font-size: 12.5px;
  color: var(--c-text-mute);
  line-height: 1.7;
}

@media (max-width: 560px) {
  .er-earn-num { font-size: 15px; }
  .er-sub { font-size: 11px; }
}
</style>
