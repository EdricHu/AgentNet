<template>
  <!-- 智能体图标：纯展示组件，位置由外部（CSS2D/Three.js）控制 -->
  <div
    class="agent-icon"
    :class="[`agent-${type}`, { expanded: isHovered && name }]"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <div class="glow-bg" :style="glowStyle"></div>

    <div class="icon-body" :style="bodyStyle">
      <div class="icon-inner">
        <svg
          class="agent-inner-svg"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="2" y="2" width="20" height="20"
            :rx="iconType === 'generic' ? 10 : 4"
            :fill="iconBg"
          />

          <g v-if="iconType === 'search'">
            <circle cx="11" cy="10" r="4" stroke="white" stroke-width="1.5" fill="none" />
            <line x1="14" y1="13" x2="18" y2="17" stroke="white" stroke-width="1.5" stroke-linecap="round" />
          </g>

          <g v-if="iconType === 'chart'">
            <rect x="6" y="12" width="3" height="6" rx="1" fill="white" opacity="0.8" />
            <rect x="10.5" y="8" width="3" height="10" rx="1" fill="white" />
            <rect x="15" y="5" width="3" height="13" rx="1" fill="white" opacity="0.8" />
          </g>

          <g v-if="iconType === 'leaf'">
            <path d="M8 16C8 16 8 8 16 6C16 6 16 14 8 16Z" fill="white" opacity="0.9" />
            <line x1="8" y1="16" x2="14" y2="8" stroke="rgba(0,100,0,0.3)" stroke-width="0.8" />
          </g>

          <g v-if="iconType === 'tag'">
            <path d="M7 6H13L18 12L13 18H7L12 12L7 6Z" fill="white" opacity="0.85" />
            <circle cx="9" cy="9" r="1.5" fill="rgba(0,0,0,0.3)" />
          </g>

          <g v-if="iconType === 'money'">
            <circle cx="12" cy="12" r="6" stroke="white" stroke-width="1.2" fill="none" />
            <text x="12" y="15" text-anchor="middle" fill="white" font-size="9" font-weight="bold">¥</text>
          </g>

          <g v-if="iconType === 'line-chart'">
            <polyline points="6,16 9,10 12,13 15,7 18,9" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="9" cy="10" r="1.2" fill="white" />
            <circle cx="15" cy="7" r="1.2" fill="white" />
          </g>

          <g v-if="iconType === 'truck'">
            <rect x="4" y="8" width="10" height="7" rx="1" fill="white" opacity="0.85" />
            <path d="M14 10H17L19 13V15H14V10Z" fill="white" opacity="0.7" />
            <circle cx="8" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)" />
            <circle cx="16" cy="16" r="1.5" fill="white" stroke="rgba(0,0,0,0.2)" />
          </g>

          <g v-if="iconType === 'clipboard'">
            <rect x="6" y="5" width="12" height="14" rx="2" stroke="white" stroke-width="1.2" fill="none" />
            <rect x="9" y="3" width="6" height="3" rx="1" fill="white" opacity="0.8" />
            <line x1="9" y1="11" x2="15" y2="11" stroke="white" stroke-width="1" opacity="0.6" />
            <line x1="9" y1="14" x2="13" y2="14" stroke="white" stroke-width="1" opacity="0.6" />
          </g>

          <g v-if="iconType === 'megaphone'">
            <path d="M6 9V15H9L15 18V6L9 9H6Z" fill="white" opacity="0.85" />
            <path d="M17 9.5C18 10.5 18 13.5 17 14.5" stroke="white" stroke-width="1.2" fill="none" stroke-linecap="round" />
          </g>

          <g v-if="iconType === 'bank'">
            <path d="M5 10L12 5L19 10H5Z" fill="white" opacity="0.85" />
            <rect x="7" y="11" width="2" height="5" fill="white" opacity="0.7" />
            <rect x="11" y="11" width="2" height="5" fill="white" opacity="0.7" />
            <rect x="15" y="11" width="2" height="5" fill="white" opacity="0.7" />
            <rect x="5" y="16" width="14" height="2" rx="0.5" fill="white" opacity="0.85" />
          </g>

          <g v-if="iconType === 'generic'">
            <circle cx="12" cy="10" r="3" fill="white" opacity="0.6" />
            <circle cx="12" cy="12" r="6" stroke="white" stroke-width="0.8" fill="none" opacity="0.4" />
          </g>
        </svg>
      </div>

      <Transition name="label-fade">
        <span v-if="isHovered && name" class="agent-name">{{ name }}</span>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Props {
  name?: string
  type?: string
  iconType?: string
  size?: number
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  name: '',
  type: 'default',
  iconType: 'generic',
  size: 48,
  color: '#6030ff',
})

const isHovered = ref(false)

const iconBg = computed(() => {
  const bgMap: Record<string, string> = {
    search: '#5148fc',
    chart: '#4881fc',
    leaf: '#61dca5',
    tag: '#fcc04d',
    money: '#6030ff',
    'line-chart': '#2c62e6',
    truck: '#3fa87e',
    clipboard: '#c55aff',
    megaphone: '#a855f7',
    bank: '#4087f4',
    generic: 'rgba(100,100,180,0.5)',
  }
  return bgMap[props.iconType] || bgMap.generic
})

const glowStyle = computed(() => ({
  width: `${props.size * 1.2}px`,
  height: `${props.size}px`,
  background: `linear-gradient(232deg, rgba(21,255,169,1) 0%, rgba(76,246,255,1) 14%, rgba(131,234,255,1) 45%, rgba(195,90,255,1) 78%, rgba(198,43,255,1) 100%)`,
  filter: `blur(${props.size * 0.7}px)`,
}))

const bodyStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
}))
</script>

<style scoped lang="scss">
.agent-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: filter 0.3s ease;

  &:hover {
    z-index: 20;
  }
}

.glow-bg {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  opacity: 0.5;
  transition: opacity 0.3s;

  .agent-icon:hover & {
    opacity: 0.8;
  }
}

.icon-body {
  position: relative;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(24, 15, 78, 1) 1%, rgba(33, 15, 96, 1) 100%);
  box-shadow: inset 0 0 18px rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  overflow: visible;
  flex-shrink: 0;

  .expanded & {
    border-radius: 24px;
    width: auto !important;
    min-width: 140px;
    padding: 0 16px;
    gap: 6px;
    flex-direction: row;
  }
}

.icon-inner {
  width: 60%;
  height: 60%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .expanded & {
    width: 24px;
    height: 24px;
  }
}

.agent-inner-svg {
  width: 100%;
  height: 100%;
}

.agent-name {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #ead9fe;
  white-space: nowrap;
  text-shadow: 0 6px 38px rgba(0, 0, 0, 1);
}

.label-fade-enter-active,
.label-fade-leave-active {
  transition: all 0.3s ease;
}

.label-fade-enter-from,
.label-fade-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}
</style>
