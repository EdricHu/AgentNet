<template>
  <div ref="containerRef" class="mesh-sphere-container">
    <!-- 背景装饰：与球体同层级，不影响上层内容 -->
    <div class="bg-glow-tr" :style="{ zIndex: glowZIndex }"></div>
    <div class="bg-glow-bl" :style="{ zIndex: glowZIndex }"></div>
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

const glowZIndex = computed(() => {
  return props.scrollProgress > 0.3 ? 5 : -2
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
const FLY_TRAIL = 30
interface FlyLine {
  arcPts: THREE.Vector3[]
  t: number
  speed: number
}
let flyLines: FlyLine[] = []
let flyGeometry: THREE.BufferGeometry
let flyHeadGeometry: THREE.BufferGeometry

// 星尘粒子
let dustGeometry: THREE.BufferGeometry
const DUST_COUNT = 200

// 流光粒子相关（每个流光由多个拖尾点组成）
const FLOW_COUNT = 40
const TRAIL_LEN = 30
const ARC_SEGMENTS = 32

interface FlowParticle {
  edgeIdx: number
  t: number
  speed: number
}
let flowParticles: FlowParticle[] = []
let flowGeometry: THREE.BufferGeometry
let flowHeadGeometry: THREE.BufferGeometry
let flowMaterial: THREE.ShaderMaterial
let flowHeadMaterial: THREE.ShaderMaterial
let flowEdges: THREE.Vector3[][] = []
let arcTubeMeshes: THREE.Mesh[] = []

const GEOJSON_PATH = '/data/ne_110m_admin_0_countries.geojson'

interface GeoJSONFeature {
  type: string
  properties: Record<string, unknown>
  geometry: {
    type: string
    coordinates: number[][][] | number[][][][]
  }
}

interface GeoJSONData {
  type: string
  features: GeoJSONFeature[]
}

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  )
}

function buildScatterPoints(group: THREE.Group, data: GeoJSONData) {
  const dotR = CORE_RADIUS + 0.02
  const allDotPositions: number[] = []
  const allDotSeeds: number[] = []

  for (const feature of data.features) {
    const iso = feature.properties.ISO_A3 as string
    const isChina = iso === 'CHN'
    const { type, coordinates } = feature.geometry
    const polygons: number[][][][] =
      type === 'MultiPolygon' ? (coordinates as number[][][][]) : [coordinates as number[][][]]

    for (const polygon of polygons) {
      const ring = polygon[0]
      if (!ring || ring.length < 3) continue

      let minLon = Infinity,
        maxLon = -Infinity,
        minLat = Infinity,
        maxLat = -Infinity
      for (const coord of ring) {
        if (coord[0] < minLon) minLon = coord[0]
        if (coord[0] > maxLon) maxLon = coord[0]
        if (coord[1] < minLat) minLat = coord[1]
        if (coord[1] > maxLat) maxLat = coord[1]
      }

      const area = (maxLon - minLon) * (maxLat - minLat)
      const densityMultiplier = isChina ? 6 : 1
      const count = Math.max(1, Math.min(25, Math.floor((area / 60) * densityMultiplier)))

      for (let i = 0; i < count; i++) {
        const lon = minLon + Math.random() * (maxLon - minLon)
        const lat = minLat + Math.random() * (maxLat - minLat)
        const pt = latLonToVec3(lat, lon, dotR)
        allDotPositions.push(pt.x, pt.y, pt.z)
        allDotSeeds.push(Math.random())
      }
    }
  }

  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(allDotPositions, 3))
  dotGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(allDotSeeds, 1))

  const dotMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSeed;
      varying float vSeed;
      void main() {
        vSeed = aSeed;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = 8.0;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float phase = vSeed * 6.283 + uTime * (1.5 + vSeed * 2.0);
        float pulse = 0.7 + 0.3 * sin(phase);
        float core = exp(-d * d * 300.0);
        float glow = exp(-d * d * 40.0) * 0.4;
        float alpha = (core + glow) * pulse;
        vec3 col = mix(vec3(0.35, 0.65, 1.0), vec3(0.9, 0.98, 1.0), core);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  const dotPoints = new THREE.Points(dotGeo, dotMat)
  dotPoints.userData.isScatter = true
  group.add(dotPoints)
}

function extractCoastlinePositions(feature: GeoJSONFeature, radius: number): number[] {
  const positions: number[] = []
  const { type, coordinates } = feature.geometry
  const polygons: number[][][][] =
    type === 'MultiPolygon' ? (coordinates as number[][][][]) : [coordinates as number[][][]]

  for (const polygon of polygons) {
    // 只取第一个 ring（外环 = 海岸线/陆地边界）
    const ring = polygon[0]
    if (!ring) continue
    for (let i = 0; i < ring.length - 1; i++) {
      const a = latLonToVec3(ring[i][1], ring[i][0], radius)
      const b = latLonToVec3(ring[i + 1][1], ring[i + 1][0], radius)
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  }
  return positions
}

function buildCountryBorders(group: THREE.Group) {
  fetch(GEOJSON_PATH)
    .then((res) => res.json())
    .then((data: GeoJSONData) => {
      const coastR = CORE_RADIUS + 0.016
      const chinaR = CORE_RADIUS + 0.022

      // === 1. 海岸线（所有国家外环 = 陆地与海洋交界） ===
      const coastPositions: number[] = []
      for (const feature of data.features) {
        coastPositions.push(...extractCoastlinePositions(feature, coastR))
      }
      const coastGeo = new THREE.BufferGeometry()
      coastGeo.setAttribute('position', new THREE.Float32BufferAttribute(coastPositions, 3))
      const coastMat = new THREE.LineBasicMaterial({
        color: 0x6c69b6,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
      group.add(new THREE.LineSegments(coastGeo, coastMat))

      // === 2. 中国区域填充（纹理层） + 边界加粗高亮（3D层） ===
      const chinaFeature = data.features.find((f) => f.properties.ISO_A3 === 'CHN')
      if (chinaFeature) {
        // 中国边界加粗线（3D TubeGeometry）
        const { type: geoType, coordinates: geoCoords } = chinaFeature.geometry
        const chinaPolygons: number[][][][] =
          geoType === 'MultiPolygon' ? (geoCoords as number[][][][]) : [geoCoords as number[][][]]

        const tubeMat = new THREE.MeshBasicMaterial({
          color: 0x2f70e1,
          transparent: false,
          depthWrite: true,
        })
        for (const polygon of chinaPolygons) {
          const ring = polygon[0]
          if (!ring || ring.length < 3) continue
          const pts3d = ring.map((c) => latLonToVec3(c[1], c[0], chinaR))
          const curve = new THREE.CatmullRomCurve3(pts3d, true)
          const tubeGeo = new THREE.TubeGeometry(curve, ring.length * 2, 0.015, 4, true)
          group.add(new THREE.Mesh(tubeGeo, tubeMat))
        }
      }

      // === 3. 散点光效 ===
      buildScatterPoints(group, data)
    })
    .catch((err) => {
      console.warn('[MeshSphere] Failed to load country borders:', err)
    })
}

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

  // 海洋底色：深紫蓝
  ctx.fillStyle = '#0a0a1a'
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
      const cpX = p1[0] + (p2[0] - p0[0]) / 6
      const cpY = p1[1] + (p2[1] - p0[1]) / 6
      const cp2X = p2[0] - (p3[0] - p1[0]) / 6
      const cp2Y = p2[1] - (p3[1] - p1[1]) / 6
      ctx.bezierCurveTo(cpX, cpY, cp2X, cp2Y, p2[0], p2[1])
    }
    ctx.closePath()
  }

  // 陆地填充
  ctx.fillStyle = 'rgba(108, 105, 182, 0.25)'
  for (const path of CONTINENT_PATHS) {
    drawSmoothPath(path)
    ctx.fill()
  }

  // 陆地边缘描边
  ctx.strokeStyle = 'rgba(120, 115, 200, 0.35)'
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
  for (let i = 0; i < 8000; i++) {
    const px = Math.floor(seededRandom(i * 7 + 1) * w)
    const py = Math.floor(seededRandom(i * 13 + 3) * h)
    const idx = (py * w + px) * 4
    const r = imgData.data[idx]
    const g = imgData.data[idx + 1]
    const b = imgData.data[idx + 2]
    if (r > 15 || g > 15 || b > 30) {
      const dotSize = seededRandom(i * 11 + 5) * 1.5 + 0.3
      const alpha = seededRandom(i * 17 + 7) * 0.4 + 0.15
      ctx.fillStyle = `rgba(130, 125, 210, ${alpha})`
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
 * 生成两点之间的采样点（直线插值或弧线）
 */
function sampleArc(
  from: THREE.Vector3,
  to: THREE.Vector3,
  segments: number,
  bulge: number,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = []
  if (bulge === 0) {
    for (let s = 0; s <= segments; s++) {
      const t = s / segments
      pts.push(from.clone().lerp(to.clone(), t))
    }
    return pts
  }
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

const CORE_RADIUS = 3.0
const AGENT_RADIUS = 4.0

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
      rimColor: { value: new THREE.Color(0x6c69b6) },
      rimPower: { value: 1.6 },
      rimIntensity: { value: 1.5 },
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

  // ===== 1.5 外发光（BackSide 渲染，紧贴轮廓向外模糊扩散） =====
  const glowGeo = new THREE.SphereGeometry(CORE_RADIUS * 1.12, 64, 64)
  const glowMat = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0x6c69b6) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = 1.0 - abs(dot(vNormal, vViewDir));
        float alpha = pow(rim, 2.0);
        gl_FragColor = vec4(glowColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.NormalBlending,
  })
  group.add(new THREE.Mesh(glowGeo, glowMat))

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
    color: 0x4a4580,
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
    color: 0x8880cc,
    size: 0.04,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  group.add(new THREE.Points(dustGeometry, dustMat))

  // ===== 4. 国家边界线（从 GeoJSON 加载） =====
  buildCountryBorders(group)

  return group
}

/**
 * 网络拓扑：每个节点连接 3~10 个最近邻居，白色弧线
 */
function buildArcNetwork(agentPositions: THREE.Vector3[]) {
  const arcBulge = 0
  const MIN_CONNECTIONS = 3
  const MAX_CONNECTIONS = 9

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
    const tubeGeo = new THREE.TubeGeometry(curve, ARC_SEGMENTS, 0.006, 4, false)
    const mesh = new THREE.Mesh(tubeGeo, lineMat)
    mainGroup.add(mesh)
    arcTubeMeshes.push(mesh)
  }

  // 流光（拖尾线段 + 头部亮点）— 每条边最多1个
  const actualFlowCount = Math.min(FLOW_COUNT, flowEdges.length)
  const edgeIndices = Array.from({ length: flowEdges.length }, (_, i) => i)
  for (let i = edgeIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[edgeIndices[i], edgeIndices[j]] = [edgeIndices[j], edgeIndices[i]]
  }
  const selectedEdges = edgeIndices.slice(0, actualFlowCount)

  const totalSegPts = actualFlowCount * (TRAIL_LEN - 1) * 2
  flowParticles = []
  const flowPositions = new Float32Array(totalSegPts * 3)
  const flowAlphas = new Float32Array(totalSegPts)
  const headPositions = new Float32Array(actualFlowCount * 3)

  for (let i = 0; i < actualFlowCount; i++) {
    const edgeIdx = selectedEdges[i]
    const t = Math.random()
    const speed = 0.006 + Math.random() * 0.008
    flowParticles.push({ edgeIdx, t, speed })
    const arcPts = flowEdges[edgeIdx]

    const headPos = getArcPosition(arcPts, t)
    headPositions[i * 3] = headPos.x
    headPositions[i * 3 + 1] = headPos.y
    headPositions[i * 3 + 2] = headPos.z

    for (let j = 0; j < TRAIL_LEN - 1; j++) {
      const t0 = Math.max(0, t - j * 0.018)
      const t1 = Math.max(0, t - (j + 1) * 0.028)
      const p0 = getArcPosition(arcPts, t0)
      const p1 = getArcPosition(arcPts, t1)
      const segIdx = (i * (TRAIL_LEN - 1) + j) * 2
      flowPositions[segIdx * 3] = p0.x
      flowPositions[segIdx * 3 + 1] = p0.y
      flowPositions[segIdx * 3 + 2] = p0.z
      flowPositions[(segIdx + 1) * 3] = p1.x
      flowPositions[(segIdx + 1) * 3 + 1] = p1.y
      flowPositions[(segIdx + 1) * 3 + 2] = p1.z
      flowAlphas[segIdx] = 1.0 - j / (TRAIL_LEN - 1)
      flowAlphas[segIdx + 1] = 1.0 - (j + 1) / (TRAIL_LEN - 1)
    }
  }

  flowGeometry = new THREE.BufferGeometry()
  flowGeometry.setAttribute('position', new THREE.Float32BufferAttribute(flowPositions, 3))
  flowGeometry.setAttribute('alpha', new THREE.Float32BufferAttribute(flowAlphas, 1))

  const flowLineMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
    },
    vertexShader: `
      attribute float alpha;
      varying float vAlpha;
      void main() {
        vAlpha = alpha;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying float vAlpha;
      void main() {
        float pulse = 0.9 + 0.1 * sin(uTime * 4.0 + vAlpha * 6.0);
        vec3 baseColor = vec3(0.298, 0.965, 1.0);
        vec3 col = baseColor * (0.5 + 0.5 * vAlpha);
        gl_FragColor = vec4(col, vAlpha * 0.8 * pulse);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  flowMaterial = flowLineMat
  mainGroup.add(new THREE.LineSegments(flowGeometry, flowLineMat))

  // 头部亮点
  flowHeadGeometry = new THREE.BufferGeometry()
  flowHeadGeometry.setAttribute('position', new THREE.Float32BufferAttribute(headPositions, 3))
  const headMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying float vDist;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vDist = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = 40.0;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        float core = smoothstep(0.15, 0.0, d);
        float pulse = 0.85 + 0.15 * sin(uTime * 5.0);
        gl_FragColor = vec4(0.298, 0.965, 1.0, (glow * 0.5 + core * 1.0) * pulse);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  flowHeadMaterial = headMat
  mainGroup.add(new THREE.Points(flowHeadGeometry, headMat))

  // 数据飞线（跨区域直线，LineSegments 拖尾 + 头部亮点）
  flyLines = []
  const flySegCount = FLY_COUNT * (FLY_TRAIL - 1) * 2
  const flyPositions = new Float32Array(flySegCount * 3)
  const flyAlphas = new Float32Array(flySegCount)
  const flyHeadPositions = new Float32Array(FLY_COUNT * 3)

  for (let i = 0; i < FLY_COUNT; i++) {
    const fromIdx = Math.floor(Math.random() * agentPositions.length)
    let toIdx = Math.floor(Math.random() * agentPositions.length)
    while (toIdx === fromIdx) toIdx = Math.floor(Math.random() * agentPositions.length)

    const flyArcPts = sampleArc(agentPositions[fromIdx], agentPositions[toIdx], ARC_SEGMENTS, 0)
    flyLines.push({ arcPts: flyArcPts, t: Math.random(), speed: 0.006 + Math.random() * 0.008 })

    const initPos = flyArcPts[0]
    flyHeadPositions[i * 3] = initPos.x
    flyHeadPositions[i * 3 + 1] = initPos.y
    flyHeadPositions[i * 3 + 2] = initPos.z
    for (let j = 0; j < FLY_TRAIL - 1; j++) {
      const segIdx = (i * (FLY_TRAIL - 1) + j) * 2
      flyPositions[segIdx * 3] = initPos.x
      flyPositions[segIdx * 3 + 1] = initPos.y
      flyPositions[segIdx * 3 + 2] = initPos.z
      flyPositions[(segIdx + 1) * 3] = initPos.x
      flyPositions[(segIdx + 1) * 3 + 1] = initPos.y
      flyPositions[(segIdx + 1) * 3 + 2] = initPos.z
      flyAlphas[segIdx] = 0
      flyAlphas[segIdx + 1] = 0
    }
  }

  flyGeometry = new THREE.BufferGeometry()
  flyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(flyPositions, 3))
  flyGeometry.setAttribute('alpha', new THREE.Float32BufferAttribute(flyAlphas, 1))

  const flyLineMat = new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      attribute float alpha;
      varying float vAlpha;
      void main() {
        vAlpha = alpha;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        vec3 baseColor = vec3(0.298, 0.965, 1.0);
        vec3 col = baseColor * (0.5 + 0.5 * vAlpha);
        gl_FragColor = vec4(col, vAlpha * 0.7);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  mainGroup.add(new THREE.LineSegments(flyGeometry, flyLineMat))

  flyHeadGeometry = new THREE.BufferGeometry()
  flyHeadGeometry.setAttribute('position', new THREE.Float32BufferAttribute(flyHeadPositions, 3))
  const flyHeadMat = new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = 68.0;
      }
    `,
    fragmentShader: `
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        float core = smoothstep(0.15, 0.0, d);
        gl_FragColor = vec4(0.298, 0.965, 1.0, glow * 0.5 + core * 0.9);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  mainGroup.add(new THREE.Points(flyHeadGeometry, flyHeadMat))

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
  mainGroup.rotation.y += 0.002

  // 星尘微漂浮
  if (dustGeometry) {
    const dPos = dustGeometry.attributes.position as THREE.BufferAttribute
    const time = Date.now() * 0.001
    for (let i = 0; i < DUST_COUNT; i++) {
      dPos.setY(i, dPos.getY(i) + Math.sin(time + i) * 0.0005)
    }
    dPos.needsUpdate = true
  }

  // 更新数据飞线（LineSegments 拖尾 + 头部亮点）
  if (flyGeometry && flyHeadGeometry && flyLines.length > 0) {
    const fPos = flyGeometry.attributes.position as THREE.BufferAttribute
    const fAlpha = flyGeometry.attributes.alpha as THREE.BufferAttribute
    const fhPos = flyHeadGeometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < flyLines.length; i++) {
      const fl = flyLines[i]
      fl.t += fl.speed
      if (fl.t >= 1) fl.t = 0

      const hPos = getArcPosition(fl.arcPts, fl.t)
      fhPos.setXYZ(i, hPos.x, hPos.y, hPos.z)

      for (let j = 0; j < FLY_TRAIL - 1; j++) {
        const t0 = Math.max(0, Math.min(1, fl.t - j * 0.018))
        const t1 = Math.max(0, Math.min(1, fl.t - (j + 1) * 0.018))
        const p0 = getArcPosition(fl.arcPts, t0)
        const p1 = getArcPosition(fl.arcPts, t1)
        const segIdx = (i * (FLY_TRAIL - 1) + j) * 2
        fPos.setXYZ(segIdx, p0.x, p0.y, p0.z)
        fPos.setXYZ(segIdx + 1, p1.x, p1.y, p1.z)
        fAlpha.setX(segIdx, (1.0 - j / (FLY_TRAIL - 1)) * (t0 > 0 ? 1 : 0))
        fAlpha.setX(segIdx + 1, (1.0 - (j + 1) / (FLY_TRAIL - 1)) * (t1 > 0 ? 1 : 0))
      }
    }
    fPos.needsUpdate = true
    fAlpha.needsUpdate = true
    fhPos.needsUpdate = true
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

  // 更新散点光束效果
  const timeVal = Date.now() * 0.001
  if (mainGroup) {
    mainGroup.traverse((child) => {
      if (
        child.userData.isScatter &&
        (child as THREE.Mesh).material instanceof THREE.ShaderMaterial
      ) {
        const mat = (child as THREE.Mesh).material as THREE.ShaderMaterial
        if (mat.uniforms.uTime) mat.uniforms.uTime.value = timeVal
      }
    })
  }

  // 更新流光位置（拖尾线段 + 头部亮点）
  if (flowMaterial) {
    flowMaterial.uniforms.uTime.value = timeVal
  }
  if (flowHeadMaterial) {
    flowHeadMaterial.uniforms.uTime.value = timeVal
  }
  if (flowGeometry && flowHeadGeometry && flowParticles.length > 0) {
    const segPos = flowGeometry.attributes.position as THREE.BufferAttribute
    const segAlpha = flowGeometry.attributes.alpha as THREE.BufferAttribute
    const headPos = flowHeadGeometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < flowParticles.length; i++) {
      const fp = flowParticles[i]
      fp.t += fp.speed
      if (fp.t >= 1) {
        fp.t = 0
      }
      const arcPts = flowEdges[fp.edgeIdx]

      const hPos = getArcPosition(arcPts, fp.t)
      headPos.setXYZ(i, hPos.x, hPos.y, hPos.z)

      for (let j = 0; j < TRAIL_LEN - 1; j++) {
        const t0 = Math.max(0, Math.min(1, fp.t - j * 0.018))
        const t1 = Math.max(0, Math.min(1, fp.t - (j + 1) * 0.018))
        const p0 = getArcPosition(arcPts, t0)
        const p1 = getArcPosition(arcPts, t1)
        const segIdx = (i * (TRAIL_LEN - 1) + j) * 2
        segPos.setXYZ(segIdx, p0.x, p0.y, p0.z)
        segPos.setXYZ(segIdx + 1, p1.x, p1.y, p1.z)
        segAlpha.setX(segIdx, 1.0 - j / (TRAIL_LEN - 1))
        segAlpha.setX(segIdx + 1, 1.0 - (j + 1) / (TRAIL_LEN - 1))
      }
    }
    segPos.needsUpdate = true
    segAlpha.needsUpdate = true
    headPos.needsUpdate = true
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
