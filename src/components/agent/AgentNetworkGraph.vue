<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'
import type { Agent } from '@/types/agent'

const store = useAgentNetworkStore()

const CENTER_X = 300
const CENTER_Y = 190
const RADIUS = 132
const NODE_R = 20

interface GraphNode {
  agent: Agent
  x: number
  y: number
  color: string
}

/** 把 store.agents 均匀排布在以 (300,190) 为圆心、半径 132 的圆上 */
const nodes = computed<GraphNode[]>(() => {
  const list = store.agents
  const n = Math.max(list.length, 1)
  return list.map((agent, i) => {
    const angle = ((-90 + i * (360 / n)) * Math.PI) / 180
    return {
      agent,
      x: CENTER_X + RADIUS * Math.cos(angle),
      y: CENTER_Y + RADIUS * Math.sin(angle),
      color: CATEGORY_META[agent.category].color,
    }
  })
})

const nodeMap = computed<Record<string, GraphNode>>(() => {
  const m: Record<string, GraphNode> = {}
  for (const node of nodes.value) m[node.agent.id] = node
  return m
})

interface GraphLink {
  id: string
  fromX: number
  fromY: number
  toX: number
  toY: number
  color: string
  label: string
}

/**
 * 调用链路高亮：遍历正在运行(running)的步骤，找出有 dependsOn 的步骤，
 * 用 dependsOn 中的 stepId 定位上游步骤的 agentId，在「上游节点→当前节点」间连线。
 */
const links = computed<GraphLink[]>(() => {
  const result: GraphLink[] = []
  // 全局 stepId -> agentId 映射，覆盖所有任务
  const stepAgent: Record<string, string> = {}
  for (const task of store.tasks) {
    for (const step of task.steps) stepAgent[step.id] = step.agentId
  }
  for (const task of store.tasks) {
    for (const step of task.steps) {
      if (step.status !== 'running' || !step.dependsOn?.length) continue
      const target = nodeMap.value[step.agentId]
      if (!target) continue
      for (const depId of step.dependsOn) {
        const upAgentId = stepAgent[depId]
        const source = upAgentId ? nodeMap.value[upAgentId] : undefined
        if (!source) continue
        result.push({
          id: `${task.id}:${depId}->${step.id}`,
          fromX: source.x,
          fromY: source.y,
          toX: target.x,
          toY: target.y,
          color: target.color,
          label: `${source.agent.name} → ${target.agent.name}`,
        })
      }
    }
  }
  return result
})

const hoveredId = ref<string | null>(null)
const hoveredNode = computed(() => (hoveredId.value ? nodeMap.value[hoveredId.value] : null))

/** 悬浮提示框：避免越界，顶部节点翻到下方显示 */
const tooltip = computed(() => {
  const node = hoveredNode.value
  if (!node) return null
  const w = 156
  const h = 52
  const x = Math.min(Math.max(node.x - w / 2, 4), 600 - w - 4)
  const above = node.y > 96
  const y = above ? node.y - NODE_R - h - 8 : node.y + NODE_R + 8
  return { x, y, w, h, node }
})
</script>

<template>
  <div class="agent-network-graph">
    <svg
      viewBox="0 0 600 380"
      width="100%"
      role="img"
      aria-label="智能体协作网络图"
      @mouseleave="hoveredId = null"
    >
      <defs>
        <marker
          id="agent-call-arrow"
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

      <!-- 调用链路（画在节点之下） -->
      <g class="links">
        <line
          v-for="link in links"
          :key="link.id"
          class="agent-link"
          :x1="link.fromX"
          :y1="link.fromY"
          :x2="link.toX"
          :y2="link.toY"
          :stroke="link.color"
          marker-end="url(#agent-call-arrow)"
        >
          <title>{{ link.label }}</title>
        </line>
      </g>

      <!-- 节点 -->
      <g
        v-for="node in nodes"
        :key="node.agent.id"
        class="node"
        :class="{ 'is-offline': node.agent.status === 'offline' }"
        @mouseenter="hoveredId = node.agent.id"
      >
        <!-- busy 脉冲外圈 -->
        <circle
          v-if="node.agent.status === 'busy'"
          class="agent-pulse"
          :cx="node.x"
          :cy="node.y"
          :r="NODE_R"
          :stroke="node.color"
          fill="none"
        />
        <!-- 主节点 -->
        <circle
          :cx="node.x"
          :cy="node.y"
          :r="NODE_R"
          :fill="node.color"
          fill-opacity="0.18"
          :stroke="node.color"
          stroke-width="2.5"
        />
        <!-- 类型标记：remote 空心圆点 / local 实心方块 -->
        <template v-if="node.agent.type === 'remote'">
          <circle
            :cx="node.x + 15"
            :cy="node.y - 15"
            r="4"
            fill="#fff"
            :stroke="node.color"
            stroke-width="2"
          />
        </template>
        <template v-else>
          <rect
            :x="node.x + 11"
            :y="node.y - 19"
            width="8"
            height="8"
            :fill="node.color"
          />
        </template>

        <text
          class="node-label"
          :x="node.x"
          :y="node.y + NODE_R + 14"
          text-anchor="middle"
        >
          {{ node.agent.name }}
        </text>

        <title>
          {{ node.agent.name }} · {{ CATEGORY_META[node.agent.category].label }} ·
          被调用 {{ node.agent.callsCount }} 次
        </title>
      </g>

      <!-- 悬浮信息框 -->
      <g v-if="tooltip" class="tooltip" :transform="`translate(${tooltip.x},${tooltip.y})`">
        <rect
          :width="tooltip.w"
          :height="tooltip.h"
          rx="6"
          class="tooltip-bg"
        />
        <text x="10" y="20" class="tooltip-title">{{ tooltip.node.agent.name }}</text>
        <text x="10" y="36" class="tooltip-sub">
          {{ CATEGORY_META[tooltip.node.agent.category].label }}
        </text>
        <text x="10" y="48" class="tooltip-sub">
          累计被调用 {{ tooltip.node.agent.callsCount }} 次
        </text>
      </g>

      <!-- 底部图例 -->
      <g class="legend" transform="translate(0,366)">
        <circle cx="10" cy="-4" r="4" fill="#fff" stroke="#5F5E5A" stroke-width="2" />
        <text x="20" y="0" class="legend-text">远程智能体</text>
        <rect x="108" y="-8" width="8" height="8" fill="#5F5E5A" />
        <text x="122" y="0" class="legend-text">本机智能体</text>
        <circle cx="208" cy="-4" r="5" fill="#185FA5" fill-opacity="0.18" stroke="#185FA5" stroke-width="2" />
        <text x="220" y="0" class="legend-text">节点颜色 = 能力分类</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.agent-network-graph {
  width: 100%;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 8px;
  box-sizing: border-box;
}

svg {
  display: block;
  width: 100%;
  height: auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.node {
  cursor: pointer;
}

.node.is-offline {
  opacity: 0.45;
}

.node-label {
  font-size: 11px;
  fill: #d7deec;
  pointer-events: none;
  user-select: none;
}

/* busy 脉冲动画 */
.agent-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: node-pulse 1.6s ease-out infinite;
}

@keyframes node-pulse {
  0% {
    transform: scale(1);
    opacity: 0.55;
  }
  100% {
    transform: scale(1.9);
    opacity: 0;
  }
}

/* 调用链路流动动画 */
.agent-link {
  stroke-width: 2;
  stroke-dasharray: 6 6;
  animation: link-flow 0.8s linear infinite;
}

@keyframes link-flow {
  to {
    stroke-dashoffset: -12;
  }
}

/* 悬浮提示框 */
.tooltip-bg {
  fill: rgba(48, 49, 51, 0.92);
}
.tooltip-title {
  fill: #fff;
  font-size: 12px;
  font-weight: 600;
}
.tooltip-sub {
  fill: #e4e7ed;
  font-size: 11px;
}

.legend-text {
  font-size: 11px;
  fill: #9aa4ba;
}

/* 尊重系统“减少动态效果”设置 */
@media (prefers-reduced-motion: reduce) {
  .agent-pulse,
  .agent-link {
    animation: none;
  }
  .agent-pulse {
    opacity: 0;
  }
}
</style>
