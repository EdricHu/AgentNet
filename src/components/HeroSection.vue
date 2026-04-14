<template>
  <section id="hero" class="hero-section">
    <!-- 右上角紫色光晕装饰（设计稿中大面积的渐变发光） -->
    <div class="glow-orb"></div>
    <!-- 左下角辅助光晕（增加画面层次感） -->
    <div class="glow-orb-secondary"></div>

    <!-- 背景装饰代码文字（设计稿中极低透明度的代码片段） -->
    <div class="code-decoration">
      <pre>update() {
// Player 1 controls
if (this.cursors.left.isDown) {
this.player1.setVelocityX(-200;
} else if (this.cursors.right.isDown) {
this.player1.setVelocityx(200);
}else{
this.player1.setVelocityX(0);
}</pre>
    </div>

    <!-- Three.js 3D 网状球体（核心视觉元素，匀速旋转） -->
    <div class="earth-bg">
      <MeshSphere />
    </div>

    <!-- 智能体图标层：散布在球体周围，各自独立浮动 -->
    <div class="agents-layer">
      <AgentIcon
        v-for="agent in agents"
        :key="agent.id"
        :name="agent.name"
        :type="agent.type"
        :icon-type="agent.iconType"
        :size="agent.size"
        :blur="agent.blur"
        :opacity="agent.opacity"
        :anim-delay="agent.animDelay"
        :anim-duration="agent.animDuration"
        :show-connector="agent.showConnector"
        :style="{
          left: agent.left,
          top: agent.top,
        }"
      />
    </div>

    <!-- 首屏文案区域（标题、CTA按钮、统计数据） -->
    <div class="hero-content">
      <div class="content-inner">
        <!-- 主标题：渐变色文字 + 投影 -->
        <h1 class="hero-title">
          让 Agent 像人一样"联网"<br />
          像人一样做生意
        </h1>

        <!-- CTA 行动按钮区域 -->
        <div class="hero-cta-area">
          <button class="hero-cta-btn" @click="scrollToCta">
            <!-- 按钮内部白色发光背景层 -->
            <span class="cta-glow"></span>
            <span class="cta-text">立即加入</span>
            <!-- 右箭头 SVG 图标 -->
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>

        <!-- 全球已激活节点统计（从 mock API 获取） -->
        <p class="hero-stats">
          WANMOL 全球已激活节点 {{ totalAgents.toLocaleString() }}
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getStatsOverview } from '../api/user'
// Three.js 3D 网状球体组件
import MeshSphere from './MeshSphere.vue'
// 智能体图标组件（浮动动画 + hover 展开名称）
import AgentIcon from './AgentIcon.vue'

// 全球已激活节点数（默认值，后续从 API 获取）
const totalAgents = ref(4657)

/**
 * 智能体图标配置列表
 * 每个智能体有独立的位置、尺寸、动画参数
 * blur > 0 的为远景模糊装饰 icon
 */
/**
 * 智能体icon配置列表
 * 位置根据设计稿 Figma 数据精确计算：
 * 设计稿"智能体"组位于 (204, 232.8)，尺寸 1199.8x909.2
 * 整个首屏 1440x960
 * icon 位置 = (智能体组内x + 204) / 1440 * 100%
 *            (智能体组内y + 232.8) / 960 * 100%
 */
const agents = ref([
  {
    id: 'yuqing',
    name: '舆情追踪',
    type: 'purple',
    iconType: 'search',
    size: 48,
    blur: 0,
    opacity: 1,
    // 设计稿: (840+204, 687.6+232.8) = (1044, 920.4) → 72.5%, 95.9%
    // 调整到视口内合理位置
    left: '72%',
    top: '75%',
    animDelay: 0,
    animDuration: 3.2,
    showConnector: true,
  },
  {
    id: 'chanye',
    name: '产业问数',
    type: 'blue',
    iconType: 'chart',
    size: 56,
    blur: 0,
    opacity: 1,
    // 设计稿: (1003.2+204, 422.4+232.8) = (1207.2, 655.2) → 83.8%, 68.3%
    left: '78%',
    top: '28%',
    animDelay: 0.5,
    animDuration: 3.8,
    showConnector: true,
  },
  {
    id: 'green',
    name: '供应链管理',
    type: 'green',
    iconType: 'leaf',
    size: 46,
    blur: 0,
    opacity: 1,
    left: '82%',
    top: '50%',
    animDelay: 1,
    animDuration: 3.5,
    showConnector: false,
  },
  {
    id: 'gold',
    name: '智能采购',
    type: 'gold',
    iconType: 'tag',
    size: 44,
    blur: 0,
    opacity: 1,
    left: '55%',
    top: '10%',
    animDelay: 0.3,
    animDuration: 4,
    showConnector: false,
  },
  {
    id: 'baojia',
    name: '智能报价',
    type: 'purple',
    iconType: 'money',
    size: 52,
    blur: 0,
    opacity: 1,
    // 设计稿: (937.91+204, 225.6+232.8) = (1141.9, 458.4)
    left: '70%',
    top: '13%',
    animDelay: 0.8,
    animDuration: 3.3,
    showConnector: false,
  },
  {
    id: 'data',
    name: '数据分析',
    type: 'blue',
    iconType: 'line-chart',
    size: 43,
    blur: 0,
    opacity: 1,
    left: '18%',
    top: '15%',
    animDelay: 1.2,
    animDuration: 3.6,
    showConnector: false,
  },
  {
    id: 'logistics',
    name: '物流调度',
    type: 'green',
    iconType: 'truck',
    size: 42,
    blur: 0,
    opacity: 1,
    // 设计稿: (516+204, 870+232.8) = (720, 1102.8) → 偏下，调整到视口内
    left: '12%',
    top: '45%',
    animDelay: 0.6,
    animDuration: 3.9,
    showConnector: false,
  },
  {
    id: 'contract',
    name: '合同审核',
    type: 'gold',
    iconType: 'clipboard',
    size: 38,
    blur: 0,
    opacity: 1,
    left: '10%',
    top: '62%',
    animDelay: 1.5,
    animDuration: 3.4,
    showConnector: false,
  },
  {
    id: 'marketing',
    name: '市场营销',
    type: 'purple',
    iconType: 'megaphone',
    size: 44,
    blur: 0,
    opacity: 1,
    // 设计稿: (166.8+204, 672+232.8) = (370.8, 904.8) → 25.7%, 94.3%
    left: '22%',
    top: '82%',
    animDelay: 0.9,
    animDuration: 3.7,
    showConnector: false,
  },
  {
    id: 'finance',
    name: '金融风控',
    type: 'blue',
    iconType: 'bank',
    size: 40,
    blur: 0,
    opacity: 1,
    left: '62%',
    top: '85%',
    animDelay: 1.3,
    animDuration: 4.1,
    showConnector: false,
  },
  {
    id: 'blur1',
    name: '',
    type: 'default',
    iconType: 'generic',
    size: 28,
    blur: 4.8,
    opacity: 0.6,
    // 设计稿: (969.6+204, 686.4+232.8) 模糊小icon
    left: '78%',
    top: '65%',
    animDelay: 0.4,
    animDuration: 3.1,
    showConnector: false,
  },
  {
    id: 'blur2',
    name: '',
    type: 'default',
    iconType: 'generic',
    size: 24,
    blur: 2.4,
    opacity: 0.3,
    left: '52%',
    top: '85%',
    animDelay: 1.1,
    animDuration: 4.3,
    showConnector: false,
  },
  {
    id: 'blur3',
    name: '',
    type: 'default',
    iconType: 'generic',
    size: 26,
    blur: 2.4,
    opacity: 0.5,
    left: '10%',
    top: '58%',
    animDelay: 0.7,
    animDuration: 3.8,
    showConnector: false,
  },
  {
    id: 'blur4',
    name: '',
    type: 'default',
    iconType: 'generic',
    size: 22,
    blur: 4.8,
    opacity: 0.6,
    left: '30%',
    top: '22%',
    animDelay: 1.4,
    animDuration: 3.6,
    showConnector: false,
  },
  {
    id: 'blur5',
    name: '',
    type: 'default',
    iconType: 'generic',
    size: 20,
    blur: 2.4,
    opacity: 0.3,
    left: '42%',
    top: '88%',
    animDelay: 0.2,
    animDuration: 4.5,
    showConnector: false,
  },
])

// 点击"立即加入"按钮，平滑滚动到 CTA 注册区域
const scrollToCta = () => {
  document.getElementById('cta')?.scrollIntoView({ behavior: 'smooth' })
}

// 组件挂载时从 mock API 获取统计数据
onMounted(async () => {
  try {
    const res = await getStatsOverview()
    // 更新已激活节点数
    totalAgents.value = res.data.totalAgents
  } catch {
    // API 失败时使用默认值
  }
})
</script>

<style scoped lang="scss">
// 首屏容器：设计稿高度 960px，实际使用 100vh 适配
.hero-section {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 800px;
  max-height: 960px;
  overflow: hidden;
  // 深色背景色（设计稿 #030014）
  background: #030014;
  display: flex;
  align-items: center;
  justify-content: center;
}

// 右上角紫色光晕（设计稿中 1097x1097 的模糊圆形）
.glow-orb {
  position: absolute;
  right: -200px;
  top: -655px;
  width: 1097px;
  height: 1097px;
  border-radius: 50%;
  background: rgba(96, 48, 255, 0.4);
  // 大范围模糊营造光晕效果
  filter: blur(300px);
  pointer-events: none;
}

// 左下角紫红色光晕（设计稿 Ellipse 130，位置 -544,586）
.glow-orb-secondary {
  position: absolute;
  left: -544px;
  top: 586px;
  width: 845px;
  height: 634px;
  border-radius: 50%;
  // 设计稿颜色 rgba(198, 43, 255, 0.2)
  background: rgba(198, 43, 255, 0.2);
  filter: blur(400px);
  pointer-events: none;
}

// 背景装饰代码文字（设计稿位于右上角 1231,128）
.code-decoration {
  position: absolute;
  right: 40px;
  top: 128px;
  font-family: 'Pixelify Sans', 'Courier New', monospace;
  font-size: 7px;
  line-height: 2.28;
  letter-spacing: 0.29em;
  // 低透明度灰色，仅作为背景纹理装饰
  color: rgba(96, 96, 96, 0.25);
  white-space: pre;
  pointer-events: none;
  z-index: 1;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

// Three.js 3D 球体容器（居中定位，球体+网状结构）
.earth-bg {
  position: absolute;
  left: 50%;
  // 设计稿中球体中心约在 y=576（1440高度的中心减去偏移144）
  // 在 960px 视口中约 60% 位置
  top: 45%;
  transform: translate(-50%, -50%);
  // 球体+网状结构的可视区域
  width: 660px;
  height: 660px;
  z-index: 2;
}

// 智能体图标分布层（覆盖整个首屏区域）
.agents-layer {
  position: absolute;
  inset: 0;
  z-index: 5;
}

// 首屏文案内容容器（覆盖在球体和图标之上）
.hero-content {
  position: absolute;
  left: 0;
  right: 0;
  // 内容紧贴球体中心区域
  top: 33%;
  z-index: 10;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  // 容器本身不拦截鼠标事件
  pointer-events: none;
}

// 内容区域（标题+按钮+统计）
.content-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  // 恢复鼠标事件（按钮可点击）
  pointer-events: auto;
}

// 主标题：56px 加粗 + 水平渐变色
.hero-title {
  font-family: 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 56px;
  font-weight: 600;
  line-height: 1.4286;
  text-align: center;
  // 设计稿中的水平渐变文字色（淡紫 → 白 → 淡蓝）
  background: linear-gradient(
    90deg,
    rgba(234, 217, 254, 1) 6%,
    rgba(255, 255, 255, 1) 53%,
    rgba(235, 246, 255, 1) 93%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: none;
  // 文字下方的深色投影
  filter: drop-shadow(0 8px 48px rgba(0, 0, 0, 1));
}

// CTA 按钮容器
.hero-cta-area {
  display: flex;
  justify-content: center;
}

// "立即加入" 行动按钮
.hero-cta-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 36px;
  border-radius: 32px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: transparent;
  // 按钮文字深色（白底按钮上的深色文字）
  color: #171519;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s;

  // 按钮内部白色发光背景层
  .cta-glow {
    position: absolute;
    inset: 0;
    border-radius: 32px;
    // 半透明白色渐变背景
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.9) 0%,
      rgba(235, 246, 255, 0.8) 100%
    );
    z-index: 0;
  }

  // 文字和图标提升到发光层之上
  .cta-text,
  svg {
    position: relative;
    z-index: 1;
  }

  // hover 效果：上移 + 紫色光晕
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 40px rgba(96, 48, 255, 0.3);
  }
}

// 节点统计文字
.hero-stats {
  font-family: 'PingFang SC', sans-serif;
  font-size: 18px;
  font-weight: 400;
  line-height: 1.78;
  // 60% 白色透明度
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  // 深色投影增强可读性
  text-shadow: 0 4px 24px rgba(0, 0, 0, 0.8);
}
</style>
