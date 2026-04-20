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
const ANIM_DURATION = 600

export const useChinaStatsStore = defineStore('chinaStats', () => {
  const statsItems = ref<StatsItem[]>(
    STATS_CFG.map((c) => ({ label: c.label, value: c.base, unit: c.unit })),
  )

  const targetValues: number[] = STATS_CFG.map((c) => c.base)
  const animRafs: (number | null)[] = STATS_CFG.map(() => null)

  let bumpTimer: ReturnType<typeof setTimeout> | null = null
  let started = false

  function animateTo(index: number, target: number) {
    if (animRafs[index]) {
      cancelAnimationFrame(animRafs[index]!)
      animRafs[index] = null
    }
    const from = statsItems.value[index].value
    if (from === target) return
    const start = performance.now()

    function tick(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / ANIM_DURATION, 1)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      statsItems.value[index].value = Math.round(from + (target - from) * eased)
      if (progress < 1) {
        animRafs[index] = requestAnimationFrame(tick)
      } else {
        animRafs[index] = null
      }
    }
    animRafs[index] = requestAnimationFrame(tick)
  }

  function bump() {
    STATS_CFG.forEach((cfg, i) => {
      if (targetValues[i] >= cfg.max) return
      const [lo, hi] = cfg.incRange
      const inc = Math.floor(Math.random() * (hi - lo + 1)) + lo
      targetValues[i] = Math.min(targetValues[i] + inc, cfg.max)
      animateTo(i, targetValues[i])
    })
    bumpTimer = setTimeout(bump, BUMP_INTERVAL)
  }

  function start() {
    if (started) return
    started = true
    bumpTimer = setTimeout(bump, BUMP_INTERVAL)
  }

  function stop() {
    started = false
    if (bumpTimer) {
      clearTimeout(bumpTimer)
      bumpTimer = null
    }
    animRafs.forEach((raf, i) => {
      if (raf) {
        cancelAnimationFrame(raf)
        animRafs[i] = null
      }
    })
  }

  return { statsItems, start, stop }
})
