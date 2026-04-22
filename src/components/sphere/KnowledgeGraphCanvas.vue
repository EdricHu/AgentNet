<template>
  <div
    ref="containerRef"
    class="kg-canvas-container"
    :class="{ 'kg-canvas-container--visible': visible }"
  >
    <canvas ref="canvasRef" class="kg-canvas"></canvas>

    <div class="kg-cta-area">
      <div class="kg-cta-wrapper">
        <div class="kg-cta-blur-glow"></div>
        <div class="kg-cta-purple-glow"></div>
        <button class="kg-cta-btn" @click="scrollToCta">
          <span class="kg-cta-text">立即启用</span>
          <img :src="ctaArrow" alt="" class="kg-cta-arrow" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import ctaArrow from '@/assets/images/cta-arrow.svg'

/** 图谱节点精简数据 */
export interface KgNode {
  id: string
  company: string
  logoLabel: string
  isHub: boolean
  isUpstream?: boolean
  isOuter?: boolean
  isLargeNode?: boolean
  logoUrl?: string
}

/** 图谱边精简数据 */
export type KgEdgeType = 'upstream' | 'downstream' | 'peer'
export interface KgEdge {
  from: string
  to: string
  type?: KgEdgeType
}

const props = defineProps({
  visible: { type: Boolean, default: false },
  dataNodes: { type: Array as () => KgNode[], default: () => [] },
  dataEdges: { type: Array as () => KgEdge[], default: () => [] },
})

const emit = defineEmits<{
  nodeClick: [node: KgNode & { drillDown?: boolean }]
  backToGlobe: []
}>()

const containerRef = ref<HTMLDivElement>()
const canvasRef = ref<HTMLCanvasElement>()

interface LayoutNode {
  id: string
  company: string
  isHub: boolean
  nx: number
  ny: number
  x: number
  y: number
  radius: number
  tier: 'hub' | 'upstream' | 'downstream' | 'peer'
  logoLabel: string
  logoUrl?: string
  logoImg?: HTMLImageElement
  raw: KgNode
}

interface LayoutEdge {
  from: string
  to: string
  type: KgEdgeType
  curveJitter: number
}

interface Photon {
  edgeIdx: number
  t: number
  speed: number
  direction: 1 | -1
  bounce: boolean
}

interface NodeRipple {
  nodeId: string
  x: number
  y: number
  baseRadius: number
  progress: number
  r: number
  g: number
  b: number
}

const AGENT_NODES_DEF = [
  { id: 'agent-yf', company: '研发', logoLabel: '研发', colors: ['#C562FF', '#537BFF'] },
  { id: 'agent-cp', company: '产品', logoLabel: '产品', colors: ['#C562FF', '#53FFFF'] },
  { id: 'agent-gy', company: '供应', logoLabel: '供应', colors: ['#53FFFF', '#6762FF'] },
  { id: 'agent-xs', company: '销售', logoLabel: '销售', colors: ['#53FFB7', '#6762FF'] },
  { id: 'agent-fw', company: '服务', logoLabel: '服务', colors: ['#53FFFF', '#44B183'] },
  { id: 'agent-gl', company: '管理', logoLabel: '管理', colors: ['#53FFFF', '#6762FF'] },
]

let nodes: LayoutNode[] = []
let edges: LayoutEdge[] = []
let photons: Photon[] = []
let ripples: NodeRipple[] = []
let animId = 0
let dpr = 1
let hoverNodeId: string | null = null

let expandedNodeId: string | null = null
let expandAnimStart = 0
const PHASE1_DUR = 500
const PHASE2_DUR = 600
const PHASE3_DUR = 500
const TOTAL_EXPAND_DUR = PHASE1_DUR + PHASE2_DUR + PHASE3_DUR
let expandElapsed = 0
let savedPositions: Map<string, { nx: number; ny: number }> = new Map()
let targetPositions: Map<string, { nx: number; ny: number }> = new Map()
let agentTargetPositions: Map<string, { nx: number; ny: number }> = new Map()

let nodeRoleMap = new Map<string, 'upstream' | 'downstream'>()

function isFixedUpstream(id: string): boolean {
  return id.startsWith('manual-up-') || id.startsWith('kg-up-')
}

function getNodeRadius(n: KgNode): number {
  if (n.isLargeNode) return 48
  if (isFixedUpstream(n.id) && n.isUpstream) return 32
  if (n.isHub) return 30
  if (n.isUpstream) return 24
  return 16
}

function buildGraph() {
  nodeRoleMap = new Map<string, 'upstream' | 'downstream'>()
  for (const e of props.dataEdges) {
    if (e.type === 'upstream' || e.type === 'downstream') {
      const nodeId = e.type === 'upstream' ? e.from : e.to
      if (!nodeRoleMap.has(nodeId)) nodeRoleMap.set(nodeId, e.type)
    }
  }

  nodes = props.dataNodes.map((n) => {
    let tier: LayoutNode['tier'] = 'peer'
    if (n.isHub) tier = 'hub'
    else if (n.isUpstream) tier = 'upstream'
    else {
      const role = nodeRoleMap.get(n.id)
      if (role === 'upstream') tier = 'upstream'
      else if (role === 'downstream') tier = 'downstream'
    }

    return {
      id: n.id,
      company: n.company,
      isHub: n.isHub,
      nx: 0,
      ny: 0,
      x: 0,
      y: 0,
      radius: getNodeRadius(n),
      tier,
      logoLabel: n.logoLabel,
      logoUrl: n.logoUrl,
      raw: n,
    }
  })

  const seen = new Set<string>()
  edges = []
  for (const e of props.dataEdges) {
    const key = [e.from, e.to].sort().join('|')
    if (seen.has(key)) continue
    seen.add(key)
    edges.push({
      from: e.from,
      to: e.to,
      type: e.type || 'peer',
      curveJitter: (layoutRng() - 0.5) * 20,
    })
  }

  loadLogos()
}

function loadLogos() {
  for (const n of nodes) {
    if (n.logoUrl) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.src = n.logoUrl
      n.logoImg = img
    }
  }
}

function seededRng(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let layoutRng = seededRng(42)

function applyLayout() {
  layoutRng = seededRng(42)
  const hubNode = nodes.find((n) => n.isHub)
  const upstreamNodes = nodes.filter((n) => n.raw.isUpstream)
  const innerNodes = nodes.filter((n) => !n.isHub && !n.raw.isUpstream && !n.raw.isOuter)
  const outerNodes = nodes.filter((n) => n.raw.isOuter)

  if (hubNode) {
    hubNode.nx = 0.5
    hubNode.ny = 0.5
  }

  const upRadius = 0.28
  for (let i = 0; i < upstreamNodes.length; i++) {
    const a = (i / upstreamNodes.length) * Math.PI * 2 - Math.PI / 2
    upstreamNodes[i].nx = 0.5 + upRadius * Math.cos(a)
    upstreamNodes[i].ny = 0.5 + upRadius * Math.sin(a)
  }

  const cols = Math.ceil(Math.sqrt(innerNodes.length * 1.2))
  const rows = Math.ceil(innerNodes.length / cols)
  for (let i = 0; i < innerNodes.length; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const cellW = 0.88 / cols
    const cellH = 0.84 / rows
    const cx = 0.06 + col * cellW + cellW / 2 + (layoutRng() - 0.5) * cellW * 0.4
    const cy = 0.08 + row * cellH + cellH / 2 + (layoutRng() - 0.5) * cellH * 0.4
    innerNodes[i].nx = Math.min(0.96, Math.max(0.04, cx))
    innerNodes[i].ny = Math.min(0.96, Math.max(0.04, cy))
  }

  const halfOuter = Math.ceil(outerNodes.length / 2)
  for (let i = 0; i < outerNodes.length; i++) {
    const isLeft = i < halfOuter
    const idx = isLeft ? i : i - halfOuter
    const count = isLeft ? halfOuter : outerNodes.length - halfOuter
    const ySpread = 0.8
    const yStart = 0.1
    const yStep = count > 1 ? ySpread / (count - 1) : 0
    const baseY = yStart + idx * yStep
    const jitterY = (layoutRng() - 0.5) * 0.06
    const jitterX = layoutRng() * 0.04

    if (isLeft) {
      outerNodes[i].nx = 0.0 + jitterX
    } else {
      outerNodes[i].nx = 0.96 + jitterX
    }
    outerNodes[i].ny = Math.min(0.95, Math.max(0.05, baseY + jitterY))
  }

  for (const n of nodes) {
    n.nx = Math.min(0.98, Math.max(0.02, n.nx))
    n.ny = Math.min(0.98, Math.max(0.02, n.ny))
  }

  relaxLayout(200)
}

function relaxLayout(iterations: number) {
  const hubNode = nodes.find((n) => n.isHub)
  const hubId = hubNode?.id
  const fixedIds = new Set<string>()
  if (hubId) fixedIds.add(hubId)
  for (const n of nodes) {
    if (n.raw.isUpstream) fixedIds.add(n.id)
  }

  const radiusMap = new Map(nodes.map((n) => [n.id, n.radius]))
  const refSide = 1000

  function getMinSep(a: LayoutNode, b: LayoutNode): number {
    const rA = (radiusMap.get(a.id) || 16) / refSide
    const rB = (radiusMap.get(b.id) || 16) / refSide
    return (rA + rB) * 3.5 + 0.03
  }

  for (let iter = 0; iter < iterations; iter++) {
    const fx: Record<string, number> = {}
    const fy: Record<string, number> = {}
    for (const n of nodes) {
      fx[n.id] = 0
      fy[n.id] = 0
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]
        const b = nodes[j]
        let dx = b.nx - a.nx
        let dy = b.ny - a.ny
        let d = Math.hypot(dx, dy)

        if (d < 0.001) {
          const randAngle = layoutRng() * Math.PI * 2
          dx = Math.cos(randAngle) * 0.01
          dy = Math.sin(randAngle) * 0.01
          d = 0.01
        }

        const sep = getMinSep(a, b)
        if (d < sep) {
          const push = (0.005 * (sep - d)) / d
          const ux = dx / d
          const uy = dy / d
          const perpScale = 0.3 * (1 - d / sep)
          const px = -uy * perpScale * ((i + j) % 2 === 0 ? 1 : -1)
          const py = ux * perpScale * ((i + j) % 2 === 0 ? 1 : -1)
          fx[a.id] -= (ux + px) * push
          fy[a.id] -= (uy + py) * push
          fx[b.id] += (ux + px) * push
          fy[b.id] += (uy + py) * push
        }
      }
    }

    const nodeMap = new Map(nodes.map((n) => [n.id, n]))
    for (const e of edges) {
      const a = nodeMap.get(e.from)
      const b = nodeMap.get(e.to)
      if (!a || !b) continue
      let dx = b.nx - a.nx
      let dy = b.ny - a.ny
      const d = Math.hypot(dx, dy) || 0.01
      const target = 0.16
      const force = (d - target) * 0.008
      dx /= d
      dy /= d
      if (!fixedIds.has(a.id)) {
        fx[a.id] += dx * force
        fy[a.id] += dy * force
      }
      if (!fixedIds.has(b.id)) {
        fx[b.id] -= dx * force
        fy[b.id] -= dy * force
      }
    }

    for (const n of nodes) {
      if (fixedIds.has(n.id)) continue
      fx[n.id] += (0.5 - n.nx) * 0.0002
      fy[n.id] += (0.5 - n.ny) * 0.0002
    }

    for (const n of nodes) {
      if (fixedIds.has(n.id)) continue
      n.nx += fx[n.id]
      n.ny += fy[n.id]
      n.nx = Math.min(0.98, Math.max(0.02, n.nx))
      n.ny = Math.min(0.98, Math.max(0.02, n.ny))
    }
  }

  for (let i = 0; i < nodes.length; i++) {
    if (fixedIds.has(nodes[i].id)) continue
    for (let j = i + 1; j < nodes.length; j++) {
      if (fixedIds.has(nodes[j].id)) continue
      const dx = nodes[j].nx - nodes[i].nx
      const dy = nodes[j].ny - nodes[i].ny
      const d = Math.hypot(dx, dy)
      const sep = getMinSep(nodes[i], nodes[j])
      if (d < sep) {
        const angle = Math.atan2(dy, dx) + (Math.PI / 4) * ((i + j) % 2 === 0 ? 1 : -1)
        const moveD = (sep - d) / 2 + 0.005
        nodes[i].nx -= Math.cos(angle) * moveD
        nodes[i].ny -= Math.sin(angle) * moveD
        nodes[j].nx += Math.cos(angle) * moveD
        nodes[j].ny += Math.sin(angle) * moveD
        nodes[i].nx = Math.min(0.98, Math.max(0.02, nodes[i].nx))
        nodes[i].ny = Math.min(0.98, Math.max(0.02, nodes[i].ny))
        nodes[j].nx = Math.min(0.98, Math.max(0.02, nodes[j].nx))
        nodes[j].ny = Math.min(0.98, Math.max(0.02, nodes[j].ny))
      }
    }
  }
}

function syncPixelCoords() {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const isMobile = rect.width < 768
  const sideBase = Math.min(rect.width * (isMobile ? 0.92 : 0.98), rect.height * 0.92, 1100)
  const sideX = isMobile ? sideBase : sideBase + 60
  const sideY = isMobile ? sideBase * (rect.height / rect.width) * 0.85 : sideBase
  const offsetX = (rect.width - sideX) * 0.5
  const offsetY = (rect.height - sideY) * 0.5
  for (const n of nodes) {
    n.x = offsetX + n.nx * sideX
    n.y = offsetY + n.ny * sideY
  }
}

function spawnPhotons() {
  photons = []
  ripples = []
  const normalEdgeIdxs: number[] = []
  const agentPeerEdgeIdxs: number[] = []
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i]
    const isHubToAgent =
      (e.from === expandedNodeId && e.to.startsWith('agent-')) ||
      (e.to === expandedNodeId && e.from.startsWith('agent-'))
    if (isHubToAgent) continue
    const isAgentPeer = e.from.startsWith('agent-') || e.to.startsWith('agent-')
    if (isAgentPeer) {
      agentPeerEdgeIdxs.push(i)
    } else {
      normalEdgeIdxs.push(i)
    }
  }
  const normalCount = Math.min(80, normalEdgeIdxs.length * 3)
  for (let i = 0; i < normalCount; i++) {
    const edgeIdx = normalEdgeIdxs[i % normalEdgeIdxs.length]
    photons.push({
      edgeIdx,
      t: Math.random(),
      speed: 0.00225 + Math.random() * 0.00375,
      direction: Math.random() > 0.5 ? 1 : -1,
      bounce: i % 3 === 0,
    })
  }
  for (let i = 0; i < agentPeerEdgeIdxs.length; i++) {
    const edgeIdx = agentPeerEdgeIdxs[i]
    const count = i % 5 === 0 ? 1 : 2
    for (let j = 0; j < count; j++) {
      photons.push({
        edgeIdx,
        t: Math.random(),
        speed: 0.0024 + Math.random() * 0.0036,
        direction: 1,
        bounce: false,
      })
    }
  }
}

function nodeById(id: string): LayoutNode | undefined {
  return nodes.find((n) => n.id === id)
}

function getCurvePoints(
  from: LayoutNode,
  to: LayoutNode,
  curveOffset: number,
): {
  start: { x: number; y: number }
  control: { x: number; y: number }
  end: { x: number; y: number }
} {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const fr = from.radius + 2
  const tr = to.radius + 3
  const sx = from.x + ux * fr
  const sy = from.y + uy * fr
  const ex = to.x - ux * tr
  const ey = to.y - uy * tr
  const nx = -uy
  const ny = ux
  return {
    start: { x: sx, y: sy },
    control: { x: (sx + ex) * 0.5 + nx * curveOffset, y: (sy + ey) * 0.5 + ny * curveOffset },
    end: { x: ex, y: ey },
  }
}

function bezierPoint(
  s: { x: number; y: number },
  c: { x: number; y: number },
  e: { x: number; y: number },
  t: number,
) {
  const mt = 1 - t
  return {
    x: mt * mt * s.x + 2 * mt * t * c.x + t * t * e.x,
    y: mt * mt * s.y + 2 * mt * t * c.y + t * t * e.y,
  }
}

function edgeColor(type: KgEdgeType): { r: number; g: number; b: number } {
  if (type === 'upstream') return { r: 224, g: 190, b: 255 }
  if (type === 'downstream') return { r: 113, g: 160, b: 247 }
  return { r: 68, g: 118, b: 206 }
}

function drawEdge(ctx: CanvasRenderingContext2D, edge: LayoutEdge) {
  const from = nodeById(edge.from)
  const to = nodeById(edge.to)
  if (!from || !to) return

  const isAgentEdge =
    (edge.from === expandedNodeId && edge.to.startsWith('agent-')) ||
    (edge.to === expandedNodeId && edge.from.startsWith('agent-'))
  const isAgentPeerEdge =
    !isAgentEdge && (edge.from.startsWith('agent-') || edge.to.startsWith('agent-'))
  const useStraight = isAgentEdge || isAgentPeerEdge

  const pts = useStraight
    ? (() => {
        const dx = to.x - from.x
        const dy = to.y - from.y
        const len = Math.hypot(dx, dy) || 1
        const ux = dx / len
        const uy = dy / len
        const s = { x: from.x + ux * (from.radius + 2), y: from.y + uy * (from.radius + 2) }
        const e = { x: to.x - ux * (to.radius + 3), y: to.y - uy * (to.radius + 3) }
        const c = { x: (s.x + e.x) / 2, y: (s.y + e.y) / 2 }
        return { start: s, control: c, end: e }
      })()
    : getCurvePoints(from, to, edge.curveJitter)

  const { r, g, b } = isAgentEdge ? { r: 109, g: 243, b: 255 } : edgeColor(edge.type)

  const dimFactor =
    isAgentPeerEdge || isAgentEdge
      ? 1
      : hoverNodeId && edge.from !== hoverNodeId && edge.to !== hoverNodeId
        ? 0.3
        : 1
  const baseAlpha = isAgentEdge
    ? 0.6
    : isAgentPeerEdge
      ? 0.5
      : (edge.type === 'peer' ? 0.2 : 0.35) * dimFactor

  ctx.save()
  ctx.lineCap = 'round'

  const isUp = edge.type === 'upstream'

  if (isAgentPeerEdge && expandedNodeId) {
    const phase3Start = PHASE1_DUR + PHASE2_DUR
    const revealT = Math.min(1, Math.max(0, (expandElapsed - phase3Start) / PHASE3_DUR))
    if (revealT <= 0) {
      ctx.restore()
      return
    }
    const easeReveal = 1 - Math.pow(1 - revealT, 2)
    const partialEnd = {
      x: pts.start.x + (pts.end.x - pts.start.x) * easeReveal,
      y: pts.start.y + (pts.end.y - pts.start.y) * easeReveal,
    }
    ctx.beginPath()
    ctx.strokeStyle = `rgba(${r},${g},${b},${baseAlpha * easeReveal})`
    ctx.lineWidth = 1.2
    ctx.moveTo(pts.start.x, pts.start.y)
    ctx.lineTo(partialEnd.x, partialEnd.y)
    ctx.stroke()
    ctx.restore()
    return
  }

  if (isAgentEdge && expandedNodeId && expandElapsed < PHASE1_DUR + PHASE2_DUR) {
    const agentId = edge.from.startsWith('agent-') ? edge.from : edge.to
    const agentIdx = AGENT_NODES_DEF.findIndex((d) => d.id === agentId)
    const perAgent = PHASE2_DUR / AGENT_NODES_DEF.length
    const agentAppearAt = PHASE1_DUR + agentIdx * perAgent
    const agentT = Math.min(1, Math.max(0, (expandElapsed - agentAppearAt) / perAgent))
    if (agentT <= 0) {
      ctx.restore()
      return
    }
    const easeA = 1 - Math.pow(1 - agentT, 3)
    ctx.globalAlpha = easeA
  }

  if (useStraight) {
    ctx.beginPath()
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.06 * dimFactor})`
    ctx.lineWidth = isAgentEdge ? 10 : 6
    ctx.moveTo(pts.start.x, pts.start.y)
    ctx.lineTo(pts.end.x, pts.end.y)
    ctx.stroke()

    ctx.beginPath()
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.12 * dimFactor})`
    ctx.lineWidth = isAgentEdge ? 5 : 3
    ctx.moveTo(pts.start.x, pts.start.y)
    ctx.lineTo(pts.end.x, pts.end.y)
    ctx.stroke()

    ctx.beginPath()
    ctx.strokeStyle = `rgba(${r},${g},${b},${baseAlpha})`
    ctx.lineWidth = isAgentEdge ? 2 : 1.2
    ctx.moveTo(pts.start.x, pts.start.y)
    ctx.lineTo(pts.end.x, pts.end.y)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.06 * dimFactor})`
    ctx.lineWidth = isUp ? 14 : edge.type === 'peer' ? 8 : 10
    ctx.moveTo(pts.start.x, pts.start.y)
    ctx.quadraticCurveTo(pts.control.x, pts.control.y, pts.end.x, pts.end.y)
    ctx.stroke()

    ctx.beginPath()
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.12 * dimFactor})`
    ctx.lineWidth = isUp ? 7 : edge.type === 'peer' ? 4 : 5
    ctx.moveTo(pts.start.x, pts.start.y)
    ctx.quadraticCurveTo(pts.control.x, pts.control.y, pts.end.x, pts.end.y)
    ctx.stroke()

    ctx.beginPath()
    ctx.strokeStyle = `rgba(${r},${g},${b},${baseAlpha})`
    ctx.lineWidth = isUp ? 2.5 : edge.type === 'peer' ? 1.2 : 1.8
    ctx.moveTo(pts.start.x, pts.start.y)
    ctx.quadraticCurveTo(pts.control.x, pts.control.y, pts.end.x, pts.end.y)
    ctx.stroke()

    const ddx = pts.end.x - pts.control.x
    const ddy = pts.end.y - pts.control.y
    const tlen = Math.hypot(ddx, ddy) || 1
    const ux = ddx / tlen
    const uy = ddy / tlen
    const head = 4
    ctx.beginPath()
    ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(0.8, baseAlpha + 0.1)})`
    ctx.moveTo(pts.end.x, pts.end.y)
    ctx.lineTo(pts.end.x - ux * head - uy * head * 0.5, pts.end.y - uy * head + ux * head * 0.5)
    ctx.lineTo(pts.end.x - ux * head + uy * head * 0.5, pts.end.y - uy * head - ux * head * 0.5)
    ctx.closePath()
    ctx.fill()
  }

  ctx.restore()
}

function drawPhoton(ctx: CanvasRenderingContext2D, photon: Photon) {
  const edge = edges[photon.edgeIdx]
  if (!edge) return
  const from = nodeById(edge.from)
  const to = nodeById(edge.to)
  if (!from || !to) return

  const isAgentEdge =
    (edge.from === expandedNodeId && edge.to.startsWith('agent-')) ||
    (edge.to === expandedNodeId && edge.from.startsWith('agent-'))
  const isAgentPeer =
    !isAgentEdge && (edge.from.startsWith('agent-') || edge.to.startsWith('agent-'))
  const useStraight = isAgentEdge || isAgentPeer

  let pos: { x: number; y: number }
  if (useStraight) {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    const s = { x: from.x + ux * (from.radius + 2), y: from.y + uy * (from.radius + 2) }
    const e = { x: to.x - ux * (to.radius + 3), y: to.y - uy * (to.radius + 3) }
    pos = { x: s.x + (e.x - s.x) * photon.t, y: s.y + (e.y - s.y) * photon.t }
  } else {
    const pts = getCurvePoints(from, to, edge.curveJitter)
    pos = bezierPoint(pts.start, pts.control, pts.end, photon.t)
  }

  const { r, g, b } = isAgentEdge || isAgentPeer ? { r: 109, g: 243, b: 255 } : edgeColor(edge.type)

  const isRelated = isAgentEdge || isAgentPeer
  const dimFactor = expandedNodeId && !isRelated ? 0.2 : 1

  ctx.save()
  ctx.globalAlpha = dimFactor

  ctx.beginPath()
  const outerGlow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 10)
  outerGlow.addColorStop(0, `rgba(${r},${g},${b},0.25)`)
  outerGlow.addColorStop(0.5, `rgba(${r},${g},${b},0.08)`)
  outerGlow.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = outerGlow
  ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2)
  ctx.fill()

  ctx.beginPath()
  const gradient = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 4)
  gradient.addColorStop(0, `rgba(255,255,255,0.95)`)
  gradient.addColorStop(0.4, `rgba(255,255,255,0.6)`)
  gradient.addColorStop(0.7, `rgba(${r},${g},${b},0.35)`)
  gradient.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = gradient
  ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawNode(ctx: CanvasRenderingContext2D, node: LayoutNode, now: number, overlapAlpha = 1) {
  const dimFactor = overlapAlpha

  if (node.isHub || node.raw.isUpstream) {
    const isManualUp = node.id.startsWith('manual-up-') || node.id.startsWith('kg-up-')
    const pulse = (Math.sin(now / 600) + 1) * 0.5
    const glowScale = node.isHub ? 1 : 0.6
    const glowR = node.radius + (12 + pulse * 6) * glowScale
    const glow = ctx.createRadialGradient(node.x, node.y, node.radius, node.x, node.y, glowR)
    if (isManualUp) {
      glow.addColorStop(0, `rgba(140, 246, 255, ${0.65 * dimFactor})`)
      glow.addColorStop(0.5, `rgba(140, 246, 255, ${0.45 * dimFactor})`)
    } else if (node.isHub) {
      glow.addColorStop(0, `rgba(108, 105, 182, ${0.4 * dimFactor})`)
      glow.addColorStop(0.5, `rgba(44, 98, 230, ${0.15 * dimFactor})`)
    } else {
      glow.addColorStop(0, `rgba(224, 190, 255, ${0.35 * dimFactor})`)
      glow.addColorStop(0.5, `rgba(168, 85, 247, ${0.12 * dimFactor})`)
    }
    glow.addColorStop(1, isManualUp ? 'rgba(140, 246, 255, 0)' : 'rgba(44, 98, 230, 0)')
    ctx.beginPath()
    ctx.fillStyle = glow
    ctx.arc(node.x, node.y, glowR, 0, Math.PI * 2)
    ctx.fill()

    const ringR = node.radius + (4 + pulse * 3) * glowScale
    ctx.beginPath()
    ctx.strokeStyle = isManualUp
      ? `rgba(140, 246, 255, ${(0.4 + pulse * 0.2) * dimFactor})`
      : `rgba(180, 210, 255, ${(0.3 + pulse * 0.2) * dimFactor})`
    ctx.lineWidth = isManualUp ? 2.5 : node.isHub ? 1.5 : 1
    ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2)
    ctx.stroke()
  }

  if (node.logoImg && node.logoImg.complete && node.logoImg.naturalWidth > 0) {
    ctx.save()
    ctx.globalAlpha = dimFactor
    ctx.beginPath()
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()
    const imgW = node.logoImg.naturalWidth
    const imgH = node.logoImg.naturalHeight
    const scale = Math.max((node.radius * 2) / imgW, (node.radius * 2) / imgH)
    const dw = imgW * scale
    const dh = imgH * scale
    ctx.drawImage(node.logoImg, node.x - dw / 2, node.y - dh / 2, dw, dh)
    ctx.globalAlpha = 1
    ctx.restore()
  } else {
    const grad = ctx.createLinearGradient(
      node.x - node.radius,
      node.y - node.radius,
      node.x + node.radius,
      node.y + node.radius,
    )
    const agentDef = AGENT_NODES_DEF.find((d) => d.id === node.id)
    if (agentDef) {
      grad.addColorStop(0, agentDef.colors[0])
      grad.addColorStop(1, agentDef.colors[1])
    } else if (node.isHub) {
      grad.addColorStop(0, '#6c69b6')
      grad.addColorStop(1, '#2c62e6')
    } else if (node.tier === 'upstream') {
      grad.addColorStop(0, '#e0beff')
      grad.addColorStop(1, '#a855f7')
    } else if (node.tier === 'downstream') {
      grad.addColorStop(0, '#71a0f7')
      grad.addColorStop(1, '#2c62e6')
    } else {
      grad.addColorStop(0, '#4476ce')
      grad.addColorStop(1, '#2e5aa0')
    }
    ctx.beginPath()
    ctx.fillStyle = grad
    ctx.globalAlpha = dimFactor
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1

    ctx.fillStyle = '#fff'
    const isAgentNode = node.id.startsWith('agent-')
    const fontSize = node.isHub ? 16 : isAgentNode ? 16 : node.raw.isUpstream ? 13 : 10
    ctx.font = `bold ${fontSize}px "PingFang SC", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(node.logoLabel, node.x, node.y)
  }

  const isAgent = node.id.startsWith('agent-')
  if (!isAgent) {
    const labelY = node.y + node.radius + 14
    ctx.fillStyle = `rgba(235, 246, 255, ${0.9 * dimFactor})`
    const labelSize = node.isHub ? 13 : node.raw.isUpstream ? 12 : 11
    ctx.font = `500 ${labelSize}px "PingFang SC", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.shadowColor = 'rgba(0,0,0,0.8)'
    ctx.shadowBlur = 6
    ctx.fillText(
      node.company.length > 6 ? node.company.slice(0, 5) + '…' : node.company,
      node.x,
      labelY,
    )
    ctx.shadowBlur = 0

    if (node.isHub) {
      const cityY = labelY + 16
      ctx.fillStyle = `rgba(139, 156, 187, ${0.7 * dimFactor})`
      ctx.font = '400 10px "PingFang SC", sans-serif'
      ctx.fillText('产业枢纽 · 武汉', node.x, cityY)
    }
  }
}

function spawnRippleForPhoton(photon: Photon, end: 'from' | 'to') {
  const edge = edges[photon.edgeIdx]
  if (!edge) return
  const nodeId = end === 'from' ? edge.from : edge.to
  const node = nodeById(nodeId)
  if (!node) return
  if (ripples.some((r) => r.nodeId === nodeId && r.progress < 0.3)) return
  const { r, g, b } = edgeColor(edge.type)
  ripples.push({
    nodeId,
    x: node.x,
    y: node.y,
    baseRadius: node.radius,
    progress: 0,
    r,
    g,
    b,
  })
}

function drawRipple(ctx: CanvasRenderingContext2D, ripple: NodeRipple) {
  const p = ripple.progress
  const eased = 1 - Math.pow(1 - p, 3)
  const maxExpand = ripple.baseRadius * 1.2
  const ringR = ripple.baseRadius + eased * maxExpand
  const alpha = (1 - p) * 0.7

  ctx.save()
  ctx.beginPath()
  ctx.strokeStyle = `rgba(${ripple.r},${ripple.g},${ripple.b},${alpha * 0.6})`
  ctx.lineWidth = 2
  ctx.arc(ripple.x, ripple.y, ringR, 0, Math.PI * 2)
  ctx.stroke()

  const secondRingR = ripple.baseRadius + eased * maxExpand * 0.6
  const alpha2 = (1 - p) * 0.4
  ctx.beginPath()
  ctx.strokeStyle = `rgba(${ripple.r},${ripple.g},${ripple.b},${alpha2})`
  ctx.lineWidth = 1
  ctx.arc(ripple.x, ripple.y, secondRingR, 0, Math.PI * 2)
  ctx.stroke()

  const glowR = ripple.baseRadius + eased * maxExpand * 0.4
  const glow = ctx.createRadialGradient(
    ripple.x,
    ripple.y,
    ripple.baseRadius,
    ripple.x,
    ripple.y,
    glowR,
  )
  glow.addColorStop(0, `rgba(${ripple.r},${ripple.g},${ripple.b},${(1 - p) * 0.35})`)
  glow.addColorStop(1, `rgba(${ripple.r},${ripple.g},${ripple.b},0)`)
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(ripple.x, ripple.y, glowR, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function draw() {
  animId = requestAnimationFrame(draw)

  if (!canvasRef.value || !containerRef.value) return
  if (!props.visible) return

  const now = Date.now()
  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return

  if (expandedNodeId && expandElapsed < TOTAL_EXPAND_DUR) {
    expandElapsed = performance.now() - expandAnimStart

    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

    const p1 = Math.min(1, expandElapsed / PHASE1_DUR)
    const ease1 = easeInOut(p1)

    for (const n of nodes) {
      if (n.id.startsWith('agent-')) continue
      const target = targetPositions.get(n.id)
      const saved = savedPositions.get(n.id)
      if (target) {
        const from = saved || target
        n.nx = from.nx + (target.nx - from.nx) * ease1
        n.ny = from.ny + (target.ny - from.ny) * ease1
      }
    }

    const agentCount = AGENT_NODES_DEF.length
    for (let i = 0; i < agentCount; i++) {
      const def = AGENT_NODES_DEF[i]
      const agentNode = nodes.find((nn) => nn.id === def.id)
      if (!agentNode) continue

      if (expandElapsed <= PHASE1_DUR) {
        agentNode.radius = 0
      } else {
        const p2Elapsed = expandElapsed - PHASE1_DUR
        const perAgent = PHASE2_DUR / agentCount
        const agentStart = i * perAgent
        const agentT = Math.min(1, Math.max(0, (p2Elapsed - agentStart) / perAgent))
        const ease2 = easeInOut(agentT)
        const target = agentTargetPositions.get(def.id)
        if (target) {
          const cx = 0.5
          const cy = 0.48
          agentNode.nx = cx + (target.nx - cx) * ease2
          agentNode.ny = cy + (target.ny - cy) * ease2
          agentNode.radius = 24 * ease2
        }
      }
    }

    syncPixelCoords()
  }

  const rect = canvasRef.value.getBoundingClientRect()
  const w = rect.width
  const h = rect.height

  ctx.clearRect(0, 0, w, h)

  const rg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.55)
  rg.addColorStop(0, 'rgba(12, 16, 28, 0.04)')
  rg.addColorStop(0.5, 'rgba(8, 12, 22, 0.12)')
  rg.addColorStop(1, 'rgba(4, 6, 14, 0.35)')
  ctx.fillStyle = rg
  ctx.fillRect(0, 0, w, h)

  for (let i = 0; i < edges.length; i++) {
    if (expandedNodeId) {
      const e = edges[i]
      const isRelated =
        e.from === expandedNodeId ||
        e.to === expandedNodeId ||
        e.from.startsWith('agent-') ||
        e.to.startsWith('agent-')
      ctx.globalAlpha = isRelated ? 1 : 0.15
    }
    drawEdge(ctx, edges[i])
    ctx.globalAlpha = 1
  }

  for (const p of photons) {
    p.t += p.speed * p.direction
    if (p.t >= 1) {
      spawnRippleForPhoton(p, 'to')
      if (p.bounce) {
        p.t = 1
        p.direction = -1
      } else {
        p.t = 0
      }
    } else if (p.t <= 0) {
      spawnRippleForPhoton(p, 'from')
      if (p.bounce) {
        p.t = 0
        p.direction = 1
      } else {
        p.t = 1
      }
    }
    drawPhoton(ctx, p)
  }

  for (let i = ripples.length - 1; i >= 0; i--) {
    ripples[i].progress += 0.015
    if (ripples[i].progress >= 1) {
      ripples.splice(i, 1)
      continue
    }
    drawRipple(ctx, ripples[i])
  }

  const sorted = [...nodes].sort((a, b) => {
    if (a.id === hoverNodeId) return 1
    if (b.id === hoverNodeId) return -1
    if (a.isHub) return 1
    if (b.isHub) return -1
    if (a.raw.isUpstream && !b.raw.isUpstream) return 1
    if (!a.raw.isUpstream && b.raw.isUpstream) return -1
    return 0
  })

  for (let si = 0; si < sorted.length; si++) {
    const n = sorted[si]
    if (n.radius < 1) continue
    let alpha = 1

    if (expandedNodeId) {
      const isExpandedOrAgent = n.id === expandedNodeId || n.id.startsWith('agent-')
      alpha = isExpandedOrAgent ? 1 : 0.25
    }

    for (let sj = si + 1; sj < sorted.length; sj++) {
      const other = sorted[sj]
      const dx = n.x - other.x
      const dy = n.y - other.y
      const overlap = n.radius + other.radius - Math.hypot(dx, dy)
      if (overlap > 0) {
        alpha = Math.min(alpha, 0.35)
        break
      }
    }
    drawNode(ctx, n, now, alpha)
  }
}

function hitTest(mx: number, my: number): LayoutNode | null {
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i]
    const dx = mx - n.x
    const dy = my - n.y
    if (dx * dx + dy * dy <= (n.radius + 4) * (n.radius + 4)) {
      return n
    }
  }
  return null
}

function onPointerMove(ev: MouseEvent) {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const mx = ev.clientX - rect.left
  const my = ev.clientY - rect.top
  const hit = hitTest(mx, my)
  hoverNodeId = hit?.id ?? null
  canvasRef.value.style.cursor = hit ? 'pointer' : ''
}

function expandNode(nodeId: string) {
  if (expandedNodeId === nodeId) return
  if (expandedNodeId) collapseExpanded()

  const targetNode = nodes.find((n) => n.id === nodeId)
  if (!targetNode) return

  expandedNodeId = nodeId
  savedPositions = new Map(nodes.map((n) => [n.id, { nx: n.nx, ny: n.ny }]))
  targetPositions = new Map()
  agentTargetPositions = new Map()

  const cx = 0.5
  const cy = 0.48
  targetPositions.set(nodeId, { nx: cx, ny: cy })

  const agentRadius = 0.15
  const clearZone = agentRadius + 0.08

  for (const n of nodes) {
    if (n.id === nodeId) continue
    const dx = n.nx - cx
    const dy = n.ny - cy
    const dist = Math.hypot(dx, dy) || 0.01
    if (dist < clearZone) {
      const pushDist = clearZone + 0.02
      const angle = Math.atan2(dy, dx)
      const newNx = Math.min(0.97, Math.max(0.03, cx + Math.cos(angle) * pushDist))
      const newNy = Math.min(0.95, Math.max(0.05, cy + Math.sin(angle) * pushDist))
      targetPositions.set(n.id, { nx: newNx, ny: newNy })
    }
  }

  const agentLayoutNodes: LayoutNode[] = []
  for (let i = 0; i < AGENT_NODES_DEF.length; i++) {
    const def = AGENT_NODES_DEF[i]
    const ang = (i / AGENT_NODES_DEF.length) * Math.PI * 2 - Math.PI / 2
    const anx = cx + Math.cos(ang) * agentRadius
    const any = cy + Math.sin(ang) * agentRadius
    const ln: LayoutNode = {
      id: def.id,
      company: def.company,
      isHub: false,
      nx: cx,
      ny: cy,
      x: 0,
      y: 0,
      radius: 24,
      tier: 'downstream',
      logoLabel: def.logoLabel,
      raw: {
        id: def.id,
        company: def.company,
        logoLabel: def.logoLabel,
        isHub: false,
      },
    }
    agentLayoutNodes.push(ln)
    agentTargetPositions.set(def.id, { nx: anx, ny: any })
  }

  nodes.push(...agentLayoutNodes)
  loadLogos()

  for (const agentNode of agentLayoutNodes) {
    edges.push({
      from: nodeId,
      to: agentNode.id,
      type: 'downstream',
      curveJitter: (Math.random() - 0.5) * 10,
    })
  }

  const agentPeerRng = seededRng(7777)
  const nonAgentNonExpanded = nodes.filter((n) => n.id !== nodeId && !n.id.startsWith('agent-'))
  for (const agentNode of agentLayoutNodes) {
    const count = 3 + Math.floor(agentPeerRng() * 3)
    const shuffled = [...nonAgentNonExpanded].sort(() => agentPeerRng() - 0.5)
    for (let c = 0; c < Math.min(count, shuffled.length); c++) {
      edges.push({
        from: agentNode.id,
        to: shuffled[c].id,
        type: 'peer',
        curveJitter: (agentPeerRng() - 0.5) * 15,
      })
    }
  }

  spawnPhotons()
  expandAnimStart = performance.now()
  expandElapsed = 0
}

function collapseExpanded() {
  if (!expandedNodeId) return

  nodes = nodes.filter((n) => !n.id.startsWith('agent-'))
  edges = edges.filter((e) => !e.from.startsWith('agent-') && !e.to.startsWith('agent-'))
  edges = edges.filter(
    (e) => e.from !== expandedNodeId || !AGENT_NODES_DEF.some((a) => a.id === e.to),
  )

  for (const n of nodes) {
    const saved = savedPositions.get(n.id)
    if (saved) {
      n.nx = saved.nx
      n.ny = saved.ny
    }
  }
  syncPixelCoords()

  expandedNodeId = null
  expandElapsed = TOTAL_EXPAND_DUR
  savedPositions.clear()
  targetPositions.clear()
  agentTargetPositions.clear()
  spawnPhotons()
}

function scrollToCta() {
  emit('backToGlobe')
  setTimeout(() => {
    document.getElementById('cta')?.scrollIntoView({ behavior: 'smooth' })
  }, 900)
}

function onPointerDown(ev: MouseEvent) {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const mx = ev.clientX - rect.left
  const my = ev.clientY - rect.top
  const hit = hitTest(mx, my)
  if (hit) {
    if (hit.raw.isLargeNode) {
      expandNode(hit.id)
    } else if (hit.id.startsWith('agent-')) {
      // agent nodes are info-only, no popup
    } else {
      emit('nodeClick', { ...hit.raw, drillDown: true })
    }
  } else {
    if (expandedNodeId) {
      collapseExpanded()
    } else {
      emit('backToGlobe')
    }
  }
}

function resizeCanvas() {
  if (!canvasRef.value || !containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  dpr = Math.max(1, window.devicePixelRatio || 1)
  canvasRef.value.width = Math.floor(rect.width * dpr)
  canvasRef.value.height = Math.floor(rect.height * dpr)
  canvasRef.value.style.width = rect.width + 'px'
  canvasRef.value.style.height = rect.height + 'px'
  const ctx = canvasRef.value.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  syncPixelCoords()
}

function initGraph() {
  buildGraph()
  applyLayout()
  resizeCanvas()
  syncPixelCoords()
  spawnPhotons()
  draw()
}

watch(
  () => props.visible,
  (v) => {
    if (v) {
      nextTick(() => {
        resizeCanvas()
        syncPixelCoords()
      })
    }
  },
)

onMounted(() => {
  initGraph()
  window.addEventListener('resize', resizeCanvas)
  canvasRef.value?.addEventListener('pointermove', onPointerMove)
  canvasRef.value?.addEventListener('pointerdown', onPointerDown)
})

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId)
  window.removeEventListener('resize', resizeCanvas)
  canvasRef.value?.removeEventListener('pointermove', onPointerMove)
  canvasRef.value?.removeEventListener('pointerdown', onPointerDown)
})
</script>

<style scoped lang="scss">
.kg-canvas-container {
  position: fixed;
  inset: 0;
  z-index: 5;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.kg-canvas-container--visible {
  opacity: 1;
  pointer-events: auto;
}

.kg-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.kg-cta-area {
  position: absolute;
  left: 72px;
  bottom: 200px;
  z-index: 10;
  display: flex;
  pointer-events: none;

  @include mobile {
    left: 24px;
    bottom: 120px;
  }
}

.kg-cta-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.kg-cta-blur-glow {
  position: absolute;
  width: 188px;
  height: 48px;
  border-radius: 32px;
  background: linear-gradient(
    232deg,
    rgba(21, 255, 169, 1) 0%,
    rgba(76, 246, 255, 1) 14%,
    rgba(131, 234, 255, 1) 45%,
    rgba(195, 90, 255, 1) 78%,
    rgba(198, 43, 255, 1) 100%
  );
  filter: blur(24px);
  pointer-events: none;
}

.kg-cta-purple-glow {
  position: absolute;
  width: 144px;
  height: 13px;
  bottom: -8px;
  border-radius: 50%;
  background: #9886ff;
  filter: blur(32px);
  pointer-events: none;
}

.kg-cta-btn {
  position: relative;
  display: flex;
  width: 188px;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  gap: 10px;
  height: 48px;
  padding: 12px 24px;
  border-radius: 32px;
  border: 1px solid #fff;
  background: linear-gradient(90deg, #c7bfff 0%, #fadfff 57%, #ffabf1 100%);
  box-shadow: inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6);
  color: #171519;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6),
      0 8px 40px rgba(96, 48, 255, 0.3);
  }
}

.kg-cta-arrow {
  width: 18px;
  height: 10px;
}
</style>
