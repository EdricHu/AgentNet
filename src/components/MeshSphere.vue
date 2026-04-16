<template>
  <!-- Three.js 渲染容器：固定定位，覆盖整个视口 -->
  <div ref="containerRef" class="mesh-sphere-container"></div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, type PropType } from 'vue'
import * as THREE from 'three'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'

// 智能体数据类型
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
// 缓存当前滚动进度，在 animate 循环中读取
let currentProgress = 0
// CSS2DObject 列表，滚动时控制显隐
let agentLabels: CSS2DObject[] = []

/**
 * 斐波那契球面采样：在球面上均匀生成 count 个点
 */
function fibonacciSphere(count: number, radius: number): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  const goldenRatio = (1 + Math.sqrt(5)) / 2
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const radiusAtY = Math.sqrt(1 - y * y)
    const theta = (2 * Math.PI * i) / goldenRatio
    const x = Math.cos(theta) * radiusAtY
    const z = Math.sin(theta) * radiusAtY
    points.push(new THREE.Vector3(x * radius, y * radius, z * radius))
  }
  return points
}

/**
 * 根据 iconType 返回对应颜色
 */
function getIconBg(iconType: string): string {
  const bgMap: Record<string, string> = {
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
  return bgMap[iconType] || '#6030ff'
}

/**
 * 返回 iconType 对应的 SVG path 内容
 */
function getIconSvg(iconType: string): string {
  const svgs: Record<string, string> = {
    search: `<circle cx="11" cy="10" r="4" stroke="white" stroke-width="1.5" fill="none"/>
      <line x1="14" y1="13" x2="18" y2="17" stroke="white" stroke-width="1.5" stroke-linecap="round"/>`,
    chart: `<rect x="6" y="12" width="3" height="6" rx="1" fill="white" opacity="0.8"/>
      <rect x="10.5" y="8" width="3" height="10" rx="1" fill="white"/>
      <rect x="15" y="5" width="3" height="13" rx="1" fill="white" opacity="0.8"/>`,
    leaf: `<path d="M8 16C8 16 8 8 16 6C16 6 16 14 8 16Z" fill="white" opacity="0.9"/>
      <line x1="8" y1="16" x2="14" y2="8" stroke="rgba(0,100,0,0.3)" stroke-width="0.8"/>`,
    tag: `<path d="M7 6H13L18 12L13 18H7L12 12L7 6Z" fill="white" opacity="0.85"/>
      <circle cx="9" cy="9" r="1.5" fill="rgba(0,0,0,0.3)"/>`,
    money: `<circle cx="12" cy="12" r="6" stroke="white" stroke-width="1.2" fill="none"/>
      <text x="12" y="15" text-anchor="middle" fill="white" font-size="9" font-weight="bold">¥</text>`,
    'line-chart': `<polyline points="6,16 9,10 12,13 15,7 18,9" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="9" cy="10" r="1.2" fill="white"/><circle cx="15" cy="7" r="1.2" fill="white"/>`,
    truck: `<rect x="4" y="8" width="10" height="7" rx="1" fill="white" opacity="0.85"/>
      <path d="M14 10H17L19 13V15H14V10Z" fill="white" opacity="0.7"/>
      <circle cx="8" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)"/>
      <circle cx="16" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)"/>`,
    clipboard: `<rect x="6" y="5" width="12" height="14" rx="2" stroke="white" stroke-width="1.2" fill="none"/>
      <rect x="9" y="3" width="6" height="3" rx="1" fill="white" opacity="0.8"/>
      <line x1="9" y1="11" x2="15" y2="11" stroke="white" stroke-width="1" opacity="0.6"/>
      <line x1="9" y1="14" x2="13" y2="14" stroke="white" stroke-width="1" opacity="0.6"/>`,
    megaphone: `<path d="M6 9V15H9L15 18V6L9 9H6Z" fill="white" opacity="0.85"/>
      <path d="M17 9.5C18 10.5 18 13.5 17 14.5" stroke="white" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    bank: `<path d="M5 10L12 5L19 10H5Z" fill="white" opacity="0.85"/>
      <rect x="7" y="11" width="2" height="5" fill="white" opacity="0.7"/>
      <rect x="11" y="11" width="2" height="5" fill="white" opacity="0.7"/>
      <rect x="15" y="11" width="2" height="5" fill="white" opacity="0.7"/>
      <rect x="5" y="16" width="14" height="2" rx="0.5" fill="white" opacity="0.85"/>`,
  }
  return svgs[iconType] || ''
}

/**
 * 创建单个 AgentIcon 的 DOM 元素，用于 CSS2DObject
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

  return wrapper
}

/**
 * 创建核心球体（散点聚合）+ 网状连线结构
 */
function createSphereWithNetwork(): THREE.Group {
  const group = new THREE.Group()
  const coreRadius = 2.5
  const networkRadius = 3.8

  // ===== 1. 球体外层半透明壳 =====
  const shellGeo = new THREE.SphereGeometry(coreRadius, 64, 64)
  const shellMat = new THREE.ShaderMaterial({
    uniforms: {
      innerColor: { value: new THREE.Color(0x0a0525) },
      edgeColor: { value: new THREE.Color(0x6b5a9e) },
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 innerColor;
      uniform vec3 edgeColor;
      varying vec3 vNormal;
      void main() {
        float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.5);
        vec3 color = mix(innerColor, edgeColor, fresnel * 0.7);
        float alpha = 0.12 + fresnel * 0.4;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    side: THREE.FrontSide,
    depthWrite: false,
  })
  group.add(new THREE.Mesh(shellGeo, shellMat))

  // ===== 2. 球体内部散点 =====
  const scatterCount = 1500
  const scatterPositions = new Float32Array(scatterCount * 3)
  for (let i = 0; i < scatterCount; i++) {
    const isOuter = i > scatterCount * 0.6
    const maxR = isOuter ? coreRadius * 0.98 : coreRadius * 0.75
    const minR = isOuter ? coreRadius * 0.6 : 0
    const r = minR + (maxR - minR) * Math.cbrt(Math.random())
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    scatterPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    scatterPositions[i * 3 + 1] = r * Math.cos(phi)
    scatterPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  const scatterGeo = new THREE.BufferGeometry()
  scatterGeo.setAttribute('position', new THREE.BufferAttribute(scatterPositions, 3))
  const scatterMat = new THREE.PointsMaterial({
    color: 0xc8b8ff,
    size: 0.04,
    transparent: true,
    opacity: 0.75,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  group.add(new THREE.Points(scatterGeo, scatterMat))

  // ===== 3. 球体表面亮点 =====
  const surfaceCount = 400
  const surfacePositions = new Float32Array(surfaceCount * 3)
  for (let i = 0; i < surfaceCount; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const r = coreRadius * (0.9 + Math.random() * 0.1)
    surfacePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    surfacePositions[i * 3 + 1] = r * Math.cos(phi)
    surfacePositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  const surfaceGeo = new THREE.BufferGeometry()
  surfaceGeo.setAttribute('position', new THREE.BufferAttribute(surfacePositions, 3))
  const surfaceMat = new THREE.PointsMaterial({
    color: 0xf0e0ff,
    size: 0.055,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  group.add(new THREE.Points(surfaceGeo, surfaceMat))

  // ===== 4. 网状结构：节点 + 连线 =====
  const nodeCount = 80
  const nodes = fibonacciSphere(nodeCount, networkRadius)
  const connectionThreshold = 3.0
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
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x8a6fff,
    transparent: true,
    opacity: 0.25,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.LineSegments(lineGeo, lineMat))

  // ===== 5. 网状节点圆点 =====
  const dotPositions = new Float32Array(nodes.length * 3)
  for (let i = 0; i < nodes.length; i++) {
    dotPositions[i * 3] = nodes[i].x
    dotPositions[i * 3 + 1] = nodes[i].y
    dotPositions[i * 3 + 2] = nodes[i].z
  }
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3))
  const dotMat = new THREE.PointsMaterial({
    color: 0xc4a8ff,
    size: 0.07,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.Points(dotGeo, dotMat))

  // ===== 6. 装饰亮点 =====
  const brightDotCount = 20
  const brightPositions = new Float32Array(brightDotCount * 3)
  for (let i = 0; i < brightDotCount; i++) {
    const r = networkRadius * (0.85 + Math.random() * 0.25)
    const theta = Math.random() * Math.PI * 2
    const phi = Math.random() * Math.PI
    brightPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    brightPositions[i * 3 + 1] = r * Math.cos(phi)
    brightPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  const brightGeo = new THREE.BufferGeometry()
  brightGeo.setAttribute('position', new THREE.BufferAttribute(brightPositions, 3))
  const brightMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.12,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  })
  group.add(new THREE.Points(brightGeo, brightMat))

  return group
}

/**
 * 将 AgentIcon 数据作为 CSS2DObject 挂载到网状节点上
 */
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

/**
 * 初始化 Three.js 场景 + CSS2DRenderer
 */
function init() {
  if (!containerRef.value) return
  const container = containerRef.value
  const width = container.clientWidth
  const height = container.clientHeight

  scene = new THREE.Scene()

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
  camera.position.set(0, 0.2, 10)
  camera.lookAt(0, 0, 0)

  // WebGL 渲染器
  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  // CSS2D 渲染器（叠加在 WebGL 之上，渲染 DOM 元素）
  labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(width, height)
  labelRenderer.domElement.style.position = 'absolute'
  labelRenderer.domElement.style.top = '0'
  labelRenderer.domElement.style.left = '0'
  labelRenderer.domElement.style.pointerEvents = 'none'
  container.appendChild(labelRenderer.domElement)

  // 创建球体+网状结构
  mainGroup = createSphereWithNetwork()
  mainGroup.rotation.x = 0.15
  mainGroup.rotation.z = -0.05
  scene.add(mainGroup)

  // 将 AgentIcon 挂载到网状节点上
  if (props.agents.length > 0) {
    attachAgentLabels(props.agents, 3.8)
  }

  animate()
  window.addEventListener('resize', handleResize)
}

/**
 * 渲染循环：匀速旋转 + 根据 scrollProgress 调整缩放/透明度/位移
 */
function animate() {
  animationId = requestAnimationFrame(animate)

  // 匀速旋转
  mainGroup.rotation.y += 0.0006

  const p = currentProgress

  // 控制 CSS2D AgentIcon 的可交互性和透明度
  const labelDom = labelRenderer?.domElement
  if (labelDom) {
    // 超过 30% 滚动进度时禁用交互并淡出
    if (p > 0.3) {
      labelDom.style.opacity = String(Math.max(0, 1 - (p - 0.3) / 0.3))
      labelDom.style.pointerEvents = 'none'
    } else {
      labelDom.style.opacity = '1'
      // 首屏时允许交互
      labelDom.style.pointerEvents = 'auto'
    }
  }

  renderer.render(scene, camera)
  labelRenderer.render(scene, camera)
}

function handleResize() {
  if (!containerRef.value) return
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  labelRenderer.setSize(width, height)
}

// 监听 scrollProgress 变化，更新缓存值
watch(
  () => props.scrollProgress,
  (val) => {
    currentProgress = val
  },
)

onMounted(() => init())

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
  if (renderer) {
    renderer.dispose()
    renderer.domElement.remove()
  }
  if (labelRenderer) {
    labelRenderer.domElement.remove()
  }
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
/* CSS2DRenderer 渲染的 DOM 元素样式（非 scoped，因为 DOM 由 JS 创建） */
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

/* hover 展开：圆形 → 胶囊形，显示名称 */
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
</style>
