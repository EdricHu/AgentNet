<script setup lang="ts">
import { computed } from 'vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import NavHeader from '@/components/layout/NavHeader.vue'
import FooterSection from '@/components/layout/FooterSection.vue'
import TaskConsole from '@/components/agent/TaskConsole.vue'

const store = useAgentNetworkStore()
const runningCount = computed(() => store.tasks.filter((t) => t.status === 'running').length)
</script>

<template>
  <div class="console-page">
    <NavHeader />

    <section class="cp-head">
      <div class="cp-glow" aria-hidden="true" />
      <div class="cp-head-inner">
        <span class="cp-badge"><i class="cp-dot" /> 任务控制台</span>
        <h1 class="cp-title">查看你的<span class="grad-text">任务运行实况</span></h1>
        <p class="cp-sub">
          下达的任务会在这里实时展开：多个智能体自动编排、依次调用，调用链路与结果全程可见。
          <template v-if="runningCount > 0">当前有 {{ runningCount }} 个任务正在协作中。</template>
        </p>
      </div>
    </section>

    <section class="section-shell cp-body">
      <TaskConsole />
    </section>

    <FooterSection />
  </div>
</template>

<style scoped>
.console-page {
  width: 100%;
  min-height: 100vh;
}

.cp-head {
  position: relative;
  padding: 120px 24px 28px;
  overflow: hidden;
  background:
    radial-gradient(900px 520px at 20% -10%, #14224a 0%, transparent 60%),
    radial-gradient(800px 480px at 85% 0%, #2a1850 0%, transparent 58%),
    linear-gradient(180deg, #070b18 0%, #05070f 100%);
}

.cp-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(420px 420px at 80% 20%, rgba(122, 92, 255, 0.16), transparent 70%),
    radial-gradient(360px 360px at 15% 60%, rgba(91, 140, 255, 0.14), transparent 70%);
  pointer-events: none;
}

.cp-head-inner {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
}

.cp-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  color: #cdd9ff;
  background: rgba(122, 92, 255, 0.12);
  border: 1px solid rgba(122, 92, 255, 0.32);
  margin-bottom: 18px;
}

.cp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c-green);
  box-shadow: 0 0 8px var(--c-green);
}

.cp-title {
  margin: 0 0 14px;
  font-size: 40px;
  font-weight: 800;
  line-height: 1.2;
  color: #fff;
  letter-spacing: 0.5px;
}

.grad-text {
  background: var(--c-grad);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.cp-sub {
  margin: 0;
  max-width: 680px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--c-text-dim);
}

.cp-body {
  padding-top: 36px;
  padding-bottom: 56px;
}

@media (max-width: 640px) {
  .cp-title { font-size: 30px; }
}
</style>
