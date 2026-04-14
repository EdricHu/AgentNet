<template>
  <!-- 智能体图标容器：包含光晕、图标主体和名称标签 -->
  <div
    class="agent-icon"
    :class="[`agent-${type}`, { blurred: blur > 0, expanded: isHovered && name }]"
    :style="agentStyle"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <!-- 背景光晕：多彩渐变 + 模糊，模拟设计稿中 icon 下方的彩色发光 -->
    <div class="glow-bg" :style="glowStyle"></div>

    <!-- 图标主体：圆形/胶囊形容器 -->
    <div class="icon-body" :style="bodyStyle">
      <!-- 内部 SVG 图标区域 -->
      <div class="icon-inner">
        <!-- 根据 iconType 渲染不同的 SVG 图标 -->
        <svg
          class="agent-inner-svg"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <!-- 通用背景圆角矩形 -->
          <rect
            x="2" y="2" width="20" height="20"
            :rx="iconType === 'generic' ? 10 : 4"
            :fill="iconBg"
          />

          <!-- 搜索图标：放大镜 (舆情追踪) -->
          <g v-if="iconType === 'search'">
            <circle cx="11" cy="10" r="4" stroke="white" stroke-width="1.5" fill="none" />
            <line x1="14" y1="13" x2="18" y2="17" stroke="white" stroke-width="1.5" stroke-linecap="round" />
          </g>

          <!-- 柱状图图标 (产业问数) -->
          <g v-if="iconType === 'chart'">
            <rect x="6" y="12" width="3" height="6" rx="1" fill="white" opacity="0.8" />
            <rect x="10.5" y="8" width="3" height="10" rx="1" fill="white" />
            <rect x="15" y="5" width="3" height="13" rx="1" fill="white" opacity="0.8" />
          </g>

          <!-- 树叶图标 (供应链管理) -->
          <g v-if="iconType === 'leaf'">
            <path d="M8 16C8 16 8 8 16 6C16 6 16 14 8 16Z" fill="white" opacity="0.9" />
            <line x1="8" y1="16" x2="14" y2="8" stroke="rgba(0,100,0,0.3)" stroke-width="0.8" />
          </g>

          <!-- 价签图标 (智能采购) -->
          <g v-if="iconType === 'tag'">
            <path d="M7 6H13L18 12L13 18H7L12 12L7 6Z" fill="white" opacity="0.85" />
            <circle cx="9" cy="9" r="1.5" fill="rgba(0,0,0,0.3)" />
          </g>

          <!-- 货币图标 (智能报价) -->
          <g v-if="iconType === 'money'">
            <circle cx="12" cy="12" r="6" stroke="white" stroke-width="1.2" fill="none" />
            <text x="12" y="15" text-anchor="middle" fill="white" font-size="9" font-weight="bold">¥</text>
          </g>

          <!-- 折线图图标 (数据分析) -->
          <g v-if="iconType === 'line-chart'">
            <polyline points="6,16 9,10 12,13 15,7 18,9" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="9" cy="10" r="1.2" fill="white" />
            <circle cx="15" cy="7" r="1.2" fill="white" />
          </g>

          <!-- 货车图标 (物流调度) -->
          <g v-if="iconType === 'truck'">
            <rect x="4" y="8" width="10" height="7" rx="1" fill="white" opacity="0.85" />
            <path d="M14 10H17L19 13V15H14V10Z" fill="white" opacity="0.7" />
            <circle cx="8" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)" />
            <circle cx="16" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)" />
          </g>

          <!-- 剪贴板图标 (合同审核) -->
          <g v-if="iconType === 'clipboard'">
            <rect x="6" y="5" width="12" height="14" rx="2" stroke="white" stroke-width="1.2" fill="none" />
            <rect x="9" y="3" width="6" height="3" rx="1" fill="white" opacity="0.8" />
            <line x1="9" y1="11" x2="15" y2="11" stroke="white" stroke-width="1" opacity="0.6" />
            <line x1="9" y1="14" x2="13" y2="14" stroke="white" stroke-width="1" opacity="0.6" />
          </g>

          <!-- 扩音器图标 (市场营销) -->
          <g v-if="iconType === 'megaphone'">
            <path d="M6 9V15H9L15 18V6L9 9H6Z" fill="white" opacity="0.85" />
            <path d="M17 9.5C18 10.5 18 13.5 17 14.5" stroke="white" stroke-width="1.2" fill="none" stroke-linecap="round" />
          </g>

          <!-- 银行图标 (金融风控) -->
          <g v-if="iconType === 'bank'">
            <path d="M5 10L12 5L19 10H5Z" fill="white" opacity="0.85" />
            <rect x="7" y="11" width="2" height="5" fill="white" opacity="0.7" />
            <rect x="11" y="11" width="2" height="5" fill="white" opacity="0.7" />
            <rect x="15" y="11" width="2" height="5" fill="white" opacity="0.7" />
            <rect x="5" y="16" width="14" height="2" rx="0.5" fill="white" opacity="0.85" />
          </g>

          <!-- 通用圆形图标（模糊远景 icon） -->
          <g v-if="iconType === 'generic'">
            <circle cx="12" cy="10" r="3" fill="white" opacity="0.6" />
            <circle cx="12" cy="12" r="6" stroke="white" stroke-width="0.8" fill="none" opacity="0.4" />
          </g>
        </svg>
      </div>

      <!-- hover 时展开显示的智能体名称，使用 Vue Transition 实现渐入渐出 -->
      <Transition name="label-fade">
        <span v-if="isHovered && name" class="agent-name">{{ name }}</span>
      </Transition>
    </div>

    <!-- 连接线：部分 icon 下方有一条渐变连接线 -->
    <div v-if="showConnector" class="connector-line"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 组件属性定义
interface Props {
  name?: string       // 智能体名称（hover时显示）
  type?: string       // 类型标识（用于样式变体）
  iconType?: string   // 图标类型（决定渲染哪种 SVG 图标）
  size?: number       // 图标尺寸（像素）
  blur?: number       // 模糊程度（远景 icon 模糊处理）
  opacity?: number    // 透明度
  color?: string      // 备用颜色
  animDelay?: number  // 浮动动画延迟（秒）
  animDuration?: number // 浮动动画周期（秒）
  showConnector?: boolean // 是否显示连接线
}

const props = withDefaults(defineProps<Props>(), {
  name: '',
  type: 'default',
  iconType: 'generic',
  size: 48,
  blur: 0,
  opacity: 1,
  color: '#6030ff',
  animDelay: 0,
  animDuration: 3,
  showConnector: false,
})

// hover 状态，控制展开/收起
const isHovered = ref(false)

// 各类型 icon 的背景色映射
const iconBg = computed(() => {
  const bgMap: Record<string, string> = {
    search: '#5148fc',      // 紫蓝色 - 舆情追踪
    chart: '#4881fc',       // 蓝色 - 产业问数
    leaf: '#61dca5',        // 绿色 - 供应链管理
    tag: '#fcc04d',         // 金色 - 智能采购
    money: '#6030ff',       // 紫色 - 智能报价
    'line-chart': '#2c62e6', // 深蓝色 - 数据分析
    truck: '#3fa87e',       // 深绿色 - 物流调度
    clipboard: '#c55aff',   // 亮紫色 - 合同审核
    megaphone: '#a855f7',   // 紫红色 - 市场营销
    bank: '#4087f4',        // 蓝色 - 金融风控
    generic: 'rgba(100,100,180,0.5)', // 通用半透明色
  }
  return bgMap[props.iconType] || bgMap.generic
})

// CSS 变量：控制动画参数和透明度
const agentStyle = computed(() => ({
  '--anim-delay': `${props.animDelay}s`,
  '--anim-duration': `${props.animDuration}s`,
  '--agent-opacity': props.opacity,
  // 远景 icon 添加 CSS 模糊滤镜
  filter: props.blur > 0 ? `blur(${props.blur}px)` : 'none',
}))

// 光晕样式：多彩渐变 + 大范围模糊
const glowStyle = computed(() => ({
  width: `${props.size * 1.2}px`,
  height: `${props.size}px`,
  // 设计稿中 icon 背后的彩色渐变发光
  background: `linear-gradient(232deg, rgba(21,255,169,1) 0%, rgba(76,246,255,1) 14%, rgba(131,234,255,1) 45%, rgba(195,90,255,1) 78%, rgba(198,43,255,1) 100%)`,
  filter: `blur(${props.size * 0.7}px)`,
}))

// 图标主体尺寸
const bodyStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
}))
</script>

<style scoped lang="scss">
// 智能体图标外层容器
.agent-icon {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  // 上下浮动动画（CSS keyframes）
  animation: agentFloat var(--anim-duration) ease-in-out infinite;
  animation-delay: var(--anim-delay);
  opacity: var(--agent-opacity);
  cursor: pointer;
  z-index: 10;
  transition: filter 0.3s ease;

  // 模糊的远景 icon 不可交互
  &.blurred {
    pointer-events: none;
  }

  // hover 时提升层级，避免被其他 icon 遮挡
  &:hover:not(.blurred) {
    z-index: 20;
  }
}

// 背景光晕层
.glow-bg {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  opacity: 0.5;
  transition: opacity 0.3s;

  // hover 时光晕增亮
  .agent-icon:hover & {
    opacity: 0.8;
  }
}

// 图标主体：深紫色渐变背景 + 内发光
.icon-body {
  position: relative;
  border-radius: 50%;
  // 设计稿中的渐变背景色
  background: linear-gradient(135deg, rgba(24, 15, 78, 1) 1%, rgba(33, 15, 96, 1) 100%);
  // 内发光效果
  box-shadow: inset 0 0 18px rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  // 弹性缓动过渡（展开时有弹跳感）
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  overflow: visible;
  flex-shrink: 0;

  // hover 展开状态：圆形 → 胶囊形
  .expanded & {
    border-radius: 24px;
    width: auto !important;
    min-width: 140px;
    padding: 0 16px;
    gap: 6px;
    flex-direction: row;
  }
}

// 图标内部区域
.icon-inner {
  width: 60%;
  height: 60%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  // 展开时固定图标尺寸
  .expanded & {
    width: 24px;
    height: 24px;
  }
}

// SVG 图标自适应容器
.agent-inner-svg {
  width: 100%;
  height: 100%;
}

// 智能体名称标签
.agent-name {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  // 设计稿中的淡紫色文字
  color: #ead9fe;
  white-space: nowrap;
  // 文字投影增强可读性
  text-shadow: 0 6px 38px rgba(0, 0, 0, 1);
}

// 名称标签渐入渐出动画
.label-fade-enter-active,
.label-fade-leave-active {
  transition: all 0.3s ease;
}

.label-fade-enter-from,
.label-fade-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}

// 连接线：图标下方的渐变线条
.connector-line {
  position: absolute;
  bottom: -20px;
  left: 50%;
  width: 1px;
  height: 20px;
  // 从上到下渐变消失
  background: linear-gradient(
    180deg,
    rgba(187, 143, 252, 0.6) 0%,
    rgba(187, 143, 252, 0) 100%
  );
}

// 上下微微浮动的关键帧动画
@keyframes agentFloat {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    // 向上浮动 8px
    transform: translateY(-8px);
  }
}
</style>
