<template>
  <Teleport to="body">
    <Transition name="china-kg-popup">
      <div v-show="visible" class="china-kg-popup" role="dialog" aria-label="中国知识图谱预览">
        <div class="china-kg-popup__border"></div>
        <div class="china-kg-popup__inner">
          <canvas ref="canvasRef" class="china-kg-popup__canvas" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { KNOWLEDGE_GRAPH_EDGES, KNOWLEDGE_GRAPH_NODES } from '../../config/agents'

const CHINA_GEO_PATH = '/data/china_full.geojson'

const props = defineProps({
  visible: { type: Boolean, default: false },
})

const canvasRef = ref<HTMLCanvasElement | null>(null)

/**
 * ===== 地图视口配置（手动调整区） =====
 * canvasW / canvasH : 画布像素尺寸（16:10 比例）
 * minLon / maxLon   : 经度范围（控制水平裁切）
 * minLat / maxLat   : 纬度范围（控制垂直裁切）
 * scale             : 地图缩放倍数（>1 放大，地图超出画布边界会被裁切）
 * offsetX           : 缩放后水平偏移 px（正值右移，负值左移）
 * offsetY           : 缩放后垂直偏移 px（正值下移，负值上移）
 */
const MAP_CFG = {
  canvasW: 660,
  canvasH: 660,
  minLon: 73,
  maxLon: 136,
  minLat: 2,
  maxLat: 54.5,
  scale: 1.35,
  offsetX: 0,
  offsetY: 0,
}

interface GeoJSONFeature {
  geometry: { type: string; coordinates: number[][][] | number[][][][] }
  properties?: { name?: string }
}

let geoLoaded = false
let borderPaths: { ring: number[][]; closed: boolean }[] = []

interface FlowParticle {
  edgeIdx: number
  t: number
  speed: number
  direction: 1 | -1
}

interface NodeGlow {
  nodeId: string
  phase: number
  active: boolean
}

const flows: FlowParticle[] = []
const nodeGlows = new Map<string, NodeGlow>()
let rafId = 0
let hubRingPhase = 0
const logoCache = new Map<string, string>()

const DEG = Math.PI / 180
const LCC_LAT1 = 25 * DEG
const LCC_LAT2 = 47 * DEG
const LCC_LON0 = 105 * DEG
const LCC_LAT0 = 35 * DEG

const lccN = (() => {
  return (
    (Math.log(Math.cos(LCC_LAT1)) - Math.log(Math.cos(LCC_LAT2))) /
    (Math.log(Math.tan(Math.PI / 4 + LCC_LAT2 / 2)) -
      Math.log(Math.tan(Math.PI / 4 + LCC_LAT1 / 2)))
  )
})()
const lccF = (Math.cos(LCC_LAT1) * Math.pow(Math.tan(Math.PI / 4 + LCC_LAT1 / 2), lccN)) / lccN
const lccRho0 = lccF / Math.pow(Math.tan(Math.PI / 4 + LCC_LAT0 / 2), lccN)

function lccProject(lon: number, lat: number): { px: number; py: number } {
  const lonRad = lon * DEG
  const latRad = lat * DEG
  const rho = lccF / Math.pow(Math.tan(Math.PI / 4 + latRad / 2), lccN)
  const theta = lccN * (lonRad - LCC_LON0)
  return {
    px: rho * Math.sin(theta),
    py: lccRho0 - rho * Math.cos(theta),
  }
}

let projBoundsCache: { xMin: number; xMax: number; yMin: number; yMax: number } | null = null

function getProjectionBounds() {
  if (projBoundsCache) return projBoundsCache
  const corners = [
    lccProject(MAP_CFG.minLon, MAP_CFG.minLat),
    lccProject(MAP_CFG.maxLon, MAP_CFG.minLat),
    lccProject(MAP_CFG.minLon, MAP_CFG.maxLat),
    lccProject(MAP_CFG.maxLon, MAP_CFG.maxLat),
    lccProject((MAP_CFG.minLon + MAP_CFG.maxLon) / 2, MAP_CFG.minLat),
    lccProject((MAP_CFG.minLon + MAP_CFG.maxLon) / 2, MAP_CFG.maxLat),
    lccProject(MAP_CFG.minLon, (MAP_CFG.minLat + MAP_CFG.maxLat) / 2),
    lccProject(MAP_CFG.maxLon, (MAP_CFG.minLat + MAP_CFG.maxLat) / 2),
  ]
  let xMin = Infinity
  let xMax = -Infinity
  let yMin = Infinity
  let yMax = -Infinity
  for (const c of corners) {
    if (c.px < xMin) xMin = c.px
    if (c.px > xMax) xMax = c.px
    if (c.py < yMin) yMin = c.py
    if (c.py > yMax) yMax = c.py
  }
  projBoundsCache = { xMin, xMax, yMin, yMax }
  return projBoundsCache
}

function project(lon: number, lat: number, w: number, h: number): { x: number; y: number } {
  const { px, py } = lccProject(lon, lat)
  const b = getProjectionBounds()
  const bw = b.xMax - b.xMin
  const bh = b.yMax - b.yMin
  const mapAspect = bw / bh
  const canvasAspect = w / h

  let drawW: number
  let drawH: number
  let ox: number
  let oy: number
  if (canvasAspect > mapAspect) {
    drawH = h
    drawW = h * mapAspect
    ox = (w - drawW) / 2
    oy = 0
  } else {
    drawW = w
    drawH = w / mapAspect
    ox = 0
    oy = (h - drawH) / 2
  }
  const rawX = ox + ((px - b.xMin) / bw) * drawW
  const rawY = oy + drawH - ((py - b.yMin) / bh) * drawH

  const cx = w / 2
  const cy = h / 2
  const x = (rawX - cx) * MAP_CFG.scale + cx + MAP_CFG.offsetX
  const y = (rawY - cy) * MAP_CFG.scale + cy + MAP_CFG.offsetY
  return { x, y }
}

function createMockLogoDataUrl(label: string, isHub: boolean): string {
  const key = `${label}-${isHub}`
  const cached = logoCache.get(key)
  if (cached) return cached
  const s = 64
  const canvas = document.createElement('canvas')
  canvas.width = s
  canvas.height = s
  const ctx = canvas.getContext('2d')!
  const grd = ctx.createLinearGradient(0, 0, s, s)
  if (isHub) {
    grd.addColorStop(0, '#6c69b6')
    grd.addColorStop(1, '#2c62e6')
  } else {
    grd.addColorStop(0, '#4881fc')
    grd.addColorStop(1, '#3fa87e')
  }
  ctx.fillStyle = grd
  ctx.beginPath()
  ctx.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = `bold ${isHub ? 26 : 20}px "PingFang SC", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label.slice(0, 2), s / 2, s / 2)
  const url = canvas.toDataURL()
  logoCache.set(key, url)
  return url
}

function extractRings(feature: GeoJSONFeature): number[][][] {
  const { type, coordinates } = feature.geometry
  if (type === 'MultiPolygon') {
    return (coordinates as number[][][][]).map((poly) => poly[0])
  }
  if (type === 'Polygon') {
    return [(coordinates as number[][][])[0]]
  }
  if (type === 'MultiLineString') {
    return coordinates as number[][][]
  }
  if (type === 'LineString') {
    return [coordinates as unknown as number[][]]
  }
  return []
}

async function loadChinaGeo() {
  if (geoLoaded) return
  const res = await fetch(CHINA_GEO_PATH)
  const data = await res.json()
  borderPaths = []
  for (const f of data.features as GeoJSONFeature[]) {
    const geoType = f.geometry.type
    const isLine = geoType === 'MultiLineString' || geoType === 'LineString'
    for (const ring of extractRings(f)) {
      borderPaths.push({ ring, closed: !isLine })
    }
  }
  geoLoaded = true
}

interface EdgePath {
  points: { x: number; y: number }[]
  fromId: string
  toId: string
}

let edgePaths: EdgePath[] = []
const nodeScreen = new Map<string, { x: number; y: number }>()
const logoImages = new Map<string, HTMLImageElement>()

function buildGraphLayout(w: number, h: number) {
  nodeScreen.clear()
  for (const n of KNOWLEDGE_GRAPH_NODES) {
    nodeScreen.set(n.id, project(n.lon, n.lat, w, h))
  }
  const seen = new Set<string>()
  edgePaths = []
  for (const e of KNOWLEDGE_GRAPH_EDGES) {
    const key = [e.from, e.to].sort().join('|')
    if (seen.has(key)) continue
    seen.add(key)
    const pa = nodeScreen.get(e.from)
    const pb = nodeScreen.get(e.to)
    if (!pa || !pb) continue
    const mid = {
      x: (pa.x + pb.x) / 2,
      y: (pa.y + pb.y) / 2 - Math.hypot(pb.x - pa.x, pb.y - pa.y) * 0.12,
    }
    const pts: { x: number; y: number }[] = []
    const steps = 40
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const omt = 1 - t
      const x = omt * omt * pa.x + 2 * omt * t * mid.x + t * t * pb.x
      const y = omt * omt * pa.y + 2 * omt * t * mid.y + t * t * pb.y
      pts.push({ x, y })
    }
    edgePaths.push({ points: pts, fromId: e.from, toId: e.to })
  }
  flows.length = 0
  nodeGlows.clear()
  const nFlows = Math.min(40, edgePaths.length * 2)
  for (let i = 0; i < nFlows; i++) {
    flows.push({
      edgeIdx: i % edgePaths.length,
      t: Math.random(),
      speed: 0.01 + Math.random() * 0.015,
      direction: Math.random() > 0.5 ? 1 : -1,
    })
  }
}

function loadLogos(): Promise<void> {
  const promises: Promise<void>[] = []
  for (const n of KNOWLEDGE_GRAPH_NODES) {
    const url = n.logoUrl || createMockLogoDataUrl(n.logoLabel, n.isHub)
    promises.push(
      new Promise((resolve) => {
        const img = new Image()
        img.onload = () => {
          logoImages.set(n.id, img)
          resolve()
        }
        img.onerror = () => resolve()
        img.src = url
      }),
    )
  }
  return Promise.all(promises).then(() => undefined)
}

function triggerPopupGlow(nodeId: string) {
  const existing = nodeGlows.get(nodeId)
  if (existing && existing.active) return
  nodeGlows.set(nodeId, { nodeId, phase: 0, active: true })
}

function drawFrame() {
  const canvas = canvasRef.value
  if (!canvas || !props.visible) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = MAP_CFG.canvasW
  const h = MAP_CFG.canvasH
  ctx.save()
  ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0)
  ctx.clearRect(0, 0, w, h)

  ctx.strokeStyle = '#6c69b6'
  ctx.lineWidth = 1.2
  ctx.globalAlpha = 0.85
  for (const { ring, closed } of borderPaths) {
    if (ring.length < 2) continue
    ctx.beginPath()
    const p0 = project(ring[0][0], ring[0][1], w, h)
    ctx.moveTo(p0.x, p0.y)
    for (let i = 1; i < ring.length; i++) {
      const p = project(ring[i][0], ring[i][1], w, h)
      ctx.lineTo(p.x, p.y)
    }
    if (closed) ctx.closePath()
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  for (const ep of edgePaths) {
    const { points, fromId, toId } = ep
    if (points.length < 2) continue
    const edge = KNOWLEDGE_GRAPH_EDGES.find(
      (e) => (e.from === fromId && e.to === toId) || (e.from === toId && e.to === fromId),
    )
    const edgeType = edge?.type || 'peer'
    ctx.beginPath()
    if (edgeType === 'upstream') {
      ctx.strokeStyle = '#e0beff'
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.75
    } else if (edgeType === 'downstream') {
      ctx.strokeStyle = '#71a0f7'
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.75
    } else {
      ctx.strokeStyle = '#4476ce'
      ctx.lineWidth = 1.5
      ctx.globalAlpha = 0.6
    }
    ctx.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y)
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  for (const [key, g] of nodeGlows) {
    if (!g.active) continue
    g.phase += 0.02
    if (g.phase >= 1) {
      g.active = false
      nodeGlows.delete(key)
    }
  }

  for (const f of flows) {
    const ep = edgePaths[f.edgeIdx]
    if (!ep || ep.points.length < 2) continue
    f.t += f.speed * f.direction
    if (f.t >= 1) {
      f.t = 1
      f.direction = -1
      triggerPopupGlow(ep.toId)
    } else if (f.t <= 0) {
      f.t = 0
      f.direction = 1
      triggerPopupGlow(ep.fromId)
    }
    const pts = ep.points
    const effectiveT = f.direction === 1 ? f.t : f.t
    const idx = effectiveT * (pts.length - 1)
    const i0 = Math.floor(idx)
    const i1 = Math.min(i0 + 1, pts.length - 1)
    const frac = idx - i0
    const p0 = pts[i0]
    const p1 = pts[i1]
    const x = p0.x + (p1.x - p0.x) * frac
    const y = p0.y + (p1.y - p0.y) * frac
    const grd = ctx.createRadialGradient(x, y, 0, x, y, 6)
    grd.addColorStop(0, 'rgba(255,255,255,0.95)')
    grd.addColorStop(0.5, 'rgba(255,255,255,0.35)')
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.arc(x, y, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  const hubR = 18
  const upstreamR = 8
  const downstreamR = 13
  const defaultR = 10
  const nodeRadiusMap = new Map<string, number>()
  for (const n of KNOWLEDGE_GRAPH_NODES) {
    if (n.isHub) {
      nodeRadiusMap.set(n.id, hubR)
    } else {
      const isUp = KNOWLEDGE_GRAPH_EDGES.some((e) => e.type === 'upstream' && e.from === n.id)
      const isDown = KNOWLEDGE_GRAPH_EDGES.some((e) => e.type === 'downstream' && e.to === n.id)
      if (isUp) nodeRadiusMap.set(n.id, upstreamR)
      else if (isDown) nodeRadiusMap.set(n.id, downstreamR)
      else nodeRadiusMap.set(n.id, defaultR)
    }
  }

  for (const n of KNOWLEDGE_GRAPH_NODES) {
    const p = nodeScreen.get(n.id)
    if (!p) continue
    const r = nodeRadiusMap.get(n.id) || defaultR
    const isUpNode = !n.isHub && r === upstreamR
    const img = logoImages.get(n.id)
    if (img && img.complete) {
      ctx.save()
      if (isUpNode) ctx.globalAlpha = 0.5
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(img, p.x - r, p.y - r, r * 2, r * 2)
      ctx.restore()
      ctx.globalAlpha = isUpNode ? 0.5 : 1
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    ctx.fillStyle = 'rgba(224,224,227,0.95)'
    ctx.font = '11px "PingFang SC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(n.company, p.x, p.y + r + 14)
  }

  hubRingPhase += 0.012
  if (hubRingPhase >= 1) hubRingPhase = 0

  for (const n of KNOWLEDGE_GRAPH_NODES) {
    if (n.isHub) {
      const p = nodeScreen.get(n.id)
      if (!p) continue
      const progress = hubRingPhase
      const alpha = progress < 0.7 ? 0.7 - progress : 0
      const maxRange = 18
      const ringR = hubR + maxRange * progress
      if (ringR > hubR + 1 && alpha > 0) {
        ctx.strokeStyle = `rgba(180,210,255,${0.6 * alpha})`
        ctx.lineWidth = Math.max(1, 2.5 * (1 - progress))
        ctx.beginPath()
        ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2)
        ctx.stroke()
      }

      const glow = nodeGlows.get(n.id)
      if (glow && glow.active) {
        const gp = glow.phase
        const ga = gp < 0.5 ? gp * 2 : 2 * (1 - gp)
        const glowOuterR = hubR + 14 * ga
        if (glowOuterR > hubR + 1) {
          const glowGrd = ctx.createRadialGradient(p.x, p.y, hubR, p.x, p.y, glowOuterR)
          glowGrd.addColorStop(0, `rgba(180,210,255,${0.4 * ga})`)
          glowGrd.addColorStop(1, 'rgba(180,210,255,0)')
          ctx.fillStyle = glowGrd
          ctx.beginPath()
          ctx.arc(p.x, p.y, glowOuterR, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    } else {
      const glow = nodeGlows.get(n.id)
      if (!glow || !glow.active) continue
      const p = nodeScreen.get(n.id)
      if (!p) continue
      const nR = nodeRadiusMap.get(n.id) || defaultR
      const progress = glow.phase
      const alpha = progress < 0.5 ? progress * 2 : 2 * (1 - progress)
      const glowOuterR = nR + 12 * alpha
      if (glowOuterR > nR + 1) {
        const glowGrd = ctx.createRadialGradient(p.x, p.y, nR, p.x, p.y, glowOuterR)
        glowGrd.addColorStop(0, `rgba(180,210,255,${0.45 * alpha})`)
        glowGrd.addColorStop(1, 'rgba(180,210,255,0)')
        ctx.fillStyle = glowGrd
        ctx.beginPath()
        ctx.arc(p.x, p.y, glowOuterR, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  ctx.restore()
  rafId = requestAnimationFrame(drawFrame)
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function startLoop() {
  stopLoop()
  if (!props.visible || !canvasRef.value) return
  rafId = requestAnimationFrame(drawFrame)
}

function applyDpr(canvas: HTMLCanvasElement) {
  const dpr = window.devicePixelRatio || 1
  const cssW = MAP_CFG.canvasW
  const cssH = MAP_CFG.canvasH
  canvas.width = cssW * dpr
  canvas.height = cssH * dpr
  canvas.style.width = `${cssW}px`
  canvas.style.height = `${cssH}px`
  const ctx = canvas.getContext('2d')
  if (ctx) ctx.scale(dpr, dpr)
}

watch(
  () => props.visible,
  async (v) => {
    if (!v) {
      stopLoop()
      return
    }
    await loadChinaGeo()
    await nextTick()
    const c = canvasRef.value
    if (c) {
      applyDpr(c)
      buildGraphLayout(MAP_CFG.canvasW, MAP_CFG.canvasH)
      await loadLogos()
    }
    startLoop()
  },
)

onMounted(() => {
  void loadChinaGeo()
})

onUnmounted(() => {
  stopLoop()
})
</script>

<style scoped lang="scss">
.china-kg-popup {
  position: fixed;
  left: 60px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 25;
  pointer-events: none;
  border-radius: 32px;
  background: linear-gradient(180deg, rgb(0, 0, 0) 0%, rgb(42, 61, 124) 100%);
  backdrop-filter: blur(32px);
  box-shadow:
    0 24px 80px rgba(0, 0, 0, 0.55),
    0 0 1px rgba(255, 255, 255, 0.08) inset;
  overflow: hidden;
}

.china-kg-popup__border {
  position: absolute;
  inset: 0;
  border-radius: 32px;
  padding: 2.5px;
  background: linear-gradient(
    45deg,
    rgba(49, 137, 255, 1) 0%,
    rgba(121, 255, 217, 1) 47%,
    rgba(179, 86, 243, 1) 100%
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  z-index: 1;
}

.china-kg-popup__inner {
  border-radius: 32px;
  overflow: hidden;
  line-height: 0;
  padding: 20px;
}

.china-kg-popup__canvas {
  display: block;
  max-width: 92vw;
  max-height: 80vh;
}

.china-kg-popup-enter-active,
.china-kg-popup-leave-active {
  transition: opacity 0.45s ease;
}

.china-kg-popup-enter-from,
.china-kg-popup-leave-to {
  opacity: 0;
}
</style>
