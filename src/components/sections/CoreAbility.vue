<template>
  <section id="core-ability" class="core-ability-section">
    <div class="section-container">
      <!-- 顶部标签：渐变边框 + 渐变文字 -->
      <div class="section-badge">
        <img :src="coreAbilityIcon" alt="" class="badge-icon" />
        <span class="badge-text">核心能力</span>
      </div>

      <p class="section-desc">智能代管、寻源拓渠</p>

      <!-- 三栏能力卡片 -->
      <div class="abilities-grid">
        <div v-for="item in abilities" :key="item.num" class="ability-card">
          <!-- 卡片内装饰紫色光晕 -->
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="ability-num">{{ item.num }}</div>
            <h3 class="ability-title">{{ item.title }}</h3>
            <p class="ability-desc">{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import coreAbilityIcon from '@/assets/images/core-ability-icon.svg'

const abilities = [
  {
    num: '1',
    title: '自主寻源与智能交易',
    desc: `仅需语音告诉智能体供需偏好
智能体自主寻找货源或渠道，智能协商砍价
从寻源到交易全自动，协同成本趋近于零
`,
  },
  {
    num: '2',
    title: '自主监控与自动运维',
    desc: `7*24小时自动监测企业经营状态
实时发现异常并上报
自主调整监控，保障稳定运行
`,
  },
  {
    num: '3',
    title: '贴心交互与辅助决策',
    desc: `站在管理者的角度，自然语言对话
主动提供企业经营分析、预警与建议
从指令到讨论，辅助企业主敏捷决策`,
  },
]
</script>

<style scoped lang="scss">
.core-ability-section {
  position: relative;
  padding: 120px 40px;
}

.section-container {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}

// 标签：渐变边框通过 border-image 实现
.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 9px 24px;
  border-radius: 70px;
  background: rgba(205, 150, 217, 0.09);
  // 渐变边框需要用 outline + 伪元素实现（border-image 不支持 border-radius）
  position: relative;
  margin-bottom: 32px;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 70px;
    padding: 0.5px;
    background: linear-gradient(90deg, #6e52ff 0%, #e169ff 49%, #fe5874 100%);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    pointer-events: none;
  }
}

.badge-icon {
  width: 24px;
  height: 24px;
}

.badge-text {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  background: linear-gradient(112deg, #8e71ff 7%, #e899ff 61%, #ffb1c4 94%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-desc {
  font-size: 42px;
  font-weight: 600;
  color: #fff;
  line-height: 42px;
  max-width: 800px;
  margin: 0 auto 64px;
}

.abilities-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 21px;
}

// 卡片：渐变边框 + backdrop-filter + 内部紫色光晕
.ability-card {
  position: relative;
  border-radius: 24px;
  height: 348px;
  overflow: hidden;
  backdrop-filter: blur(48px);
  transition: transform 0.3s;

  // 渐变边框
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 24px;
    padding: 1px;
    background: linear-gradient(225deg, #92ccff 0%, #ead9fe 100%);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    pointer-events: none;
  }

  &:hover {
    transform: translateY(-4px);
  }
}

// 卡片内紫色模糊光晕装饰
.card-glow {
  position: absolute;
  width: 180px;
  height: 180px;
  left: 0;
  top: 100px;
  border-radius: 50%;
  background: rgba(204, 174, 255, 0.4);
  filter: blur(120px);
  pointer-events: none;
}

.card-content {
  position: relative;
  z-index: 1;
  padding: 54px 42px 40px;
  text-align: left;
}

.ability-num {
  font-family: 'PingFang SC', sans-serif;
  font-size: 60px;
  font-weight: 500;
  line-height: 60px;
  background: linear-gradient(180deg, #fff 0%, #948eff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 40px;
}

.ability-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 32px;
  font-weight: 600;
  line-height: 42px;
  color: #fff;
  margin-bottom: 28px;
}

.ability-desc {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 300;
  color: #fff;
  line-height: 28px;
  text-align: left;
  white-space: pre-line;
}
</style>
