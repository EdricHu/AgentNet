<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { OWNER_META } from '@/config/agentCatalog'
import type { StepStatus, Task, TaskStatus } from '@/types/agent'

const store = useAgentNetworkStore()
const router = useRouter()
function goTask(id: string) {
  router.push(`/tasks/${id}`)
}

const promptText = ref('')

// 最近 5 个任务（store.tasks 已是最新在最前）
const recentTasks = computed<Task[]>(() => store.tasks.slice(0, 5))

const STATUS_TAG: Record<TaskStatus, { type: 'primary' | 'success' | 'info' | 'danger'; label: string }> = {
  running: { type: 'primary', label: '进行中' },
  done: { type: 'success', label: '已完成' },
  queued: { type: 'info', label: '排队中' },
  failed: { type: 'danger', label: '失败' },
}

function submit() {
  const text = promptText.value.trim()
  if (!text) {
    ElMessage.warning('请先描述你的任务')
    return
  }
  store.submitTask(text)
  promptText.value = ''
}

function stepStatusMeta(status: StepStatus): { dot: string; label: string } {
  switch (status) {
    case 'running':
      return { dot: 'spinner', label: '执行中' }
    case 'done':
      return { dot: 'done', label: '已完成' }
    case 'failed':
      return { dot: 'failed', label: '失败' }
    default:
      return { dot: 'pending', label: '等待' }
  }
}

function summarize(text: string, max = 48): string {
  return text.length > max ? `${text.slice(0, max)}…` : text
}

function initiatorMeta(task: Task) {
  const type = task.initiatorType ?? 'personal'
  return OWNER_META[type]
}
</script>

<template>
  <div class="task-console">
    <!-- 输入区 -->
    <el-card shadow="never" class="console-input">
      <div class="input-row">
        <el-input
          v-model="promptText"
          type="textarea"
          :rows="2"
          resize="none"
          placeholder="帮我规划北京3日游并预订酒店和餐厅"
          @keydown.ctrl.enter="submit"
        />
      </div>
      <div class="input-actions">
        <el-button type="primary" :disabled="!promptText.trim()" @click="submit">
          下达任务
        </el-button>
        <span v-if="store.activeCallCount > 0" class="cooperating">
          当前 {{ store.activeCallCount }} 个智能体协作中…
        </span>
      </div>
    </el-card>

    <!-- 任务列表 -->
    <div v-if="recentTasks.length" class="task-list">
      <el-card
        v-for="task in recentTasks"
        :key="task.id"
        shadow="hover"
        class="task-card"
        @click="goTask(task.id)"
      >
        <div class="task-header">
          <div class="task-head-left">
            <span
              v-if="task.initiatorType"
              class="task-owner"
              :style="{ color: initiatorMeta(task).color, borderColor: initiatorMeta(task).color }"
            >
              {{ initiatorMeta(task).icon }} {{ initiatorMeta(task).short }} · {{ task.initiatorName }}
            </span>
            <span class="task-prompt" :title="task.prompt">{{ summarize(task.prompt) }}</span>
          </div>
          <el-tag :type="STATUS_TAG[task.status].type" size="small" effect="light">
            {{ STATUS_TAG[task.status].label }}
          </el-tag>
        </div>

        <!-- 步骤流 -->
        <div class="step-flow">
          <template v-for="(step, idx) in task.steps" :key="step.id">
            <div class="step" :class="`step-${step.status}`">
              <span class="step-status" :class="`is-${stepStatusMeta(step.status).dot}`">
                <span v-if="stepStatusMeta(step.status).dot === 'spinner'" class="spinner" />
                <span v-else-if="stepStatusMeta(step.status).dot === 'done'">✅</span>
                <span v-else-if="stepStatusMeta(step.status).dot === 'failed'">❌</span>
                <span v-else class="dot-gray" />
                {{ stepStatusMeta(step.status).label }}
              </span>
              <div class="step-body">
                <span class="step-agent">{{ step.agentName }}</span>
                <span class="step-action">{{ step.action }}</span>
                <div v-if="step.status === 'done' && step.output" class="step-output">
                  {{ step.output }}
                </div>
              </div>
            </div>
            <div v-if="idx < task.steps.length - 1" class="step-arrow">→</div>
          </template>
        </div>

        <!-- 完成结果 -->
        <div v-if="task.status === 'done' && task.result" class="task-result">
          {{ task.result }}
        </div>
        <div v-else-if="task.status === 'failed' && task.result" class="task-result is-failed">
          {{ task.result }}
        </div>
      </el-card>
    </div>

    <!-- 空状态 -->
    <el-empty v-else description="还没有任务，试着下达一个吧" />
  </div>
</template>

<style scoped>
.task-console {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 覆盖 Element Plus 卡片默认白底 */
.console-input :deep(.el-card__body),
.task-card :deep(.el-card__body) {
  padding: 16px;
  color: var(--c-text);
}

.console-input,
.task-card {
  border-radius: 14px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  color: var(--c-text);
}

.console-input :deep(.el-textarea__inner),
.task-card :deep(.el-textarea__inner) {
  background: rgba(255, 255, 255, 0.04);
  color: var(--c-text);
  box-shadow: none;
  border: 1px solid var(--c-border);
}

.console-input :deep(.el-textarea__inner)::placeholder,
.task-card :deep(.el-textarea__inner)::placeholder {
  color: var(--c-text-mute);
}

.input-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 10px;
}

.cooperating {
  font-size: 13px;
  color: #7aa2ff;
}

.task-card {
  cursor: pointer;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 460px;
  overflow-y: auto;
  padding-right: 4px;
}

.task-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.task-head-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  margin-right: 10px;
}

.task-owner {
  align-self: flex-start;
  flex: 0 0 auto;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.04);
  white-space: nowrap;
}

.task-prompt {
  font-weight: 600;
  font-size: 14px;
  color: #e9eef8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.step-flow {
  display: flex;
  flex-direction: column;
}

.step {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.045);
}

.step-running {
  background: rgba(91, 140, 255, 0.12);
}

.step-done {
  background: rgba(52, 211, 153, 0.1);
}

.step-failed {
  background: rgba(245, 108, 108, 0.12);
}

.step-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  white-space: nowrap;
  color: #9aa4ba;
  flex-shrink: 0;
  width: 64px;
}

.step-status.is-done {
  color: #4fd6a0;
}

.step-status.is-running {
  color: #7aa2ff;
}

.step-status.is-failed {
  color: #f78a8a;
}

.dot-gray {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #6b7488;
  display: inline-block;
}

.spinner {
  width: 12px;
  height: 12px;
  border: 2px solid #7aa2ff;
  border-top-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.step-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.step-agent {
  font-size: 13px;
  font-weight: 600;
  color: #e9eef8;
}

.step-action {
  font-size: 12px;
  color: #aab4c8;
}

.step-output {
  font-size: 12px;
  color: #9aa4ba;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 6px;
  padding: 4px 6px;
  margin-top: 4px;
}

.step-arrow {
  align-self: flex-start;
  color: #6b7488;
  font-size: 14px;
  padding: 2px 0 2px 18px;
}

.task-result {
  margin-top: 12px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #8fe0b4;
  background: rgba(52, 211, 153, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.3);
}

.task-result.is-failed {
  color: #f78a8a;
  background: rgba(245, 108, 108, 0.12);
  border-color: rgba(245, 108, 108, 0.3);
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
}
</style>
