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

const emit = defineEmits<{
  (e: 'agent-click', agentId: string): void
}>()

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

// prettier-ignore
const CONTINENT_PATHS: [number, number][][] = [
  // 北美洲
  [[-168,72],[-162,70],[-158,68],[-153,65],[-148,63],[-143,61],[-140,60],[-138,59],[-135,58],[-132,57],[-130,56],[-128,54],[-126,52],[-125,50],[-124,48],[-123,46],[-122,44],[-121,42],[-120,40],[-119,38],[-118,36],[-117,34],[-116,33],[-115,32],[-113,31],[-111,30],[-109,29],[-107,28],[-105,27],[-103,26],[-101,25],[-99,23],[-97,20],[-96,19],[-94,18],[-92,17],[-90,16],[-88,15],[-86,14],[-84,12],[-82,10],[-81,9],[-80,8],[-79,9],[-80,10],[-81,12],[-83,14],[-85,16],[-87,18],[-88,20],[-90,22],[-92,24],[-94,26],[-95,28],[-96,30],[-96,32],[-95,34],[-94,36],[-93,38],[-91,40],[-89,41],[-87,42],[-85,43],[-83,42],[-81,41],[-79,40],[-77,41],[-75,42],[-73,43],[-71,44],[-69,45],[-67,46],[-65,47],[-63,48],[-61,49],[-59,50],[-57,51],[-55,52],[-54,53],[-53,55],[-54,56],[-56,57],[-58,58],[-60,59],[-63,60],[-66,61],[-69,62],[-72,63],[-76,64],[-80,65],[-84,66],[-88,67],[-92,68],[-96,69],[-100,70],[-105,71],[-110,72],[-115,73],[-120,73],[-125,72],[-130,71],[-135,70],[-140,68],[-145,66],[-150,64],[-155,62],[-160,61],[-163,62],[-165,64],[-167,66],[-168,68],[-168,70],[-168,72]],
  // 格陵兰
  [[-55,60],[-52,61],[-50,62],[-48,63],[-46,65],[-44,67],[-42,69],[-40,71],[-38,73],[-36,75],[-33,77],[-30,79],[-26,80],[-22,81],[-20,82],[-19,83],[-22,83],[-26,83],[-30,83],[-34,83],[-38,82],[-42,81],[-46,80],[-50,78],[-53,76],[-55,73],[-55,70],[-54,67],[-53,64],[-54,62],[-55,60]],
  // 南美洲
  [[-80,10],[-79,9],[-78,8],[-77,7],[-76,6],[-75,5],[-73,4],[-71,4],[-69,3],[-67,2],[-65,2],[-62,2],[-59,2],[-56,3],[-53,2],[-51,1],[-50,0],[-49,-1],[-48,-3],[-47,-5],[-46,-7],[-45,-9],[-44,-11],[-43,-13],[-42,-15],[-41,-17],[-40,-19],[-40,-21],[-41,-23],[-43,-24],[-45,-25],[-47,-27],[-49,-29],[-51,-31],[-53,-33],[-55,-35],[-57,-37],[-59,-38],[-61,-40],[-63,-42],[-65,-44],[-67,-46],[-69,-48],[-71,-50],[-73,-52],[-74,-53],[-73,-54],[-71,-54],[-69,-53],[-67,-51],[-65,-49],[-63,-47],[-61,-44],[-59,-42],[-57,-39],[-55,-36],[-53,-33],[-51,-30],[-49,-27],[-48,-24],[-46,-21],[-45,-18],[-43,-15],[-42,-12],[-41,-10],[-40,-8],[-39,-6],[-38,-4],[-37,-2],[-36,-1],[-37,0],[-38,1],[-40,2],[-43,3],[-46,4],[-49,5],[-52,6],[-55,7],[-58,8],[-61,9],[-64,10],[-67,11],[-70,12],[-73,11],[-76,10],[-78,10],[-80,10]],
  // 非洲
  [[-17,15],[-17,17],[-16,19],[-16,21],[-15,23],[-14,25],[-13,27],[-12,29],[-10,31],[-8,33],[-6,34],[-4,35],[-2,36],[0,37],[2,37],[4,37],[6,37],[8,37],[10,37],[12,37],[14,36],[16,35],[18,34],[20,33],[22,32],[24,31],[26,31],[28,30],[30,29],[32,28],[34,26],[35,24],[37,22],[38,20],[39,18],[40,16],[41,14],[42,12],[44,11],[46,10],[48,9],[50,8],[49,6],[48,5],[46,3],[44,2],[43,1],[42,0],[41,-1],[40,-3],[39,-5],[38,-7],[37,-9],[36,-11],[35,-13],[34,-16],[33,-18],[32,-20],[31,-22],[30,-24],[29,-26],[28,-28],[27,-30],[26,-32],[25,-33],[24,-34],[22,-34],[20,-33],[18,-31],[16,-29],[15,-27],[14,-25],[13,-22],[12,-19],[12,-16],[11,-13],[10,-10],[10,-7],[9,-4],[8,-2],[7,0],[6,2],[5,4],[4,5],[2,5],[0,5],[-2,5],[-4,5],[-6,5],[-8,5],[-10,6],[-12,8],[-14,10],[-15,12],[-16,14],[-17,15]],
  // 欧洲
  [[-10,36],[-9,37],[-8,38],[-7,39],[-6,40],[-5,40],[-4,41],[-3,42],[-2,43],[-1,43],[0,44],[1,44],[2,44],[1,45],[0,46],[-1,47],[-1,48],[0,49],[1,50],[2,49],[3,49],[4,48],[5,47],[6,47],[7,46],[8,46],[9,46],[10,46],[11,47],[12,47],[13,48],[14,49],[15,50],[16,51],[17,52],[18,53],[19,54],[20,55],[21,56],[22,57],[23,58],[24,59],[25,60],[26,61],[27,62],[28,63],[29,64],[30,65],[31,66],[32,67],[33,68],[32,69],[31,70],[29,70],[27,71],[25,71],[23,70],[21,69],[19,68],[17,67],[15,66],[13,65],[11,64],[9,63],[7,62],[5,61],[3,60],[1,59],[0,58],[-2,57],[-4,56],[-5,55],[-6,54],[-7,53],[-8,52],[-9,51],[-10,49],[-10,47],[-10,45],[-10,43],[-10,41],[-10,39],[-10,37],[-10,36]],
  // 亚洲
  [[26,42],[27,41],[28,40],[30,39],[32,38],[34,37],[36,36],[38,35],[40,33],[42,31],[44,29],[46,27],[48,24],[50,22],[52,20],[54,18],[56,16],[58,14],[60,12],[62,10],[64,9],[66,8],[68,9],[70,10],[72,12],[74,14],[76,16],[78,18],[80,20],[82,22],[84,23],[86,22],[88,21],[90,20],[92,18],[94,16],[96,14],[98,12],[100,10],[102,8],[104,6],[106,3],[107,1],[108,-1],[109,-3],[110,-5],[112,-7],[114,-8],[116,-7],[118,-5],[119,-3],[120,0],[121,2],[122,4],[123,6],[124,8],[126,12],[128,16],[130,20],[131,24],[132,28],[133,32],[134,34],[136,36],[138,38],[139,39],[140,40],[141,42],[142,44],[143,46],[144,48],[143,50],[142,52],[140,53],[138,54],[135,55],[132,55],[128,56],[124,56],[120,56],[116,55],[112,55],[108,54],[104,53],[100,52],[96,51],[92,50],[88,51],[84,52],[80,53],[76,55],[72,56],[68,58],[64,60],[60,62],[56,63],[52,65],[48,67],[44,68],[40,69],[38,70],[36,69],[34,68],[32,66],[30,64],[28,62],[27,60],[26,57],[25,54],[25,51],[25,48],[26,45],[26,42]],
  // 澳大利亚
  [[113,-12],[114,-14],[115,-16],[116,-18],[117,-20],[117,-22],[118,-24],[119,-26],[120,-28],[122,-30],[124,-32],[126,-33],[128,-34],[130,-35],[133,-35],[136,-36],[138,-37],[140,-37],[142,-38],[144,-38],[146,-38],[148,-37],[149,-36],[151,-34],[152,-32],[153,-30],[153,-28],[153,-26],[153,-24],[152,-22],[151,-20],[150,-18],[149,-16],[148,-14],[147,-13],[146,-12],[144,-11],[142,-11],[140,-12],[138,-12],[136,-13],[134,-14],[132,-14],[130,-14],[128,-14],[126,-13],[124,-12],[122,-12],[120,-12],[118,-13],[115,-13],[113,-12]],
  // 日本
  [[130,31],[131,33],[132,34],[134,35],[136,37],[138,38],[140,40],[142,43],[144,45],[143,44],[141,42],[139,39],[137,37],[135,35],[133,33],[131,32],[130,31]],
  // 英国
  [[-6,50],[-5,51],[-4,52],[-3,53],[-3,54],[-2,55],[-2,56],[-3,57],[-4,58],[-3,58],[-2,57],[-1,56],[0,55],[1,54],[2,53],[1,52],[0,51],[-1,50],[-3,50],[-5,50],[-6,50]],
  // 马达加斯加
  [[44,-12],[45,-13],[47,-15],[48,-17],[49,-19],[50,-21],[50,-23],[49,-25],[48,-25],[46,-25],[44,-24],[43,-22],[43,-20],[43,-18],[43,-16],[43,-14],[44,-12]],
  // 印尼
  [[96,5],[97,4],[98,3],[99,2],[100,1],[101,0],[102,-1],[104,-3],[106,-5],[107,-6],[108,-7],[110,-7],[112,-8],[114,-8],[116,-8],[118,-7],[120,-8],[122,-7],[124,-6],[126,-5],[128,-4],[130,-3],[132,-3],[134,-4],[136,-5],[138,-6],[140,-7],[142,-8],[140,-6],[138,-4],[136,-3],[134,-2],[132,-1],[130,0],[128,-1],[126,-2],[124,-4],[122,-5],[120,-6],[118,-6],[116,-7],[114,-7],[112,-6],[110,-5],[108,-4],[106,-3],[104,-1],[102,1],[100,2],[98,4],[96,5]],
  // 新几内亚
  [[132,-1],[134,-2],[136,-3],[138,-4],[140,-5],[142,-6],[144,-6],[146,-6],[148,-5],[150,-5],[152,-6],[150,-4],[148,-3],[146,-2],[144,-2],[142,-3],[140,-2],[138,-1],[136,0],[134,0],[132,-1]],
  // 新西兰
  [[166,-35],[168,-37],[170,-39],[172,-41],[174,-43],[175,-45],[174,-46],[173,-45],[172,-43],[170,-41],[168,-39],[167,-37],[166,-35]],
  // 斯堪的纳维亚
  [[5,58],[8,59],[10,60],[12,62],[14,64],[16,66],[18,68],[20,69],[22,70],[24,71],[26,70],[28,69],[30,68],[30,66],[28,64],[26,62],[24,60],[22,59],[20,58],[18,58],[16,58],[14,58],[12,58],[10,58],[8,58],[5,58]],
  // 中美洲
  [[-90,16],[-88,15],[-87,14],[-86,13],[-85,12],[-84,11],[-83,10],[-82,9],[-81,8],[-80,8],[-79,9],[-80,10],[-82,11],[-84,12],[-86,13],[-88,15],[-90,16]],
  // 阿拉伯半岛
  [[35,30],[38,28],[40,26],[43,24],[45,22],[48,20],[50,18],[52,17],[55,16],[56,18],[55,20],[53,22],[51,24],[48,26],[45,28],[43,29],[40,30],[38,30],[35,30]],
  // 印度
  [[68,8],[70,10],[72,13],[74,16],[76,19],[78,22],[80,24],[80,20],[79,16],[78,13],[77,10],[76,8],[74,6],[72,5],[70,6],[68,8]],
  // 斯里兰卡
  [[80,10],[81,9],[82,7],[81,6],[80,7],[79,8],[80,10]],
]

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
  wrapper.addEventListener('mouseleave', () => wrapper.classList.remove('expanded'))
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
        // 前面线条保持高透明度 0.8，后面逐渐降至 0.03
        float alpha = smoothstep(14.0, 6.0, vDepth) * 0.8;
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
