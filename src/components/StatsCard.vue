
<template>
  <div class="stats-card">
    <div v-for="item in items" :key="item.label" class="stats-card__item">
      <div class="stats-card__value-row">
        <span class="stats-card__number">{{ formatNumber(item.value) }}</span>
        <span v-if="item.unit" class="stats-card__unit">{{ item.unit }}</span>
      </div>
      <span class="stats-card__label">{{ item.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface StatsItem {
  label: string
  value: number
  unit?: string
}

defineProps<{
  items: StatsItem[]
}>()

function formatNumber(v: number): string {
  return v.toLocaleString()
}
</script>

<style scoped lang="scss">
.stats-card {
  display: flex;
  gap: 52px;
  pointer-events: none;
}

.stats-card__item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stats-card__value-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.stats-card__number {
  font-family: 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 42px;
  font-weight: 600;
  line-height: 0.76;
  color: #ffffff;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

.stats-card__unit {
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 0.75;
  color: #ffffff;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}

.stats-card__label {
  margin-top: 8px;
  font-family: 'PingFang SC', sans-serif;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.78;
  color: #ffffff;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 1);
}
</style>
