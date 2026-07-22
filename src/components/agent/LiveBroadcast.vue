<script setup lang="ts">
import { computed } from 'vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { OWNER_META } from '@/config/agentCatalog'
import { pickMessage } from '@/composables/useDesensitize'
import type { BroadcastEvent, BroadcastKind } from '@/types/agent'

const store = useAgentNetworkStore()

const ownerMeta = (e: BroadcastEvent) => OWNER_META[e.initiatorType ?? 'personal']

/** 最多展示最新 12 条，超出滚动 */
const visible = computed<BroadcastEvent[]>(() => store.broadcasts.slice(0, 12))

const fmt = (t: number) => new Date(t).toLocaleTimeString('zh-CN', { hour12: false })

/** kind → 标签样式与中文文案 */
const TAG_META: Record<BroadcastKind, { type: 'primary' | 'success' | 'warning' | 'danger' | 'info'; color?: string; label: string }> = {
  task_start: { type: 'primary', label: '任务开始' },
  agent_call: { type: 'primary', color: '#b98bff', label: '调用智能体' },
  agent_done: { type: 'success', label: '智能体完成' },
  agent_fail: { type: 'danger', label: '执行失败' },
  task_done: { type: 'warning', label: '任务完成' },
  milestone: { type: 'danger', label: '里程碑' },
}
</script>

<template>
  <section class="live-broadcast">
    <header class="lb-header">
      <div class="lb-title">
        <span class="lb-dot" aria-hidden="true"></span>
        <h3>📣 实时播报</h3>
      </div>
      <span class="lb-status">
        <span class="lb-status-dot" aria-hidden="true"></span>
        在线智能体协作中
      </span>
    </header>

    <div class="lb-list-wrap">
      <TransitionGroup name="bc-list" tag="ul" class="lb-list">
        <li v-for="event in visible" :key="event.id" class="lb-item">
          <span class="lb-time">{{ fmt(event.createdAt) }}</span>

          <span
            v-if="event.initiatorType"
            class="lb-owner"
            :style="{ color: ownerMeta(event).color, borderColor: ownerMeta(event).color }"
          >
            {{ ownerMeta(event).short }}
          </span>

          <p class="lb-msg">
            {{ pickMessage(event, store.isLoggedIn) }}
            <span v-if="event.privacy === 'login' && !store.isLoggedIn" class="lb-lock">🔒登录看完整</span>
          </p>

          <el-tag
            class="lb-tag"
            :type="TAG_META[event.kind].type"
            :color="TAG_META[event.kind].color"
            effect="dark"
            size="small"
          >
            {{ TAG_META[event.kind].label }}
          </el-tag>
        </li>
      </TransitionGroup>

      <p v-if="visible.length === 0" class="lb-empty">暂无播报，正在连接互联网络…</p>
    </div>
  </section>
</template>

<style scoped>
.live-broadcast {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-left: 4px solid rgba(247, 183, 51, 0.7);
  border-radius: 14px;
  padding: 14px 16px 16px;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.lb-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.lb-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.lb-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #ffd98a;
  letter-spacing: 0.5px;
}

/* 红色脉动圆点 */
.lb-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ef4444;
  box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6);
  animation: lb-pulse 1.4s ease-out infinite;
}

@keyframes lb-pulse {
  0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6); }
  70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
  100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

.lb-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--c-text-dim);
}

.lb-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 6px rgba(52, 211, 153, 0.8);
}

.lb-list-wrap {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.lb-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.lb-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  transition: background 0.2s ease;
}

.lb-owner {
  flex: 0 0 auto;
  align-self: center;
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.05);
  white-space: nowrap;
}

.lb-item:hover {
  background: rgba(255, 255, 255, 0.07);
}

.lb-time {
  flex: 0 0 auto;
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  color: var(--c-text-mute);
  padding-top: 1px;
  min-width: 58px;
}

.lb-msg {
  flex: 1 1 auto;
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #d7deec;
  word-break: break-word;
  white-space: pre-wrap;
}

.lb-lock {
  display: inline-block;
  margin-left: 4px;
  font-size: 11px;
  color: #b9c2d6;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 6px;
  padding: 0 4px;
}

.lb-tag {
  flex: 0 0 auto;
  align-self: center;
}

.lb-empty {
  text-align: center;
  color: var(--c-text-mute);
  font-size: 13px;
  padding: 20px 0;
}

/* TransitionGroup 新条目滑入 */
.bc-list-enter-active,
.bc-list-leave-active {
  transition: all 0.35s ease;
}
.bc-list-enter-from {
  opacity: 0;
  transform: translateX(-16px);
}
.bc-list-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
.bc-list-leave-active {
  position: absolute;
  width: calc(100% - 20px);
}

/* 尊重用户的减少动效偏好 */
@media (prefers-reduced-motion: reduce) {
  .lb-dot {
    animation: none;
  }
  .bc-list-enter-active,
  .bc-list-leave-active {
    transition: none;
  }
}
</style>
