<template>
  <!-- Three.js 渲染容器：承载 3D 球体 + 网状连线结构 -->
  <div ref="containerRef" class="mesh-sphere-container"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'

// DOM 容器引用
const containerRef = ref<HTMLDivElement>()

// Three.js 核心对象
let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let animationId: number
// 整体旋转组（球体 + 网状结构一起旋转）
let mainGroup: THREE.Group

/**
 * 在球面上生成均匀分布的点（斐波那契球面采样）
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
 * 创建核心球体（散点聚合效果）+ 网状连线结构
 */
function createSphereWithNetwork(): THREE.Group {
  const group = new THREE.Group()
  // 核心球体半径（设计稿 Ellipse42 约 615/1440 ≈ 0.427 比例）
  const coreRadius = 2.5
  // 网状结构分布半径（设计稿 Group9 约 957/1440 ≈ 0.665 比例，相对于球体更大更分散）
  const networkRadius = 3.8

  // ===== 1. 球体外层半透明壳：径向渐变 =====
  // 设计稿 Ellipse42: radial-gradient(#030014 43%, #989898 100%), 50% opacity, 白色描边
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
        // 菲涅尔：边缘亮、中心暗
        float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.5);
        vec3 color = mix(innerColor, edgeColor, fresnel * 0.7);
        // 中心微透让散点隐约可见，边缘更实形成球形轮廓
        float alpha = 0.12 + fresnel * 0.4;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    side: THREE.FrontSide,
    depthWrite: false,
  })
  const shell = new THREE.Mesh(shellGeo, shellMat)
  group.add(shell)

  // ===== 2. 球体内部散点（粒子聚合效果） =====
  const scatterCount = 1500
  const scatterPositions = new Float32Array(scatterCount * 3)
  for (let i = 0; i < scatterCount; i++) {
    // 分为两层：内层密集 + 外层稀疏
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
  const scatterDots = new THREE.Points(scatterGeo, scatterMat)
  group.add(scatterDots)

  // ===== 3. 球体表面亮点（密集分布，形成表面轮廓） =====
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
  const surfaceDots = new THREE.Points(surfaceGeo, surfaceMat)
  group.add(surfaceDots)

  // ===== 4. 网状结构：节点 + 连线（更大、更分散） =====
  const nodeCount = 80
  const nodes = fibonacciSphere(nodeCount, networkRadius)

  // 连接距离阈值：更大让网线更稀疏、跨度更远
  const connectionThreshold = 3.0

  const linePositions: number[] = []

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = nodes[i].distanceTo(nodes[j])
      if (dist < connectionThreshold) {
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
  const lines = new THREE.LineSegments(lineGeo, lineMat)
  group.add(lines)

  // ===== 5. 网状节点发光圆点 =====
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
  const dots = new THREE.Points(dotGeo, dotMat)
  group.add(dots)

  // ===== 6. 额外装饰亮点（大粒子） =====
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
  const brightDots = new THREE.Points(brightGeo, brightMat)
  group.add(brightDots)

  return group
}

/**
 * 初始化 Three.js 场景
 */
function init() {
  if (!containerRef.value) return

  const container = containerRef.value
  const width = container.clientWidth
  const height = container.clientHeight

  scene = new THREE.Scene()

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
  // 相机稍微拉远以容纳更大的网状结构
  camera.position.set(0, 0.2, 10)
  camera.lookAt(0, 0, 0)

  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
  })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  mainGroup = createSphereWithNetwork()
  mainGroup.rotation.x = 0.15
  mainGroup.rotation.z = -0.05
  scene.add(mainGroup)

  animate()
  window.addEventListener('resize', handleResize)
}

/**
 * 渲染循环：匀速旋转（约 90 秒一圈，比之前更慢）
 */
function animate() {
  animationId = requestAnimationFrame(animate)
  mainGroup.rotation.y += 0.0006
  renderer.render(scene, camera)
}

function handleResize() {
  if (!containerRef.value) return
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

onMounted(() => init())

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
  if (renderer) {
    renderer.dispose()
    renderer.domElement.remove()
  }
})
</script>

<style scoped lang="scss">
.mesh-sphere-container {
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
