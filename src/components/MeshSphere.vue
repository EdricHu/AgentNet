<template>
  <div ref="containerRef" class="mesh-sphere-container"></div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, type PropType } from 'vue'
import * as THREE from 'three'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'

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

const containerRef = ref<HTMLDivElement>()

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let labelRenderer: CSS2DRenderer
let animationId: number
let mainGroup: THREE.Group
let currentProgress = 0
let agentLabels: CSS2DObject[] = []

// 拖拽旋转相关状态
let isDragging = false
let prevMouseX = 0
let prevMouseY = 0
let dragVelocityX = 0
let dragVelocityY = 0

// ==================== 大洲轮廓数据 ====================

const CONTINENT_PATHS: [number, number][][] = [
  [
    [-130, 55],
    [-125, 50],
    [-124, 45],
    [-120, 38],
    [-118, 34],
    [-115, 32],
    [-110, 30],
    [-105, 25],
    [-97, 19],
    [-92, 17],
    [-87, 16],
    [-82, 10],
    [-80, 8],
    [-83, 10],
    [-87, 15],
    [-90, 20],
    [-95, 25],
    [-97, 30],
    [-95, 35],
    [-90, 40],
    [-85, 42],
    [-80, 40],
    [-75, 42],
    [-70, 43],
    [-67, 45],
    [-65, 47],
    [-60, 48],
    [-55, 50],
    [-53, 52],
    [-56, 55],
    [-62, 58],
    [-70, 60],
    [-78, 63],
    [-85, 65],
    [-95, 68],
    [-105, 71],
    [-115, 72],
    [-125, 70],
    [-135, 68],
    [-145, 64],
    [-155, 60],
    [-160, 58],
    [-165, 60],
    [-168, 63],
    [-170, 66],
    [-165, 70],
    [-155, 72],
    [-145, 70],
    [-130, 55],
  ],
  [
    [-55, 60],
    [-50, 62],
    [-45, 65],
    [-40, 70],
    [-35, 74],
    [-25, 78],
    [-20, 80],
    [-18, 82],
    [-25, 83],
    [-35, 83],
    [-45, 82],
    [-52, 78],
    [-55, 72],
    [-53, 66],
    [-55, 60],
  ],
  [
    [-80, 10],
    [-77, 8],
    [-75, 5],
    [-70, 5],
    [-65, 2],
    [-55, 3],
    [-50, 0],
    [-48, -3],
    [-44, -8],
    [-40, -14],
    [-38, -18],
    [-40, -22],
    [-45, -24],
    [-48, -28],
    [-52, -32],
    [-57, -36],
    [-62, -40],
    [-66, -45],
    [-70, -48],
    [-73, -52],
    [-75, -53],
    [-72, -55],
    [-68, -52],
    [-65, -47],
    [-60, -42],
    [-55, -35],
    [-50, -28],
    [-47, -22],
    [-43, -15],
    [-40, -10],
    [-36, -5],
    [-35, -2],
    [-38, 0],
    [-42, 2],
    [-48, 4],
    [-55, 7],
    [-62, 10],
    [-68, 12],
    [-75, 11],
    [-80, 10],
  ],
  [
    [-17, 15],
    [-16, 20],
    [-14, 25],
    [-10, 30],
    [-5, 35],
    [-2, 36],
    [3, 37],
    [10, 37],
    [15, 36],
    [20, 33],
    [25, 32],
    [30, 30],
    [33, 27],
    [36, 22],
    [40, 16],
    [43, 12],
    [48, 10],
    [50, 8],
    [44, 2],
    [42, 0],
    [40, -3],
    [38, -8],
    [36, -14],
    [33, -20],
    [30, -26],
    [28, -30],
    [26, -33],
    [24, -34],
    [20, -32],
    [17, -28],
    [14, -22],
    [12, -16],
    [10, -8],
    [9, -2],
    [7, 2],
    [5, 5],
    [0, 5],
    [-5, 5],
    [-10, 6],
    [-15, 10],
    [-17, 15],
  ],
  [
    [-10, 36],
    [-8, 38],
    [-5, 40],
    [-2, 42],
    [0, 43],
    [2, 44],
    [-1, 47],
    [0, 50],
    [3, 49],
    [6, 47],
    [8, 46],
    [10, 46],
    [13, 48],
    [15, 50],
    [18, 53],
    [20, 55],
    [23, 57],
    [26, 60],
    [28, 62],
    [30, 64],
    [33, 68],
    [30, 70],
    [25, 71],
    [18, 68],
    [12, 65],
    [8, 62],
    [5, 60],
    [0, 58],
    [-5, 56],
    [-8, 52],
    [-10, 48],
    [-10, 42],
    [-10, 36],
  ],
  [
    [26, 42],
    [30, 40],
    [35, 38],
    [38, 35],
    [42, 30],
    [45, 25],
    [48, 20],
    [52, 16],
    [56, 12],
    [60, 10],
    [65, 8],
    [68, 10],
    [72, 15],
    [76, 18],
    [80, 22],
    [83, 23],
    [86, 22],
    [90, 20],
    [95, 16],
    [100, 12],
    [103, 8],
    [106, 2],
    [108, -2],
    [110, -5],
    [115, -8],
    [118, -5],
    [120, 0],
    [122, 5],
    [125, 10],
    [128, 18],
    [130, 25],
    [132, 32],
    [135, 36],
    [138, 38],
    [140, 40],
    [142, 43],
    [145, 46],
    [143, 50],
    [140, 52],
    [135, 54],
    [130, 55],
    [122, 56],
    [115, 55],
    [108, 53],
    [100, 52],
    [90, 50],
    [80, 52],
    [70, 56],
    [60, 60],
    [55, 62],
    [48, 65],
    [42, 68],
    [38, 70],
    [35, 68],
    [30, 65],
    [28, 60],
    [26, 55],
    [25, 50],
    [26, 45],
    [26, 42],
  ],
  [
    [113, -12],
    [115, -16],
    [117, -20],
    [118, -24],
    [120, -28],
    [124, -32],
    [128, -34],
    [133, -35],
    [138, -37],
    [142, -38],
    [146, -38],
    [149, -36],
    [152, -33],
    [153, -28],
    [153, -24],
    [151, -18],
    [148, -14],
    [146, -12],
    [142, -11],
    [138, -12],
    [132, -14],
    [128, -14],
    [124, -12],
    [118, -13],
    [113, -12],
  ],
  [
    [130, 31],
    [131, 33],
    [132, 34],
    [134, 35],
    [136, 36],
    [140, 38],
    [141, 40],
    [142, 43],
    [145, 45],
    [143, 44],
    [140, 42],
    [138, 38],
    [136, 35],
    [133, 33],
    [130, 31],
  ],
  [
    [-6, 50],
    [-5, 52],
    [-3, 54],
    [-2, 56],
    [-4, 58],
    [-3, 58],
    [0, 56],
    [2, 53],
    [0, 51],
    [-2, 50],
    [-6, 50],
  ],
  [
    [44, -12],
    [48, -14],
    [50, -18],
    [50, -22],
    [48, -25],
    [44, -24],
    [43, -20],
    [43, -16],
    [44, -12],
  ],
  [
    [96, 5],
    [98, 3],
    [100, 0],
    [105, -5],
    [108, -7],
    [115, -8],
    [120, -8],
    [125, -5],
    [128, -3],
    [130, -2],
    [135, -4],
    [140, -5],
    [142, -8],
    [140, -6],
    [135, -2],
    [130, 0],
    [125, -2],
    [120, -5],
    [115, -7],
    [108, -5],
    [103, -2],
    [100, 2],
    [96, 5],
  ],
]

/**
 * 生成地球纹理（Canvas → THREE.CanvasTexture）
 * 陆地为亮色面，海洋为暗色面
 */
function createEarthTexture(): THREE.CanvasTexture {
  const w = 1024
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // 海洋底色：暗灰色
  ctx.fillStyle = '#0e0e12'
  ctx.fillRect(0, 0, w, h)

  // 陆地填充：略亮的灰色
  ctx.fillStyle = 'rgba(160, 160, 175, 0.30)'
  for (const path of CONTINENT_PATHS) {
    ctx.beginPath()
    const x0 = ((path[0][0] + 180) / 360) * w
    const y0 = ((90 - path[0][1]) / 180) * h
    ctx.moveTo(x0, y0)
    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(((path[i][0] + 180) / 360) * w, ((90 - path[i][1]) / 180) * h)
    }
    ctx.closePath()
    ctx.fill()
  }

  // 陆地边缘描边
  ctx.strokeStyle = 'rgba(180, 180, 200, 0.35)'
  ctx.lineWidth = 1.5
  for (const path of CONTINENT_PATHS) {
    ctx.beginPath()
    ctx.moveTo(((path[0][0] + 180) / 360) * w, ((90 - path[0][1]) / 180) * h)
    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(((path[i][0] + 180) / 360) * w, ((90 - path[i][1]) / 180) * h)
    }
    ctx.closePath()
    ctx.stroke()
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
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:60%;height:60%;">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="${bg}"/>
        ${getIconSvg(agent.iconType)}
      </svg>
      <span class="css2d-agent-name">${agent.name}</span>
    </div>
  `

  wrapper.addEventListener('mouseenter', () => wrapper.classList.add('expanded'))
  wrapper.addEventListener('mouseleave', () => wrapper.classList.remove('expanded'))
  wrapper.addEventListener('click', () => {
    console.log(`[AgentClick] id=${agent.id}, name=${agent.name}, iconType=${agent.iconType}`)
  })

  return wrapper
}

/**
 * 创建地球球体（面纹理 + 边缘光晕 + 稀疏白色网线）
 */
function createEarthSphere(): THREE.Group {
  const group = new THREE.Group()
  const coreRadius = 2.5
  const networkRadius = 3.8

  // ===== 1. 地球球体：面纹理 + Fresnel 边缘光 =====
  const earthTex = createEarthTexture()
  const earthGeo = new THREE.SphereGeometry(coreRadius, 64, 64)
  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      earthMap: { value: earthTex },
      rimColor: { value: new THREE.Color(0x8888aa) },
      rimPower: { value: 2.5 },
      rimIntensity: { value: 0.6 },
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
        // 球体整体半透明，确保外层框线可见
        float baseAlpha = 0.85;
        float alpha = baseAlpha + rim * 0.15;
        gl_FragColor = vec4(finalColor, min(alpha, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  })
  group.add(new THREE.Mesh(earthGeo, earthMat))

  // ===== 2. 稀疏白色网线（根据深度调透明度） =====
  const nodeCount = 45
  const nodes = fibonacciSphere(nodeCount, networkRadius)
  const connectionThreshold = 3.6
  const linePositions: number[] = []

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].distanceTo(nodes[j]) < connectionThreshold) {
        linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z)
        linePositions.push(nodes[j].x, nodes[j].y, nodes[j].z)
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))

  // 自定义 ShaderMaterial：白色线条，背面自动变透明
  const lineMat = new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      varying float vDepth;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        // 归一化 Z 深度：面向相机的为正值（更不透明），背向的为负值（更透明）
        vDepth = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying float vDepth;
      void main() {
        // vDepth 越大表示离相机越远 → 越透明
        // 映射范围：近处 ~6 对应 alpha 0.5，远处 ~14 对应 alpha 0.03
        float alpha = smoothstep(14.0, 6.0, vDepth) * 0.5;
        alpha = max(alpha, 0.03);
        gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.LineSegments(lineGeo, lineMat))

  // ===== 3. 网状节点小圆点（同样深度调透明度） =====
  const dotPositions = new Float32Array(nodes.length * 3)
  for (let i = 0; i < nodes.length; i++) {
    dotPositions[i * 3] = nodes[i].x
    dotPositions[i * 3 + 1] = nodes[i].y
    dotPositions[i * 3 + 2] = nodes[i].z
  }
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3))
  const dotMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.06,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  group.add(new THREE.Points(dotGeo, dotMat))

  // ===== 4. 装饰亮点 =====
  const brightCount = 15
  const brightPos = new Float32Array(brightCount * 3)
  for (let i = 0; i < brightCount; i++) {
    const r = networkRadius * (0.9 + Math.random() * 0.2)
    const th = Math.random() * Math.PI * 2
    const ph = Math.random() * Math.PI
    brightPos[i * 3] = r * Math.sin(ph) * Math.cos(th)
    brightPos[i * 3 + 1] = r * Math.cos(ph)
    brightPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th)
  }
  const brightGeo = new THREE.BufferGeometry()
  brightGeo.setAttribute('position', new THREE.BufferAttribute(brightPos, 3))
  const brightMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.1,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.Points(brightGeo, brightMat))

  return group
}

function attachAgentLabels(agents: AgentData[], networkRadius: number) {
  const agentNodes = fibonacciSphere(agents.length, networkRadius)
  agentLabels = []
  agents.forEach((agent, i) => {
    const dom = createAgentDom(agent)
    const label = new CSS2DObject(dom)
    label.position.copy(agentNodes[i])
    mainGroup.add(label)
    agentLabels.push(label)
  })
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
  mainGroup.rotation.x = 0.15
  mainGroup.rotation.z = -0.05
  scene.add(mainGroup)

  if (props.agents.length > 0) {
    attachAgentLabels(props.agents, 3.8)
  }

  // 拖拽事件绑定到 window，因为上层 HeroSection 等 DOM 会遮挡 container
  window.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)

  animate()
  window.addEventListener('resize', handleResize)
}

function onMouseDown(e: MouseEvent) {
  if (currentProgress > 0.3) return
  // 点击在 agent 按钮上时不启动拖拽
  const target = e.target as HTMLElement
  if (target.closest?.('.css2d-agent')) return
  isDragging = true
  prevMouseX = e.clientX
  prevMouseY = e.clientY
  dragVelocityX = 0
  dragVelocityY = 0
}

function onMouseMove(e: MouseEvent) {
  if (!isDragging) return
  const dx = e.clientX - prevMouseX
  const dy = e.clientY - prevMouseY
  dragVelocityX = dx * 0.005
  dragVelocityY = dy * 0.005
  mainGroup.rotation.y += dragVelocityX
  mainGroup.rotation.x += dragVelocityY
  prevMouseX = e.clientX
  prevMouseY = e.clientY
}

function onMouseUp() {
  isDragging = false
}

function animate() {
  animationId = requestAnimationFrame(animate)

  if (!isDragging) {
    // 自动旋转 + 惯性衰减
    dragVelocityX *= 0.95
    dragVelocityY *= 0.95
    mainGroup.rotation.y += 0.0003 + dragVelocityX
    mainGroup.rotation.x += dragVelocityY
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
      attachAgentLabels(newAgents, 3.8)
    }
  },
)

onMounted(() => init())

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousedown', onMouseDown)
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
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
    rgba(21, 255, 169, 1) 0%,
    rgba(76, 246, 255, 1) 14%,
    rgba(131, 234, 255, 1) 45%,
    rgba(195, 90, 255, 1) 78%,
    rgba(198, 43, 255, 1) 100%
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
  background: linear-gradient(135deg, rgba(24, 15, 78, 1) 1%, rgba(33, 15, 96, 1) 100%);
  box-shadow: inset 0 0 18px rgba(255, 255, 255, 0.8);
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
  color: #ead9fe;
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
  min-width: 140px;
  padding: 0 16px;
}

.css2d-agent.expanded .css2d-agent-name {
  max-width: 120px;
  opacity: 1;
  margin-left: 6px;
}

/* 滚出首屏后禁用所有 agent 的鼠标交互 */
.agents-disabled .css2d-agent {
  pointer-events: none;
}
</style>
