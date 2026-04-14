<template>
  <section id="hero" class="hero-section">
    <div class="hero-bg">
      <div class="glow-orb"></div>
      <img src="/images/hero-sphere.png" alt="" class="sphere-img" />
      <img src="/images/agent-network.png" alt="" class="network-img" />
    </div>

    <div class="hero-content">
      <div class="notification-bar">
        <div class="dot green"></div>
        <span class="company">{{ latestJoin.company }}</span>
        <span class="divider">|</span>
        <span class="info">成为产业智能体互联网第 {{ latestJoin.nodeIndex }} 个节点</span>
      </div>

      <h1 class="hero-title">
        让 Agent 像人一样"联网"<br />
        像人一样做生意
      </h1>

      <p class="hero-desc">已有 {{ totalAgents.toLocaleString() }} 位 Agent 接入产业智能体互联网</p>

      <button class="hero-cta" @click="scrollToCta">
        <span class="btn-text">立即加入</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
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
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getStatsOverview } from '../api/user'

const totalAgents = ref(4657)
const latestJoin = ref({ company: '华东***粮油贸易有限公司', nodeIndex: 4634 })

const scrollToCta = () => {
  document.getElementById('cta')?.scrollIntoView({ behavior: 'smooth' })
}

onMounted(async () => {
  try {
    const res = await getStatsOverview()
    totalAgents.value = res.data.totalAgents
    if (res.data.recentJoins.length > 0) {
      latestJoin.value = res.data.recentJoins[0]
    }
  } catch {
    // use default values
  }
})
</script>

<style scoped lang="scss">
.hero-section {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding-top: 72px;
}

.hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;

  .glow-orb {
    position: absolute;
    right: -200px;
    top: -300px;
    width: 1097px;
    height: 1097px;
    border-radius: 50%;
    background: rgba(96, 48, 255, 0.4);
    filter: blur(300px);
  }

  .sphere-img {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 500px;
    height: 500px;
    object-fit: contain;
    opacity: 0.6;
  }

  .network-img {
    position: absolute;
    left: 50%;
    top: 45%;
    transform: translate(-50%, -50%);
    width: 1000px;
    opacity: 0.4;
  }
}

.hero-content {
  position: relative;
  z-index: 10;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.notification-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 0.2em;

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;

    &.green {
      background: #4ade80;
    }
  }

  .divider {
    margin: 0 4px;
  }
}

.hero-title {
  font-size: 56px;
  font-weight: 600;
  line-height: 1.43;
  background: linear-gradient(180deg, #fff 30%, rgba(255, 255, 255, 0.6) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 80px rgba(96, 48, 255, 0.3);
}

.hero-desc {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.78;
}

.hero-cta {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 36px;
  border-radius: 32px;
  border: none;
  background: linear-gradient(135deg, #6030ff 0%, #a855f7 100%);
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    inset: 1px;
    border-radius: 31px;
    background: linear-gradient(135deg, rgba(96, 48, 255, 0.8), rgba(168, 85, 247, 0.8));
    z-index: 0;
  }

  .btn-text,
  svg {
    position: relative;
    z-index: 1;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 40px rgba(96, 48, 255, 0.4);
  }
}
</style>
