<template>
  <section id="benefits" class="benefit-section">
    <div class="section-container">
      <div class="section-badge">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z"
            stroke="currentColor"
            stroke-width="1.5"
            fill="none"
          />
        </svg>
        <span>获得权益</span>
      </div>

      <h2 class="section-title">接入产业智能体互联网，你将获得</h2>

      <div class="benefits-grid">
        <div
          v-for="(item, index) in benefits"
          :key="index"
          class="benefit-card"
          :class="{ 'card-purple': item.gradient === 'purple' }"
        >
          <div class="card-icon">
            <img :src="item.icon" :alt="item.title" />
          </div>
          <div class="card-content">
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const benefits = [
  {
    icon: '/images/icon-efficiency.svg',
    title: '效率提升',
    desc: '以前靠人工，一名采购员一天最多触达 10 家供应商；现在依托 AI 采销经纪人，单日自主触达 100+ 供应商，自动多轮询价、比价、促单。',
    gradient: 'default',
  },
  {
    icon: '/images/icon-breakthrough.svg',
    title: '瓶颈突破',
    desc: '传统采销依赖人工反复询价、比价和跟进，效率低；现在，多智能体协同自动完成触达、询价、比对与决策支持，突破关键瓶颈。',
    gradient: 'default',
  },
  {
    icon: '/images/icon-trust.svg',
    title: '交易可信',
    desc: '以前人工沟通撮合，容易出现吃回扣、暗箱操作；现在智能体按预设策略开展结构化对话、全程留痕、数据可追溯。',
    gradient: 'purple',
  },
]
</script>

<style scoped lang="scss">
.benefit-section {
  position: relative;
  padding: 120px 40px;
}

.section-container {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}

.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 20px;
  border-radius: 70px;
  border: 0.5px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.03);
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 32px;

  svg {
    color: #a855f7;
  }
}

.section-title {
  font-size: 48px;
  font-weight: 600;
  line-height: 0.875;
  margin-bottom: 64px;
  background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.benefits-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.benefit-card {
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);
  overflow: hidden;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;

  &:hover {
    border-color: rgba(255, 255, 255, 0.12);
    transform: translateY(-4px);
  }

  &.card-purple {
    background: linear-gradient(135deg, rgba(96, 48, 255, 0.08), rgba(168, 85, 247, 0.08));
    border-color: rgba(168, 85, 247, 0.15);
  }
}

.card-icon {
  padding: 32px 32px 0;
  display: flex;
  justify-content: center;

  img {
    width: 64px;
    height: 64px;
    border-radius: 24px;
  }
}

.card-content {
  padding: 24px 32px 40px;
  text-align: center;

  h3 {
    font-size: 28px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 12px;
    line-height: 1.5;
  }

  p {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    line-height: 2.29;
    text-align: center;
  }
}
</style>
