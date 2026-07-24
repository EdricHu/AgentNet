<template>
  <section
    ref="viewportRef"
    class="agent-universe"
    :class="{ 'is-target-locked': hoveredAgent }"
    aria-label="智能体网络，可移动鼠标进行三百六十度环视，点击节点展开信息"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @keydown="onKeydown"
  >
    <div class="universe-nebula" aria-hidden="true" />
    <div class="universe-grid" aria-hidden="true" />
    <div class="universe-vignette" aria-hidden="true" />
    <span class="frame-corner corner-tl" aria-hidden="true" />
    <span class="frame-corner corner-tr" aria-hidden="true" />
    <span class="frame-corner corner-bl" aria-hidden="true" />
    <span class="frame-corner corner-br" aria-hidden="true" />
    <canvas ref="canvasRef" class="universe-canvas" tabindex="0" />
    <div class="node-hit-layer" aria-label="可交互智能体节点">
      <button
        v-for="projected in interactiveNodes"
        :key="projected.node.agent.id"
        type="button"
        class="node-hit-target"
        :class="{ 'is-locked': hoveredAgent?.id === projected.node.agent.id }"
        :style="nodeHitStyle(projected)"
        :aria-label="`${projected.node.agent.name}，点击查看详情`"
        @pointerenter.stop="onNodePointerEnter(projected)"
        @pointermove.stop="onNodePointerMove(projected)"
        @pointerleave.stop="onNodePointerLeave(projected)"
        @focus="onNodeFocus(projected)"
        @blur="onNodePointerLeave(projected)"
        @click.stop="onNodeClick(projected.node.agent)"
      />
    </div>

    <header class="universe-head">
      <div>
        <span class="universe-kicker"><i /> AGENT NETWORK</span>
        <h3>智能体网络</h3>
      </div>
      <div class="universe-live">
        <span>{{ store.onlineAgents }}</span>
        <small>节点在线</small>
      </div>
    </header>

    <div class="industry-focus">
      <span class="focus-dot" />
      全域智能体网络
    </div>

    <div v-if="activeDemoAgent || demoComplete" class="demo-sync-status" :class="{ 'is-complete': demoComplete }">
      <span class="demo-sync-signal"><i /></span>
      <span>
        <small>{{ demoComplete ? '协作链路完成' : '正在执行当前步骤' }}</small>
        <strong>{{ demoComplete ? '4 个智能体完成协作交付' : activeDemoAgent?.name }}</strong>
      </span>
    </div>

    <Transition name="join-toast">
      <div v-if="joinNotice" class="join-notice" role="status">
        <span class="join-orbit"><i /></span>
        <span>
          <small>新智能体加入</small>
          <strong>{{ joinNotice.name }}</strong>
        </span>
      </div>
    </Transition>

    <div
      v-if="hoveredAgent && !selectedAgent"
      class="node-tooltip"
      :style="{ left: `${tooltipPosition.x}px`, top: `${tooltipPosition.y}px` }"
    >
      <div class="tooltip-row">
        <strong>{{ hoveredAgent.name }}</strong>
        <span :class="`is-${hoveredAgent.status}`">
          {{
            hoveredAgent.status === 'busy'
              ? '协作中'
              : hoveredAgent.status === 'offline'
                ? '离线'
                : '在线'
          }}
        </span>
      </div>
      <p>{{ hoveredAgent.capabilities.slice(0, 2).join(' · ') }}</p>
      <small>{{ hoveredAgent.lastResult || '等待新的协作任务' }}</small>
    </div>

    <Transition name="detail-card">
      <article v-if="selectedAgent" class="agent-brief" @pointermove.stop @click.stop>
        <button type="button" class="brief-close" aria-label="关闭智能体信息" @click="closeCard">
          ×
        </button>
        <span class="brief-category">
          {{ CATEGORY_META[selectedAgent.category].icon }}
          {{ CATEGORY_META[selectedAgent.category].label }}
        </span>
        <h4>{{ selectedAgent.name }}</h4>
        <p>{{ selectedAgent.description }}</p>
        <div class="brief-tags">
          <span v-for="tag in selectedAgent.capabilities.slice(0, 3)" :key="tag">{{ tag }}</span>
        </div>
        <div class="brief-status">
          <span><i :class="`is-${selectedAgent.status}`" />{{ statusText }}</span>
          <span>累计调用 {{ selectedAgent.callsCount.toLocaleString() }}</span>
        </div>
        <button type="button" class="brief-action" @click="openDetails">
          查看智能体详情 <span>↗</span>
        </button>
      </article>
    </Transition>

    <aside
      v-if="!selectedAgent"
      class="provider-entry"
      @pointerenter.stop="onPointerLeave"
      @pointermove.stop
      @click.stop
    >
      <strong>让你的智能体接入网络</strong>
      <p>被任务发现、参与协作，并从每一次有效调用中获得收益。</p>
      <button type="button" @click="$emit('join-network')">
        接入智能体 <span>→</span>
      </button>
    </aside>

    <div class="view-mode" aria-hidden="true">
      <strong>360°</strong>
      <span>自由环视 · {{ viewAngle }}°</span>
    </div>

    <footer class="universe-foot">
      <span><i class="mouse-icon" /> 边缘环视</span>
      <span><i class="hover-icon" /> 悬停查看</span>
      <span><i class="click-icon" /> 点击展开</span>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'
import type { Agent, AgentCategory } from '@/types/agent'

const props = defineProps<{
  demoAgentIds: string[]
  activeDemoAgentId: string | null
  demoComplete: boolean
}>()

defineEmits<{ 'join-network': [] }>()

interface UniverseNode {
  agent: Agent
  x: number
  y: number
  z: number
  targetX: number
  targetY: number
  targetZ: number
  vx: number
  vy: number
  vz: number
  opacity: number
  arriving: boolean
}

interface ProjectedNode {
  node: UniverseNode
  x: number
  y: number
  radius: number
  alpha: number
  depth: number
}

interface Star {
  x: number
  y: number
  z: number
  radius: number
  alpha: number
  warmth: number
  haze: number
  sparkle: number
}

const router = useRouter()
const store = useAgentNetworkStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)
const viewportRef = ref<HTMLElement | null>(null)
const interactiveNodes = ref<ProjectedNode[]>([])
const hoveredAgent = ref<Agent | null>(null)
const selectedAgent = ref<Agent | null>(null)
const tooltipPosition = ref({ x: 0, y: 0 })
const joinNotice = ref<Agent | null>(null)
const viewAngle = ref(0)

const CATEGORY_COLORS: Record<AgentCategory, string> = {
  schedule: '#68d9ff',
  travel: '#a896ff',
  supply: '#55e8bd',
  trade: '#ffbc6a',
  dining: '#ff8d78',
  compare: '#ffe37a',
  logistics: '#9ce978',
  other: '#b9c9e8',
}

const activeDemoAgent = computed(() =>
  props.activeDemoAgentId
    ? store.agents.find((agent) => agent.id === props.activeDemoAgentId) ?? null
    : null,
)

const statusText = computed(() => {
  if (!selectedAgent.value) return ''
  if (selectedAgent.value.status === 'busy') return '正在协作'
  if (selectedAgent.value.status === 'offline') return '暂时离线'
  return '在线待命'
})

let nodes: UniverseNode[] = []
let queuedAgents: Agent[] = []
let projectedNodes: ProjectedNode[] = []
let stars: Star[] = []
let animationFrame = 0
let joinTimer: number | null = null
let firstJoinTimer: number | null = null
let noticeTimer: number | null = null
let resizeObserver: ResizeObserver | null = null
let motionQuery: MediaQueryList | null = null
let reducedMotion = false
let lastFrame = 0
let pointerX = 0
let pointerY = 0
let pointerInside = false
let cameraYaw = 0
let cameraPitch = -0.08
let lockedAgentId: string | null = null
let linkSeed = 0
let lastLinkChange = 0
let lastHitLayerSync = 0

const HIT_LAYER_SYNC_MS = 48
const HIT_TARGET_MIN_SIZE = 56
const HIT_TARGET_MAX_SIZE = 78
const LINK_CYCLE_MS = 6800
const LINK_STAGGER_MS = 1050
const LINK_PACKET_COUNT = 3.15

function randomRange(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function createStar(): Star {
  const directionX = randomRange(-1, 1)
  const directionY = randomRange(-1, 1)
  const directionZ = randomRange(-1, 1)
  const length = Math.hypot(directionX, directionY, directionZ) || 1
  const distance = randomRange(5.2, 15)
  const sparkle = Math.random()
  return {
    x: (directionX / length) * distance,
    y: (directionY / length) * distance,
    z: (directionZ / length) * distance,
    radius: sparkle > 0.965 ? randomRange(0.82, 1.22) : randomRange(0.16, 0.7),
    alpha: randomRange(0.16, 0.72),
    warmth: Math.random(),
    haze: Math.random(),
    sparkle,
  }
}

function createNode(agent: Agent, index: number, arriving = false): UniverseNode {
  const angle = index * 2.399963 + randomRange(-0.2, 0.2)
  const vertical = Math.sin((index + 1) * 1.731)
  const elevation = Math.asin(vertical * 0.62)
  const distance = randomRange(2.5, 4.25)
  const targetX = Math.cos(elevation) * Math.sin(angle) * distance
  const targetY = Math.sin(elevation) * distance
  const targetZ = Math.cos(elevation) * Math.cos(angle) * distance
  const arrivalScale = randomRange(1.35, 1.65)
  return {
    agent,
    x: arriving ? targetX * arrivalScale : targetX,
    y: arriving ? targetY * arrivalScale : targetY,
    z: arriving ? targetZ * arrivalScale : targetZ,
    targetX,
    targetY,
    targetZ,
    vx: randomRange(-0.000004, 0.000004),
    vy: randomRange(-0.000003, 0.000003),
    vz: randomRange(-0.000004, 0.000004),
    opacity: arriving ? 0.03 : 1,
    arriving,
  }
}

function buildInitialNetwork() {
  const allAgents = [...store.agents]
  const initialCount = Math.min(allAgents.length, 18)
  nodes = allAgents.slice(0, initialCount).map((agent, index) => createNode(agent, index))
  queuedAgents = allAgents.slice(initialCount)
  stars = Array.from({ length: 360 }, createStar)
}

function showJoinNotice(agent: Agent) {
  joinNotice.value = agent
  if (noticeTimer) window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    joinNotice.value = null
  }, 3600)
}

function addAgent(agent: Agent, announce = true) {
  if (nodes.some((node) => node.agent.id === agent.id)) return
  const node = createNode(agent, nodes.length, true)
  if (reducedMotion) {
    node.x = node.targetX
    node.y = node.targetY
    node.z = node.targetZ
    node.opacity = 1
    node.arriving = false
  }
  nodes.push(node)
  if (announce) showJoinNotice(agent)
}

function revealQueuedAgent() {
  const agent = queuedAgents.shift()
  if (agent) addAgent(agent)
}

function ensureDemoAgentsInNetwork() {
  props.demoAgentIds.forEach((agentId) => {
    if (nodes.some((node) => node.agent.id === agentId)) return
    const agent = store.agents.find((candidate) => candidate.id === agentId)
    if (!agent) return
    queuedAgents = queuedAgents.filter((candidate) => candidate.id !== agentId)
    addAgent(agent, false)
  })
}

function nodeColor(agent: Agent) {
  return CATEGORY_COLORS[agent.category]
}

function hexToRgb(hex: string) {
  const value = hex.replace('#', '')
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  }
}

function rgba(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

function smoothstep(value: number) {
  const progress = clamp01(value)
  return progress * progress * (3 - 2 * progress)
}

type ScreenPoint = Pick<ProjectedNode, 'x' | 'y'>

function quadraticPoint(
  from: ScreenPoint,
  to: ScreenPoint,
  controlX: number,
  controlY: number,
  progress: number,
) {
  const oneMinus = 1 - progress
  return {
    x:
      oneMinus * oneMinus * from.x +
      2 * oneMinus * progress * controlX +
      progress * progress * to.x,
    y:
      oneMinus * oneMinus * from.y +
      2 * oneMinus * progress * controlY +
      progress * progress * to.y,
  }
}

function drawEnergyPulse(
  context: CanvasRenderingContext2D,
  from: ScreenPoint,
  to: ScreenPoint,
  controlX: number,
  controlY: number,
  progress: number,
  color: string,
  opacity: number,
  options: { trailLength?: number; scale?: number } = {},
) {
  if (opacity <= 0.005) return
  const trailLength = options.trailLength ?? 0.22
  const scale = options.scale ?? 1
  const tailStart = clamp01(progress - trailLength)
  const sampleCount = 18

  context.save()
  context.lineCap = 'round'
  context.lineJoin = 'round'

  // 外层只负责柔和体积感，越靠近尾端越透明，避免出现一根等亮度的光棒。
  for (let index = 1; index <= sampleCount; index += 1) {
    const localStart = (index - 1) / sampleCount
    const localEnd = index / sampleCount
    const startProgress = tailStart + (progress - tailStart) * localStart
    const endProgress = tailStart + (progress - tailStart) * localEnd
    const start = quadraticPoint(from, to, controlX, controlY, startProgress)
    const end = quadraticPoint(from, to, controlX, controlY, endProgress)
    const energy = Math.pow(localEnd, 2.35)
    context.beginPath()
    context.moveTo(start.x, start.y)
    context.lineTo(end.x, end.y)
    context.strokeStyle = rgba(color, opacity * energy * 0.13)
    context.lineWidth = scale * (2.2 + energy * 2.3)
    context.stroke()
  }

  // 内层能量丝采用连续增亮的细线，方向主要由明暗梯度表达。
  for (let index = 1; index <= sampleCount; index += 1) {
    const localStart = (index - 1) / sampleCount
    const localEnd = index / sampleCount
    const startProgress = tailStart + (progress - tailStart) * localStart
    const endProgress = tailStart + (progress - tailStart) * localEnd
    const start = quadraticPoint(from, to, controlX, controlY, startProgress)
    const end = quadraticPoint(from, to, controlX, controlY, endProgress)
    const energy = Math.pow(localEnd, 1.75)
    context.beginPath()
    context.moveTo(start.x, start.y)
    context.lineTo(end.x, end.y)
    context.strokeStyle = rgba(localEnd > 0.78 ? '#eaffff' : color, opacity * energy * 0.58)
    context.lineWidth = scale * (0.42 + energy * 0.72)
    context.stroke()
  }

  const head = quadraticPoint(from, to, controlX, controlY, progress)
  const headRadius = scale * 4.2
  const headGlow = context.createRadialGradient(head.x, head.y, 0, head.x, head.y, headRadius)
  headGlow.addColorStop(0, rgba('#ffffff', opacity * 0.9))
  headGlow.addColorStop(0.16, rgba('#eaffff', opacity * 0.72))
  headGlow.addColorStop(0.42, rgba(color, opacity * 0.3))
  headGlow.addColorStop(1, rgba(color, 0))
  context.beginPath()
  context.fillStyle = headGlow
  context.arc(head.x, head.y, headRadius, 0, Math.PI * 2)
  context.fill()

  context.beginPath()
  context.fillStyle = rgba('#f7ffff', opacity * 0.92)
  context.arc(head.x, head.y, scale * 0.72, 0, Math.PI * 2)
  context.fill()
  context.restore()
}

function viewportVisibility(x: number, y: number, width: number, height: number) {
  const edgeDistance = Math.min(x, width - x, y, height - y)
  return smoothstep((edgeDistance + 24) / 86)
}

function resizeCanvas() {
  const canvas = canvasRef.value
  const viewport = viewportRef.value
  if (!canvas || !viewport) return
  const rect = viewport.getBoundingClientRect()
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.floor(rect.width * ratio))
  canvas.height = Math.max(1, Math.floor(rect.height * ratio))
  canvas.style.width = `${rect.width}px`
  canvas.style.height = `${rect.height}px`
}

function updateNodes(delta: number) {
  if (reducedMotion) return
  for (const node of nodes) {
    if (node.agent.id === lockedAgentId || node.agent.id === selectedAgent.value?.id) continue
    if (node.arriving) {
      const ease = Math.min(1, delta * 0.00038)
      node.x += (node.targetX - node.x) * ease
      node.y += (node.targetY - node.y) * ease
      node.z += (node.targetZ - node.z) * ease
      node.opacity = Math.min(1, node.opacity + delta * 0.00012)
      if (
        Math.abs(node.x - node.targetX) < 0.012 &&
        Math.abs(node.y - node.targetY) < 0.012 &&
        Math.abs(node.z - node.targetZ) < 0.012
      ) {
        node.arriving = false
      }
      continue
    }
    node.x += node.vx * delta
    node.y += node.vy * delta
    node.z += node.vz * delta
    if (Math.abs(node.x - node.targetX) > 0.16) node.vx *= -1
    if (Math.abs(node.y - node.targetY) > 0.13) node.vy *= -1
    if (Math.abs(node.z - node.targetZ) > 0.16) node.vz *= -1
  }
}

function projectPoint(
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  yaw = cameraYaw,
  pitch = cameraPitch,
) {
  const cosYaw = Math.cos(yaw)
  const sinYaw = Math.sin(yaw)
  const rotatedX = x * cosYaw - z * sinYaw
  const yawZ = x * sinYaw + z * cosYaw
  const cosPitch = Math.cos(pitch)
  const sinPitch = Math.sin(pitch)
  const rotatedY = y * cosPitch - yawZ * sinPitch
  const rotatedZ = y * sinPitch + yawZ * cosPitch
  const focalLength = Math.min(width, height) * 0.44
  const visible = rotatedZ > 0.45
  const scale = focalLength / Math.max(0.45, rotatedZ)
  return {
    x: width / 2 + rotatedX * scale,
    y: height / 2 + rotatedY * scale,
    z: rotatedZ,
    depth: Math.min(1, Math.max(0, 1 - (rotatedZ - 0.45) / 5.2)),
    scale,
    visible,
  }
}

function drawOrbitalRing(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  radius: number,
  phase: number,
  alpha: number,
) {
  context.beginPath()
  let drawing = false
  for (let index = 0; index <= 90; index += 1) {
    const angle = (index / 90) * Math.PI * 2
    const point = projectPoint(
      Math.cos(angle + phase) * radius,
      Math.sin(angle * 2 + phase) * 0.045,
      Math.sin(angle + phase) * radius,
      width,
      height,
    )
    if (!point.visible) {
      drawing = false
      continue
    }
    if (!drawing) {
      context.moveTo(point.x, point.y)
      drawing = true
    } else context.lineTo(point.x, point.y)
  }
  context.strokeStyle = `rgba(102, 174, 255, ${alpha})`
  context.lineWidth = 0.65
  context.stroke()
}

function activePairs(now: number) {
  if (lastLinkChange === 0) lastLinkChange = now
  if (now - lastLinkChange > LINK_CYCLE_MS) {
    linkSeed += 1
    lastLinkChange = now
  }

  const pairs: Array<[UniverseNode, UniverseNode]> = []
  const nodeById = new Map(nodes.map((node) => [node.agent.id, node]))
  const stepAgent = new Map<string, string>()
  for (const task of store.tasks) {
    for (const step of task.steps) stepAgent.set(step.id, step.agentId)
  }
  for (const task of store.tasks) {
    for (const step of task.steps) {
      if (step.status !== 'running') continue
      const target = nodeById.get(step.agentId)
      for (const dependency of step.dependsOn ?? []) {
        const sourceId = stepAgent.get(dependency)
        const source = sourceId ? nodeById.get(sourceId) : undefined
        if (source && target) pairs.push([source, target])
        if (pairs.length >= 4) return pairs
      }
    }
  }

  // 真实运行任务优先，不再混入演示连线。
  if (pairs.length) return pairs.slice(0, 4)

  // 首页协作案例与网络共用同一条时间线：当前步骤只显示上一节点到当前节点的传递，
  // 全部完成后再短暂呈现整条协作链。
  const demoNodes = props.demoAgentIds
    .map((agentId) => nodeById.get(agentId))
    .filter((node): node is UniverseNode => Boolean(node))
  if (demoNodes.length > 1) {
    if (props.demoComplete) {
      return demoNodes.slice(1).map((node, index) => [demoNodes[index], node])
    }
    const activeIndex = props.activeDemoAgentId
      ? props.demoAgentIds.indexOf(props.activeDemoAgentId)
      : -1
    if (activeIndex > 0 && demoNodes[activeIndex - 1] && demoNodes[activeIndex]) {
      return [[demoNodes[activeIndex - 1], demoNodes[activeIndex]]]
    }
  }

  if (nodes.length > 2) {
    const usedIds = new Set<string>()
    while (pairs.length < Math.min(4, Math.floor(nodes.length / 2))) {
      const sourceIndex = (linkSeed * 3 + pairs.length * 5) % nodes.length
      const source = nodes[sourceIndex]
      const target = [...nodes]
        .filter((candidate) => candidate !== source && !usedIds.has(candidate.agent.id))
        .sort((a, b) => {
          const distanceA = Math.hypot(a.x - source.x, a.y - source.y, a.z - source.z)
          const distanceB = Math.hypot(b.x - source.x, b.y - source.y, b.z - source.z)
          return distanceA - distanceB
        })[0]
      if (!target) break
      pairs.push([source, target])
      usedIds.add(source.agent.id)
      usedIds.add(target.agent.id)
    }
  }
  return pairs
}

function drawFrame(now: number) {
  const canvas = canvasRef.value
  const viewport = viewportRef.value
  if (!canvas || !viewport) return
  const context = canvas.getContext('2d')
  if (!context) return

  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const width = canvas.width / ratio
  const height = canvas.height / ratio
  const delta = Math.min(lastFrame ? now - lastFrame : 16, 40)
  lastFrame = now
  updateNodes(delta)

  const targetLocked = lockedAgentId !== null || selectedAgent.value !== null
  const demoFocusNode =
    !pointerInside && !targetLocked && props.activeDemoAgentId
      ? nodes.find((node) => node.agent.id === props.activeDemoAgentId) ?? null
      : null
  const demoFocusYaw = demoFocusNode ? Math.atan2(demoFocusNode.x, demoFocusNode.z) : 0
  const demoFocusDepth = demoFocusNode
    ? demoFocusNode.x * Math.sin(demoFocusYaw) + demoFocusNode.z * Math.cos(demoFocusYaw)
    : 1
  const demoFocusPitch = demoFocusNode
    ? Math.max(-0.58, Math.min(0.58, Math.atan2(demoFocusNode.y, demoFocusDepth)))
    : -0.08
  const targetYaw = reducedMotion
    ? 0
    : targetLocked
      ? cameraYaw
      : pointerInside
        ? pointerX * Math.PI
        : demoFocusNode
          ? demoFocusYaw
          : now * 0.000055
  const targetPitch = reducedMotion
    ? -0.08
    : targetLocked
      ? cameraPitch
      : pointerInside
        ? pointerY * 0.72
        : demoFocusNode
          ? demoFocusPitch
          : -0.08 + Math.sin(now * 0.00011) * 0.07
  const cameraEase = reducedMotion
    ? 1
    : 1 - Math.exp(-delta * (pointerInside && !targetLocked ? 0.018 : 0.0035))
  const yawDelta = Math.atan2(Math.sin(targetYaw - cameraYaw), Math.cos(targetYaw - cameraYaw))
  cameraYaw += yawDelta * cameraEase
  cameraPitch += (targetPitch - cameraPitch) * cameraEase

  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, width, height)

  // 深空并不是一块发亮的平面：先铺暗部，再用不同距离的雾团建立体积。
  const deepField = context.createLinearGradient(0, 0, width, height)
  deepField.addColorStop(0, 'rgba(1, 5, 15, 0.52)')
  deepField.addColorStop(0.48, 'rgba(2, 8, 23, 0.12)')
  deepField.addColorStop(1, 'rgba(0, 3, 11, 0.64)')
  context.fillStyle = deepField
  context.fillRect(0, 0, width, height)

  const atmosphere = context.createRadialGradient(
    width * (0.5 + pointerX * 0.035),
    height * (0.48 + pointerY * 0.025),
    0,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.62,
  )
  atmosphere.addColorStop(0, 'rgba(42, 103, 197, 0.075)')
  atmosphere.addColorStop(0.3, 'rgba(75, 54, 165, 0.032)')
  atmosphere.addColorStop(1, 'rgba(2, 6, 17, 0)')
  context.fillStyle = atmosphere
  context.fillRect(0, 0, width, height)

  const cloudAnchors = [
    { x: 0.18, y: 0.26, radius: 0.42, color: '58, 91, 182', alpha: 0.038 },
    { x: 0.77, y: 0.7, radius: 0.5, color: '47, 137, 165', alpha: 0.026 },
    { x: 0.66, y: 0.2, radius: 0.3, color: '103, 67, 173', alpha: 0.022 },
  ]
  cloudAnchors.forEach((cloud, index) => {
    const parallax = 0.012 + index * 0.007
    const cloudX = width * (cloud.x - pointerX * parallax)
    const cloudY = height * (cloud.y - pointerY * parallax)
    const cloudRadius = Math.max(width, height) * cloud.radius
    const cloudGlow = context.createRadialGradient(cloudX, cloudY, 0, cloudX, cloudY, cloudRadius)
    cloudGlow.addColorStop(0, `rgba(${cloud.color}, ${cloud.alpha})`)
    cloudGlow.addColorStop(0.38, `rgba(${cloud.color}, ${cloud.alpha * 0.42})`)
    cloudGlow.addColorStop(1, `rgba(${cloud.color}, 0)`)
    context.fillStyle = cloudGlow
    context.fillRect(0, 0, width, height)
  })

  // 远景星尘以较慢速度响应视角，形成多层空间视差。
  for (const star of stars) {
    const projectedStar = projectPoint(
      star.x,
      star.y,
      star.z,
      width,
      height,
      cameraYaw,
      cameraPitch,
    )
    if (
      projectedStar.x < -20 ||
      projectedStar.x > width + 20 ||
      projectedStar.y < -20 ||
      projectedStar.y > height + 20
    ) {
      continue
    }
    const twinkle = 0.82 + Math.sin(now * (0.00035 + star.haze * 0.00055) + star.x * 9 + star.z * 5) * 0.16
    const starAlpha = star.alpha * (0.42 + projectedStar.depth * 0.56) * twinkle
    const starRadius = star.radius * (0.48 + projectedStar.depth * 0.9)
    const starRed = Math.round(174 + star.warmth * 34)
    const starGreen = Math.round(204 + star.warmth * 24)
    const starBlue = Math.round(255 - star.warmth * 22)

    if (projectedStar.depth > 0.72 && star.haze > 0.82) {
      const dustRadius = starRadius * (4.5 + star.haze * 3)
      const dustGlow = context.createRadialGradient(
        projectedStar.x,
        projectedStar.y,
        0,
        projectedStar.x,
        projectedStar.y,
        dustRadius,
      )
      dustGlow.addColorStop(0, `rgba(${starRed}, ${starGreen}, ${starBlue}, ${starAlpha * 0.08})`)
      dustGlow.addColorStop(1, `rgba(${starRed}, ${starGreen}, ${starBlue}, 0)`)
      context.beginPath()
      context.fillStyle = dustGlow
      context.arc(projectedStar.x, projectedStar.y, dustRadius, 0, Math.PI * 2)
      context.fill()
    }
    context.beginPath()
    context.fillStyle = `rgba(${starRed}, ${starGreen}, ${starBlue}, ${starAlpha})`
    context.arc(projectedStar.x, projectedStar.y, starRadius, 0, Math.PI * 2)
    context.fill()
    if (star.sparkle > 0.965) {
      context.beginPath()
      context.strokeStyle = `rgba(151, 205, 255, ${starAlpha * 0.3})`
      context.lineWidth = 0.5
      context.moveTo(projectedStar.x - starRadius * 3, projectedStar.y)
      context.lineTo(projectedStar.x + starRadius * 3, projectedStar.y)
      context.moveTo(projectedStar.x, projectedStar.y - starRadius * 2)
      context.lineTo(projectedStar.x, projectedStar.y + starRadius * 2)
      context.stroke()
    }
  }

  const coreGlow = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, 92)
  coreGlow.addColorStop(0, 'rgba(124, 207, 255, 0.075)')
  coreGlow.addColorStop(0.18, 'rgba(110, 120, 255, 0.038)')
  coreGlow.addColorStop(1, 'rgba(38, 74, 150, 0)')
  context.beginPath()
  context.fillStyle = coreGlow
  context.arc(width / 2, height / 2, 92, 0, Math.PI * 2)
  context.fill()

  drawOrbitalRing(context, width, height, 4.8, now * 0.000018, 0.055)
  drawOrbitalRing(context, width, height, 6.5, -now * 0.000012 + 0.7, 0.036)
  drawOrbitalRing(context, width, height, 8.2, now * 0.000008 + 1.4, 0.022)

  projectedNodes = nodes.flatMap((node) => {
    const projected = projectPoint(node.x, node.y, node.z, width, height)
    if (
      !projected.visible ||
      projected.x < -80 ||
      projected.x > width + 80 ||
      projected.y < -80 ||
      projected.y > height + 80
    ) {
      return []
    }
    const activity =
      node.agent.status === 'busy' ? 1 : Math.min(1, Math.log10(node.agent.callsCount + 10) / 4)
    const radius = Math.min(11.2, 4.2 + activity * 3.1) * (0.74 + projected.depth * 0.72)
    const depthAlpha = 0.55 + projected.depth * 0.45
    return [
      {
        node,
        x: projected.x,
        y: projected.y,
        radius,
        alpha: node.opacity * depthAlpha,
        depth: projected.depth,
      },
    ]
  })

  if (now - lastHitLayerSync >= HIT_LAYER_SYNC_MS) {
    interactiveNodes.value = projectedNodes.map((projected) => ({ ...projected }))
    lastHitLayerSync = now
  }

  const projectionMap = new Map(projectedNodes.map((item) => [item.node.agent.id, item]))
  const receivedSignals = new Map<string, number>()

  const pairs = activePairs(now).filter(
    ([fromNode, toNode]) =>
      projectionMap.has(fromNode.agent.id) && projectionMap.has(toNode.agent.id),
  )
  const linkAge = Math.max(0, now - lastLinkChange)
  pairs.slice(0, props.demoComplete ? 3 : 2).forEach(([fromNode, toNode], index) => {
    const from = projectionMap.get(fromNode.agent.id)
    const to = projectionMap.get(toNode.agent.id)
    if (!from || !to) return

    // 协作是短暂事件而不是常驻拓扑：两组事件错峰建立、传输并自然消散。
    const eventAge = linkAge - index * LINK_STAGGER_MS
    const eventDuration = LINK_CYCLE_MS - LINK_STAGGER_MS * (index + 0.45)
    const eventProgress = clamp01(eventAge / eventDuration)
    if (eventAge < 0 || eventProgress >= 1) return

    const establishOpacity = smoothstep(eventProgress / 0.14)
    const dissolveOpacity = 1 - smoothstep((eventProgress - 0.72) / 0.28)
    const lifecycleOpacity = establishOpacity * dissolveOpacity
    const screenDistance = Math.hypot(to.x - from.x, to.y - from.y)
    const lengthOpacity = 1 - smoothstep((screenDistance - 340) / 250)
    const depthOpacity = 1 - smoothstep((Math.abs(from.depth - to.depth) - 0.18) / 0.7) * 0.62
    const edgeOpacity = Math.min(
      viewportVisibility(from.x, from.y, width, height),
      viewportVisibility(to.x, to.y, width, height),
    )
    const visibilityOpacity = lengthOpacity * depthOpacity * edgeOpacity
    if (visibilityOpacity < 0.025) return

    const color = nodeColor(toNode.agent)
    const transferWindow = clamp01((eventProgress - 0.06) / 0.82)
    const packetTimeline = transferWindow * LINK_PACKET_COUNT
    const rawPacketProgress = packetTimeline - Math.floor(packetTimeline)
    const transferProgress = smoothstep(rawPacketProgress)
    const packetEnvelope =
      smoothstep(rawPacketProgress / 0.12) *
      (1 - smoothstep((rawPacketProgress - 0.82) / 0.18)) *
      (eventProgress < 0.9 ? 1 : dissolveOpacity)
    const rhythm = 0.72 + Math.sin(eventProgress * Math.PI * 4.2 + index * 0.9) * 0.1
    const isFocusedLink = lockedAgentId === fromNode.agent.id || lockedAgentId === toNode.agent.id
    const isDemoLink =
      props.activeDemoAgentId === toNode.agent.id ||
      (props.demoComplete &&
        props.demoAgentIds.includes(fromNode.agent.id) &&
        props.demoAgentIds.includes(toNode.agent.id))
    const focusOpacity = lockedAgentId
      ? (isFocusedLink ? 1.18 : 0.32)
      : isDemoLink
        ? 1.3
        : 1
    const linkOpacity = lifecycleOpacity * rhythm * focusOpacity * visibilityOpacity
    const bendDirection = (fromNode.agent.id.length + toNode.agent.id.length + index) % 2 ? 1 : -1
    const bend = Math.min(28, screenDistance * 0.055) * bendDirection
    const controlX = (from.x + to.x) / 2 + ((to.y - from.y) / Math.max(1, screenDistance)) * bend
    const controlY = (from.y + to.y) / 2 - ((to.x - from.x) / Math.max(1, screenDistance)) * bend

    context.save()

    // 极弱的完整路径只交代“双方存在协作关系”，不抢节点主体。
    context.beginPath()
    context.moveTo(from.x, from.y)
    context.quadraticCurveTo(controlX, controlY, to.x, to.y)
    context.strokeStyle = rgba('#89a6bc', 0.018 * linkOpacity)
    context.lineWidth = 2.2
    context.shadowColor = '#789ab4'
    context.shadowBlur = 3
    context.stroke()

    context.beginPath()
    context.moveTo(from.x, from.y)
    context.quadraticCurveTo(controlX, controlY, to.x, to.y)
    context.setLineDash([1.5, 6.5])
    context.lineDashOffset = -eventProgress * 22
    context.strokeStyle = rgba('#9bb4c7', 0.12 * linkOpacity)
    context.lineWidth = 0.55 + Math.max(from.depth, to.depth) * 0.24
    context.shadowBlur = 0
    context.stroke()
    context.setLineDash([])

    drawEnergyPulse(
      context,
      from,
      to,
      controlX,
      controlY,
      transferProgress,
      color,
      linkOpacity * packetEnvelope,
      {
        trailLength: 0.24,
        scale: 0.82 + Math.max(from.depth, to.depth) * 0.38,
      },
    )

    // 建立和送达时只在端点产生一次低调回响，强化协作双方而非线本身。
    const arrivalPulse =
      smoothstep((rawPacketProgress - 0.7) / 0.1) *
      (1 - smoothstep((rawPacketProgress - 0.91) / 0.09)) *
      lifecycleOpacity
    if (arrivalPulse > 0.01) {
      receivedSignals.set(
        toNode.agent.id,
        Math.max(receivedSignals.get(toNode.agent.id) ?? 0, arrivalPulse * visibilityOpacity),
      )
    }
    context.restore()
  })

  // 左侧案例每进入一个阶段，都会从相同高度向当前智能体发送一次明确的入网脉冲。
  // 节点的强响应由脉冲抵达触发，而不是与步骤切换同时凭空亮起。
  if (props.activeDemoAgentId) {
    const activeDemoIndex = props.demoAgentIds.indexOf(props.activeDemoAgentId)
    const activeTarget = projectionMap.get(props.activeDemoAgentId)
    if (!activeTarget) {
      // 镜头尚未转到目标时暂停阶段脉冲，等目标进入可视区域后从头发出。
      lastLinkChange = now
    } else if (activeDemoIndex >= 0) {
      const entryDuration = 2200
      const entryProgress = clamp01(Math.max(0, now - lastLinkChange) / entryDuration)
      const transferProgress = smoothstep(entryProgress)
      const entryEnvelope =
        smoothstep(entryProgress / 0.1) *
        (1 - smoothstep((entryProgress - 0.88) / 0.12))
      const sourceX = 2
      const sourceY = height * (0.37 + activeDemoIndex * 0.105)
      const controlX = Math.max(width * 0.2, activeTarget.x * 0.42)
      const controlY = sourceY + (activeTarget.y - sourceY) * 0.28
      const demoColor = nodeColor(activeTarget.node.agent)

      context.save()
      context.beginPath()
      context.moveTo(sourceX, sourceY)
      context.quadraticCurveTo(controlX, controlY, activeTarget.x, activeTarget.y)
      context.setLineDash([2, 7])
      context.lineDashOffset = -entryProgress * 28
      context.strokeStyle = rgba('#9abbd1', 0.13 * entryEnvelope)
      context.lineWidth = 0.7
      context.stroke()
      context.setLineDash([])

      drawEnergyPulse(
        context,
        { x: sourceX, y: sourceY },
        activeTarget,
        controlX,
        controlY,
        transferProgress,
        demoColor,
        entryEnvelope,
        { trailLength: 0.27, scale: 1.2 },
      )
      context.restore()

      const arrivalPulse =
        smoothstep((entryProgress - 0.68) / 0.1) *
        (1 - smoothstep((entryProgress - 0.96) / 0.04))
      if (arrivalPulse > 0.01) {
        receivedSignals.set(
          props.activeDemoAgentId,
          Math.max(receivedSignals.get(props.activeDemoAgentId) ?? 0, arrivalPulse),
        )
      }
    }
  }

  const depthSortedNodes = [...projectedNodes].sort((a, b) => a.depth - b.depth)
  for (const projected of depthSortedNodes) {
    const { node, x, y, radius, alpha, depth } = projected
    const color = nodeColor(node.agent)
    const isHovered = hoveredAgent.value?.id === node.agent.id
    const isBusy = node.agent.status === 'busy'
    const isDemoActive = props.activeDemoAgentId === node.agent.id
    const isDemoChain = props.demoComplete && props.demoAgentIds.includes(node.agent.id)
    const demoSignal = isDemoActive
      ? 0.06 + Math.sin(now * 0.0034) * 0.025
      : isDemoChain
        ? 0.28 + Math.sin(now * 0.0026 + props.demoAgentIds.indexOf(node.agent.id)) * 0.08
        : 0
    const receivedSignal = Math.max(receivedSignals.get(node.agent.id) ?? 0, demoSignal)
    const glowRadius =
      radius * (isHovered || isDemoActive ? 6.2 : isBusy ? 5.2 : 4.1) * (1 + receivedSignal * 0.58)
    const glow = context.createRadialGradient(x, y, 0, x, y, glowRadius)
    glow.addColorStop(0, rgba('#ffffff', (0.62 + receivedSignal * 0.34) * alpha))
    glow.addColorStop(0.12, rgba(color, (0.26 + receivedSignal * 0.42) * alpha))
    glow.addColorStop(0.48, rgba(color, (0.07 + receivedSignal * 0.13) * alpha))
    glow.addColorStop(1, rgba(color, 0))
    context.beginPath()
    context.fillStyle = glow
    context.arc(x, y, glowRadius, 0, Math.PI * 2)
    context.fill()

    if (receivedSignal > 0.01) {
      const responseRadius = radius * (3.1 + receivedSignal * 1.7)
      const responseCore = context.createRadialGradient(x, y, 0, x, y, responseRadius)
      responseCore.addColorStop(0, rgba('#ffffff', 0.92 * receivedSignal * alpha))
      responseCore.addColorStop(0.09, rgba('#eaffff', 0.78 * receivedSignal * alpha))
      responseCore.addColorStop(0.22, rgba(color, 0.5 * receivedSignal * alpha))
      responseCore.addColorStop(0.5, rgba(color, 0.17 * receivedSignal * alpha))
      responseCore.addColorStop(0.78, rgba(color, 0.045 * receivedSignal * alpha))
      responseCore.addColorStop(1, rgba(color, 0))
      context.beginPath()
      context.fillStyle = responseCore
      context.arc(x, y, responseRadius, 0, Math.PI * 2)
      context.fill()
    }

    if (isBusy || node.arriving || isDemoActive) {
      const pulse = radius * (2.1 + ((now * 0.00045) % 1) * 1.5)
      context.beginPath()
      context.strokeStyle = rgba(color, (1 - ((now * 0.00045) % 1)) * 0.32 * alpha)
      context.lineWidth = 0.8
      context.arc(x, y, pulse, 0, Math.PI * 2)
      context.stroke()
    }

    const orbitRadius = radius * (isHovered || isDemoActive ? 2.15 : 1.75)
    const orbitPhase = now * 0.001 + node.x * 7
    context.save()
    context.translate(x, y)
    context.rotate(-0.34 + depth * 0.22)
    context.beginPath()
    context.setLineDash([2, 4])
    context.strokeStyle = rgba(color, (isHovered || isDemoActive ? 0.72 : 0.24) * alpha)
    context.lineWidth = isHovered || isDemoActive ? 1 : 0.65
    context.ellipse(0, 0, orbitRadius, orbitRadius * 0.42, 0, 0, Math.PI * 2)
    context.stroke()
    context.setLineDash([])
    context.beginPath()
    context.fillStyle = rgba('#ffffff', 0.86 * alpha)
    context.shadowColor = color
    context.shadowBlur = 8
    context.arc(
      Math.cos(orbitPhase) * orbitRadius,
      Math.sin(orbitPhase) * orbitRadius * 0.42,
      isHovered || isDemoActive ? 1.4 : 0.9,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.restore()

    const coreGradient = context.createRadialGradient(
      x - radius * 0.35,
      y - radius * 0.4,
      0,
      x,
      y,
      radius * 1.25,
    )
    coreGradient.addColorStop(0, `rgba(255, 255, 255, ${0.98 * alpha})`)
    coreGradient.addColorStop(0.22, rgba(color, 0.98 * alpha))
    coreGradient.addColorStop(0.72, rgba(color, 0.72 * alpha))
    coreGradient.addColorStop(1, rgba('#071225', 0.74 * alpha))
    context.beginPath()
    context.fillStyle = coreGradient
    context.shadowColor = color
    context.shadowBlur = isHovered || isDemoActive ? 24 : 12 + depth * 7
    context.arc(x, y, radius, 0, Math.PI * 2)
    context.fill()
    context.shadowBlur = 0

    context.beginPath()
    context.strokeStyle = rgba('#dff7ff', 0.48 * alpha)
    context.lineWidth = 0.65
    context.arc(x, y, radius + 1.5, 0, Math.PI * 2)
    context.stroke()

    if (isHovered || isBusy || isDemoActive) {
      context.beginPath()
      context.strokeStyle = rgba(color, 0.24 * alpha)
      context.lineWidth = 0.55
      context.moveTo(x - radius * 4.6, y)
      context.lineTo(x + radius * 4.6, y)
      context.moveTo(x, y - radius * 3.2)
      context.lineTo(x, y + radius * 3.2)
      context.stroke()
    }
  }

  animationFrame = window.requestAnimationFrame(drawFrame)
}

function updateTooltipPosition(localX: number, localY: number, width: number, height: number) {
  tooltipPosition.value = {
    x: Math.min(width - 190, Math.max(12, localX + 16)),
    y: Math.min(height - 112, Math.max(54, localY + 14)),
  }
}

function nodeHitStyle(projected: ProjectedNode) {
  const size = Math.min(
    HIT_TARGET_MAX_SIZE,
    Math.max(HIT_TARGET_MIN_SIZE, projected.radius * 6.2),
  )
  return {
    left: `${projected.x}px`,
    top: `${projected.y}px`,
    width: `${size}px`,
    height: `${size}px`,
    zIndex: Math.round(projected.depth * 100),
    '--node-color': nodeColor(projected.node.agent),
  }
}

function lockTarget(projected: ProjectedNode) {
  const viewport = viewportRef.value
  if (!viewport) return
  const rect = viewport.getBoundingClientRect()
  lockedAgentId = projected.node.agent.id
  hoveredAgent.value = projected.node.agent
  updateTooltipPosition(projected.x, projected.y, rect.width, rect.height)
}

function onNodePointerEnter(projected: ProjectedNode) {
  pointerInside = true
  lockTarget(projected)
}

function onNodePointerMove(projected: ProjectedNode) {
  if (lockedAgentId !== projected.node.agent.id) lockTarget(projected)
}

function onNodeFocus(projected: ProjectedNode) {
  pointerInside = true
  lockTarget(projected)
}

function onNodePointerLeave(projected: ProjectedNode) {
  if (lockedAgentId !== projected.node.agent.id || selectedAgent.value) return
  lockedAgentId = null
  hoveredAgent.value = null
}

function onNodeClick(agent: Agent) {
  lockedAgentId = agent.id
  hoveredAgent.value = agent
  selectedAgent.value = agent
}

function onPointerMove(event: PointerEvent) {
  const viewport = viewportRef.value
  if (!viewport) return
  const rect = viewport.getBoundingClientRect()
  const localX = event.clientX - rect.left
  const localY = event.clientY - rect.top
  pointerInside = true

  if (lockedAgentId || selectedAgent.value) return

  const nextPointerX = (localX / rect.width - 0.5) * 2
  const nextPointerY = (localY / rect.height - 0.5) * 2
  pointerX = Math.sign(nextPointerX) * Math.pow(Math.abs(nextPointerX), 1.08)
  pointerY = Math.sign(nextPointerY) * Math.pow(Math.abs(nextPointerY), 1.08)
  viewAngle.value = Math.round((pointerX * 180 + 360) % 360)
  viewport.style.setProperty('--look-x', `${pointerX * 18}px`)
  viewport.style.setProperty('--look-y', `${pointerY * 14}px`)
  hoveredAgent.value = null
}

function onPointerLeave() {
  hoveredAgent.value = null
  lockedAgentId = null
  pointerInside = false
  pointerX = 0
  pointerY = 0
  viewportRef.value?.style.setProperty('--look-x', '0px')
  viewportRef.value?.style.setProperty('--look-y', '0px')
}

function closeCard() {
  selectedAgent.value = null
  hoveredAgent.value = null
  lockedAgentId = null
}

function openDetails() {
  if (!selectedAgent.value) return
  router.push(`/agents/${selectedAgent.value.id}`)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeCard()
}

function onMotionPreferenceChange(event: MediaQueryListEvent) {
  reducedMotion = event.matches
}

watch(
  () => store.agents.length,
  () => {
    const knownIds = new Set([
      ...nodes.map((node) => node.agent.id),
      ...queuedAgents.map((agent) => agent.id),
    ])
    const additions = store.agents.filter((agent) => !knownIds.has(agent.id))
    additions.forEach((agent) => addAgent(agent, true))
  },
)

watch(
  () => [props.activeDemoAgentId, props.demoComplete] as const,
  () => {
    ensureDemoAgentsInNetwork()
    lastLinkChange = 0
    linkSeed += 1
  },
)

watch(
  () => props.demoAgentIds,
  () => {
    ensureDemoAgentsInNetwork()
    lastLinkChange = 0
    linkSeed += 1
  },
  { deep: true },
)

onMounted(() => {
  buildInitialNetwork()
  ensureDemoAgentsInNetwork()
  resizeObserver = new ResizeObserver(resizeCanvas)
  if (viewportRef.value) resizeObserver.observe(viewportRef.value)
  resizeCanvas()

  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = motionQuery.matches
  motionQuery.addEventListener('change', onMotionPreferenceChange)

  animationFrame = window.requestAnimationFrame(drawFrame)
  firstJoinTimer = window.setTimeout(revealQueuedAgent, 6000)
  joinTimer = window.setInterval(revealQueuedAgent, 17000)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(animationFrame)
  resizeObserver?.disconnect()
  if (joinTimer) window.clearInterval(joinTimer)
  if (firstJoinTimer) window.clearTimeout(firstJoinTimer)
  if (noticeTimer) window.clearTimeout(noticeTimer)
  motionQuery?.removeEventListener('change', onMotionPreferenceChange)
})
</script>

<style scoped>
.agent-universe {
  --look-x: 0px;
  --look-y: 0px;
  position: relative;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  isolation: isolate;
  border: 1px solid rgba(112, 173, 255, 0.3);
  border-radius: 18px;
  background:
    radial-gradient(circle at 52% 42%, rgba(37, 84, 165, 0.19), transparent 31%),
    radial-gradient(circle at 15% 82%, rgba(62, 42, 137, 0.12), transparent 39%),
    radial-gradient(circle at 87% 19%, rgba(19, 105, 133, 0.075), transparent 30%),
    linear-gradient(165deg, #050d1d, #010511 56%, #030817);
  box-shadow:
    inset 0 0 0 1px rgba(164, 210, 255, 0.035),
    inset 0 0 130px rgba(17, 56, 126, 0.13),
    inset 0 -90px 120px rgba(0, 2, 10, 0.48),
    0 0 36px rgba(58, 120, 224, 0.06),
    0 24px 70px rgba(0, 0, 0, 0.5);
  cursor: crosshair;
}

.agent-universe.is-target-locked {
  cursor: pointer;
}

.agent-universe::before,
.agent-universe::after {
  content: '';
  position: absolute;
  z-index: 0;
  border-radius: 50%;
  filter: blur(34px);
  pointer-events: none;
}

.agent-universe::before {
  width: 52%;
  height: 44%;
  left: calc(1% + var(--look-x));
  top: calc(15% + var(--look-y));
  background: radial-gradient(
    circle,
    rgba(66, 132, 238, 0.15),
    rgba(67, 64, 180, 0.045) 46%,
    transparent 72%
  );
  transition:
    left 0.7s ease-out,
    top 0.7s ease-out;
  animation: nebula-breathe 8s ease-in-out infinite alternate;
}

.agent-universe::after {
  width: 46%;
  height: 40%;
  right: calc(0% - var(--look-x));
  bottom: calc(12% - var(--look-y));
  background: radial-gradient(
    circle,
    rgba(42, 218, 204, 0.09),
    rgba(118, 74, 220, 0.055) 48%,
    transparent 72%
  );
  transition:
    right 0.8s ease-out,
    bottom 0.8s ease-out;
  animation: nebula-breathe 10s ease-in-out -3s infinite alternate-reverse;
}

.universe-canvas,
.universe-nebula,
.universe-grid,
.universe-vignette {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.universe-canvas {
  z-index: 2;
  outline: none;
}

.universe-canvas:focus-visible {
  box-shadow: inset 0 0 0 2px rgba(111, 217, 255, 0.7);
}

.node-hit-layer {
  position: absolute;
  inset: 0;
  z-index: 6;
  overflow: hidden;
  pointer-events: none;
}

.node-hit-target {
  --node-color: #78c8ff;
  position: absolute;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  outline: none;
  background: transparent;
  transform: translate(-50%, -50%);
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
}

.node-hit-target::before {
  content: '';
  position: absolute;
  inset: 9px;
  border: 1px solid color-mix(in srgb, var(--node-color) 50%, transparent);
  border-radius: 50%;
  opacity: 0;
  transform: scale(0.72);
  transition:
    opacity 0.16s ease,
    transform 0.18s ease;
}

.node-hit-target:hover::before,
.node-hit-target:focus-visible::before,
.node-hit-target.is-locked::before {
  opacity: 0.58;
  transform: scale(1);
  box-shadow: 0 0 14px color-mix(in srgb, var(--node-color) 24%, transparent);
}

.universe-nebula {
  z-index: 0;
  opacity: 0.56;
  background:
    conic-gradient(
      from 185deg at 52% 49%,
      transparent 0deg,
      rgba(78, 101, 225, 0.052) 44deg,
      transparent 102deg,
      rgba(42, 185, 210, 0.038) 184deg,
      transparent 252deg
    ),
    radial-gradient(ellipse at 56% 49%, rgba(111, 217, 255, 0.075), transparent 20%),
    radial-gradient(ellipse at 39% 57%, rgba(151, 121, 255, 0.072), transparent 27%);
  filter: blur(24px) saturate(1.12);
  transform: translate3d(calc(var(--look-x) * 0.32), calc(var(--look-y) * 0.28), 0) scale(1.08);
  transition: transform 0.65s ease-out;
  animation: nebula-color 12s ease-in-out infinite alternate;
}

.universe-grid {
  z-index: 1;
  top: 56%;
  height: 58%;
  opacity: 0.035;
  transform: perspective(260px) rotateX(65deg) scale(1.45);
  transform-origin: top center;
  background-image:
    linear-gradient(rgba(115, 178, 255, 0.18) 1px, transparent 1px),
    linear-gradient(90deg, rgba(115, 178, 255, 0.18) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: linear-gradient(to bottom, transparent, #000 34%, transparent 72%);
  pointer-events: none;
}

.universe-vignette {
  z-index: 3;
  pointer-events: none;
  background:
    linear-gradient(
      180deg,
      rgba(0, 3, 12, 0.48),
      transparent 18%,
      transparent 79%,
      rgba(0, 2, 10, 0.68)
    ),
    radial-gradient(ellipse at center, transparent 38%, rgba(0, 3, 13, 0.66) 100%);
  box-shadow:
    inset 0 0 110px rgba(0, 0, 0, 0.36),
    inset 0 -60px 90px rgba(0, 1, 7, 0.34);
}

.frame-corner {
  position: absolute;
  z-index: 5;
  width: 22px;
  height: 22px;
  opacity: 0.46;
  pointer-events: none;
}

.corner-tl {
  top: 9px;
  left: 9px;
  border-top: 1px solid #69cfff;
  border-left: 1px solid #69cfff;
}
.corner-tr {
  top: 9px;
  right: 9px;
  border-top: 1px solid #69cfff;
  border-right: 1px solid #69cfff;
}
.corner-bl {
  bottom: 9px;
  left: 9px;
  border-bottom: 1px solid #69cfff;
  border-left: 1px solid #69cfff;
}
.corner-br {
  right: 9px;
  bottom: 9px;
  border-right: 1px solid #69cfff;
  border-bottom: 1px solid #69cfff;
}

@keyframes nebula-breathe {
  from {
    transform: scale(0.94);
    opacity: 0.66;
  }
  to {
    transform: scale(1.08);
    opacity: 1;
  }
}

@keyframes nebula-color {
  from {
    filter: blur(18px) saturate(1.1) hue-rotate(-6deg);
  }
  to {
    filter: blur(22px) saturate(1.45) hue-rotate(12deg);
  }
}

.universe-head {
  position: absolute;
  z-index: 4;
  top: 16px;
  left: 18px;
  right: 18px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  pointer-events: none;
}

.universe-kicker {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 4px;
  font-size: 9px;
  line-height: 1;
  letter-spacing: 2.2px;
  color: rgba(151, 205, 255, 0.72);
  text-shadow: 0 0 12px rgba(83, 176, 255, 0.32);
}

.universe-kicker i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #6ee7c0;
  box-shadow: 0 0 8px #6ee7c0;
}

.universe-head h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 720;
  letter-spacing: 0.5px;
  color: transparent;
  background: linear-gradient(110deg, #f5fbff 10%, #b8dcff 54%, #b7a9ff 100%);
  background-clip: text;
  -webkit-background-clip: text;
  filter: drop-shadow(0 0 12px rgba(89, 165, 255, 0.24));
}

.universe-live {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 6px 9px;
  border: 1px solid rgba(111, 217, 255, 0.22);
  border-radius: 9px;
  background: linear-gradient(145deg, rgba(10, 31, 57, 0.66), rgba(6, 13, 30, 0.52));
  box-shadow:
    inset 0 0 20px rgba(63, 157, 238, 0.06),
    0 8px 24px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(12px);
}

.universe-live span {
  color: #83e8ff;
  font-size: 15px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.universe-live small {
  margin-top: 3px;
  font-size: 9px;
  color: rgba(177, 198, 226, 0.58);
}

.industry-focus {
  position: absolute;
  z-index: 4;
  top: 72px;
  left: 18px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border: 1px solid rgba(136, 189, 255, 0.18);
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(14, 31, 57, 0.6), rgba(7, 15, 29, 0.36));
  color: rgba(180, 203, 234, 0.68);
  font-size: 10px;
  pointer-events: none;
  box-shadow: inset 0 0 14px rgba(78, 152, 242, 0.05);
  backdrop-filter: blur(9px);
}

.focus-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #84b9ff;
  box-shadow: 0 0 7px #84b9ff;
}

.demo-sync-status {
  position: absolute;
  z-index: 7;
  top: 104px;
  left: 18px;
  display: flex;
  align-items: center;
  gap: 9px;
  max-width: 230px;
  padding: 8px 10px;
  border: 1px solid rgba(103, 169, 255, 0.25);
  border-radius: 10px;
  background: linear-gradient(120deg, rgba(13, 35, 67, 0.78), rgba(7, 15, 31, 0.65));
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24), inset 0 0 18px rgba(89, 146, 237, 0.05);
  backdrop-filter: blur(12px);
  pointer-events: none;
}

.demo-sync-status.is-complete {
  border-color: rgba(82, 224, 183, 0.27);
  background: linear-gradient(120deg, rgba(11, 48, 54, 0.78), rgba(6, 22, 30, 0.68));
}

.demo-sync-signal {
  position: relative;
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  border: 1px solid rgba(113, 180, 255, 0.38);
  border-radius: 50%;
}

.demo-sync-signal::before,
.demo-sync-signal i {
  content: '';
  position: absolute;
  border-radius: 50%;
}

.demo-sync-signal::before {
  inset: 7px;
  background: #77b4ff;
  box-shadow: 0 0 12px rgba(102, 173, 255, 0.9);
}

.demo-sync-signal i {
  top: -2px;
  left: 9px;
  width: 4px;
  height: 4px;
  background: #e9f6ff;
  transform-origin: 2px 14px;
  animation: demo-sync-orbit 1.8s linear infinite;
}

.demo-sync-status.is-complete .demo-sync-signal {
  border-color: rgba(82, 224, 183, 0.4);
}

.demo-sync-status.is-complete .demo-sync-signal::before {
  background: #59dfb8;
  box-shadow: 0 0 12px rgba(82, 224, 183, 0.9);
}

.demo-sync-status > span:last-child {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.demo-sync-status small {
  color: #719bd1;
  font-size: 8px;
  letter-spacing: 0.7px;
}

.demo-sync-status strong {
  overflow: hidden;
  color: #d9e9ff;
  font-size: 10px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.demo-sync-status.is-complete small,
.demo-sync-status.is-complete strong {
  color: #8de6ca;
}

@keyframes demo-sync-orbit {
  to { transform: rotate(360deg); }
}

.join-notice {
  position: absolute;
  z-index: 7;
  top: 70px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 138px;
  padding: 8px 10px;
  border: 1px solid rgba(103, 228, 194, 0.26);
  border-radius: 10px;
  background: rgba(5, 20, 28, 0.76);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
  backdrop-filter: blur(12px);
  pointer-events: none;
}

.join-orbit {
  position: relative;
  width: 25px;
  height: 25px;
  border: 1px solid rgba(103, 228, 194, 0.34);
  border-radius: 50%;
}

.join-orbit::after {
  content: '';
  position: absolute;
  inset: 5px;
  border-radius: 50%;
  background: #62e6bd;
  box-shadow: 0 0 12px rgba(98, 230, 189, 0.85);
}

.join-orbit i {
  position: absolute;
  width: 4px;
  height: 4px;
  top: -2px;
  left: 10px;
  border-radius: 50%;
  background: #d9fff5;
  animation: orbit-spin 2.4s linear infinite;
  transform-origin: 2px 14px;
}

.join-notice > span:last-child {
  display: flex;
  flex-direction: column;
}

.join-notice small {
  font-size: 9px;
  letter-spacing: 0.8px;
  color: #68d9bb;
}

.join-notice strong {
  max-width: 125px;
  margin-top: 2px;
  overflow: hidden;
  color: #e8fff9;
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@keyframes orbit-spin {
  to {
    transform: rotate(360deg);
  }
}

.node-tooltip {
  position: absolute;
  z-index: 8;
  width: 174px;
  padding: 10px 11px;
  border: 1px solid rgba(125, 190, 255, 0.3);
  border-radius: 11px;
  background:
    linear-gradient(135deg, rgba(18, 43, 78, 0.66), rgba(5, 13, 29, 0.92)), rgba(5, 13, 27, 0.9);
  box-shadow:
    inset 0 0 24px rgba(75, 153, 241, 0.07),
    0 14px 34px rgba(0, 0, 0, 0.42),
    0 0 18px rgba(73, 149, 236, 0.08);
  backdrop-filter: blur(16px) saturate(1.2);
  pointer-events: none;
}

.node-tooltip::before {
  content: 'TARGET LOCK';
  display: block;
  margin-bottom: 6px;
  color: rgba(104, 211, 255, 0.72);
  font-size: 7px;
  letter-spacing: 1.6px;
  text-shadow: 0 0 8px rgba(90, 198, 255, 0.42);
}

.tooltip-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tooltip-row strong {
  min-width: 0;
  overflow: hidden;
  color: #f1f6ff;
  font-size: 12px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tooltip-row span {
  flex: 0 0 auto;
  font-size: 8.5px;
  color: #75dfbe;
}

.tooltip-row span.is-busy {
  color: #ffd37b;
}
.tooltip-row span.is-offline {
  color: #8c98aa;
}

.node-tooltip p {
  margin: 6px 0 3px;
  overflow: hidden;
  color: #afc2de;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.node-tooltip small {
  display: block;
  overflow: hidden;
  color: #7488a6;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.agent-brief {
  position: absolute;
  z-index: 9;
  left: 50%;
  top: 50%;
  width: min(290px, calc(100% - 36px));
  padding: 17px;
  border: 1px solid rgba(132, 194, 255, 0.34);
  border-radius: 14px;
  background:
    radial-gradient(circle at 82% 0%, rgba(103, 175, 255, 0.19), transparent 44%),
    linear-gradient(145deg, rgba(12, 31, 58, 0.96), rgba(4, 10, 24, 0.96));
  box-shadow:
    inset 0 0 32px rgba(74, 145, 231, 0.07),
    0 24px 64px rgba(0, 0, 0, 0.56),
    0 0 30px rgba(72, 143, 232, 0.1);
  transform: translate(-50%, -50%);
  cursor: default;
  backdrop-filter: blur(18px);
}

.brief-close {
  position: absolute;
  top: 9px;
  right: 10px;
  width: 25px;
  height: 25px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  color: #94a7c3;
  font-size: 18px;
  line-height: 23px;
  cursor: pointer;
}

.brief-category {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid rgba(125, 166, 226, 0.15);
  border-radius: 999px;
  background: rgba(112, 153, 218, 0.07);
  color: #9eb9df;
  font-size: 9px;
}

.agent-brief h4 {
  margin: 10px 0 6px;
  color: #f4f8ff;
  font-size: 18px;
}

.agent-brief > p {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: #9fb0c9;
  font-size: 11px;
  line-height: 1.65;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.brief-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin: 11px 0;
}

.brief-tags span {
  padding: 3px 7px;
  border-radius: 5px;
  background: rgba(110, 157, 225, 0.1);
  color: #b4c8e5;
  font-size: 9px;
}

.brief-status {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  color: #7f91aa;
  font-size: 9px;
}

.brief-status span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.brief-status i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #65dfba;
  box-shadow: 0 0 7px rgba(101, 223, 186, 0.8);
}

.brief-status i.is-busy {
  background: #ffd16e;
  box-shadow: 0 0 7px #ffd16e;
}
.brief-status i.is-offline {
  background: #6e7a8d;
  box-shadow: none;
}

.brief-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-top: 12px;
  padding: 9px 11px;
  border: 1px solid rgba(107, 173, 255, 0.24);
  border-radius: 8px;
  background: linear-gradient(90deg, rgba(75, 133, 220, 0.16), rgba(118, 91, 218, 0.13));
  color: #c7ddff;
  font-size: 10px;
  cursor: pointer;
}

.brief-action:hover {
  border-color: rgba(107, 173, 255, 0.44);
  background: linear-gradient(90deg, rgba(75, 133, 220, 0.26), rgba(118, 91, 218, 0.22));
}

.provider-entry {
  position: absolute;
  z-index: 8;
  right: 18px;
  bottom: 48px;
  width: 232px;
  padding: 14px;
  border: 1px solid rgba(154, 126, 255, 0.33);
  border-radius: 14px;
  background:
    radial-gradient(circle at 100% 0%, rgba(148, 112, 255, 0.2), transparent 48%),
    linear-gradient(145deg, rgba(20, 26, 57, 0.94), rgba(7, 12, 28, 0.94));
  box-shadow:
    inset 0 0 28px rgba(117, 91, 224, 0.06),
    0 18px 42px rgba(0, 0, 0, 0.42),
    0 0 24px rgba(113, 86, 221, 0.08);
  backdrop-filter: blur(16px);
}

.provider-entry-kicker {
  display: block;
  margin-bottom: 5px;
  color: #a895ff;
  font-size: 8px;
  letter-spacing: 1.3px;
}

.provider-entry > strong {
  display: block;
  color: #f0ecff;
  font-size: 13px;
  line-height: 1.4;
}

.provider-entry p {
  margin: 6px 0 11px;
  color: #8994ad;
  font-size: 11px;
  line-height: 1.55;
}

.provider-entry button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 9px 11px;
  border: 1px solid rgba(155, 129, 255, 0.4);
  border-radius: 9px;
  background: linear-gradient(100deg, rgba(99, 90, 221, 0.88), rgba(132, 83, 219, 0.88));
  color: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
  box-shadow: 0 9px 22px rgba(98, 77, 208, 0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.provider-entry button:hover {
  transform: translateY(-2px);
  box-shadow: 0 13px 28px rgba(98, 77, 208, 0.34);
}

.view-mode {
  position: absolute;
  z-index: 5;
  left: 15px;
  bottom: 12px;
  display: flex;
  align-items: baseline;
  gap: 6px;
  pointer-events: none;
}

.view-mode strong {
  color: rgba(118, 211, 255, 0.76);
  font-size: 12px;
  font-weight: 650;
  letter-spacing: 0.5px;
  text-shadow: 0 0 12px rgba(89, 194, 255, 0.44);
}

.view-mode span {
  color: rgba(137, 164, 199, 0.45);
  font-size: 8px;
  letter-spacing: 1px;
}

.universe-foot {
  position: absolute;
  z-index: 4;
  right: 15px;
  bottom: 13px;
  left: 15px;
  display: flex;
  justify-content: center;
  gap: 15px;
  color: rgba(152, 184, 222, 0.54);
  font-size: 8.5px;
  letter-spacing: 0.3px;
  pointer-events: none;
}

.universe-foot span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.universe-foot i {
  display: inline-block;
  width: 7px;
  height: 7px;
  border: 1px solid rgba(147, 188, 240, 0.48);
}

.mouse-icon {
  border-radius: 5px !important;
  box-shadow: 0 0 7px rgba(104, 194, 255, 0.38);
}
.hover-icon {
  border-radius: 50%;
  box-shadow: 0 0 5px rgba(112, 186, 255, 0.48);
}
.click-icon {
  transform: rotate(45deg) scale(0.75);
}

.join-toast-enter-active,
.join-toast-leave-active,
.detail-card-enter-active,
.detail-card-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}

.join-toast-enter-from,
.join-toast-leave-to {
  opacity: 0;
  transform: translateX(10px);
}

.detail-card-enter-from,
.detail-card-leave-to {
  opacity: 0;
  transform: translate(-50%, -47%) scale(0.96);
}

@media (max-width: 700px) {
  .universe-head {
    top: 13px;
    left: 14px;
    right: 14px;
  }
  .industry-focus {
    top: 67px;
    left: 14px;
  }
  .demo-sync-status {
    top: 98px;
    left: 14px;
    max-width: 205px;
  }
  .provider-entry {
    right: 14px;
    bottom: 43px;
    width: min(218px, calc(100% - 28px));
    padding: 12px;
  }
  .universe-foot {
    gap: 9px;
  }
  .view-mode {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .join-orbit i {
    animation: none;
  }
  .demo-sync-signal i {
    animation: none;
  }
  .agent-universe::before,
  .agent-universe::after,
  .universe-nebula {
    animation: none;
  }
  .join-toast-enter-active,
  .join-toast-leave-active,
  .detail-card-enter-active,
  .detail-card-leave-active {
    transition: none;
  }
}
</style>
