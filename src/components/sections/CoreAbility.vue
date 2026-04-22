<template>
  <section id="core-ability" class="core-ability-section">
    <div class="section-container">
      <!-- 顶部标签：渐变边框 + 渐变文字 -->
      <div class="section-badge">
        <img :src="coreAbilityIcon" alt="" class="badge-icon" />
        <span class="badge-text">核心能力</span>
      </div>

      <p class="section-desc">全网撮合，高效执行</p>

      <!-- 三栏能力卡片 -->
      <div class="abilities-grid">
        <div v-for="item in abilities" :key="item.num" class="ability-card">
          <!-- 卡片内装饰紫色光晕 -->
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="ability-num">{{ item.num }}</div>
            <h3 class="ability-title">{{ item.title }}</h3>
            <div class="ability-desc">
              <div v-for="(line, li) in item.desc.split('\n')" :key="li" class="desc-line">
                <span class="desc-dot"></span>
                <span>{{ line }}</span>
              </div>
            </div>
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
    title: '货品寻源，价格磋商',
    desc: `向智能体阐述您的需求
它会全网寻找上下游，全力协助您进行价格磋商
全程代管，省力省心`,
  },
  {
    num: '2',
    title: '运营监控，风险预警',
    desc: `24小时监控企业运营状态
一旦风险超标，即刻触发预警机制
全天监控，安全合规`,
  },
  {
    num: '3',
    title: '系统研判，成交撮合',
    desc: `全产业视角，多维度体系
结合宏观环境、行业趋势和竞争对手分析，
为您提供成交概率更高的专业建议`,
  },
]
</script>

<style scoped lang="scss">
.core-ability-section {
  position: relative;
  padding: 120px 40px;
  overflow: hidden;

  @include mobile {
    padding: 60px 16px;
  }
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
  backdrop-filter: blur(28px);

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
  line-height: 42px;
  background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  max-width: 800px;
  margin: 0 auto 64px;

  @include mobile {
    font-size: 28px;
    line-height: 36px;
    margin-bottom: 48px;
  }
}

.abilities-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 21px;

  @include mobile {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}

// 卡片：渐变边框 + backdrop-filter + 内部紫色光晕
.ability-card {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  backdrop-filter: blur(48px);
  transition: transform 0.3s;

  @include mobile {
    height: auto;
    min-height: 194px;
    border-radius: 24px;
  }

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

    @include mobile {
      border-radius: 24px;
    }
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

  @include mobile {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto;
    align-items: center;
    gap: 0 16px;
    padding: 24px 24px 20px;
  }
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

  @include mobile {
    font-size: 42px;
    line-height: 44px;
    margin-bottom: 0;
    grid-column: 1;
    grid-row: 1;
  }
}

.ability-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 32px;
  font-weight: 600;
  line-height: 42px;
  color: #fff;
  margin-bottom: 28px;

  @include mobile {
    font-size: 22px;
    line-height: 42px;
    margin-bottom: 0;
    grid-column: 2;
    grid-row: 1;
  }
}

.ability-desc {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 300;
  color: #fff;
  line-height: 28px;
  text-align: left;

  @include mobile {
    font-size: 14px;
    line-height: 28px;
    grid-column: 1 / -1;
    grid-row: 2;
    margin-top: 16px;
  }
}

.desc-line {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.desc-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #fff;
  margin-top: 11px;
  flex-shrink: 0;
}
</style>
