<template>
  <section id="hero" class="hero-section">
    <!-- 右上角紫色光晕装饰 -->
    <div class="glow-orb"></div>
    <!-- 左下角辅助光晕 -->
    <div class="glow-orb-secondary"></div>

    <!-- 背景装饰代码文字 -->
    <div class="code-decoration">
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

    <!-- 首屏文案区域 -->
    <div class="hero-content">
      <div class="content-inner">
        <h1 class="hero-title">
          让 Agent 像人一样"联网"<br />
          像人一样做生意
        </h1>

        <!-- CTA 按钮区域：多层光晕 + 渐变背景 -->
        <div class="hero-cta-area">
          <div class="cta-wrapper">
            <!-- 按钮底部多彩渐变模糊光晕 -->
            <div class="cta-blur-glow"></div>
            <!-- 按钮底部紫色椭圆光晕 -->
            <div class="cta-purple-glow"></div>
            <button class="hero-cta-btn" @click="scrollToCta">
              <span class="cta-text">立即加入</span>
              <img :src="ctaArrow" alt="" class="cta-arrow" />
            </button>
          </div>
        </div>

        <p class="hero-stats">WANMOL 全球已激活节点 {{ totalAgents.toLocaleString() }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getStatsOverview } from '../api/user'
import ctaArrow from '@/assets/images/cta-arrow.svg'

const totalAgents = ref(4657)

const scrollToCta = () => {
  document.getElementById('cta')?.scrollIntoView({ behavior: 'smooth' })
}

onMounted(async () => {
  try {
    const res = await getStatsOverview()
    totalAgents.value = res.data.totalAgents
  } catch {
    // API 失败时使用默认值
  }
})
</script>

<style scoped lang="scss">
.hero-section {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 800px;
  max-height: 960px;
  user-select: none;
  overflow: hidden;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.glow-orb {
  position: absolute;
  right: -200px;
  top: -655px;
  width: 1097px;
  height: 1097px;
  border-radius: 50%;
  background: rgba(96, 48, 255, 0.4);
  filter: blur(300px);
  pointer-events: none;
}

.glow-orb-secondary {
  position: absolute;
  left: -544px;
  top: 586px;
  width: 845px;
  height: 634px;
  border-radius: 50%;
  background: rgba(198, 43, 255, 0.2);
  filter: blur(400px);
  pointer-events: none;
}

.code-decoration {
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
  z-index: 1;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

.hero-content {
  position: absolute;
  left: 0;
  right: 0;
  top: 33%;
  z-index: 10;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.content-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  pointer-events: auto;
}

.hero-title {
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  font-size: 56px;
  font-weight: 600;
  line-height: 1.4286;
  text-align: center;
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
  filter: drop-shadow(0 8px 48px rgba(0, 0, 0, 1));
}

.hero-cta-area {
  display: flex;
  justify-content: center;
}

.cta-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

// 多彩渐变模糊光晕（按钮后方）
.cta-blur-glow {
  position: absolute;
  width: 188px;
  height: 48px;
  border-radius: 32px;
  background: linear-gradient(
    232deg,
    rgba(21, 255, 169, 1) 0%,
    rgba(76, 246, 255, 1) 14%,
    rgba(131, 234, 255, 1) 45%,
    rgba(195, 90, 255, 1) 78%,
    rgba(198, 43, 255, 1) 100%
  );
  filter: blur(24px);
  pointer-events: none;
}

// 紫色椭圆光晕（按钮正下方）
.cta-purple-glow {
  position: absolute;
  width: 144px;
  height: 13px;
  bottom: -8px;
  border-radius: 50%;
  background: #9886ff;
  filter: blur(32px);
  pointer-events: none;
}

.hero-cta-btn {
  position: relative;
  display: flex;
  width: 188px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 48px;
  padding: 12px 24px;
  border-radius: 32px;
  border: 1px solid #fff;
  // 设计稿渐变：紫 → 粉 → 玫红
  background: linear-gradient(90deg, #c7bfff 0%, #fadfff 57%, #ffabf1 100%);
  box-shadow: inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6);
  color: #171519;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6),
      0 8px 40px rgba(96, 48, 255, 0.3);
  }
}

.cta-arrow {
  width: 18px;
  height: 10px;
}

.hero-stats {
  font-family: 'PingFang SC', sans-serif;
  font-size: 18px;
  font-weight: 400;
  line-height: 1.78;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 0.8);
}
</style>
