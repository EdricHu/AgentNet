<template>
  <div
    ref="containerRef"
    class="kg-canvas-container"
    :class="{ 'kg-canvas-container--visible': visible }"
  >
    <canvas ref="canvasRef" class="kg-canvas"></canvas>
    <div class="kg-legend">
      <span><b class="lg-hub">●</b> 平台枢纽</span>
      <span><b class="lg-up">●</b> 上游企业</span>
      <span><b class="lg-down">●</b> 下游企业</span>
      <span><b class="lg-peer">●</b> 侧向关联</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'

/** 图谱节点精简数据 */
export interface KgNode {
  id: string
  company: string
  logoLabel: string
  isHub: boolean
  isUpstream?: boolean
  logoUrl?: string
  fixedNx?: number
  fixedNy?: number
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
  nodeClick: [node: KgNode]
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

let nodes: LayoutNode[] = []
let edges: LayoutEdge[] = []
let photons: Photon[] = []
let ripples: NodeRipple[] = []
let animId = 0
let dpr = 1
let hoverNodeId: string | null = null

let nodeRoleMap = new Map<string, 'upstream' | 'downstream'>()

function getNodeRadius(n: KgNode): number {
  if (n.isHub) return 30
  if (n.isUpstream) {
    if (n.id === 'kg-up-wlme') return 32
    return 24
  }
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
  const downstreamNodes = nodes.filter((n) => !n.isHub && !n.raw.isUpstream)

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

  const cols = Math.ceil(Math.sqrt(downstreamNodes.length * 1.2))
  const rows = Math.ceil(downstreamNodes.length / cols)
  for (let i = 0; i < downstreamNodes.length; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const cellW = 0.82 / cols
    const cellH = 0.82 / rows
    const cx = 0.09 + col * cellW + cellW / 2 + (layoutRng() - 0.5) * cellW * 0.5
    const cy = 0.09 + row * cellH + cellH / 2 + (layoutRng() - 0.5) * cellH * 0.5
    downstreamNodes[i].nx = Math.min(0.95, Math.max(0.05, cx))
    downstreamNodes[i].ny = Math.min(0.95, Math.max(0.05, cy))
  }

  for (const n of nodes) {
    n.nx = Math.min(0.95, Math.max(0.05, n.nx))
    n.ny = Math.min(0.95, Math.max(0.05, n.ny))
  }

  relaxLayout(100)
}

function relaxLayout(iterations: number) {
  const hubNode = nodes.find((n) => n.isHub)
  const hubId = hubNode?.id
  const fixedIds = new Set<string>()
  if (hubId) fixedIds.add(hubId)
  for (const n of nodes) {
    if (n.raw.isUpstream) fixedIds.add(n.id)
  }

  const minSep = 0.2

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

        if (d < minSep) {
          const push = (0.002 * (minSep - d)) / d
          const ux = dx / d
          const uy = dy / d
          const perpScale = 0.3 * (1 - d / minSep)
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
      fx[n.id] += (0.5 - n.nx) * 0.001
      fy[n.id] += (0.5 - n.ny) * 0.001
    }

    for (const n of nodes) {
      if (fixedIds.has(n.id)) continue
      n.nx += fx[n.id]
      n.ny += fy[n.id]
      n.nx = Math.min(0.95, Math.max(0.05, n.nx))
      n.ny = Math.min(0.95, Math.max(0.05, n.ny))
    }
  }

  for (let i = 0; i < nodes.length; i++) {
    if (fixedIds.has(nodes[i].id)) continue
    for (let j = i + 1; j < nodes.length; j++) {
      if (fixedIds.has(nodes[j].id)) continue
      const dx = nodes[j].nx - nodes[i].nx
      const dy = nodes[j].ny - nodes[i].ny
      const d = Math.hypot(dx, dy)
      if (d < minSep) {
        const angle = Math.atan2(dy, dx) + (Math.PI / 4) * ((i + j) % 2 === 0 ? 1 : -1)
        const moveD = (minSep - d) / 2 + 0.005
        nodes[i].nx -= Math.cos(angle) * moveD
        nodes[i].ny -= Math.sin(angle) * moveD
        nodes[j].nx += Math.cos(angle) * moveD
        nodes[j].ny += Math.sin(angle) * moveD
        nodes[i].nx = Math.min(0.95, Math.max(0.05, nodes[i].nx))
        nodes[i].ny = Math.min(0.95, Math.max(0.05, nodes[i].ny))
        nodes[j].nx = Math.min(0.95, Math.max(0.05, nodes[j].nx))
        nodes[j].ny = Math.min(0.95, Math.max(0.05, nodes[j].ny))
      }
    }
  }
}

function syncPixelCoords() {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const side = Math.min(rect.width * 0.92, rect.height * 0.92, 960)
  const offsetX = (rect.width - side) * 0.5
  const offsetY = (rect.height - side) * 0.5
  for (const n of nodes) {
    n.x = offsetX + n.nx * side
    n.y = offsetY + n.ny * side
  }
}

function spawnPhotons() {
  photons = []
  ripples = []
  const count = Math.min(50, edges.length * 2)
  for (let i = 0; i < count; i++) {
    photons.push({
      edgeIdx: i % edges.length,
      t: Math.random(),
      speed: 0.0015 + Math.random() * 0.0025,
      direction: Math.random() > 0.5 ? 1 : -1,
    })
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

  const pts = getCurvePoints(from, to, edge.curveJitter)
  const { r, g, b } = edgeColor(edge.type)

  const dimFactor = hoverNodeId && edge.from !== hoverNodeId && edge.to !== hoverNodeId ? 0.3 : 1
  const baseAlpha = (edge.type === 'peer' ? 0.2 : 0.35) * dimFactor

  ctx.save()
  ctx.lineCap = 'round'

  const isUp = edge.type === 'upstream'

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

  const dx = pts.end.x - pts.control.x
  const dy = pts.end.y - pts.control.y
  const tlen = Math.hypot(dx, dy) || 1
  const ux = dx / tlen
  const uy = dy / tlen
  const head = 4
  ctx.beginPath()
  ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(0.8, baseAlpha + 0.1)})`
  ctx.moveTo(pts.end.x, pts.end.y)
  ctx.lineTo(pts.end.x - ux * head - uy * head * 0.5, pts.end.y - uy * head + ux * head * 0.5)
  ctx.lineTo(pts.end.x - ux * head + uy * head * 0.5, pts.end.y - uy * head - ux * head * 0.5)
  ctx.closePath()
  ctx.fill()

  ctx.restore()
}

function drawPhoton(ctx: CanvasRenderingContext2D, photon: Photon) {
  const edge = edges[photon.edgeIdx]
  if (!edge) return
  const from = nodeById(edge.from)
  const to = nodeById(edge.to)
  if (!from || !to) return

  const pts = getCurvePoints(from, to, edge.curveJitter)
  const pos = bezierPoint(pts.start, pts.control, pts.end, photon.t)
  const { r, g, b } = edgeColor(edge.type)

  ctx.save()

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
    const pulse = (Math.sin(now / 600) + 1) * 0.5
    const glowScale = node.isHub ? 1 : 0.6
    const glowR = node.radius + (12 + pulse * 6) * glowScale
    const glow = ctx.createRadialGradient(node.x, node.y, node.radius, node.x, node.y, glowR)
    if (node.isHub) {
      glow.addColorStop(0, `rgba(108, 105, 182, ${0.4 * dimFactor})`)
      glow.addColorStop(0.5, `rgba(44, 98, 230, ${0.15 * dimFactor})`)
    } else {
      glow.addColorStop(0, `rgba(224, 190, 255, ${0.35 * dimFactor})`)
      glow.addColorStop(0.5, `rgba(168, 85, 247, ${0.12 * dimFactor})`)
    }
    glow.addColorStop(1, 'rgba(44, 98, 230, 0)')
    ctx.beginPath()
    ctx.fillStyle = glow
    ctx.arc(node.x, node.y, glowR, 0, Math.PI * 2)
    ctx.fill()

    const ringR = node.radius + (4 + pulse * 3) * glowScale
    ctx.beginPath()
    ctx.strokeStyle = `rgba(180, 210, 255, ${(0.3 + pulse * 0.2) * dimFactor})`
    ctx.lineWidth = node.isHub ? 1.5 : 1
    ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2)
    ctx.stroke()
  }

  if (node.logoImg && node.logoImg.complete && node.logoImg.naturalWidth > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()
    const isKeyNode = node.isHub || node.raw.isUpstream
    ctx.globalAlpha = isKeyNode ? 1 : dimFactor
    const logoScale = isKeyNode ? 1.45 : 1.35
    const drawSize = node.radius * 2 * logoScale
    const half = drawSize / 2
    ctx.drawImage(node.logoImg, node.x - half, node.y - half, drawSize, drawSize)
    ctx.globalAlpha = 1
    ctx.restore()
  } else {
    const grad = ctx.createLinearGradient(
      node.x - node.radius,
      node.y - node.radius,
      node.x + node.radius,
      node.y + node.radius,
    )
    if (node.isHub) {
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
    const fontSize = node.isHub ? 16 : node.raw.isUpstream ? 13 : 10
    ctx.font = `bold ${fontSize}px "PingFang SC", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(node.logoLabel, node.x, node.y)
  }

  ctx.beginPath()
  const borderAlpha = (node.isHub || node.raw.isUpstream ? 0.5 : 0.3) * dimFactor
  ctx.strokeStyle = `rgba(255, 255, 255, ${borderAlpha})`
  ctx.lineWidth = node.isHub ? 2.5 : node.raw.isUpstream ? 2 : 1.5
  ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
  ctx.stroke()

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
    drawEdge(ctx, edges[i])
  }

  for (const p of photons) {
    p.t += p.speed * p.direction
    if (p.t >= 1) {
      p.t = 1
      p.direction = -1
      spawnRippleForPhoton(p, 'to')
    } else if (p.t <= 0) {
      p.t = 0
      p.direction = 1
      spawnRippleForPhoton(p, 'from')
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
    let alpha = 1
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

function onPointerDown(ev: MouseEvent) {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const mx = ev.clientX - rect.left
  const my = ev.clientY - rect.top
  const hit = hitTest(mx, my)
  if (hit) {
    emit('nodeClick', hit.raw)
  } else {
    emit('backToGlobe')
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
  z-index: 1;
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

.kg-legend {
  position: absolute;
  left: 20px;
  bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(7, 11, 20, 0.75);
  border: 1px solid rgba(148, 163, 184, 0.18);
  font-size: 11px;
  color: #8b9cbb;
  backdrop-filter: blur(8px);
}

.lg-hub {
  color: #fcd34d;
  font-weight: 600;
}
.lg-up {
  color: #e0beff;
  font-weight: 600;
}
.lg-down {
  color: #71a0f7;
  font-weight: 600;
}
.lg-peer {
  color: #4476ce;
  font-weight: 600;
}
</style>
