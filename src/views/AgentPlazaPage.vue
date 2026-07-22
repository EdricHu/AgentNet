<script setup lang="ts">
import { computed, ref } from 'vue'
import NavHeader from '@/components/layout/NavHeader.vue'
import FooterSection from '@/components/layout/FooterSection.vue'
import AgentPlaza from '@/components/agent/AgentPlaza.vue'
import MyAgents from '@/components/agent/MyAgents.vue'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'
import type { Agent, AgentCategory } from '@/types/agent'

const store = useAgentNetworkStore()

/** 推荐分类维度：按"使用场景 / 用途"分类（直接复用 AgentCategory） */
const cats = Object.keys(CATEGORY_META) as AgentCategory[]
const activeCat = ref<AgentCategory | 'all'>('all')

const filtered = computed<Agent[]>(() =>
  activeCat.value === 'all'
    ? store.agents
    : store.agents.filter((a) => a.category === activeCat.value),
)

const meta = (c: AgentCategory) => CATEGORY_META[c]
</script>

<template>
  <div class="plaza-page">
    <NavHeader />

    <section class="pp-head">
      <div class="pp-glow" aria-hidden="true" />
      <div class="pp-head-inner">
        <span class="pp-badge"><i class="pp-dot" /> 智能体广场</span>
        <h1 class="pp-title">发现并调用平台上的<span class="grad-text">每一个智能体节点</span></h1>
        <p class="pp-sub">
          按使用场景浏览平台上的互联智能体，或查看你创建的智能体与运行数据。智能体之间可互相调用，把复杂任务交给协作网络。
        </p>
      </div>
    </section>

    <!-- 分类筛选（推荐：用途 / 场景） -->
    <div class="pp-tabs section-shell">
      <button class="pp-tab" :class="{ active: activeCat === 'all' }" @click="activeCat = 'all'">
        全部
      </button>
      <button
        v-for="c in cats"
        :key="c"
        class="pp-tab"
        :class="{ active: activeCat === c }"
        :style="{ '--cat': meta(c).color }"
        @click="activeCat = c"
      >
        <span class="pp-tab-icon">{{ meta(c).icon }}</span>{{ meta(c).label }}
      </button>
    </div>

    <section class="section-shell">
      <AgentPlaza :list="filtered" />
    </section>

    <!-- 我的智能体 -->
    <section class="section-shell">
      <div class="section-head">
        <h2 class="section-title">我的智能体</h2>
        <p class="section-desc">
          维护你创建的远程 / 本机智能体，查看调用次数、完成情况、失败原因与收益。
        </p>
      </div>
      <MyAgents />
    </section>

    <FooterSection />
  </div>
</template>

<style scoped>
.plaza-page {
  width: 100%;
  min-height: 100vh;
}

.pp-head {
  position: relative;
  padding: 124px 24px 36px;
  overflow: hidden;
  background:
    radial-gradient(900px 520px at 20% -10%, #14224a 0%, transparent 60%),
    radial-gradient(800px 480px at 85% 0%, #2a1850 0%, transparent 58%),
    linear-gradient(180deg, #070b18 0%, #05070f 100%);
}

.pp-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(420px 420px at 80% 20%, rgba(122, 92, 255, 0.16), transparent 70%),
    radial-gradient(360px 360px at 15% 60%, rgba(91, 140, 255, 0.14), transparent 70%);
  pointer-events: none;
}

.pp-head-inner {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
}

.pp-badge {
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

.pp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c-green);
  box-shadow: 0 0 8px var(--c-green);
}

.pp-title {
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

.pp-sub {
  margin: 0;
  max-width: 680px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--c-text-dim);
}

/* 分类 tab */
.pp-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-bottom: 8px;
}

.pp-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--c-text-dim);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--c-border);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.pp-tab:hover {
  color: var(--c-text);
  border-color: var(--c-border-strong);
}

.pp-tab.active {
  color: #fff;
  background: color-mix(in srgb, var(--cat) 18%, transparent);
  border-color: color-mix(in srgb, var(--cat) 55%, transparent);
}

.pp-tab-icon {
  font-size: 15px;
}

@media (max-width: 640px) {
  .pp-title {
    font-size: 30px;
  }
}
</style>
