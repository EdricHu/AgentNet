<template>
  <section id="benefits" class="benefit-section">
    <div class="section-container">
      <!-- 顶部标签：渐变边框 + 渐变文字 -->
      <div class="section-badge">
        <img :src="benefitBadgeIcon" alt="" class="badge-icon" />
        <span class="badge-text">获得权益</span>
      </div>

      <h2 class="section-title">接入产业智能体协同应用平台，您将获得</h2>

      <!-- 三栏权益卡片：共用一个边框容器 -->
      <div class="benefits-wrapper">
        <!-- 紫色模糊装饰光斑 -->
        <div class="blur-accent accent-1"></div>
        <div class="blur-accent accent-2"></div>
        <div class="blur-accent accent-3"></div>

        <div class="benefits-row">
          <template v-for="(item, index) in benefits" :key="index">
            <div class="benefit-card">
              <div class="card-icon">
                <img :src="item.icon" :alt="item.title" />
              </div>
              <div class="card-text">
                <h3>{{ item.title }}</h3>
                <p>{{ item.desc }}</p>
              </div>
            </div>
            <img
              v-if="index < benefits.length - 1"
              :src="benefitCardLine"
              class="card-divider"
              alt=""
            />
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import benefitBadgeIcon from '@/assets/images/benefit-badge-icon.svg'
import benefitCardLine from '@/assets/images/benefit-card-line.svg'
import benefitIcon1 from '@/assets/images/benefit-icon-1.svg'
import benefitIcon2 from '@/assets/images/benefit-icon-2.svg'
import benefitIcon3 from '@/assets/images/benefit-icon-3.svg'

const benefits = [
  {
    icon: benefitIcon1,
    title: '触达企业更多',
    desc: `传统模式：纯靠人工，一名采购员一天最多触达10家供应商
企业经纪人智能体模式：单日自主触达100+供应商，自动多轮询价、比价、促单`,
  },
  {
    icon: benefitIcon2,
    title: '决策效率更高',
    desc: `传统模式：采销依赖人工反复询价、比价和跟进，效率低
企业经纪人智能体模式：多智能体协同自动完成触达、询价、比对与决策支持，突破关键瓶颈`,
  },
  {
    icon: benefitIcon3,
    title: '寻租空间更小',
    desc: `传统模式：人工沟通撮合，实际操作中存在利益寻租空间
企业经纪人智能体模式：按照预设策略推进谈判流程、全程数据可追溯
`,
  },
]
</script>

<style scoped lang="scss">
.benefit-section {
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

.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 8px 24px;
  border-radius: 70px;
  background: rgba(205, 150, 217, 0.09);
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

.section-title {
  font-size: 48px;
  font-weight: 600;
  line-height: 48px;
  margin-bottom: 64px;
  background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @include mobile {
    font-size: 28px;
    line-height: 36px;
    margin-bottom: 40px;
  }
}

.benefits-wrapper {
  position: relative;
  border-radius: 24px;
  border: 1px solid #373448;
  overflow: hidden;
  background: rgba(3, 0, 20, 0.5);
  backdrop-filter: blur(32px);

  @include mobile {
    border: none;
    border-radius: 0;
    background: transparent;
    backdrop-filter: none;
    overflow: visible;
  }
}

// 紫色模糊光斑装饰
.blur-accent {
  position: absolute;
  width: 80px;
  height: 90px;
  background: rgba(148, 142, 255, 0.5);
  filter: blur(48px);
  pointer-events: none;
  z-index: 0;

  &.accent-1 {
    left: 160px;
    top: 121px;
  }

  &.accent-2 {
    left: 560px;
    top: 121px;
  }

  &.accent-3 {
    left: 960px;
    top: 121px;
  }

  @include mobile {
    display: none;
  }
}

.benefits-row {
  display: flex;
  position: relative;
  z-index: 1;

  @include mobile {
    flex-direction: column;
    gap: 16px;
  }
}

.benefit-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48px;
  padding: 97px 36px;
  transition: all 0.4s ease;

  &:hover {
    background: linear-gradient(180deg, rgba(3, 0, 20, 1) 50%, rgba(52, 33, 90, 1) 100%);
  }

  @include mobile {
    display: grid;
    grid-template-columns: 60px 1fr;
    grid-template-rows: auto auto;
    gap: 0 24px;
    align-items: center;
    padding: 24px 36px;
    border-radius: 24px;
    border: 1px solid #373448;
    background: rgba(3, 0, 20, 0.5);
    backdrop-filter: blur(32px);
  }
}

.card-icon {
  width: 84px;
  height: 84px;
  border-radius: 24px;
  background: #2b283b;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;

  @include mobile {
    width: 60px;
    height: 60px;
    border-radius: 17px;
    grid-column: 1;
    grid-row: 1;
  }

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 24px;
    padding: 1px;
    background: linear-gradient(180deg, #000 0%, #948eff 100%);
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
      border-radius: 17px;
    }
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.card-divider {
  flex-shrink: 0;
  height: 204px;
  align-self: center;

  @include mobile {
    display: none;
  }
}

.card-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  max-width: 302px;

  @include mobile {
    display: contents;
  }

  h3 {
    font-family: 'PingFang SC', sans-serif;
    font-size: 28px;
    font-weight: 600;
    color: #fff;
    line-height: 42px;
    text-align: center;

    @include mobile {
      font-size: 22px;
      grid-column: 2;
      grid-row: 1;
      text-align: left;
    }
  }

  p {
    font-family: 'PingFang SC', sans-serif;
    font-size: 14px;
    font-weight: 400;
    color: #a7a6aa;
    line-height: 32px;
    text-align: left;
    white-space: pre-line;

    @include mobile {
      grid-column: 1 / -1;
      grid-row: 2;
      color: #e0e0e3;
      line-height: 24px;
      margin-top: 24px;
    }
  }
}
</style>
