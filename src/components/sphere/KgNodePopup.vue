<template>
  <Transition name="kg-popup">
    <div v-if="node" class="kg-popup" :style="positionStyle">
      <div class="kg-popup__distance">{{ node.distanceLabel }}</div>

      <div class="kg-popup__logo-wrap">
        <div class="kg-popup__logo-frame">
          <img :src="node.logoUrl" alt="" class="kg-popup__logo-img" />
        </div>
      </div>

      <div class="kg-popup__title">
        {{ node.company }}<br />{{ node.agentType }}
      </div>

      <div class="kg-popup__status">
        <span class="kg-popup__status-dot"></span>
        <span class="kg-popup__status-text">{{ node.statusText }}</span>
      </div>

      <div class="kg-popup__stats">
        <div v-for="s in node.stats" :key="s.label" class="kg-popup__stat-item">
          <span class="kg-popup__stat-label">{{ s.label }}</span>
          <span class="kg-popup__stat-value">{{ s.value }}</span>
        </div>
      </div>

      <div class="kg-popup__features">
        <div v-for="f in node.features" :key="f.name" class="kg-popup__feature-item">
          <svg
            class="kg-popup__feature-icon"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            v-html="f.iconSvg"
          ></svg>
          <span class="kg-popup__feature-name">{{ f.name }}</span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { KnowledgeGraphNode } from '../../config/agents'

const props = defineProps<{
  node: KnowledgeGraphNode | null
  top: number
  left: number
}>()

const positionStyle = computed(() => ({
  top: `${props.top}px`,
  left: `${props.left}px`,
}))
</script>

<style scoped lang="scss">
.kg-popup {
  position: fixed;
  z-index: 30;
  width: 457px;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(16, 4, 37, 1) 0%, rgba(15, 29, 73, 1) 100%);
  backdrop-filter: blur(32px);
  padding: 16px 0 24px;
  pointer-events: auto;
  box-shadow:
    0 24px 80px rgba(0, 0, 0, 0.55),
    0 0 1px rgba(255, 255, 255, 0.08) inset;
}

.kg-popup__distance {
  padding: 0 27px;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 2.29;
  color: rgba(255, 255, 255, 0.6);
}

.kg-popup__logo-wrap {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

.kg-popup__logo-frame {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  border: 2px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 0 31px rgba(148, 142, 255, 1);
  overflow: hidden;
}

.kg-popup__logo-img {
  width: 52px;
  height: 52px;
  object-fit: contain;
}

.kg-popup__title {
  margin-top: 24px;
  font-family: 'PingFang SC', sans-serif;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.5;
  color: #ffffff;
  text-align: center;
  padding: 0 66px;
}

.kg-popup__status {
  margin: 20px auto 0;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 24px;
  border-radius: 32px;
  background: rgba(255, 255, 255, 0.1);
  width: fit-content;
  margin-left: auto;
  margin-right: auto;
  display: flex;
  justify-content: center;
  margin-left: 39px;
  margin-right: 39px;
}

.kg-popup__status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #15ffa9;
  flex-shrink: 0;
}

.kg-popup__status-text {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.57;
  color: #c7c6c9;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

.kg-popup__stats {
  display: flex;
  justify-content: center;
  gap: 80px;
  margin-top: 24px;
  padding: 0 60px;
}

.kg-popup__stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.kg-popup__stat-label {
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 2;
  color: #ffffff;
}

.kg-popup__stat-value {
  font-family: 'PingFang SC', sans-serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.33;
  color: #ffffff;
}

.kg-popup__features {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-top: 24px;
  padding: 0 60px;
}

.kg-popup__feature-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.kg-popup__feature-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.kg-popup__feature-name {
  font-family: 'PingFang SC', sans-serif;
  font-size: 13px;
  font-weight: 400;
  line-height: 2.46;
  text-transform: uppercase;
  color: #a7a6aa;
  white-space: nowrap;
}

.kg-popup-enter-active,
.kg-popup-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}

.kg-popup-enter-from,
.kg-popup-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
