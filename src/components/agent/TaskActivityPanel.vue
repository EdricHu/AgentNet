<script setup lang="ts">
import { computed } from 'vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { OWNER_META } from '@/config/agentCatalog'
import type { AgentDoneFeed, TaskOutcomeFeed, ProviderType } from '@/types/agent'

const store = useAgentNetworkStore()

const outcomes = computed<TaskOutcomeFeed[]>(() => store.outcomeFeeds.slice(0, 10))
const agentDones = computed<AgentDoneFeed[]>(() => store.agentDoneFeeds.slice(0, 10))

const ownerMeta = (type: ProviderType) => OWNER_META[type]

/** 完成时间：MM-DD HH:mm */
const fmtTime = (t: number) => {
  const d = new Date(t)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** 把标题里的数字高亮，营造“报喜”感；cls 控制高亮配色（绿系/紫系）。
 *  单位集合覆盖模板中所有量词（吨/元/万/家/类/车/名/份/个/款/处/项/笔/字/日/种/小时…），
 *  确保"匹配10家""扫描8类""调度30车""交付9小时""19000元/吨"等量化指标全部高亮。 */
const highlightNumbers = (text: string, cls = 'ta-num') =>
  text.replace(
    /(\d[\d,\.]*(?:\s*(?:小时|分钟|天|[%％]|[吨元万家类车名份个款处项笔字日时分次位条篇期倍层节单月周年种])(?:[／/]吨)?))/g,
    `<span class="${cls}">$1</span>`,
  )
</script>

<template>
  <section class="task-activity">
    <!-- 子模块一：任务成果播报 -->
    <div class="ta-sub ta-sub--outcome">
      <header class="ta-head">
        <div class="ta-title">
          <span class="ta-dot ta-dot--green" aria-hidden="true" />
          <h3>🎯 任务成果播报</h3>
        </div>
        <span class="ta-hint">商家达成</span>
      </header>

      <div class="ta-feed">
        <TransitionGroup name="ta-list" tag="ul" class="ta-items">
          <li v-for="o in outcomes" :key="o.id" class="ta-item">
            <div class="ta-item-top">
              <span class="ta-role ta-role--merchant">🛒 商家</span>
              <span
                class="ta-owner"
                :style="{ color: ownerMeta(o.initiatorType).color, borderColor: ownerMeta(o.initiatorType).color }"
              >
                {{ ownerMeta(o.initiatorType).icon }} {{ ownerMeta(o.initiatorType).short }}
              </span>
              <span class="ta-time">{{ fmtTime(o.completedAt) }}</span>
            </div>
            <p class="ta-item-title" v-html="highlightNumbers(o.title)" />
          </li>
        </TransitionGroup>
        <p v-if="outcomes.length === 0" class="ta-empty">暂无成果，等待任务完成…</p>
      </div>
    </div>

    <!-- 子模块二：智能体完成情况播报 -->
    <div class="ta-sub ta-sub--agent">
      <header class="ta-head">
        <div class="ta-title">
          <span class="ta-dot" aria-hidden="true" />
          <h3>🤖 智能体完成情况播报</h3>
        </div>
        <span class="ta-hint">服务商产出</span>
      </header>

      <div class="ta-feed">
        <TransitionGroup name="ta-list" tag="ul" class="ta-items">
          <li v-for="a in agentDones" :key="a.id" class="ta-item">
            <div class="ta-item-top">
              <span class="ta-role ta-role--provider">🛠️ 服务商</span>
              <span
                class="ta-owner"
                :style="{ color: ownerMeta(a.ownerType).color, borderColor: ownerMeta(a.ownerType).color }"
              >
                {{ ownerMeta(a.ownerType).icon }} {{ ownerMeta(a.ownerType).short }}
              </span>
              <span class="ta-time">{{ fmtTime(a.completedAt) }}</span>
            </div>
            <p class="ta-item-title" v-html="highlightNumbers(a.title, 'ta-num--agent')" />
          </li>
        </TransitionGroup>
        <p v-if="agentDones.length === 0" class="ta-empty">暂无节点产出…</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.task-activity {
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 16px;
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  box-shadow: none;
}

.ta-sub {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  padding: 14px 16px 16px;
  border: 1px solid var(--c-border);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.ta-sub:hover {
  border-color: var(--c-border-strong);
}

/* 任务成果播报：翡翠绿主题（达成 / 收益） */
.ta-sub--outcome {
  background:
    linear-gradient(180deg, rgba(52, 211, 153, 0.10), rgba(52, 211, 153, 0.02) 60%, rgba(255, 255, 255, 0.02));
  border-left: 4px solid rgba(52, 211, 153, 0.85);
}

/* 智能体完成情况播报：AI 蓝紫主题（智能体 / 节点） */
.ta-sub--agent {
  background:
    linear-gradient(180deg, rgba(139, 122, 255, 0.10), rgba(139, 122, 255, 0.02) 60%, rgba(255, 255, 255, 0.02));
  border-left: 4px solid rgba(139, 122, 255, 0.85);
}

.ta-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0 10px;
  margin-bottom: 8px;
  flex: 0 0 auto;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.ta-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ta-title h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #cdd9ff;
  letter-spacing: 0.5px;
}

.ta-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #8b7aff;
  box-shadow: 0 0 0 0 rgba(139, 122, 255, 0.6);
  animation: ta-pulse 1.4s ease-out infinite;
}
.ta-dot--green {
  background: #34d399;
  box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.6);
  animation: ta-pulse-green 1.4s ease-out infinite;
}

@keyframes ta-pulse {
  0% { box-shadow: 0 0 0 0 rgba(139, 122, 255, 0.6); }
  70% { box-shadow: 0 0 0 10px rgba(139, 122, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(139, 122, 255, 0); }
}
@keyframes ta-pulse-green {
  0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.6); }
  70% { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); }
  100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

.ta-hint {
  font-size: 11.5px;
  color: var(--c-text-mute);
}

.ta-feed {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  position: relative;
}

.ta-items {
  list-style: none;
  margin: 0;
  padding: 0;
}

.ta-item {
  padding: 10px 12px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.ta-item:hover {
  background: rgba(255, 255, 255, 0.07);
}

/* 任务成果播报卡片：绿色系 */
.ta-sub--outcome .ta-item {
  background: rgba(52, 211, 153, 0.06);
  border-color: rgba(52, 211, 153, 0.16);
}
.ta-sub--outcome .ta-item:hover {
  background: rgba(52, 211, 153, 0.12);
  border-color: rgba(52, 211, 153, 0.3);
}

/* 智能体完成情况播报卡片：紫色系 */
.ta-sub--agent .ta-item {
  background: rgba(139, 122, 255, 0.06);
  border-color: rgba(139, 122, 255, 0.16);
}
.ta-sub--agent .ta-item:hover {
  background: rgba(139, 122, 255, 0.12);
  border-color: rgba(139, 122, 255, 0.3);
}

.ta-item-top {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin-bottom: 6px;
}

.ta-owner {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.04);
}

/* 角色标签：商家（需求方，暖橙）/ 服务商（供给方，冷蓝） */
.ta-role {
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
.ta-role--merchant {
  color: #fdba74;
  border-color: rgba(251, 146, 60, 0.5);
  background: rgba(251, 146, 60, 0.16);
}
.ta-role--provider {
  color: #7dd3fc;
  border-color: rgba(56, 189, 248, 0.5);
  background: rgba(56, 189, 248, 0.16);
}

.ta-time {
  flex: 0 0 auto;
  margin-left: auto;
  font-variant-numeric: tabular-nums;
  font-size: 11px;
  color: var(--c-text-mute);
}

.ta-item-title {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #d7deec;
  word-break: break-word;
}

/* 成果播报数字高亮：报喜感（绿系呼应） */
:deep(.ta-num) {
  color: #6ee7b7;
  font-weight: 800;
  font-size: 1.08em;
  text-shadow: 0 0 10px rgba(52, 211, 153, 0.35);
}

/* 智能体成果数字高亮：紫系呼应 AI 蓝紫主题 */
:deep(.ta-num--agent) {
  color: #a78bfa;
  font-weight: 800;
  font-size: 1.08em;
  text-shadow: 0 0 10px rgba(139, 122, 255, 0.4);
}
/* 智能体名（标题前缀）紫色高亮 */
:deep(.ta-agent-name) {
  color: #c4b5fd;
  font-weight: 700;
}

.ta-empty {
  text-align: center;
  color: var(--c-text-mute);
  font-size: 12.5px;
  padding: 16px 0;
}

/* TransitionGroup 新条目滑入 */
.ta-list-enter-active,
.ta-list-leave-active {
  transition: all 0.35s ease;
}
.ta-list-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}
.ta-list-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
.ta-list-leave-active {
  position: absolute;
  width: calc(100% - 24px);
}

@media (prefers-reduced-motion: reduce) {
  .ta-dot,
  .ta-dot--green { animation: none; }
  .ta-list-enter-active,
  .ta-list-leave-active { transition: none; }
}
</style>
