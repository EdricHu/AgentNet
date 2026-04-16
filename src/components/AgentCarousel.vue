<template>
  <section id="agent-carousel" class="agent-carousel-section">
    <div class="carousel-layout">
      <!-- 左侧卡片边缘 -->
      <div class="peek-card peek-left" @click="prev">
        <svg
          width="127"
          height="406"
          viewBox="0 0 127 406"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <foreignObject x="-32" y="-32" width="191" height="469.555">
            <div
              xmlns="http://www.w3.org/1999/xhtml"
              style="
                backdrop-filter: blur(16px);
                clip-path: url(#bgblur_left);
                height: 100%;
                width: 100%;
              "
            ></div>
          </foreignObject>
          <path
            d="M94.0518 1.91504C110.003 -3.11856 126.25 8.79131 126.25 25.5176V380.037C126.25 396.763 110.003 408.673 94.0518 403.64L23.6445 381.421C10.0164 377.12 0.75 364.48 0.75 350.189V55.3652C0.75 41.0746 10.0164 28.4344 23.6445 24.1338L94.0518 1.91504Z"
            fill="url(#paint0_left)"
            fill-opacity="0.4"
            stroke="url(#paint1_left)"
            stroke-width="1.5"
          />
          <defs>
            <clipPath id="bgblur_left" transform="translate(32 32)">
              <path
                d="M94.0518 1.91504C110.003 -3.11856 126.25 8.79131 126.25 25.5176V380.037C126.25 396.763 110.003 408.673 94.0518 403.64L23.6445 381.421C10.0164 377.12 0.75 364.48 0.75 350.189V55.3652C0.75 41.0746 10.0164 28.4344 23.6445 24.1338L94.0518 1.91504Z"
              />
            </clipPath>
            <linearGradient
              id="paint0_left"
              x1="63.5"
              y1="-7.22266"
              x2="63.5"
              y2="412.777"
              gradientUnits="userSpaceOnUse"
            >
              <stop />
              <stop offset="1" stop-color="#2A3D7C" />
            </linearGradient>
            <linearGradient
              id="paint1_left"
              x1="1.5"
              y1="408.538"
              x2="275.321"
              y2="153.86"
              gradientUnits="userSpaceOnUse"
            >
              <stop stop-color="#BDBCFF" stop-opacity="0" />
              <stop offset="1" stop-color="#8988C4" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <!-- 中间主卡片 -->
      <div class="center-card">
        <Transition name="card-slide" mode="out-in">
          <div class="center-card-content" :key="activeIndex" v-if="currentCard">
            <div class="center-card-border"></div>
            <div class="card-icon-area">
              <div class="card-icon-glow"></div>
              <div class="card-icon-circle">
                <svg viewBox="0 0 24 24" fill="none" v-html="currentCard.iconSvg"></svg>
              </div>
            </div>
            <h3 class="card-title">{{ currentCard.company }}</h3>
            <p class="card-subtitle">{{ currentCard.agentType }}</p>
            <div class="card-status-pill">
              <span class="dot"></span>
              <span>{{ currentCard.statusText }}</span>
            </div>
            <div class="card-stats-row">
              <div v-for="stat in currentCard.stats" :key="stat.label" class="stat-item">
                <span class="stat-label">{{ stat.label }}</span>
                <span class="stat-num">{{ stat.value }}</span>
              </div>
            </div>
            <div class="card-feat-row">
              <div v-for="feat in currentCard.features" :key="feat.name" class="feat-chip">
                <svg viewBox="0 0 16 16" fill="none" v-html="feat.iconSvg"></svg>
                <span>{{ feat.name }}</span>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- 右侧卡片边缘 -->
      <div class="peek-card peek-right" @click="next">
        <svg
          width="127"
          height="406"
          viewBox="0 0 127 406"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style="transform: scaleX(-1)"
        >
          <foreignObject x="-32" y="-32" width="191" height="469.555">
            <div
              xmlns="http://www.w3.org/1999/xhtml"
              style="
                backdrop-filter: blur(16px);
                clip-path: url(#bgblur_right);
                height: 100%;
                width: 100%;
              "
            ></div>
          </foreignObject>
          <path
            d="M94.0518 1.91504C110.003 -3.11856 126.25 8.79131 126.25 25.5176V380.037C126.25 396.763 110.003 408.673 94.0518 403.64L23.6445 381.421C10.0164 377.12 0.75 364.48 0.75 350.189V55.3652C0.75 41.0746 10.0164 28.4344 23.6445 24.1338L94.0518 1.91504Z"
            fill="url(#paint0_right)"
            fill-opacity="0.4"
            stroke="url(#paint1_right)"
            stroke-width="1.5"
          />
          <defs>
            <clipPath id="bgblur_right" transform="translate(32 32)">
              <path
                d="M94.0518 1.91504C110.003 -3.11856 126.25 8.79131 126.25 25.5176V380.037C126.25 396.763 110.003 408.673 94.0518 403.64L23.6445 381.421C10.0164 377.12 0.75 364.48 0.75 350.189V55.3652C0.75 41.0746 10.0164 28.4344 23.6445 24.1338L94.0518 1.91504Z"
              />
            </clipPath>
            <linearGradient
              id="paint0_right"
              x1="63.5"
              y1="-7.22266"
              x2="63.5"
              y2="412.777"
              gradientUnits="userSpaceOnUse"
            >
              <stop />
              <stop offset="1" stop-color="#2A3D7C" />
            </linearGradient>
            <linearGradient
              id="paint1_right"
              x1="1.5"
              y1="408.538"
              x2="275.321"
              y2="153.86"
              gradientUnits="userSpaceOnUse"
            >
              <stop stop-color="#BDBCFF" stop-opacity="0" />
              <stop offset="1" stop-color="#8988C4" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getAgentCards, type AgentCard } from '../api/user'

const cards = ref<AgentCard[]>([])
const activeIndex = ref(0)

const fetchCards = async () => {
  try {
    const res = await getAgentCards()
    if (res.code === 200) {
      cards.value = res.data
    }
  } catch {
    /* handled by interceptor */
  }
}

onMounted(fetchCards)

const currentCard = computed(() => cards.value[activeIndex.value] || null)

function prev() {
  if (cards.value.length === 0) return
  activeIndex.value = (activeIndex.value - 1 + cards.value.length) % cards.value.length
}

function next() {
  if (cards.value.length === 0) return
  activeIndex.value = (activeIndex.value + 1) % cards.value.length
}

defineExpose({ scrollToAgent })

function scrollToAgent(agentId: string) {
  const idx = cards.value.findIndex((c) => c.id === agentId)
  if (idx >= 0) {
    activeIndex.value = idx
  }
}
</script>

<style scoped lang="scss">
.agent-carousel-section {
  position: relative;
  z-index: 2;
  padding: 20px 0 40px;
}

.carousel-layout {
  position: relative;
  width: 1008px;
  height: 564px;
  margin: 0 auto;
}

.peek-card {
  position: absolute;
  cursor: pointer;
  z-index: 1;
  transition: transform 0.3s;

  &:hover {
    transform: scale(1.03);
  }

  svg {
    display: block;
  }
}

.peek-left {
  left: 0;
  top: -10px;
}

.peek-right {
  right: 0;
  top: 164px;
}

.center-card {
  position: absolute;
  left: 170px;
  top: 32px;
  width: 668px;
  height: 500px;
  z-index: 5;
}

.center-card-border {
  position: absolute;
  inset: 0;
  border-radius: 32px;
  padding: 2.5px;
  background: linear-gradient(
    45deg,
    rgba(49, 137, 255, 1) 0%,
    rgba(121, 255, 217, 1) 47%,
    rgba(179, 86, 243, 1) 100%
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  z-index: 1;
}

.center-card-content {
  position: absolute;
  inset: 0;
  border-radius: 32px;
  background: linear-gradient(180deg, rgba(0, 0, 0, 1) 0%, rgba(42, 61, 124, 1) 100%);
  backdrop-filter: blur(32px);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28px 32px;
  overflow: hidden;
}

/* 卡片切换过渡：缩放+淡入淡出 */
.card-slide-enter-active {
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.card-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.55, 0.06, 0.68, 0.19);
}

.card-slide-enter-from {
  opacity: 0;
  transform: scale(0.88) translateY(20px);
}

.card-slide-leave-to {
  opacity: 0;
  transform: scale(0.92) translateY(-15px);
}

/* 图标 */
.card-icon-area {
  position: relative;
  width: 124px;
  height: 124px;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.card-icon-glow {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 104px;
  height: 67px;
  border-radius: 50%;
  background: #a09fff;
  filter: blur(17px);
  opacity: 0.6;
}

.card-icon-circle {
  position: absolute;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: linear-gradient(180deg, rgba(189, 188, 255, 1) 0%, rgba(148, 142, 255, 1) 74%);
  box-shadow: inset 0 0 10px rgba(81, 72, 252, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 36px;
    height: 36px;
  }
}

.card-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 28px;
  font-weight: 600;
  color: #fff;
  text-align: center;
  line-height: 1.5;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
  margin: 0;
}

.card-subtitle {
  font-family: 'PingFang SC', sans-serif;
  font-size: 28px;
  font-weight: 600;
  color: #fff;
  text-align: center;
  line-height: 1.5;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
  margin: 0 0 14px;
}

.card-status-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 24px;
  border-radius: 32px;
  background: rgba(255, 255, 255, 0.1);
  font-size: 14px;
  color: #c7c6c9;
  margin-bottom: 18px;
  flex-shrink: 0;
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #15ffa9;
  flex-shrink: 0;
}

.card-stats-row {
  display: flex;
  gap: 60px;
  margin-bottom: 18px;
  flex-shrink: 0;
}

.stat-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.stat-label {
  font-size: 16px;
  color: #fff;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

.stat-num {
  font-size: 24px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

.card-feat-row {
  display: flex;
  gap: 16px;
  flex-shrink: 0;
}

.feat-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #a7a6aa;

  svg {
    width: 16px;
    height: 16px;
  }
}
</style>
