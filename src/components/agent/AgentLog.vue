<script setup lang="ts">
import { computed } from 'vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'
import { maskText } from '@/composables/useDesensitize'
import type { AgentLogEntry } from '@/types/agent'

const store = useAgentNetworkStore()

const logs = computed<AgentLogEntry[]>(() => store.logs)

const fmt = (t: number) =>
  new Date(t).toLocaleTimeString('zh-CN', { hour12: false })

/** 正文：敏感且未登录时脱敏，否则原样显示 */
function displayText(entry: AgentLogEntry): string {
  if (entry.sensitive && !store.isLoggedIn) return maskText(entry.text)
  return entry.text
}

/** 是否需要展示"登录查看"提示 */
function needLoginHint(entry: AgentLogEntry): boolean {
  return entry.sensitive && !store.isLoggedIn
}
</script>

<template>
  <div class="agent-log">
    <el-timeline class="agent-log__timeline">
      <el-timeline-item
        v-for="entry in logs"
        :key="entry.id"
        :timestamp="fmt(entry.createdAt)"
        placement="top"
        :color="CATEGORY_META[entry.category].color"
        :hollow="needLoginHint(entry)"
      >
        <div class="agent-log__item">
          <div class="agent-log__head">
            <el-tag
              size="small"
              effect="light"
              :style="{
                color: CATEGORY_META[entry.category].color,
                borderColor: CATEGORY_META[entry.category].color,
                backgroundColor: CATEGORY_META[entry.category].color + '14',
              }"
            >
              {{ CATEGORY_META[entry.category].icon }}
              {{ CATEGORY_META[entry.category].label }}
            </el-tag>
            <span class="agent-log__agent">{{ entry.agentName }}</span>
          </div>
          <p class="agent-log__text">
            {{ displayText(entry) }}
            <span v-if="needLoginHint(entry)" class="agent-log__lock">🔒登录查看</span>
          </p>
        </div>
      </el-timeline-item>
    </el-timeline>

    <p v-if="logs.length === 0" class="agent-log__empty">暂无智能体日志</p>
  </div>
</template>

<style scoped>
.agent-log {
  max-height: 360px;
  overflow-y: auto;
  padding: 4px 12px 4px 0;
}

.agent-log__timeline {
  padding-top: 8px;
}

.agent-log__item {
  padding-bottom: 2px;
}

.agent-log__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.agent-log__agent {
  font-size: 13px;
  font-weight: 600;
  color: #e9eef8;
}

.agent-log__text {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #aab4c8;
  word-break: break-word;
}

.agent-log__lock {
  margin-left: 4px;
  font-size: 12px;
  color: #909399;
  cursor: default;
  user-select: none;
}

.agent-log__empty {
  text-align: center;
  color: #6b7488;
  font-size: 13px;
  padding: 24px 0;
}
</style>
