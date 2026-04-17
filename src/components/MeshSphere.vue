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

// 流光粒子相关（每个流光由多个拖尾点组成）
const FLOW_COUNT = 10
const TRAIL_LEN = 8

interface FlowParticle {
  edgeIdx: number
  t: number
  speed: number
}
let flowParticles: FlowParticle[] = []
let flowGeometry: THREE.BufferGeometry
let flowEdges: { from: THREE.Vector3; to: THREE.Vector3 }[] = []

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

  // 海洋底色：暗灰色
  ctx.fillStyle = '#0e0e12'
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

  // 陆地填充：略亮的灰色 + 平滑曲线
  ctx.fillStyle = 'rgba(160, 160, 175, 0.30)'
  for (const path of CONTINENT_PATHS) {
    drawSmoothPath(path)
    ctx.fill()
  }

  // 陆地边缘描边
  ctx.strokeStyle = 'rgba(180, 180, 200, 0.35)'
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
    // 海洋底色 #0e0e12 → R:14, G:14, B:18，陆地区域会更亮
    if (r > 20 || g > 20 || b > 25) {
      const dotSize = seededRandom(i * 11 + 5) * 1.5 + 0.3
      const alpha = seededRandom(i * 17 + 7) * 0.4 + 0.15
      ctx.fillStyle = `rgba(200, 200, 220, ${alpha})`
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
  const nodeCount = 30
  const nodes = fibonacciSphere(nodeCount, networkRadius)
  const connectionThreshold = 3.2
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
        // 前面线条保持透明度 0.4，后面逐渐降至 0.03
        float alpha = smoothstep(14.0, 6.0, vDepth) * 0.4;
        alpha = max(alpha, 0.03);
        gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.LineSegments(lineGeo, lineMat))

  // ===== 2.5 流光线段（沿网线随机流动，带拖尾效果） =====
  flowEdges = []
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].distanceTo(nodes[j]) < connectionThreshold) {
        flowEdges.push({ from: nodes[i].clone(), to: nodes[j].clone() })
      }
    }
  }

  const totalFlowPts = FLOW_COUNT * TRAIL_LEN
  flowParticles = []
  const flowPositions = new Float32Array(totalFlowPts * 3)
  const flowAlphas = new Float32Array(totalFlowPts)

  for (let i = 0; i < FLOW_COUNT; i++) {
    const edgeIdx = Math.floor(Math.random() * flowEdges.length)
    const t = Math.random()
    const speed = 0.004 + Math.random() * 0.005
    flowParticles.push({ edgeIdx, t, speed })
    const edge = flowEdges[edgeIdx]
    for (let j = 0; j < TRAIL_LEN; j++) {
      const trailT = Math.max(0, t - j * 0.03)
      const idx = i * TRAIL_LEN + j
      flowPositions[idx * 3] = edge.from.x + (edge.to.x - edge.from.x) * trailT
      flowPositions[idx * 3 + 1] = edge.from.y + (edge.to.y - edge.from.y) * trailT
      flowPositions[idx * 3 + 2] = edge.from.z + (edge.to.z - edge.from.z) * trailT
      // 拖尾点透明度递减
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
        gl_PointSize = mix(2.0, 5.0, alpha);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(0.53, 0.8, 1.0, vAlpha * glow * 0.9);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.Points(flowGeometry, flowMat))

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

// 自动展开的 agent 索引（均匀分布，让球体上总有几个展开的标签）
const AUTO_EXPAND_INDICES = new Set([0, 4, 9, 15, 22])

function attachAgentLabels(agents: AgentData[], networkRadius: number) {
  const agentNodes = fibonacciSphere(agents.length, networkRadius)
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
    attachAgentLabels(props.agents, 3.8)
  }

  animate()
  window.addEventListener('resize', handleResize)
}

function animate() {
  animationId = requestAnimationFrame(animate)

  // 自动匀速旋转
  mainGroup.rotation.y += 0.0003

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

  // 更新流光线段位置（头部 + 拖尾）
  if (flowGeometry && flowParticles.length > 0) {
    const posArr = flowGeometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < flowParticles.length; i++) {
      const fp = flowParticles[i]
      fp.t += fp.speed
      if (fp.t >= 1) {
        fp.t = 0
        fp.edgeIdx = Math.floor(Math.random() * flowEdges.length)
      }
      const edge = flowEdges[fp.edgeIdx]
      for (let j = 0; j < TRAIL_LEN; j++) {
        const trailT = Math.max(0, Math.min(1, fp.t - j * 0.03))
        const idx = i * TRAIL_LEN + j
        posArr.setXYZ(
          idx,
          edge.from.x + (edge.to.x - edge.from.x) * trailT,
          edge.from.y + (edge.to.y - edge.from.y) * trailT,
          edge.from.z + (edge.to.z - edge.from.z) * trailT,
        )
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
      attachAgentLabels(newAgents, 3.8)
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
