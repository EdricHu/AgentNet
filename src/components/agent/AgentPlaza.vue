<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META, OWNER_META } from '@/config/agentCatalog'
import type { Agent, AgentStatus } from '@/types/agent'

const props = withDefaults(
  defineProps<{ list?: Agent[]; showCreate?: boolean }>(),
  { list: undefined, showCreate: false },
)
const emit = defineEmits<{ create: [] }>()
const store = useAgentNetworkStore()
const router = useRouter()
function goDetail(a: Agent) {
  router.push(`/agents/${a.id}`)
}

const agents = computed<Agent[]>(() => props.list ?? store.agents)

const STATUS_TEXT: Record<AgentStatus, string> = {
  idle: '空闲中',
  busy: '协作中',
  offline: '离线',
}

function meta(a: Agent) {
  return CATEGORY_META[a.category]
}
function owner(a: Agent) {
  return OWNER_META[a.provider?.type ?? 'official']
}

const fmtCalls = (n: number) => (n >= 10000 ? `${(n / 10000).toFixed(1)}w` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))
</script>

<template>
  <div class="plaza">
    <div class="plaza-grid">
      <article
        v-for="a in agents"
        :key="a.id"
        class="agent-card"
        :style="{ '--cat': meta(a).color }"
        @click="goDetail(a)"
      >
        <div class="ac-top">
          <div class="ac-icon">{{ meta(a).icon }}</div>
          <div class="ac-head">
            <h3 class="ac-name">{{ a.name }}</h3>
            <div class="ac-badges">
              <span class="ac-owner" :style="{ color: owner(a).color, borderColor: owner(a).color }">
                {{ owner(a).icon }} {{ owner(a).short }}
              </span>
              <span class="ac-type" :class="a.type">{{ a.type === 'remote' ? '远程' : '本机' }}</span>
              <span class="ac-status" :class="a.status">
                <i class="ac-dot" />
                {{ STATUS_TEXT[a.status] }}
              </span>
            </div>
          </div>
        </div>

        <p class="ac-desc">{{ a.description }}</p>

        <div class="ac-tags">
          <span class="ac-tag">{{ meta(a).label }}</span>
          <span v-for="c in a.capabilities.slice(0, 3)" :key="c" class="ac-cap">{{ c }}</span>
        </div>

        <div class="ac-foot">
          <span class="ac-calls">📈 累计调用 {{ fmtCalls(a.callsCount) }}</span>
          <span v-if="a.trusted" class="ac-trust">官方</span>
        </div>
      </article>

      <button
        v-if="showCreate"
        class="agent-card agent-card--add"
        type="button"
        @click="emit('create')"
      >
        <span class="add-plus">＋</span>
        <span class="add-text">创建智能体</span>
        <span class="add-sub">远程 / 本机节点</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.plaza {
  width: 100%;
}

.plaza-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(248px, 1fr));
  gap: 18px;
}

.agent-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  text-align: left;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.025));
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition:
    transform 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.22s ease;
  font-family: inherit;
  color: inherit;
}

.agent-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(120deg, var(--cat), transparent 60%);
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.22s ease;
  pointer-events: none;
}

.agent-card:hover {
  transform: translateY(-5px);
  border-color: color-mix(in srgb, var(--cat) 55%, transparent);
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.5);
}

.agent-card:hover::before {
  opacity: 0.9;
}

.ac-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ac-icon {
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  font-size: 22px;
  border-radius: 13px;
  background: color-mix(in srgb, var(--cat) 18%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 40%, transparent);
}

.ac-head {
  min-width: 0;
}

.ac-name {
  margin: 0 0 5px;
  font-size: 16px;
  font-weight: 700;
  color: var(--c-text);
}

.ac-badges {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ac-owner {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(255, 255, 255, 0.04);
}

.ac-type {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid var(--c-border-strong);
  color: var(--c-text-dim);
}

.ac-type.local {
  color: #9fd0ff;
  border-color: rgba(91, 140, 255, 0.45);
  background: rgba(91, 140, 255, 0.1);
}

.ac-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--c-text-mute);
}

.ac-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6b7488;
}

.ac-status.idle .ac-dot {
  background: #6b7488;
}

.ac-status.busy {
  color: #7ee0b0;
}

.ac-status.busy .ac-dot {
  background: var(--c-green);
  box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.6);
  animation: ac-pulse 1.4s ease-out infinite;
}

.ac-status.offline {
  color: #6b7488;
}

@keyframes ac-pulse {
  0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); }
  70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); }
  100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

.ac-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--c-text-dim);
  min-height: 42px;
}

.ac-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ac-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 7px;
  color: var(--cat);
  background: color-mix(in srgb, var(--cat) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 35%, transparent);
}

.ac-cap {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 7px;
  color: var(--c-text-dim);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--c-border);
}

.ac-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--c-border);
}

.ac-calls {
  font-size: 12px;
  color: var(--c-text-dim);
}

.ac-trust {
  font-size: 10.5px;
  padding: 1px 7px;
  border-radius: 6px;
  color: #ffd98a;
  background: rgba(247, 183, 51, 0.12);
  border: 1px solid rgba(247, 183, 51, 0.35);
}

/* 创建卡片 */
.agent-card--add {
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  cursor: pointer;
  --cat: #6aa0ff;
}

.agent-card--add:hover {
  border-color: rgba(106, 160, 255, 0.55);
}

.add-plus {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  font-size: 26px;
  font-weight: 300;
  border-radius: 13px;
  color: var(--c-accent);
  background: rgba(106, 160, 255, 0.12);
  border: 1px dashed rgba(106, 160, 255, 0.5);
}

.add-text {
  font-size: 15px;
  font-weight: 700;
  color: var(--c-text);
}

.add-sub {
  font-size: 11.5px;
  color: var(--c-text-mute);
}

@media (prefers-reduced-motion: reduce) {
  .ac-status.busy .ac-dot {
    animation: none;
  }
  .agent-card {
    transition: none;
  }
}
</style>
