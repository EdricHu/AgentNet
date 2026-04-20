<template>
  <div ref="containerRef" class="mesh-sphere-container">
    <!-- 背景装饰：与球体同层级，不影响上层内容 -->
    <div class="bg-glow-tr" :style="{ zIndex: glowZIndex }"></div>
    <div class="bg-glow-bl" :style="{ zIndex: glowZIndex }"></div>
    <div class="bg-code-decoration" :style="{ zIndex: glowZIndex }">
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
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js'
import { Line2 } from 'three/addons/lines/Line2.js'
import { CONTINENT_PATHS } from '../../config/continents'
import { AGENTS_CONFIG, KNOWLEDGE_GRAPH_EDGES, KNOWLEDGE_GRAPH_NODES } from '../../config/agents'
import type { KnowledgeGraphNode, KgEdgeType } from '../../config/agents'

const props = defineProps({
  scrollProgress: { type: Number, default: 0 },
})

const emit = defineEmits<{
  chinaTransition: [active: boolean]
  hoverActive: [active: boolean]
  kgNodeClick: [node: KnowledgeGraphNode]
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

let globeDecorGroup: THREE.Group | null = null

// 3D 节点 hover 卡片
let nodePointsMesh: THREE.Points | null = null
let nodePositions: THREE.Vector3[] = []
let nodeInChina: boolean[] = []
interface NodeData {
  name: string
  iconBg: string
  iconSvg: string
}
let nodeCompanyData: NodeData[] = []
const raycaster = new THREE.Raycaster()
const pointerNdc = new THREE.Vector2()
let hoverCardObj: CSS2DObject | null = null
let hoverCardDiv: HTMLDivElement | null = null
let hoverIconEl: HTMLDivElement | null = null
let hoverNameEl: HTMLDivElement | null = null
let activeHoverIdx = -1
let lastHoverActiveEmitted = false
function setHoverActiveForParent(v: boolean) {
  if (lastHoverActiveEmitted === v) return
  lastHoverActiveEmitted = v
  emit('hoverActive', v)
}

// 转场状态
type SphereMode = 'globe' | 'transitioning' | 'china' | 'reverting'
let sphereMode: SphereMode = 'globe'
let transitionProgress = 0
let chinaHighlightGroup: THREE.Group | null = null
let savedGlobe = { camZ: 10, rotX: 0, rotY: 0, rotZ: 0, posY: 0, groupX: 0 }
let camZStart = 10
let camZTarget = 10
let rotXStart = 0
let rotXTarget = 0
let rotYStart = 0
let rotYTarget = 0
let rotZStart = 0
let rotZTarget = 0
let posYStart = 0
let posYTarget = 0

/** 中国聚焦视图目标旋转（弧度，可按画面微调） */
const CHINA_VIEW_ROT_X = 0.04
const CHINA_VIEW_ROT_Y = -3.47
const CHINA_VIEW_ROT_Z = 0.01

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}
function lerpNum(a: number, b: number, t: number) {
  return a + (b - a) * t
}

// 星尘粒子
let dustGeometry: THREE.BufferGeometry
const DUST_COUNT = 200

// 球面流光
const SURFACE_TRAIL = 25
const ARC_SEGMENTS = 32
interface SurfaceFlow {
  arcPts: THREE.Vector3[]
  t: number
  speed: number
  direction?: 1 | -1
  edgeMapIdx?: number
}
let surfaceFlows: SurfaceFlow[] = []
let surfaceFlowGeo: THREE.BufferGeometry
let surfaceFlowHeadGeo: THREE.BufferGeometry

// 中国知识图谱（china 模式）
let kgGroup: THREE.Group | null = null
let kgFlows: SurfaceFlow[] = []
let kgFlowGeo: THREE.BufferGeometry | null = null
let kgFlowHeadGeo: THREE.BufferGeometry | null = null
let kgEdgeNodeMap: { from: string; to: string }[] = []
const kgNodeElements = new Map<string, HTMLElement>()

const GEOJSON_PATH = '/data/ne_110m_admin_0_countries.geojson'
const CHINA_GEO_PATH = '/data/china_full.json'

let chinaDetailGroup: THREE.Group | null = null
let earthShaderMat: THREE.ShaderMaterial | null = null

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

function buildSurfaceNetwork(group: THREE.Group, data: GeoJSONData) {
  const nodeR = CORE_RADIUS + 0.025
  const landPoints: THREE.Vector3[] = []
  const chinaFlags: boolean[] = []
  const chinaIsoSet = new Set(['CHN', 'TWN'])

  for (const feature of data.features) {
    const iso = feature.properties.ISO_A3 as string
    const isChina = chinaIsoSet.has(iso)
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
      const count = Math.max(2, Math.min(10, Math.floor(area / 150)))
      for (let i = 0; i < count; i++) {
        const lon = minLon + Math.random() * (maxLon - minLon)
        const lat = minLat + Math.random() * (maxLat - minLat)
        landPoints.push(latLonToVec3(lat, lon, nodeR))
        chinaFlags.push(isChina)
      }
    }
  }

  const centerPoints = [
    { pos: latLonToVec3(39.9, 116.4, nodeR), china: true },
    { pos: latLonToVec3(31.2, 121.5, nodeR), china: true },
    { pos: latLonToVec3(22.5, 114.1, nodeR), china: true },
    { pos: latLonToVec3(40.7, -74.0, nodeR), china: false },
    { pos: latLonToVec3(34.0, -118.2, nodeR), china: false },
    { pos: latLonToVec3(41.9, -87.6, nodeR), china: false },
    { pos: latLonToVec3(29.8, -95.4, nodeR), china: false },
    { pos: latLonToVec3(51.5, -0.1, nodeR), china: false },
    { pos: latLonToVec3(48.9, 2.35, nodeR), china: false },
    { pos: latLonToVec3(52.5, 13.4, nodeR), china: false },
  ]
  const centerIndices: number[] = []
  for (const cp of centerPoints) {
    centerIndices.push(landPoints.length)
    landPoints.push(cp.pos)
    chinaFlags.push(cp.china)
  }

  // === 1. 先生成弧线，统计每个节点的连接数 ===
  const arcEdges: THREE.Vector3[][] = []
  const segs = ARC_SEGMENTS
  const linkCount = new Uint16Array(landPoints.length)

  const arcTiers = [
    {
      count: 3000,
      maxDist: 4,
      bulgeMin: 0.1,
      bulgeMax: 0.35,
      opacity: 0.25,
      radius: 0.003,
      color: 0x71a0f7,
    },
    {
      count: 100,
      maxDist: 10,
      bulgeMin: 0.1,
      bulgeMax: 0.3,
      opacity: 0.2,
      radius: 0.003,
      color: 0x71a0f7,
    },
    {
      count: 80,
      maxDist: 6,
      bulgeMin: 0.3,
      bulgeMax: 0.6,
      opacity: 0.3,
      radius: 0.004,
      color: 0x6df3ff,
    },
    {
      count: 20,
      maxDist: 12,
      bulgeMin: 0.6,
      bulgeMax: 1.4,
      opacity: 0.35,
      radius: 0.005,
      color: 0x6df3ff,
    },
  ]

  for (const tier of arcTiers) {
    const tierMat = new THREE.MeshBasicMaterial({
      color: tier.color,
      transparent: true,
      opacity: tier.opacity,
      depthWrite: false,
    })

    let added = 0
    let attempts = 0
    while (added < tier.count && attempts < tier.count * 5) {
      attempts++
      let fromIdx: number
      let toIdx: number
      if (Math.random() < 0.7) {
        fromIdx = centerIndices[Math.floor(Math.random() * centerIndices.length)]
        toIdx = Math.floor(Math.random() * landPoints.length)
        while (toIdx === fromIdx) toIdx = Math.floor(Math.random() * landPoints.length)
      } else {
        fromIdx = Math.floor(Math.random() * landPoints.length)
        toIdx = Math.floor(Math.random() * landPoints.length)
        while (toIdx === fromIdx) toIdx = Math.floor(Math.random() * landPoints.length)
      }

      const from = landPoints[fromIdx]
      const to = landPoints[toIdx]
      const dist = from.distanceTo(to)
      if (dist > tier.maxDist) continue

      linkCount[fromIdx]++
      linkCount[toIdx]++

      const mid = from.clone().add(to).multiplyScalar(0.5)
      const midDir = mid.clone().normalize()
      const bulge = dist * (tier.bulgeMin + Math.random() * (tier.bulgeMax - tier.bulgeMin))
      const ctrl = midDir.clone().multiplyScalar(CORE_RADIUS + bulge)

      const arcPts: THREE.Vector3[] = []
      for (let s = 0; s <= segs; s++) {
        const t = s / segs
        const omt = 1 - t
        arcPts.push(
          new THREE.Vector3(
            omt * omt * from.x + 2 * omt * t * ctrl.x + t * t * to.x,
            omt * omt * from.y + 2 * omt * t * ctrl.y + t * t * to.y,
            omt * omt * from.z + 2 * omt * t * ctrl.z + t * t * to.z,
          ),
        )
      }
      arcEdges.push(arcPts)

      const curve = new THREE.CatmullRomCurve3(arcPts)
      const tubeGeo = new THREE.TubeGeometry(curve, ARC_SEGMENTS, tier.radius, 4, false)
      group.add(new THREE.Mesh(tubeGeo, tierMat))
      added++
    }
  }

  // === 2. 节点亮点（四色随机 + 按连线密度分4档大小） ===
  const palette = [
    new THREE.Color(0x71a0f7),
    new THREE.Color(0xe0beff),
    new THREE.Color(0x6df3ff),
    new THREE.Color(0xa9a5fc),
  ]
  let maxLinks = 0
  for (let i = 0; i < landPoints.length; i++) {
    if (linkCount[i] > maxLinks) maxLinks = linkCount[i]
  }
  const sizeTiers = [1.0, 2.0, 3.0, 4.0]
  const getNodeSize = (links: number): number => {
    if (maxLinks === 0) return sizeTiers[0]
    const ratio = links / maxLinks
    if (ratio < 0.25) return sizeTiers[0]
    if (ratio < 0.5) return sizeTiers[1]
    if (ratio < 0.75) return sizeTiers[2]
    return sizeTiers[3]
  }

  const nodePosArr = new Float32Array(landPoints.length * 3)
  const nodeColArr = new Float32Array(landPoints.length * 3)
  const nodeSizeArr = new Float32Array(landPoints.length)
  for (let i = 0; i < landPoints.length; i++) {
    nodePosArr[i * 3] = landPoints[i].x
    nodePosArr[i * 3 + 1] = landPoints[i].y
    nodePosArr[i * 3 + 2] = landPoints[i].z
    const c = palette[Math.floor(Math.random() * 4)]
    nodeColArr[i * 3] = c.r
    nodeColArr[i * 3 + 1] = c.g
    nodeColArr[i * 3 + 2] = c.b
    nodeSizeArr[i] = getNodeSize(linkCount[i])
  }
  const nodeGeo = new THREE.BufferGeometry()
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePosArr, 3))
  nodeGeo.setAttribute('aColor', new THREE.BufferAttribute(nodeColArr, 3))
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nodeSizeArr, 1))
  const nodeMat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      varying vec3 vColor;
      void main() {
        vColor = aColor;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = aSize * (50.0 / -mvPos.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        vec3 N = normalize(vec3(uv, sqrt(0.25 - d * d)));
        vec3 L = normalize(vec3(0.4, 0.5, 1.0));
        float diff = max(dot(N, L), 0.0);
        vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
        float spec = pow(max(dot(N, H), 0.0), 32.0);
        vec3 col = vColor * (0.3 + 0.7 * diff) + vec3(1.0) * spec * 0.35;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    transparent: false,
    depthWrite: true,
    blending: THREE.NormalBlending,
  })
  const nodePoints = new THREE.Points(nodeGeo, nodeMat)
  nodePointsMesh = nodePoints
  nodePositions = landPoints.slice()
  nodeInChina = chinaFlags.slice()
  nodeCompanyData = landPoints.map(() => {
    const cfg = AGENTS_CONFIG[Math.floor(Math.random() * AGENTS_CONFIG.length)]
    return { name: cfg.company, iconBg: cfg.iconBg, iconSvg: cfg.iconSvg }
  })
  group.add(nodePoints)

  // 中心点始终最大（四色随机）
  const centerCount = centerIndices.length
  const centerPosArr = new Float32Array(centerCount * 3)
  const centerColArr = new Float32Array(centerCount * 3)
  for (let i = 0; i < centerCount; i++) {
    centerPosArr[i * 3] = landPoints[centerIndices[i]].x
    centerPosArr[i * 3 + 1] = landPoints[centerIndices[i]].y
    centerPosArr[i * 3 + 2] = landPoints[centerIndices[i]].z
    const c = palette[Math.floor(Math.random() * 4)]
    centerColArr[i * 3] = c.r
    centerColArr[i * 3 + 1] = c.g
    centerColArr[i * 3 + 2] = c.b
  }
  const centerGeo = new THREE.BufferGeometry()
  centerGeo.setAttribute('position', new THREE.BufferAttribute(centerPosArr, 3))
  centerGeo.setAttribute('aColor', new THREE.BufferAttribute(centerColArr, 3))
  const centerMat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute vec3 aColor;
      varying vec3 vColor;
      void main() {
        vColor = aColor;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = 4.0 * (50.0 / -mvPos.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        vec3 N = normalize(vec3(uv, sqrt(0.25 - d * d)));
        vec3 L = normalize(vec3(0.4, 0.5, 1.0));
        float diff = max(dot(N, L), 0.0);
        vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
        float spec = pow(max(dot(N, H), 0.0), 32.0);
        vec3 col = vColor * (0.3 + 0.7 * diff) + vec3(1.0) * spec * 0.35;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    transparent: false,
    depthWrite: true,
    blending: THREE.NormalBlending,
  })
  group.add(new THREE.Points(centerGeo, centerMat))

  // === 2.5 外发光区域散点（集中在线密集的节点附近） ===
  const denseNodes: { idx: number; links: number }[] = []
  for (let i = 0; i < landPoints.length; i++) {
    if (linkCount[i] > 0) denseNodes.push({ idx: i, links: linkCount[i] })
  }
  denseNodes.sort((a, b) => b.links - a.links)
  const topDense = denseNodes.slice(0, Math.min(40, denseNodes.length))
  const glowDotsPerNode = 5
  const glowDotTotal = topDense.length * glowDotsPerNode
  const gdPosArr = new Float32Array(glowDotTotal * 3)
  const gdColArr = new Float32Array(glowDotTotal * 3)
  const gdSizeArr = new Float32Array(glowDotTotal)
  let gdIdx = 0
  for (const dn of topDense) {
    const base = landPoints[dn.idx].clone().normalize()
    for (let j = 0; j < glowDotsPerNode; j++) {
      const r = CORE_RADIUS * (1.08 + Math.random() * 0.32)
      const jitter = new THREE.Vector3(
        (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.5) * 0.3,
      )
      const dir = base.clone().add(jitter).normalize()
      gdPosArr[gdIdx * 3] = dir.x * r
      gdPosArr[gdIdx * 3 + 1] = dir.y * r
      gdPosArr[gdIdx * 3 + 2] = dir.z * r
      const c = palette[Math.floor(Math.random() * 4)]
      gdColArr[gdIdx * 3] = c.r
      gdColArr[gdIdx * 3 + 1] = c.g
      gdColArr[gdIdx * 3 + 2] = c.b
      gdSizeArr[gdIdx] = 2.0
      gdIdx++
    }
  }
  const gdGeo = new THREE.BufferGeometry()
  gdGeo.setAttribute('position', new THREE.BufferAttribute(gdPosArr, 3))
  gdGeo.setAttribute('aColor', new THREE.BufferAttribute(gdColArr, 3))
  gdGeo.setAttribute('aSize', new THREE.BufferAttribute(gdSizeArr, 1))
  const gdMat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      varying vec3 vColor;
      void main() {
        vColor = aColor;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = aSize * (50.0 / -mvPos.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        vec3 N = normalize(vec3(uv, sqrt(0.25 - d * d)));
        vec3 L = normalize(vec3(0.4, 0.5, 1.0));
        float diff = max(dot(N, L), 0.0);
        vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
        float spec = pow(max(dot(N, H), 0.0), 32.0);
        vec3 col = vColor * (0.35 + 0.65 * diff) + vec3(1.0) * spec * 0.6;
        float rim = smoothstep(0.5, 0.2, d);
        gl_FragColor = vec4(col, rim * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.Points(gdGeo, gdMat))

  // === 2.6 海洋区域外发光散点（均匀分布） ===
  const oceanDotCount = 80
  const odPosArr = new Float32Array(oceanDotCount * 3)
  const odColArr = new Float32Array(oceanDotCount * 3)
  const odSizeArr = new Float32Array(oceanDotCount)
  for (let i = 0; i < oceanDotCount; i++) {
    const r = CORE_RADIUS * (1.08 + Math.random() * 0.32)
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    odPosArr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    odPosArr[i * 3 + 1] = r * Math.cos(phi)
    odPosArr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    const c = palette[Math.floor(Math.random() * 4)]
    odColArr[i * 3] = c.r
    odColArr[i * 3 + 1] = c.g
    odColArr[i * 3 + 2] = c.b
    odSizeArr[i] = 1.5
  }
  const odGeo = new THREE.BufferGeometry()
  odGeo.setAttribute('position', new THREE.BufferAttribute(odPosArr, 3))
  odGeo.setAttribute('aColor', new THREE.BufferAttribute(odColArr, 3))
  odGeo.setAttribute('aSize', new THREE.BufferAttribute(odSizeArr, 1))
  group.add(new THREE.Points(odGeo, gdMat))

  // === 2.7 陆地不规则山形锥体 ===
  const SPIKE_COUNT = 200
  const spikeHArr = [0.03, 0.06, 0.1, 0.16]

  const makeIrregularCone = (): THREE.BufferGeometry => {
    const geo = new THREE.ConeGeometry(1, 1, 10, 5)
    geo.translate(0, 0.5, 0)
    geo.rotateX(Math.PI / 2)
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let v = 0; v < pos.count; v++) {
      const z = pos.getZ(v)
      const t = Math.max(0, Math.min(1, z))
      const jxy = (1.0 - t) * 0.9
      pos.setX(v, pos.getX(v) * (0.6 + Math.random() * 0.8) + (Math.random() - 0.5) * jxy)
      pos.setY(v, pos.getY(v) * (0.6 + Math.random() * 0.8) + (Math.random() - 0.5) * jxy)
      if (t > 0.75) {
        pos.setZ(v, pos.getZ(v) * (0.6 + Math.random() * 0.3))
      } else {
        pos.setZ(v, pos.getZ(v) + (Math.random() - 0.5) * 0.3 * (1.0 - t))
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    return geo
  }
  const spikeGeoVariants = Array.from({ length: 8 }, () => makeIrregularCone())

  const landOnlyCount = landPoints.length - centerIndices.length
  const upVec = new THREE.Vector3(0, 0, 1)
  for (let i = 0; i < SPIKE_COUNT; i++) {
    const ptIdx = Math.floor(Math.random() * landOnlyCount)
    const pt = landPoints[ptIdx]
    const dir = pt.clone().normalize()

    const links = linkCount[ptIdx]
    let tierIdx = 0
    if (maxLinks > 0) {
      const ratio = links / maxLinks
      if (ratio >= 0.75) tierIdx = 3
      else if (ratio >= 0.5) tierIdx = 2
      else if (ratio >= 0.25) tierIdx = 1
    }
    tierIdx = Math.max(tierIdx, Math.floor(Math.random() * 2))
    const h = spikeHArr[tierIdx] * (0.7 + Math.random() * 0.6)
    const r = 0.015 + h * 0.08

    const c = palette[Math.floor(Math.random() * 4)]
    const spkMat = new THREE.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    const geo = spikeGeoVariants[Math.floor(Math.random() * spikeGeoVariants.length)]
    const spk = new THREE.Mesh(geo, spkMat)
    spk.position.copy(pt)
    spk.quaternion.setFromUnitVectors(upVec, dir)
    spk.scale.set(r, r, h)
    spk.renderOrder = -1
    group.add(spk)
  }

  // === 流光拖尾效果 ===
  const flowCount = Math.min(80, arcEdges.length)
  surfaceFlows = []
  const totalSegPts = flowCount * (SURFACE_TRAIL - 1) * 2
  const flowPositions = new Float32Array(totalSegPts * 3)
  const flowAlphas = new Float32Array(totalSegPts)
  const headPositions = new Float32Array(flowCount * 3)

  const edgeIndices = Array.from({ length: arcEdges.length }, (_, i) => i)
  for (let i = edgeIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[edgeIndices[i], edgeIndices[j]] = [edgeIndices[j], edgeIndices[i]]
  }

  for (let i = 0; i < flowCount; i++) {
    const edgeIdx = edgeIndices[i % edgeIndices.length]
    const t = Math.random()
    const speed = 0.004 + Math.random() * 0.006
    surfaceFlows.push({ arcPts: arcEdges[edgeIdx], t, speed })

    const hPos = getArcPosition(arcEdges[edgeIdx], t)
    headPositions[i * 3] = hPos.x
    headPositions[i * 3 + 1] = hPos.y
    headPositions[i * 3 + 2] = hPos.z

    for (let j = 0; j < SURFACE_TRAIL - 1; j++) {
      const t0 = Math.max(0, t - j * 0.015)
      const t1 = Math.max(0, t - (j + 1) * 0.015)
      const p0 = getArcPosition(arcEdges[edgeIdx], t0)
      const p1 = getArcPosition(arcEdges[edgeIdx], t1)
      const segIdx = (i * (SURFACE_TRAIL - 1) + j) * 2
      flowPositions[segIdx * 3] = p0.x
      flowPositions[segIdx * 3 + 1] = p0.y
      flowPositions[segIdx * 3 + 2] = p0.z
      flowPositions[(segIdx + 1) * 3] = p1.x
      flowPositions[(segIdx + 1) * 3 + 1] = p1.y
      flowPositions[(segIdx + 1) * 3 + 2] = p1.z
      flowAlphas[segIdx] = 1.0 - j / (SURFACE_TRAIL - 1)
      flowAlphas[segIdx + 1] = 1.0 - (j + 1) / (SURFACE_TRAIL - 1)
    }
  }

  surfaceFlowGeo = new THREE.BufferGeometry()
  surfaceFlowGeo.setAttribute('position', new THREE.Float32BufferAttribute(flowPositions, 3))
  surfaceFlowGeo.setAttribute('alpha', new THREE.Float32BufferAttribute(flowAlphas, 1))

  const sfMat = new THREE.ShaderMaterial({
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
        vec3 col = vec3(0.427, 0.953, 1.0);
        gl_FragColor = vec4(col, vAlpha * 0.9);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.LineSegments(surfaceFlowGeo, sfMat))

  surfaceFlowHeadGeo = new THREE.BufferGeometry()
  surfaceFlowHeadGeo.setAttribute('position', new THREE.Float32BufferAttribute(headPositions, 3))
  const sfHeadMat = new THREE.ShaderMaterial({
    vertexShader: `
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = 30.0;
      }
    `,
    fragmentShader: `
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        float core = smoothstep(0.12, 0.0, d);
        vec3 col = vec3(0.427, 0.953, 1.0);
        gl_FragColor = vec4(col, glow * 0.4 + core * 0.9);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.Points(surfaceFlowHeadGeo, sfHeadMat))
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

function buildCountryBorders(decorGroup: THREE.Group, parentGroup: THREE.Group) {
  fetch(GEOJSON_PATH)
    .then((res) => res.json())
    .then((data: GeoJSONData) => {
      const coastR = CORE_RADIUS + 0.012
      const chinaR = CORE_RADIUS + 0.016

      // === 1. 海岸线/国境线（细亮线，青色） ===
      const coastPositions: number[] = []
      for (const feature of data.features) {
        coastPositions.push(...extractCoastlinePositions(feature, coastR))
      }
      const coastGeo = new THREE.BufferGeometry()
      coastGeo.setAttribute('position', new THREE.Float32BufferAttribute(coastPositions, 3))
      const coastMat = new THREE.LineBasicMaterial({
        color: 0x8884cc,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
      decorGroup.add(new THREE.LineSegments(coastGeo, coastMat))

      // === 2. 中国边界（低精度占位，转场后用高精度 GeoJSON 替换） ===
      const chinaIsos = new Set(['CHN', 'TWN'])
      const chinaFeatures = data.features.filter((f) =>
        chinaIsos.has(f.properties.ISO_A3 as string),
      )
      if (chinaFeatures.length > 0) {
        const chinaGrp = new THREE.Group()
        chinaGrp.name = 'chinaHighlight'
        const chinaPositions: number[] = []
        for (const cf of chinaFeatures) {
          chinaPositions.push(...extractCoastlinePositions(cf, chinaR))
        }
        const chinaGeo = new THREE.BufferGeometry()
        chinaGeo.setAttribute('position', new THREE.Float32BufferAttribute(chinaPositions, 3))
        const chinaMat = new THREE.LineBasicMaterial({
          color: 0x71a0f7,
          transparent: true,
          opacity: 1.0,
          depthWrite: false,
        })
        chinaGrp.add(new THREE.LineSegments(chinaGeo, chinaMat))
        const outerPositions: number[] = []
        for (const cf of chinaFeatures) {
          const polys2 =
            cf.geometry.type === 'MultiPolygon'
              ? (cf.geometry.coordinates as number[][][][])
              : [cf.geometry.coordinates as number[][][]]
          for (const poly of polys2) {
            const rng = poly[0]
            if (!rng) continue
            for (let j = 0; j < rng.length - 1; j++) {
              const a2 = latLonToVec3(rng[j][1], rng[j][0], chinaR + 0.008)
              const b2 = latLonToVec3(rng[j + 1][1], rng[j + 1][0], chinaR + 0.008)
              outerPositions.push(a2.x, a2.y, a2.z, b2.x, b2.y, b2.z)
            }
          }
        }
        const chinaGeo2 = new THREE.BufferGeometry()
        chinaGeo2.setAttribute('position', new THREE.Float32BufferAttribute(outerPositions, 3))
        const chinaMat2 = new THREE.LineBasicMaterial({
          color: 0x71a0f7,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        })
        chinaGrp.add(new THREE.LineSegments(chinaGeo2, chinaMat2))

        const fillR = CORE_RADIUS + 0.06
        const fillVerts: number[] = []
        const fillIndices: number[] = []
        for (const cf of chinaFeatures) {
          const { type: gType, coordinates: gCoords } = cf.geometry
          const polys: number[][][][] =
            gType === 'MultiPolygon' ? (gCoords as number[][][][]) : [gCoords as number[][][]]
          for (const poly of polys) {
            const ring = poly[0]
            if (!ring || ring.length < 4) continue
            const baseIdx = fillVerts.length / 3
            const shape2d: THREE.Vector2[] = []
            for (const coord of ring) {
              const v = latLonToVec3(coord[1], coord[0], fillR)
              fillVerts.push(v.x, v.y, v.z)
              shape2d.push(new THREE.Vector2(coord[0], coord[1]))
            }
            const tris = THREE.ShapeUtils.triangulateShape(shape2d, [])
            for (const tri of tris) {
              fillIndices.push(baseIdx + tri[0], baseIdx + tri[1], baseIdx + tri[2])
            }
          }
        }
        console.log('[ChinaFill] verts:', fillVerts.length / 3, 'indices:', fillIndices.length)
        if (fillVerts.length > 0) {
          const fillGeo = new THREE.BufferGeometry()
          fillGeo.setAttribute('position', new THREE.Float32BufferAttribute(fillVerts, 3))
          fillGeo.setIndex(fillIndices)
          fillGeo.computeVertexNormals()
          const fillMat = new THREE.MeshBasicMaterial({
            color: 0x71a0f7,
            transparent: true,
            opacity: 0.5,
            depthWrite: false,
            depthTest: false,
            side: THREE.DoubleSide,
          })
          const fillMesh = new THREE.Mesh(fillGeo, fillMat)
          fillMesh.name = 'chinaFill'
          fillMesh.renderOrder = 2
          chinaGrp.add(fillMesh)
        }
        chinaHighlightGroup = chinaGrp
        parentGroup.add(chinaGrp)
      }

      // === 3. 球面散点+曲线连接+流光 ===
      buildSurfaceNetwork(decorGroup, data)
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

  // 海洋底色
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

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

function createHeightMap(): THREE.CanvasTexture {
  const w = 2048
  const h = 1024
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, w, h)

  const toXY = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * w,
    ((90 - lat) / 180) * h,
  ]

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

  ctx.fillStyle = '#666666'
  for (const path of CONTINENT_PATHS) {
    drawSmoothPath(path)
    ctx.fill()
  }

  const mountains: { lon: number; lat: number; rw: number; rh: number; brightness: number }[] = [
    { lon: 86, lat: 28, rw: 80, rh: 30, brightness: 255 },
    { lon: 75, lat: 35, rw: 50, rh: 40, brightness: 230 },
    { lon: 100, lat: 33, rw: 60, rh: 25, brightness: 200 },
    { lon: -70, lat: -15, rw: 20, rh: 120, brightness: 240 },
    { lon: -110, lat: 45, rw: 25, rh: 80, brightness: 220 },
    { lon: 10, lat: 46, rw: 50, rh: 15, brightness: 200 },
    { lon: 44, lat: 42, rw: 30, rh: 20, brightness: 190 },
    { lon: 36, lat: -3, rw: 25, rh: 30, brightness: 180 },
    { lon: 60, lat: 55, rw: 15, rh: 70, brightness: 170 },
    { lon: 147, lat: -6, rw: 30, rh: 25, brightness: 180 },
  ]
  for (const m of mountains) {
    const [cx, cy] = toXY(m.lon, m.lat)
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(m.rw, m.rh))
    grad.addColorStop(0, `rgba(${m.brightness}, ${m.brightness}, ${m.brightness}, 1)`)
    grad.addColorStop(0.6, `rgba(${m.brightness}, ${m.brightness}, ${m.brightness}, 0.4)`)
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.ellipse(cx, cy, m.rw, m.rh, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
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

function createMockLogoDataUrl(label: string, isHub: boolean): string {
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
  return canvas.toDataURL()
}

/** 球面上两点间的抬升弧线（用于连线与流光） */
function createKgArcPoints(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3[] {
  const r = CORE_RADIUS + 0.06
  const p0 = a.clone().normalize().multiplyScalar(r)
  const p1 = b.clone().normalize().multiplyScalar(r)
  const mid = p0
    .clone()
    .add(p1)
    .normalize()
    .multiplyScalar(r + 0.25)
  const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1)
  return curve.getPoints(64)
}

function disposeKnowledgeGraph() {
  if (!kgGroup || !mainGroup) return
  kgGroup.traverse((obj) => {
    if (
      obj instanceof THREE.LineSegments ||
      obj instanceof THREE.Points ||
      obj instanceof LineSegments2 ||
      obj instanceof Line2
    ) {
      obj.geometry.dispose()
      const m = obj.material as THREE.Material | THREE.Material[]
      if (Array.isArray(m)) m.forEach((x) => x.dispose())
      else m.dispose()
    }
  })
  kgGroup.traverse((obj) => {
    if (obj instanceof CSS2DObject) {
      obj.element.remove()
    }
  })
  mainGroup.remove(kgGroup)
  kgGroup = null
  kgFlows = []
  kgFlowGeo = null
  kgFlowHeadGeo = null
  kgEdgeNodeMap = []
  kgNodeElements.clear()
}

function triggerKgNodeGlow(nodeId: string) {
  const el = kgNodeElements.get(nodeId)
  if (!el) return
  if (el.classList.contains('kg-node--glow')) return
  el.classList.add('kg-node--glow')

  const isHub = el.classList.contains('kg-node--hub')
  const logoEl = el.querySelector('.kg-node-logo') as HTMLElement | null
  if (logoEl) {
    const onEnd = () => {
      el.classList.remove('kg-node--glow')
      logoEl.removeEventListener('animationend', onEnd)
    }
    logoEl.addEventListener('animationend', onEnd)
  }

  if (isHub) {
    const ringEl = el.querySelector('.kg-node-ring') as HTMLElement | null
    if (ringEl) {
      ringEl.classList.remove('kg-node-ring--active')
      void ringEl.offsetWidth
      ringEl.classList.add('kg-node-ring--active')
    }
  }
}

function disposeChinaDetail() {
  if (!chinaDetailGroup || !mainGroup) return
  chinaDetailGroup.traverse((obj) => {
    if (obj instanceof THREE.LineSegments) {
      obj.geometry.dispose()
      ;(obj.material as THREE.Material).dispose()
    }
  })
  mainGroup.remove(chinaDetailGroup)
  chinaDetailGroup = null
}

function buildChinaDetailBorder() {
  if (!mainGroup || chinaDetailGroup) return
  fetch(CHINA_GEO_PATH)
    .then((res) => res.json())
    .then((data: { type: string; features: GeoJSONFeature[] }) => {
      const grp = new THREE.Group()
      grp.name = 'chinaDetail'
      const r = CORE_RADIUS + 0.018
      const layers = [
        { offset: 0, color: 0x6c69b6, opacity: 1.0 },
        { offset: 0.001, color: 0x7b78c8, opacity: 1.0 },
        { offset: 0.002, color: 0x8884cc, opacity: 1.0 },
        { offset: 0.002, color: 0x9995dd, opacity: 1.0 },
        { offset: 0.003, color: 0x6c69b6, opacity: 1.0 },
      ]
      for (const layer of layers) {
        const layerPositions: number[] = []
        for (const feature of data.features) {
          layerPositions.push(...extractCoastlinePositions(feature, r + layer.offset))
        }
        const layerGeo = new THREE.BufferGeometry()
        layerGeo.setAttribute('position', new THREE.Float32BufferAttribute(layerPositions, 3))
        const lineSeg = new THREE.LineSegments(
          layerGeo,
          new THREE.LineBasicMaterial({
            color: layer.color,
            transparent: true,
            opacity: layer.opacity,
            depthWrite: false,
            depthTest: false,
          }),
        )
        lineSeg.renderOrder = 3
        grp.add(lineSeg)
      }
      chinaDetailGroup = grp
      mainGroup.add(grp)
    })
    .catch((err) => console.warn('[MeshSphere] 中国精确 GeoJSON 加载失败:', err))
}

function buildKnowledgeGraph() {
  if (!mainGroup || kgGroup) return

  const nodePos = new Map<string, THREE.Vector3>()
  for (const n of KNOWLEDGE_GRAPH_NODES) {
    nodePos.set(n.id, latLonToVec3(n.lat, n.lon, CORE_RADIUS + 0.08))
  }

  const seen = new Set<string>()
  const arcEdges: THREE.Vector3[][] = []
  const edgeTypes: KgEdgeType[] = []
  kgEdgeNodeMap = []
  for (const e of KNOWLEDGE_GRAPH_EDGES) {
    const key = [e.from, e.to].sort().join('|')
    if (seen.has(key)) continue
    seen.add(key)
    const pa = nodePos.get(e.from)
    const pb = nodePos.get(e.to)
    if (!pa || !pb) continue
    arcEdges.push(createKgArcPoints(pa, pb))
    kgEdgeNodeMap.push({ from: e.from, to: e.to })
    edgeTypes.push(e.type || 'peer')
  }
  if (arcEdges.length === 0) return

  const group = new THREE.Group()
  group.name = 'knowledgeGraph'
  kgGroup = group

  const res = new THREE.Vector2(window.innerWidth, window.innerHeight)
  const colorMap: Record<
    KgEdgeType,
    { color: number; opacity: number; lw: number; order: number }
  > = {
    upstream: { color: 0xe0beff, opacity: 0.8, lw: 2, order: 4 },
    downstream: { color: 0x71a0f7, opacity: 0.8, lw: 2, order: 4 },
    peer: { color: 0x1e4ea4, opacity: 0.7, lw: 1.5, order: 3 },
  }

  for (let ei = 0; ei < arcEdges.length; ei++) {
    const arc = arcEdges[ei]
    const cfg = colorMap[edgeTypes[ei]]
    const pts: number[] = []
    for (const p of arc) pts.push(p.x, p.y, p.z)
    const geo = new LineGeometry()
    geo.setPositions(pts)
    const mat = new LineMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity,
      depthWrite: false,
      linewidth: cfg.lw,
      resolution: res,
    })
    const line = new Line2(geo, mat)
    line.renderOrder = cfg.order
    line.computeLineDistances()
    group.add(line)
  }

  const flowCount = Math.min(30, arcEdges.length)
  kgFlows = []
  const totalSegPts = flowCount * (SURFACE_TRAIL - 1) * 2
  const flowPositions = new Float32Array(totalSegPts * 3)
  const flowAlphas = new Float32Array(totalSegPts)
  const headPositions = new Float32Array(flowCount * 3)

  const edgeIndices = Array.from({ length: arcEdges.length }, (_, i) => i)
  for (let i = edgeIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[edgeIndices[i], edgeIndices[j]] = [edgeIndices[j], edgeIndices[i]]
  }

  for (let i = 0; i < flowCount; i++) {
    const edgeIdx = edgeIndices[i % edgeIndices.length]
    const t = Math.random()
    const speed = 0.006 + Math.random() * 0.008
    const direction: 1 | -1 = Math.random() > 0.5 ? 1 : -1
    kgFlows.push({ arcPts: arcEdges[edgeIdx], t, speed, direction, edgeMapIdx: edgeIdx })

    const hPos = getArcPosition(arcEdges[edgeIdx], t)
    headPositions[i * 3] = hPos.x
    headPositions[i * 3 + 1] = hPos.y
    headPositions[i * 3 + 2] = hPos.z

    for (let j = 0; j < SURFACE_TRAIL - 1; j++) {
      const t0 = Math.max(0, Math.min(1, t - j * 0.015))
      const t1 = Math.max(0, Math.min(1, t - (j + 1) * 0.015))
      const p0 = getArcPosition(arcEdges[edgeIdx], t0)
      const p1 = getArcPosition(arcEdges[edgeIdx], t1)
      const segIdx = (i * (SURFACE_TRAIL - 1) + j) * 2
      flowPositions[segIdx * 3] = p0.x
      flowPositions[segIdx * 3 + 1] = p0.y
      flowPositions[segIdx * 3 + 2] = p0.z
      flowPositions[(segIdx + 1) * 3] = p1.x
      flowPositions[(segIdx + 1) * 3 + 1] = p1.y
      flowPositions[(segIdx + 1) * 3 + 2] = p1.z
      flowAlphas[segIdx] = 1.0 - j / (SURFACE_TRAIL - 1)
      flowAlphas[segIdx + 1] = 1.0 - (j + 1) / (SURFACE_TRAIL - 1)
    }
  }

  kgFlowGeo = new THREE.BufferGeometry()
  kgFlowGeo.setAttribute('position', new THREE.Float32BufferAttribute(flowPositions, 3))
  kgFlowGeo.setAttribute('alpha', new THREE.Float32BufferAttribute(flowAlphas, 1))

  kgFlowHeadGeo = new THREE.BufferGeometry()
  kgFlowHeadGeo.setAttribute('position', new THREE.Float32BufferAttribute(headPositions, 3))
  const kgHeadMat = new THREE.ShaderMaterial({
    vertexShader: `
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = 12.0;
      }
    `,
    fragmentShader: `
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        vec3 col = vec3(1.0, 1.0, 1.0);
        gl_FragColor = vec4(col, glow * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.Points(kgFlowHeadGeo, kgHeadMat))

  const nodeRoleMap = new Map<string, 'upstream' | 'downstream'>()
  for (const e of KNOWLEDGE_GRAPH_EDGES) {
    if (e.type === 'upstream' || e.type === 'downstream') {
      const nodeId = e.type === 'upstream' ? e.from : e.to
      if (!nodeRoleMap.has(nodeId)) nodeRoleMap.set(nodeId, e.type)
    }
  }

  kgNodeElements.clear()
  KNOWLEDGE_GRAPH_NODES.forEach((n, idx) => {
    const wrap = document.createElement('div')
    const role = nodeRoleMap.get(n.id)
    const roleClass = role ? ` kg-node--${role}` : ''
    wrap.className = n.isHub ? 'kg-node kg-node--hub' : `kg-node${roleClass}`

    const logo = document.createElement('img')
    logo.className = 'kg-node-logo'
    logo.src = n.logoUrl || createMockLogoDataUrl(n.logoLabel, n.isHub)
    logo.alt = ''

    const nameEl = document.createElement('span')
    nameEl.className = 'kg-node-name'
    nameEl.textContent = n.company

    if (n.isHub) {
      const ring = document.createElement('div')
      ring.className = 'kg-node-ring'
      wrap.appendChild(ring)
    }
    wrap.appendChild(logo)
    wrap.appendChild(nameEl)
    kgNodeElements.set(n.id, wrap)

    wrap.style.cursor = 'pointer'
    wrap.addEventListener('click', (e) => {
      e.stopPropagation()
      emit('kgNodeClick', n)
    })

    const obj = new CSS2DObject(wrap)
    const pos = nodePos.get(n.id)
    if (pos) obj.position.copy(pos)
    group.add(obj)

    setTimeout(() => wrap.classList.add('kg-node--visible'), idx * 45)
  })

  mainGroup.add(group)
}

/**
 * 创建地球球体（仅球体本身 + 装饰亮点）
 */
function createEarthSphere(): THREE.Group {
  const group = new THREE.Group()
  const decor = new THREE.Group()
  decor.name = 'globeDecor'
  globeDecorGroup = decor

  // ===== 1. 地球球体：面纹理 + Fresnel 边缘光 + 陆地凸起 =====
  const earthTex = createEarthTexture()
  const heightTex = createHeightMap()
  const earthGeo = new THREE.SphereGeometry(CORE_RADIUS, 128, 128)
  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      earthMap: { value: earthTex },
      heightMap: { value: heightTex },
      displacementScale: { value: 0.05 },
      rimColor: { value: new THREE.Color(0x6c69b6) },
      rimPower: { value: 1.6 },
      rimIntensity: { value: 1.5 },
    },
    vertexShader: `
      uniform sampler2D heightMap;
      uniform float displacementScale;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        float h = texture2D(heightMap, uv).r;
        vec3 displaced = position + normal * h * displacementScale;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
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
  earthShaderMat = earthMat
  const earthMesh = new THREE.Mesh(earthGeo, earthMat)
  earthMesh.userData.globeEarth = true
  group.add(earthMesh)

  // ===== 1.5 外发光（BackSide 渲染，强烈青蓝光晕） =====
  const glowGeo = new THREE.SphereGeometry(CORE_RADIUS * 1.18, 64, 64)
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
        float facing = abs(dot(vNormal, vViewDir));
        float alpha = pow(facing, 1.2) * 0.8;
        gl_FragColor = vec4(glowColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.NormalBlending,
  })
  decor.add(new THREE.Mesh(glowGeo, glowMat))

  // ===== 1.6 二层外发光（更大范围，更柔和） =====
  const glowGeo2 = new THREE.SphereGeometry(CORE_RADIUS * 1.35, 64, 64)
  const glowMat2 = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0x4a4580) },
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
        float facing = abs(dot(vNormal, vViewDir));
        float alpha = pow(facing, 2.0) * 0.3;
        gl_FragColor = vec4(glowColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.NormalBlending,
  })
  decor.add(new THREE.Mesh(glowGeo2, glowMat2))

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
    opacity: 0.1,
    depthWrite: false,
  })
  decor.add(new THREE.LineSegments(gridGeo, gridMat))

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
  decor.add(new THREE.Points(dustGeometry, dustMat))

  // ===== 4. 国家边界线（从 GeoJSON 加载） =====
  buildCountryBorders(decor, group)

  group.add(decor)

  return group
}

function buildHoverCard() {
  if (!mainGroup) return
  const wrapper = document.createElement('div')
  wrapper.className = 'hover-card'

  const iconEl = document.createElement('div')
  iconEl.className = 'hover-card-icon'

  const nameEl = document.createElement('div')
  nameEl.className = 'hover-card-name'

  wrapper.appendChild(iconEl)
  wrapper.appendChild(nameEl)

  wrapper.addEventListener('click', (e) => {
    e.stopPropagation()
    startChinaTransition()
  })

  hoverCardDiv = wrapper
  hoverIconEl = iconEl
  hoverNameEl = nameEl

  const obj = new CSS2DObject(wrapper)
  obj.visible = false
  hoverCardObj = obj
  mainGroup.add(obj)
}

function onPointerMove(ev: MouseEvent) {
  if (sphereMode !== 'globe' || currentProgress > 0.3 || !nodePointsMesh || !renderer) {
    if (hoverCardObj && hoverCardObj.visible) {
      hoverCardObj.visible = false
      hoverCardDiv?.classList.remove('visible')
      activeHoverIdx = -1
    }
    setHoverActiveForParent(false)
    return
  }
  const rect = renderer.domElement.getBoundingClientRect()
  pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
  pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointerNdc, camera)
  raycaster.params.Points!.threshold = 0.15

  const hits = raycaster.intersectObject(nodePointsMesh, false)
  const chinaHit = hits.find((h) => h.index != null && nodeInChina[h.index!])
  if (chinaHit && chinaHit.index != null) {
    const idx = chinaHit.index
    if (idx === activeHoverIdx) return
    activeHoverIdx = idx
    const data = nodeCompanyData[idx]
    if (!data || !hoverCardObj || !hoverCardDiv || !hoverIconEl || !hoverNameEl) return
    hoverIconEl.style.background = data.iconBg
    hoverIconEl.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16">${data.iconSvg}</svg>`
    hoverNameEl.textContent = data.name
    const pos = nodePositions[idx]
    if (pos) {
      hoverCardObj.position.copy(pos)
    }
    hoverCardObj.visible = true
    hoverCardDiv.classList.add('visible')
    setHoverActiveForParent(true)
  } else {
    if (activeHoverIdx !== -1) {
      activeHoverIdx = -1
      if (hoverCardObj) hoverCardObj.visible = false
      hoverCardDiv?.classList.remove('visible')
      setHoverActiveForParent(false)
    }
  }
}

function startChinaTransition() {
  if (sphereMode !== 'globe') return
  savedGlobe = {
    camZ: camera.position.z,
    rotX: mainGroup.rotation.x,
    rotY: mainGroup.rotation.y,
    rotZ: mainGroup.rotation.z,
    posY: mainGroup.position.y,
    groupX: mainGroup.position.x,
  }
  camZStart = savedGlobe.camZ
  camZTarget = 4.6
  rotXStart = mainGroup.rotation.x
  rotXTarget = CHINA_VIEW_ROT_X
  rotYStart = mainGroup.rotation.y
  const rawDiff = CHINA_VIEW_ROT_Y - rotYStart
  const TWO_PI = Math.PI * 2
  rotYTarget = rotYStart + ((((rawDiff % TWO_PI) + TWO_PI + Math.PI) % TWO_PI) - Math.PI)
  rotZStart = mainGroup.rotation.z
  rotZTarget = CHINA_VIEW_ROT_Z
  posYStart = mainGroup.position.y
  posYTarget = -1.3
  transitionProgress = 0
  sphereMode = 'transitioning'
  emit('chinaTransition', true)
  if (globeDecorGroup) globeDecorGroup.visible = false
  if (chinaHighlightGroup) {
    chinaHighlightGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name === 'chinaFill') obj.visible = false
    })
  }
  if (earthShaderMat) earthShaderMat.uniforms.displacementScale.value = 0
  if (hoverCardObj) {
    hoverCardObj.visible = false
    hoverCardDiv?.classList.remove('visible')
    activeHoverIdx = -1
  }
  setHoverActiveForParent(false)
}

function startRevertTransition() {
  if (sphereMode !== 'china') return
  disposeKnowledgeGraph()
  disposeChinaDetail()
  if (earthShaderMat) earthShaderMat.uniforms.displacementScale.value = 0.05
  camZStart = camera.position.z
  camZTarget = savedGlobe.camZ
  rotXStart = mainGroup.rotation.x
  rotXTarget = savedGlobe.rotX
  rotYStart = mainGroup.rotation.y
  rotYTarget = savedGlobe.rotY
  rotZStart = mainGroup.rotation.z
  rotZTarget = savedGlobe.rotZ
  posYStart = mainGroup.position.y
  posYTarget = savedGlobe.posY
  transitionProgress = 0
  sphereMode = 'reverting'
  emit('chinaTransition', false)
  if (chinaHighlightGroup) {
    chinaHighlightGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name === 'chinaFill') obj.visible = true
    })
  }
}

function onPointerDown(ev: MouseEvent) {
  if (sphereMode !== 'china') return
  const target = ev.target as HTMLElement
  if (target.closest('.kg-node')) return
  startRevertTransition()
}

function onWheel(ev: WheelEvent) {
  if (sphereMode === 'china' && ev.deltaY > 0) {
    ev.preventDefault()
    startRevertTransition()
  }
}

function init() {
  if (!containerRef.value) return
  sphereMode = 'globe'
  transitionProgress = 0
  emit('chinaTransition', false)
  const container = containerRef.value
  const w = container.clientWidth
  const h = container.clientHeight

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100)
  camera.position.set(0, 0.5, 10)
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
  mainGroup.rotation.x = 0.1
  mainGroup.rotation.y = -4.15
  mainGroup.rotation.z = 0.25
  scene.add(mainGroup)

  buildHoverCard()
  renderer.domElement.addEventListener('pointermove', onPointerMove)
  container.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('wheel', onWheel, { passive: false })

  animate()
  window.addEventListener('resize', handleResize)
}

let animFrameCount = 0

function animate() {
  animationId = requestAnimationFrame(animate)
  animFrameCount++

  const TRANSITION_SPEED = 0.025

  if (sphereMode === 'transitioning') {
    transitionProgress = Math.min(1, transitionProgress + TRANSITION_SPEED)
    const e = easeInOutCubic(transitionProgress)
    camera.position.z = lerpNum(camZStart, camZTarget, e)
    mainGroup.rotation.x = lerpNum(rotXStart, rotXTarget, e)
    mainGroup.rotation.y = lerpNum(rotYStart, rotYTarget, e)
    mainGroup.rotation.z = lerpNum(rotZStart, rotZTarget, e)
    mainGroup.position.y = lerpNum(posYStart, posYTarget, e)
    mainGroup.position.x = lerpNum(savedGlobe.groupX, 0, e)
    if (transitionProgress >= 1) {
      sphereMode = 'china'
      if (chinaHighlightGroup) chinaHighlightGroup.visible = true
      buildChinaDetailBorder()
      buildKnowledgeGraph()
    }
  } else if (sphereMode === 'reverting') {
    transitionProgress = Math.min(1, transitionProgress + TRANSITION_SPEED)
    const e = easeInOutCubic(transitionProgress)
    camera.position.z = lerpNum(camZStart, camZTarget, e)
    mainGroup.rotation.x = lerpNum(rotXStart, rotXTarget, e)
    mainGroup.rotation.y = lerpNum(rotYStart, rotYTarget, e)
    mainGroup.rotation.z = lerpNum(rotZStart, rotZTarget, e)
    mainGroup.position.y = lerpNum(posYStart, posYTarget, e)
    const targetX = 2.5 * (1 - currentProgress)
    mainGroup.position.x = lerpNum(0, targetX, e)
    if (transitionProgress >= 1) {
      sphereMode = 'globe'
      if (globeDecorGroup) globeDecorGroup.visible = true
    }
  } else if (sphereMode === 'china') {
    if (kgFlowHeadGeo && kgFlows.length > 0) {
      const khPos = kgFlowHeadGeo.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < kgFlows.length; i++) {
        const kf = kgFlows[i]
        const dir = kf.direction ?? 1
        kf.t += kf.speed * dir
        if (kf.t >= 1) {
          kf.t = 1
          kf.direction = -1
          if (kf.edgeMapIdx != null) {
            const nodeId = kgEdgeNodeMap[kf.edgeMapIdx]?.to
            if (nodeId) triggerKgNodeGlow(nodeId)
          }
        } else if (kf.t <= 0) {
          kf.t = 0
          kf.direction = 1
          if (kf.edgeMapIdx != null) {
            const nodeId = kgEdgeNodeMap[kf.edgeMapIdx]?.from
            if (nodeId) triggerKgNodeGlow(nodeId)
          }
        }
        const hPos = getArcPosition(kf.arcPts, kf.t)
        khPos.setXYZ(i, hPos.x, hPos.y, hPos.z)
      }
      khPos.needsUpdate = true
    }
  } else {
    // globe 模式：正常旋转 + 偏移
    const offsetX = 2.5 * (1 - currentProgress)
    mainGroup.position.x = offsetX
    mainGroup.rotation.y += 0.002
  }

  // 星尘微漂浮（降频：隔帧更新）
  if (dustGeometry && animFrameCount % 2 === 0) {
    const dPos = dustGeometry.attributes.position as THREE.BufferAttribute
    const time = Date.now() * 0.001
    for (let i = 0; i < DUST_COUNT; i++) {
      dPos.setY(i, dPos.getY(i) + Math.sin(time + i) * 0.001)
    }
    dPos.needsUpdate = true
  }

  const p = currentProgress

  if ((p > 0.3 || sphereMode !== 'globe') && hoverCardObj && hoverCardObj.visible) {
    hoverCardObj.visible = false
    hoverCardDiv?.classList.remove('visible')
    activeHoverIdx = -1
    setHoverActiveForParent(false)
  }

  // 更新球面流光（china 模式下不可见，跳过）
  if (
    sphereMode === 'globe' &&
    globeDecorGroup?.visible &&
    surfaceFlowGeo &&
    surfaceFlowHeadGeo &&
    surfaceFlows.length > 0
  ) {
    const sfPos = surfaceFlowGeo.attributes.position as THREE.BufferAttribute
    const sfAlpha = surfaceFlowGeo.attributes.alpha as THREE.BufferAttribute
    const sfhPos = surfaceFlowHeadGeo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < surfaceFlows.length; i++) {
      const sf = surfaceFlows[i]
      sf.t += sf.speed
      if (sf.t >= 1) sf.t = 0
      const hPos = getArcPosition(sf.arcPts, sf.t)
      sfhPos.setXYZ(i, hPos.x, hPos.y, hPos.z)
      for (let j = 0; j < SURFACE_TRAIL - 1; j++) {
        const t0 = Math.max(0, Math.min(1, sf.t - j * 0.015))
        const t1 = Math.max(0, Math.min(1, sf.t - (j + 1) * 0.015))
        const p0 = getArcPosition(sf.arcPts, t0)
        const p1 = getArcPosition(sf.arcPts, t1)
        const segIdx = (i * (SURFACE_TRAIL - 1) + j) * 2
        sfPos.setXYZ(segIdx, p0.x, p0.y, p0.z)
        sfPos.setXYZ(segIdx + 1, p1.x, p1.y, p1.z)
        sfAlpha.setX(segIdx, (1.0 - j / (SURFACE_TRAIL - 1)) * (t0 > 0 ? 1 : 0))
        sfAlpha.setX(segIdx + 1, (1.0 - (j + 1) / (SURFACE_TRAIL - 1)) * (t1 > 0 ? 1 : 0))
      }
    }
    sfPos.needsUpdate = true
    sfAlpha.needsUpdate = true
    sfhPos.needsUpdate = true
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
  if (kgGroup) {
    kgGroup.traverse((obj) => {
      if (obj instanceof Line2 || obj instanceof LineSegments2) {
        ;(obj.material as LineMaterial).resolution.set(w, h)
      }
    })
  }
}

watch(
  () => props.scrollProgress,
  (val) => {
    currentProgress = val
  },
)

onMounted(() => init())

onUnmounted(() => {
  disposeKnowledgeGraph()
  disposeChinaDetail()
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('wheel', onWheel)
  renderer?.domElement.removeEventListener('pointermove', onPointerMove)
  containerRef.value?.removeEventListener('pointerdown', onPointerDown)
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
.hover-card {
  display: none;
  align-items: center;
  gap: 4px;
  padding: 8px 14px 8px 10px;
  border-radius: 57px;
  background: linear-gradient(135deg, rgba(0, 18, 88, 1) 1%, rgba(0, 172, 255, 1) 100%);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: inset 0 0 14px rgba(90, 254, 254, 1);
  white-space: nowrap;
  pointer-events: auto;
  cursor: pointer;
}

.hover-card.visible {
  display: flex;
}

.hover-card-icon {
  width: 22px;
  height: 22px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: inset 0 0 2px rgba(81, 72, 252, 0.5);
}

.hover-card-icon svg {
  display: block;
}

.hover-card-name {
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  font-weight: 500;
  color: #ebf6ff;
  white-space: nowrap;
  text-shadow: 0 5px 28px rgba(0, 0, 0, 1);
}

.kg-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  pointer-events: auto;
  opacity: 0;
  transform: scale(0.85);
  transition:
    opacity 0.45s ease,
    transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.kg-node--visible {
  opacity: 1;
  transform: scale(1);
}

.kg-node--hub .kg-node-logo {
  width: 76px;
  height: 76px;
  animation: kgGlowPulseHub 2.4s ease-in-out infinite;
  box-shadow:
    0 0 20px rgba(108, 105, 182, 0.9),
    0 0 40px rgba(44, 98, 230, 0.45);
}

.kg-node--upstream .kg-node-logo {
  width: 34px;
  height: 34px;
  opacity: 0.5;
}

.kg-node--downstream .kg-node-logo {
  width: 48px;
  height: 48px;
}

.kg-node-logo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
}

.kg-node-name {
  font-family: 'PingFang SC', sans-serif;
  font-size: 10px;
  font-weight: 500;
  color: #ebf6ff;
  max-width: 120px;
  text-align: center;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kg-node--glow .kg-node-logo {
  animation: kgGlowPulse 1.6s ease-in-out;
}

.kg-node--hub.kg-node--glow .kg-node-logo {
  animation: kgGlowPulseHub 1.6s ease-in-out;
}

.kg-node-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, calc(-50% - 10px));
  width: 76px;
  height: 76px;
  border-radius: 50%;
  border: 2.5px solid rgba(180, 210, 255, 0);
  pointer-events: none;
  z-index: -1;
  animation: kgRingExpand 2.4s ease-out infinite;
}

@keyframes kgRingExpand {
  0% {
    width: 76px;
    height: 76px;
    border-color: rgba(180, 210, 255, 0.7);
  }

  70% {
    width: 112px;
    height: 112px;
    border-color: rgba(180, 210, 255, 0);
  }

  100% {
    width: 112px;
    height: 112px;
    border-color: rgba(180, 210, 255, 0);
  }
}

@keyframes kgGlowPulse {
  0% {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
  }

  30% {
    box-shadow:
      0 0 8px rgba(113, 160, 247, 0.9),
      0 0 22px rgba(113, 160, 247, 0.6),
      0 0 40px rgba(113, 160, 247, 0.3);
  }

  70% {
    box-shadow:
      0 0 4px rgba(113, 160, 247, 0.5),
      0 0 14px rgba(113, 160, 247, 0.3);
  }

  100% {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
  }
}

@keyframes kgGlowPulseHub {
  0% {
    box-shadow:
      0 0 20px rgba(108, 105, 182, 0.9),
      0 0 40px rgba(44, 98, 230, 0.45);
  }

  30% {
    box-shadow:
      0 0 18px rgba(113, 160, 247, 1),
      0 0 40px rgba(113, 160, 247, 0.75),
      0 0 70px rgba(113, 160, 247, 0.4),
      0 0 100px rgba(113, 160, 247, 0.15);
  }

  70% {
    box-shadow:
      0 0 12px rgba(113, 160, 247, 0.7),
      0 0 30px rgba(113, 160, 247, 0.4),
      0 0 50px rgba(44, 98, 230, 0.2);
  }

  100% {
    box-shadow:
      0 0 20px rgba(108, 105, 182, 0.9),
      0 0 40px rgba(44, 98, 230, 0.45);
  }
}
</style>
