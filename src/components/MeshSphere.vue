<template>
  <div ref="containerRef" class="mesh-sphere-container">
    <!-- 背景装饰：与球体同层级，不影响上层内容 -->
    <div class="bg-glow-tr"></div>
    <div class="bg-glow-bl"></div>
    <div class="bg-code-decoration">
      <pre>
update() {
// Player 1 controls
if (this.cursors.left.isDown) {
this.player1.setVelocityX(-200;
} else if (this.cursors.right.isDown) {
this.player1.setVelocityx(200);
}else{
this.player1.setVelocityX(0);
}</pre
      >
    </div>
    <div class="sphere-overlay" :style="{ opacity: overlayOpacity }"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, type PropType } from 'vue'
import * as THREE from 'three'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import { CONTINENT_PATHS } from '../config/continents'

interface AgentData {
  id: string
  name: string
  iconType: string
  size: number
}

const props = defineProps({
  scrollProgress: { type: Number, default: 0 },
  agents: { type: Array as PropType<AgentData[]>, default: () => [] },
})

const emit = defineEmits<{
  (e: 'agent-click', agentId: string): void
}>()

const containerRef = ref<HTMLDivElement>()

const overlayOpacity = computed(() => {
  const p = props.scrollProgress
  if (p <= 0.3) return 0
  return Math.min(1, (p - 0.3) / 0.4)
})

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let labelRenderer: CSS2DRenderer
let animationId: number
let mainGroup: THREE.Group
let currentProgress = 0
let agentLabels: CSS2DObject[] = []

// 数据飞线
const FLY_COUNT = 8
const FLY_TRAIL = 20
interface FlyLine {
  arcPts: THREE.Vector3[]
  t: number
  speed: number
}
let flyLines: FlyLine[] = []
let flyGeometry: THREE.BufferGeometry

// 星尘粒子
let dustGeometry: THREE.BufferGeometry
const DUST_COUNT = 200

// 流光粒子相关（每个流光由多个拖尾点组成）
const FLOW_COUNT = 120
const TRAIL_LEN = 8
const ARC_SEGMENTS = 32

interface FlowParticle {
  edgeIdx: number
  t: number
  speed: number
}
let flowParticles: FlowParticle[] = []
let flowGeometry: THREE.BufferGeometry
let flowEdges: THREE.Vector3[][] = []
let arcTubeMeshes: THREE.Mesh[] = []

/**
 * 生成地球纹理（Canvas → THREE.CanvasTexture）
 * 陆地为亮色面，海洋为暗色面
 */
function createEarthTexture(): THREE.CanvasTexture {
  const w = 2048
  const h = 1024
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // 海洋底色：深蓝黑
  ctx.fillStyle = '#060a18'
  ctx.fillRect(0, 0, w, h)

  // 经纬度 → 画布坐标
  const toXY = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * w,
    ((90 - lat) / 180) * h,
  ]

  // Catmull-Rom 样条插值：让多边形边界平滑
  const drawSmoothPath = (path: [number, number][]) => {
    const pts = path.map((p) => toXY(p[0], p[1]))
    if (pts.length < 3) return
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[(i - 1 + pts.length) % pts.length]
      const p1 = pts[i]
      const p2 = pts[(i + 1) % pts.length]
      const p3 = pts[(i + 2) % pts.length]
      // 用下一段的起点和控制点绘制二次贝塞尔
      const cpX = p1[0] + (p2[0] - p0[0]) / 6
      const cpY = p1[1] + (p2[1] - p0[1]) / 6
      const cp2X = p2[0] - (p3[0] - p1[0]) / 6
      const cp2Y = p2[1] - (p3[1] - p1[1]) / 6
      ctx.bezierCurveTo(cpX, cpY, cp2X, cp2Y, p2[0], p2[1])
    }
    ctx.closePath()
  }

  // 陆地填充：蓝灰色
  ctx.fillStyle = 'rgba(80, 130, 200, 0.25)'
  for (const path of CONTINENT_PATHS) {
    drawSmoothPath(path)
    ctx.fill()
  }

  // 陆地边缘描边
  ctx.strokeStyle = 'rgba(100, 160, 240, 0.35)'
  ctx.lineWidth = 1.5
  for (const path of CONTINENT_PATHS) {
    drawSmoothPath(path)
    ctx.stroke()
  }

  // 在陆地区域随机散点
  const imgData = ctx.getImageData(0, 0, w, h)
  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000
    return x - Math.floor(x)
  }
  for (let i = 0; i < 3000; i++) {
    const px = Math.floor(seededRandom(i * 7 + 1) * w)
    const py = Math.floor(seededRandom(i * 13 + 3) * h)
    const idx = (py * w + px) * 4
    // 判断是否在陆地上：陆地像素的 RGB 值与海洋不同
    const r = imgData.data[idx]
    const g = imgData.data[idx + 1]
    const b = imgData.data[idx + 2]
    // 海洋底色 #060a18，陆地区域会更亮
    if (r > 15 || g > 15 || b > 30) {
      const dotSize = seededRandom(i * 11 + 5) * 1.5 + 0.3
      const alpha = seededRandom(i * 17 + 7) * 0.4 + 0.15
      ctx.fillStyle = `rgba(120, 180, 255, ${alpha})`
      ctx.beginPath()
      ctx.arc(px, py, dotSize, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

function fibonacciSphere(count: number, radius: number): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  const gr = (1 + Math.sqrt(5)) / 2
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const rY = Math.sqrt(1 - y * y)
    const th = (2 * Math.PI * i) / gr
    points.push(
      new THREE.Vector3(Math.cos(th) * rY * radius, y * radius, Math.sin(th) * rY * radius),
    )
  }
  return points
}

function getIconBg(iconType: string): string {
  const m: Record<string, string> = {
    search: '#5148fc',
    chart: '#4881fc',
    leaf: '#61dca5',
    tag: '#fcc04d',
    money: '#6030ff',
    'line-chart': '#2c62e6',
    truck: '#3fa87e',
    clipboard: '#c55aff',
    megaphone: '#a855f7',
    bank: '#4087f4',
  }
  return m[iconType] || '#6030ff'
}

function getIconSvg(iconType: string): string {
  const m: Record<string, string> = {
    search: `<circle cx="11" cy="10" r="4" stroke="white" stroke-width="1.5" fill="none"/><line x1="14" y1="13" x2="18" y2="17" stroke="white" stroke-width="1.5" stroke-linecap="round"/>`,
    chart: `<rect x="6" y="12" width="3" height="6" rx="1" fill="white" opacity="0.8"/><rect x="10.5" y="8" width="3" height="10" rx="1" fill="white"/><rect x="15" y="5" width="3" height="13" rx="1" fill="white" opacity="0.8"/>`,
    leaf: `<path d="M8 16C8 16 8 8 16 6C16 6 16 14 8 16Z" fill="white" opacity="0.9"/><line x1="8" y1="16" x2="14" y2="8" stroke="rgba(0,100,0,0.3)" stroke-width="0.8"/>`,
    tag: `<path d="M7 6H13L18 12L13 18H7L12 12L7 6Z" fill="white" opacity="0.85"/><circle cx="9" cy="9" r="1.5" fill="rgba(0,0,0,0.3)"/>`,
    money: `<circle cx="12" cy="12" r="6" stroke="white" stroke-width="1.2" fill="none"/><text x="12" y="15" text-anchor="middle" fill="white" font-size="9" font-weight="bold">¥</text>`,
    'line-chart': `<polyline points="6,16 9,10 12,13 15,7 18,9" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="10" r="1.2" fill="white"/><circle cx="15" cy="7" r="1.2" fill="white"/>`,
    truck: `<rect x="4" y="8" width="10" height="7" rx="1" fill="white" opacity="0.85"/><path d="M14 10H17L19 13V15H14V10Z" fill="white" opacity="0.7"/><circle cx="8" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)"/><circle cx="16" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)"/>`,
    clipboard: `<rect x="6" y="5" width="12" height="14" rx="2" stroke="white" stroke-width="1.2" fill="none"/><rect x="9" y="3" width="6" height="3" rx="1" fill="white" opacity="0.8"/><line x1="9" y1="11" x2="15" y2="11" stroke="white" stroke-width="1" opacity="0.6"/><line x1="9" y1="14" x2="13" y2="14" stroke="white" stroke-width="1" opacity="0.6"/>`,
    megaphone: `<path d="M6 9V15H9L15 18V6L9 9H6Z" fill="white" opacity="0.85"/><path d="M17 9.5C18 10.5 18 13.5 17 14.5" stroke="white" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    bank: `<path d="M5 10L12 5L19 10H5Z" fill="white" opacity="0.85"/><rect x="7" y="11" width="2" height="5" fill="white" opacity="0.7"/><rect x="11" y="11" width="2" height="5" fill="white" opacity="0.7"/><rect x="15" y="11" width="2" height="5" fill="white" opacity="0.7"/><rect x="5" y="16" width="14" height="2" rx="0.5" fill="white" opacity="0.85"/>`,
  }
  return m[iconType] || ''
}

/**
 * 创建 AgentIcon DOM，hover 展开 + click 打印
 */
function createAgentDom(agent: AgentData): HTMLDivElement {
  const wrapper = document.createElement('div')
  wrapper.className = 'css2d-agent'
  wrapper.dataset.agentId = agent.id
  const bg = getIconBg(agent.iconType)
  const sz = agent.size

  wrapper.innerHTML = `
    <div class="css2d-agent-glow"></div>
    <div class="css2d-agent-body" style="width:${sz}px;height:${sz}px;">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:24px;height:24px;flex-shrink:0;">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="${bg}"/>
        ${getIconSvg(agent.iconType)}
      </svg>
      <span class="css2d-agent-name">${agent.name}</span>
    </div>
  `

  wrapper.addEventListener('mouseenter', () => wrapper.classList.add('expanded'))
  wrapper.addEventListener('mouseleave', () => {
    if (!wrapper.classList.contains('auto-expanded')) {
      wrapper.classList.remove('expanded')
    }
  })
  wrapper.addEventListener('click', () => {
    console.log(`[AgentClick] id=${agent.id}, name=${agent.name}, iconType=${agent.iconType}`)
    emit('agent-click', agent.id)
  })

  return wrapper
}

/**
 * 生成两点之间向外凸起的弧线采样点（二次贝塞尔抛物线）
 */
function sampleArc(
  from: THREE.Vector3,
  to: THREE.Vector3,
  segments: number,
  bulge: number,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = []
  const midRaw = from.clone().add(to).multiplyScalar(0.5)
  const midDir = midRaw.clone().normalize()
  const baseR = from.length()
  const ctrl = midDir.clone().multiplyScalar(baseR + bulge)

  for (let s = 0; s <= segments; s++) {
    const t = s / segments
    const omt = 1 - t
    pts.push(
      new THREE.Vector3(
        omt * omt * from.x + 2 * omt * t * ctrl.x + t * t * to.x,
        omt * omt * from.y + 2 * omt * t * ctrl.y + t * t * to.y,
        omt * omt * from.z + 2 * omt * t * ctrl.z + t * t * to.z,
      ),
    )
  }
  return pts
}

function getArcPosition(arcPts: THREE.Vector3[], t: number): THREE.Vector3 {
  const clamped = Math.max(0, Math.min(1, t))
  const idx = clamped * (arcPts.length - 1)
  const i0 = Math.floor(idx)
  const i1 = Math.min(i0 + 1, arcPts.length - 1)
  const frac = idx - i0
  return arcPts[i0].clone().lerp(arcPts[i1], frac)
}

const CORE_RADIUS = 3.2
const AGENT_RADIUS = 3.4

/**
 * 创建地球球体（仅球体本身 + 装饰亮点）
 */
function createEarthSphere(): THREE.Group {
  const group = new THREE.Group()

  // ===== 1. 地球球体：面纹理 + Fresnel 边缘光 =====
  const earthTex = createEarthTexture()
  const earthGeo = new THREE.SphereGeometry(CORE_RADIUS, 64, 64)
  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      earthMap: { value: earthTex },
      rimColor: { value: new THREE.Color(0x4488ff) },
      rimPower: { value: 2.2 },
      rimIntensity: { value: 0.8 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D earthMap;
      uniform vec3 rimColor;
      uniform float rimPower;
      uniform float rimIntensity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 texColor = texture2D(earthMap, vUv);
        float rim = 1.0 - max(dot(vNormal, vViewDir), 0.0);
        rim = pow(rim, rimPower) * rimIntensity;
        vec3 finalColor = texColor.rgb + rimColor * rim;
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
  })
  group.add(new THREE.Mesh(earthGeo, earthMat))

  // ===== 2. 科技感经纬网格线 =====
  const gridR = CORE_RADIUS + 0.02
  const gridPositions: number[] = []

  // 纬线（每30度一条）
  for (let lat = -60; lat <= 60; lat += 30) {
    const phi = ((90 - lat) / 180) * Math.PI
    const r = gridR * Math.sin(phi)
    const y = gridR * Math.cos(phi)
    const segs = 64
    for (let s = 0; s < segs; s++) {
      const a1 = (s / segs) * Math.PI * 2
      const a2 = ((s + 1) / segs) * Math.PI * 2
      gridPositions.push(r * Math.cos(a1), y, r * Math.sin(a1))
      gridPositions.push(r * Math.cos(a2), y, r * Math.sin(a2))
    }
  }
  // 经线（每45度一条）
  for (let lon = 0; lon < 360; lon += 45) {
    const theta = (lon / 180) * Math.PI
    const segs = 64
    for (let s = 0; s < segs; s++) {
      const p1 = (s / segs) * Math.PI
      const p2 = ((s + 1) / segs) * Math.PI
      gridPositions.push(
        gridR * Math.sin(p1) * Math.cos(theta),
        gridR * Math.cos(p1),
        gridR * Math.sin(p1) * Math.sin(theta),
      )
      gridPositions.push(
        gridR * Math.sin(p2) * Math.cos(theta),
        gridR * Math.cos(p2),
        gridR * Math.sin(p2) * Math.sin(theta),
      )
    }
  }

  const gridGeo = new THREE.BufferGeometry()
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPositions, 3))
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x2255aa,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  })
  group.add(new THREE.LineSegments(gridGeo, gridMat))

  // ===== 3. 星尘粒子（球体周围漂浮） =====
  const dustPositions = new Float32Array(DUST_COUNT * 3)
  for (let i = 0; i < DUST_COUNT; i++) {
    const r = CORE_RADIUS + 1.5 + Math.random() * 4
    const theta = Math.random() * Math.PI * 2
    const phi = Math.random() * Math.PI
    dustPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    dustPositions[i * 3 + 1] = r * Math.cos(phi)
    dustPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  dustGeometry = new THREE.BufferGeometry()
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
  const dustMat = new THREE.PointsMaterial({
    color: 0x6699ff,
    size: 0.04,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  group.add(new THREE.Points(dustGeometry, dustMat))

  return group
}

/**
 * 网络拓扑：每个节点连接 3~10 个最近邻居，白色弧线
 */
function buildArcNetwork(agentPositions: THREE.Vector3[]) {
  const arcBulge = 0.05
  const MIN_CONNECTIONS = 3
  const MAX_CONNECTIONS = 10

  flowEdges = []
  arcTubeMeshes = []

  const connectionCount = new Array(agentPositions.length).fill(0)
  const edgeSet = new Set<string>()
  const edgeKey = (i: number, j: number) => `${Math.min(i, j)}-${Math.max(i, j)}`

  for (let i = 0; i < agentPositions.length; i++) {
    const neighbors: { j: number; dist: number }[] = []
    for (let j = 0; j < agentPositions.length; j++) {
      if (i === j) continue
      neighbors.push({ j, dist: agentPositions[i].distanceTo(agentPositions[j]) })
    }
    neighbors.sort((a, b) => a.dist - b.dist)

    const targetCount =
      MIN_CONNECTIONS + Math.floor(Math.random() * (MAX_CONNECTIONS - MIN_CONNECTIONS + 1))
    let added = 0
    for (const n of neighbors) {
      if (added >= targetCount) break
      if (connectionCount[n.j] >= MAX_CONNECTIONS) continue
      const key = edgeKey(i, n.j)
      if (edgeSet.has(key)) {
        added++
        continue
      }
      edgeSet.add(key)
      const arcPts = sampleArc(agentPositions[i], agentPositions[n.j], ARC_SEGMENTS, arcBulge)
      flowEdges.push(arcPts)
      connectionCount[i]++
      connectionCount[n.j]++
      added++
    }
  }

  const lineMat = new THREE.MeshBasicMaterial({
    color: 0x4499ff,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  })

  for (const arcPts of flowEdges) {
    const curve = new THREE.CatmullRomCurve3(arcPts)
    const tubeGeo = new THREE.TubeGeometry(curve, ARC_SEGMENTS, 0.015, 5, false)
    const mesh = new THREE.Mesh(tubeGeo, lineMat)
    mainGroup.add(mesh)
    arcTubeMeshes.push(mesh)
  }

  // 流光
  const totalFlowPts = FLOW_COUNT * TRAIL_LEN
  flowParticles = []
  const flowPositions = new Float32Array(totalFlowPts * 3)
  const flowAlphas = new Float32Array(totalFlowPts)

  for (let i = 0; i < FLOW_COUNT; i++) {
    const edgeIdx = Math.floor(Math.random() * flowEdges.length)
    const t = Math.random()
    const speed = 0.008 + Math.random() * 0.012
    flowParticles.push({ edgeIdx, t, speed })
    const arcPts = flowEdges[edgeIdx]
    for (let j = 0; j < TRAIL_LEN; j++) {
      const trailT = Math.max(0, t - j * 0.03)
      const pos = getArcPosition(arcPts, trailT)
      const idx = i * TRAIL_LEN + j
      flowPositions[idx * 3] = pos.x
      flowPositions[idx * 3 + 1] = pos.y
      flowPositions[idx * 3 + 2] = pos.z
      flowAlphas[idx] = 1.0 - j / TRAIL_LEN
    }
  }

  flowGeometry = new THREE.BufferGeometry()
  flowGeometry.setAttribute('position', new THREE.Float32BufferAttribute(flowPositions, 3))
  flowGeometry.setAttribute('alpha', new THREE.Float32BufferAttribute(flowAlphas, 1))

  const flowMat = new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      attribute float alpha;
      varying float vAlpha;
      void main() {
        vAlpha = alpha;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = mix(3.0, 8.0, alpha);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(0.6, 0.85, 1.0, vAlpha * glow);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  mainGroup.add(new THREE.Points(flowGeometry, flowMat))

  // 数据飞线（跨区域高抛物线）
  flyLines = []
  const flyPositions = new Float32Array(FLY_COUNT * FLY_TRAIL * 3)
  const flyAlphas = new Float32Array(FLY_COUNT * FLY_TRAIL)

  for (let i = 0; i < FLY_COUNT; i++) {
    // 随机选两个距离较远的节点
    const fromIdx = Math.floor(Math.random() * agentPositions.length)
    let toIdx = Math.floor(Math.random() * agentPositions.length)
    while (toIdx === fromIdx) toIdx = Math.floor(Math.random() * agentPositions.length)

    const flyArcPts = sampleArc(agentPositions[fromIdx], agentPositions[toIdx], ARC_SEGMENTS, 2.5)
    flyLines.push({ arcPts: flyArcPts, t: Math.random(), speed: 0.003 + Math.random() * 0.004 })

    for (let j = 0; j < FLY_TRAIL; j++) {
      const idx = i * FLY_TRAIL + j
      flyPositions[idx * 3] = flyArcPts[0].x
      flyPositions[idx * 3 + 1] = flyArcPts[0].y
      flyPositions[idx * 3 + 2] = flyArcPts[0].z
      flyAlphas[idx] = 0
    }
  }

  flyGeometry = new THREE.BufferGeometry()
  flyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(flyPositions, 3))
  flyGeometry.setAttribute('alpha', new THREE.Float32BufferAttribute(flyAlphas, 1))

  const flyMat = new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      attribute float alpha;
      varying float vAlpha;
      void main() {
        vAlpha = alpha;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = mix(1.0, 5.0, alpha);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(0.4, 0.8, 1.0, vAlpha * glow * 0.8);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  mainGroup.add(new THREE.Points(flyGeometry, flyMat))

  // 节点发光点（每个 Agent 位置一个亮点）
  const nodePosArr = new Float32Array(agentPositions.length * 3)
  for (let i = 0; i < agentPositions.length; i++) {
    nodePosArr[i * 3] = agentPositions[i].x
    nodePosArr[i * 3 + 1] = agentPositions[i].y
    nodePosArr[i * 3 + 2] = agentPositions[i].z
  }
  const nodeGeo = new THREE.BufferGeometry()
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePosArr, 3))
  const nodeMat = new THREE.PointsMaterial({
    color: 0x66bbff,
    size: 0.12,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  mainGroup.add(new THREE.Points(nodeGeo, nodeMat))
}

// 自动展开的 agent 索引（均匀分布，让球体上总有几个展开的标签）
const AUTO_EXPAND_INDICES = new Set([0, 4, 9, 15, 22])

function attachAgentLabels(agents: AgentData[]): THREE.Vector3[] {
  const agentNodes = fibonacciSphere(agents.length, AGENT_RADIUS)
  agentLabels = []
  agents.forEach((agent, i) => {
    const dom = createAgentDom(agent)
    if (AUTO_EXPAND_INDICES.has(i)) {
      dom.classList.add('expanded', 'auto-expanded')
    }
    const label = new CSS2DObject(dom)
    label.position.copy(agentNodes[i])
    mainGroup.add(label)
    agentLabels.push(label)
  })
  return agentNodes
}

function init() {
  if (!containerRef.value) return
  const container = containerRef.value
  const w = container.clientWidth
  const h = container.clientHeight

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100)
  camera.position.set(0, 0.2, 10)
  camera.lookAt(0, 0, 0)

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(w, h)
  labelRenderer.domElement.style.position = 'absolute'
  labelRenderer.domElement.style.top = '0'
  labelRenderer.domElement.style.left = '0'
  labelRenderer.domElement.style.pointerEvents = 'none'
  container.appendChild(labelRenderer.domElement)

  mainGroup = createEarthSphere()
  // 默认旋转到亚洲/中国区域朝向镜头
  mainGroup.rotation.x = 0.15
  mainGroup.rotation.y = -3.4
  mainGroup.rotation.z = -0.05
  scene.add(mainGroup)

  if (props.agents.length > 0) {
    const positions = attachAgentLabels(props.agents)
    buildArcNetwork(positions)
  }

  animate()
  window.addEventListener('resize', handleResize)
}

function animate() {
  animationId = requestAnimationFrame(animate)

  // 自动匀速旋转
  mainGroup.rotation.y += 0.0003

  // 星尘微漂浮
  if (dustGeometry) {
    const dPos = dustGeometry.attributes.position as THREE.BufferAttribute
    const time = Date.now() * 0.001
    for (let i = 0; i < DUST_COUNT; i++) {
      dPos.setY(i, dPos.getY(i) + Math.sin(time + i) * 0.0005)
    }
    dPos.needsUpdate = true
  }

  // 更新数据飞线
  if (flyGeometry && flyLines.length > 0) {
    const fPos = flyGeometry.attributes.position as THREE.BufferAttribute
    const fAlpha = flyGeometry.attributes.alpha as THREE.BufferAttribute
    for (let i = 0; i < flyLines.length; i++) {
      const fl = flyLines[i]
      fl.t += fl.speed
      if (fl.t >= 1) fl.t = 0
      for (let j = 0; j < FLY_TRAIL; j++) {
        const trailT = Math.max(0, Math.min(1, fl.t - j * 0.015))
        const pos = getArcPosition(fl.arcPts, trailT)
        const idx = i * FLY_TRAIL + j
        fPos.setXYZ(idx, pos.x, pos.y, pos.z)
        fAlpha.setX(idx, (1.0 - j / FLY_TRAIL) * (trailT > 0 ? 1 : 0))
      }
    }
    fPos.needsUpdate = true
    fAlpha.needsUpdate = true
  }

  const p = currentProgress

  // labelRenderer 始终 pointer-events: none，由内部 .css2d-agent 各自 pointer-events: auto
  const labelDom = labelRenderer?.domElement
  if (labelDom) {
    if (p > 0.3) {
      labelDom.style.opacity = String(Math.max(0, 1 - (p - 0.3) / 0.3))
      // 滚出首屏后禁用所有 agent 交互
      labelDom.classList.add('agents-disabled')
    } else {
      labelDom.style.opacity = '1'
      labelDom.classList.remove('agents-disabled')
    }
  }

  // 更新流光位置（沿弧线路径移动 + 拖尾）
  if (flowGeometry && flowParticles.length > 0) {
    const posArr = flowGeometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < flowParticles.length; i++) {
      const fp = flowParticles[i]
      fp.t += fp.speed
      if (fp.t >= 1) {
        fp.t = 0
        fp.edgeIdx = Math.floor(Math.random() * flowEdges.length)
      }
      const arcPts = flowEdges[fp.edgeIdx]
      for (let j = 0; j < TRAIL_LEN; j++) {
        const trailT = Math.max(0, Math.min(1, fp.t - j * 0.03))
        const pos = getArcPosition(arcPts, trailT)
        const idx = i * TRAIL_LEN + j
        posArr.setXYZ(idx, pos.x, pos.y, pos.z)
      }
    }
    posArr.needsUpdate = true
  }

  // 根据朝向隐藏在球体背面的 agent 按钮
  const camDir = new THREE.Vector3()
  camera.getWorldDirection(camDir)
  for (const label of agentLabels) {
    const worldPos = new THREE.Vector3()
    label.getWorldPosition(worldPos)
    const toCamera = camera.position.clone().sub(worldPos).normalize()
    const dot = worldPos.normalize().dot(toCamera)
    const dom = label.element as HTMLElement
    if (dot < 0.1) {
      dom.style.opacity = '0'
      dom.style.pointerEvents = 'none'
    } else {
      dom.style.opacity = '1'
      dom.style.pointerEvents = 'auto'
    }
  }

  renderer.render(scene, camera)
  labelRenderer.render(scene, camera)
}

function handleResize() {
  if (!containerRef.value) return
  const w = containerRef.value.clientWidth
  const h = containerRef.value.clientHeight
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
  labelRenderer.setSize(w, h)
}

watch(
  () => props.scrollProgress,
  (val) => {
    currentProgress = val
  },
)

// 支持动态更新 agents 列表
watch(
  () => props.agents,
  (newAgents) => {
    if (!mainGroup) return
    agentLabels.forEach((label) => mainGroup.remove(label))
    agentLabels = []
    if (newAgents.length > 0) {
      const positions = attachAgentLabels(newAgents)
      buildArcNetwork(positions)
    }
  },
)

onMounted(() => init())

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
  renderer?.dispose()
  renderer?.domElement.remove()
  labelRenderer?.domElement.remove()
})
</script>

<style scoped lang="scss">
.mesh-sphere-container {
  position: fixed;
  inset: 0;
  z-index: 0;
  background: #030014;
}

.bg-glow-tr {
  position: absolute;
  right: -200px;
  top: -655px;
  width: 1097px;
  height: 1097px;
  border-radius: 50%;
  background: radial-gradient(circle, #271370 0%, #030014 70%);
  filter: blur(200px);
  pointer-events: none;
  z-index: 5;
}

.bg-glow-bl {
  position: absolute;
  left: -544px;
  bottom: -200px;
  width: 845px;
  height: 634px;
  border-radius: 50%;
  background: radial-gradient(circle, #2d124c 0%, #030014 70%);
  filter: blur(250px);
  pointer-events: none;
  z-index: 5;
}

.bg-code-decoration {
  position: absolute;
  right: 40px;
  top: 128px;
  font-family: 'Pixelify Sans', 'Courier New', monospace;
  font-size: 7px;
  line-height: 2.28;
  letter-spacing: 0.29em;
  color: rgba(96, 96, 96, 0.45);
  white-space: pre;
  pointer-events: none;
  z-index: 5;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

.sphere-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  pointer-events: none;
  z-index: 10;
}
</style>

<style>
.css2d-agent {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  pointer-events: auto;
  transition: filter 0.3s ease;
}

.css2d-agent-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(
    232deg,
    rgba(20, 120, 255, 1) 0%,
    rgba(60, 180, 255, 1) 30%,
    rgba(100, 200, 255, 1) 60%,
    rgba(60, 140, 255, 1) 100%
  );
  filter: blur(28px);
  opacity: 0.5;
  transition: opacity 0.3s;
}

.css2d-agent:hover .css2d-agent-glow {
  opacity: 0.8;
}

.css2d-agent-body {
  position: relative;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(10, 25, 60, 1) 1%, rgba(15, 40, 90, 1) 100%);
  box-shadow: inset 0 0 18px rgba(80, 160, 255, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  overflow: hidden;
}

.css2d-agent-name {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #c0e0ff;
  white-space: nowrap;
  text-shadow: 0 6px 38px rgba(0, 0, 0, 1);
  max-width: 0;
  overflow: hidden;
  opacity: 0;
  transition:
    max-width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 0.3s ease,
    margin-left 0.3s ease;
  margin-left: 0;
}

.css2d-agent.expanded .css2d-agent-body {
  border-radius: 24px;
  width: auto !important;
  height: auto !important;
  min-width: unset;
  min-height: 36px;
  padding: 6px 12px;
  gap: 4px;
  overflow: visible;
}

.css2d-agent.expanded .css2d-agent-name {
  max-width: 300px;
  opacity: 1;
  margin-left: 2px;
}

/* 滚出首屏后禁用所有 agent 的鼠标交互 */
.agents-disabled .css2d-agent {
  pointer-events: none;
}
</style>
