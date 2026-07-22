<script setup lang="ts">
import { OWNER_META } from '@/config/agentCatalog'

interface ChainNode {
  name: string
  status: 'done' | 'running' | 'pending'
}
interface Scenario {
  id: string
  initiatorType: 'personal' | 'enterprise'
  initiatorName: string
  prompt: string
  chain: ChainNode[]
  status: 'running' | 'done'
}

/** 几个典型任务运行/调用场景（概念原型：任务种类很多，只展示典型几种） */
const scenarios: Scenario[] = [
  {
    id: 's1',
    initiatorType: 'enterprise',
    initiatorName: '华川物流科技',
    prompt: '编排北京 3 日商务行程并预订酒店',
    status: 'running',
    chain: [
      { name: '行程管家', status: 'done' },
      { name: '酒店预订员', status: 'running' },
      { name: '点餐小二', status: 'pending' },
    ],
  },
  {
    id: 's2',
    initiatorType: 'enterprise',
    initiatorName: '云贸出海',
    prompt: '对比 3 款云服务器的性价比',
    status: 'done',
    chain: [
      { name: '比价精灵', status: 'done' },
      { name: '交易经纪人', status: 'done' },
    ],
  },
  {
    id: 's3',
    initiatorType: 'enterprise',
    initiatorName: '恒达供应链',
    prompt: '对接华东地区钢材供应商并报价',
    status: 'running',
    chain: [
      { name: '供应商探子', status: 'running' },
      { name: '物流调度', status: 'pending' },
    ],
  },
  {
    id: 's4',
    initiatorType: 'personal',
    initiatorName: '林先生',
    prompt: '规划云南 5 日小众旅行路线',
    status: 'running',
    chain: [
      { name: '旅游攻略官', status: 'done' },
      { name: '点餐小二', status: 'running' },
      { name: '票务助手', status: 'pending' },
    ],
  },
]

const owner = (t: 'personal' | 'enterprise') => OWNER_META[t]
</script>

<template>
  <section class="task-activity">
    <header class="ta-header">
      <div class="ta-title">
        <span class="ta-dot" aria-hidden="true" />
        <h3>🔄 任务运行调用情况</h3>
      </div>
      <span class="ta-hint">典型场景</span>
    </header>

    <div class="ta-list">
      <article v-for="s in scenarios" :key="s.id" class="ta-card">
        <div class="ta-top">
          <span
            class="ta-owner"
            :style="{ color: owner(s.initiatorType).color, borderColor: owner(s.initiatorType).color }"
          >
            {{ owner(s.initiatorType).icon }} {{ owner(s.initiatorType).short }}
          </span>
          <span class="ta-name">{{ s.initiatorName }}</span>
          <span class="ta-status" :class="s.status">
            <i class="ta-status-dot" /> {{ s.status === 'running' ? '进行中' : '已完成' }}
          </span>
        </div>

        <p class="ta-prompt">{{ s.prompt }}</p>

        <div class="ta-chain">
          <template v-for="(node, i) in s.chain" :key="node.name">
            <span class="ta-node" :class="`is-${node.status}`">
              <i v-if="node.status === 'running'" class="ta-spinner" />
              <i v-else-if="node.status === 'done'" class="ta-check">✓</i>
              <i v-else class="ta-gray" />
              {{ node.name }}
            </span>
            <span v-if="i < s.chain.length - 1" class="ta-arrow">→</span>
          </template>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.task-activity {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-left: 4px solid rgba(91, 140, 255, 0.7);
  border-radius: 14px;
  padding: 14px 16px 16px;
  box-shadow: var(--shadow);
}

.ta-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ta-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ta-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #cdd9ff;
  letter-spacing: 0.5px;
}

.ta-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #5b8cff;
  box-shadow: 0 0 0 0 rgba(91, 140, 255, 0.6);
  animation: ta-pulse 1.4s ease-out infinite;
}

@keyframes ta-pulse {
  0% { box-shadow: 0 0 0 0 rgba(91, 140, 255, 0.6); }
  70% { box-shadow: 0 0 0 10px rgba(91, 140, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(91, 140, 255, 0); }
}

.ta-hint {
  font-size: 12px;
  color: var(--c-text-mute);
}

.ta-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ta-card {
  padding: 12px 13px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  transition: background 0.2s ease;
}

.ta-card:hover {
  background: rgba(255, 255, 255, 0.07);
}

.ta-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.ta-owner {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.04);
}

.ta-name {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--c-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ta-status {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--c-text-dim);
}

.ta-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6b7488;
}

.ta-status.running {
  color: #7aa2ff;
}
.ta-status.running .ta-status-dot {
  background: #5b8cff;
  animation: ta-pulse 1.4s ease-out infinite;
}
.ta-status.done {
  color: #4fd6a0;
}
.ta-status.done .ta-status-dot {
  background: #34d399;
}

.ta-prompt {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.5;
  color: #d7deec;
}

.ta-chain {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ta-node {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--c-border);
  color: var(--c-text-dim);
}

.ta-node.is-done {
  color: #8fe0b4;
  border-color: rgba(52, 211, 153, 0.35);
  background: rgba(52, 211, 153, 0.1);
}
.ta-node.is-running {
  color: #a9c4ff;
  border-color: rgba(91, 140, 255, 0.45);
  background: rgba(91, 140, 255, 0.12);
}

.ta-arrow {
  color: #6b7488;
  font-size: 13px;
}

.ta-spinner {
  width: 10px;
  height: 10px;
  border: 2px solid #7aa2ff;
  border-top-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: ta-spin 0.8s linear infinite;
}
.ta-check {
  color: #4fd6a0;
  font-style: normal;
  font-size: 11px;
}
.ta-gray {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #6b7488;
  display: inline-block;
}

@keyframes ta-spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .ta-dot,
  .ta-status.running .ta-status-dot,
  .ta-spinner { animation: none; }
}
</style>
