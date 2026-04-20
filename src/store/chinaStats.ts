import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { StatsItem } from '@/components/common/StatsCard.vue'

/**
 * 撮合统计全局 store
 * 页面打开即启动递增，直到页面关闭。各组件只读 `statsItems` 展示当前值。
 */
const STATS_CFG = [
  { label: '撮合成单量', base: 324, unit: '单', max: 50000, incRange: [5, 30] as const },
  { label: '成单金额', base: 96000, unit: '万', max: 5000000, incRange: [200, 1200] as const },
] as const

const BUMP_INTERVAL = 3000

export const useChinaStatsStore = defineStore('chinaStats', () => {
  const statsItems = ref<StatsItem[]>(
    STATS_CFG.map((c) => ({ label: c.label, value: c.base, unit: c.unit })),
  )

  let bumpTimer: ReturnType<typeof setTimeout> | null = null
  let started = false

  function bump() {
    STATS_CFG.forEach((cfg, i) => {
      if (statsItems.value[i].value >= cfg.max) return
      const [lo, hi] = cfg.incRange
      const inc = Math.floor(Math.random() * (hi - lo + 1)) + lo
      statsItems.value[i].value = Math.min(statsItems.value[i].value + inc, cfg.max)
    })
    bumpTimer = setTimeout(bump, BUMP_INTERVAL)
  }

  /** 页面加载后调用一次即可，重复调用安全 */
  function start() {
    if (started) return
    started = true
    bumpTimer = setTimeout(bump, BUMP_INTERVAL)
  }

  /** 页面卸载时调用 */
  function stop() {
    started = false
    if (bumpTimer) {
      clearTimeout(bumpTimer)
      bumpTimer = null
    }
  }

  return { statsItems, start, stop }
})
