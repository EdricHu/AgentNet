<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META, OWNER_META } from '@/config/agentCatalog'
import type { Agent, AgentCategory, AgentStatus, ProviderType } from '@/types/agent'

const route = useRoute()
const router = useRouter()
const store = useAgentNetworkStore()

const agent = computed<Agent | undefined>(() =>
  store.agents.find((a) => a.id === route.params.id),
)

const cat = computed(() =>
  agent.value ? CATEGORY_META[agent.value.category as AgentCategory] : undefined,
)

const ownerMeta = computed(() =>
  agent.value ? OWNER_META[agent.value.provider?.type ?? 'official'] : undefined,
)

const STATUS_TEXT: Record<AgentStatus, string> = {
  idle: '空闲中',
  busy: '协作中',
  offline: '离线',
}

// 状态点配色：idle=绿 / busy=亮绿 / offline=灰（按需求约定）
const STATUS_DOT: Record<AgentStatus, string> = {
  idle: 'var(--c-green)',
  busy: '#7CFFB2',
  offline: '#6b7488',
}

const PROVIDER_TEXT: Record<ProviderType, string> = {
  official: '官方',
  enterprise: '企业',
  personal: '个人',
}

/** 评分转星：返回 full / half / empty 序列 */
function scoreToStars(r: number): ('full' | 'half' | 'empty')[] {
  const full = Math.floor(r)
  const half = r - full >= 0.5
  const arr: ('full' | 'half' | 'empty')[] = []
  for (let i = 0; i < 5; i++) {
    if (i < full) arr.push('full')
    else if (i === full && half) arr.push('half')
    else arr.push('empty')
  }
  return arr
}

const stars = computed<('full' | 'half' | 'empty')[]>(() =>
  scoreToStars(agent.value?.rating ?? 0),
)

function reviewStars(score: number): ('full' | 'half' | 'empty')[] {
  return scoreToStars(Math.round(score))
}

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

function callAgent() {
  ElMessage.info('概念原型：调用功能后续接入')
}
</script>

<template>
  <div class="detail">
    <div class="detail-inner">
      <!-- 找不到 -->
      <div v-if="!agent" class="not-found glass">
        <div class="nf-icon">🔍</div>
        <p class="nf-text">智能体不存在</p>
        <el-button type="primary" @click="goBack">返回</el-button>
      </div>

      <template v-else>
        <!-- 返回 -->
        <button class="back-link" type="button" @click="goBack">← 返回</button>

        <!-- 标题大玻璃卡 -->
        <section class="hero glass" :style="{ '--cat': cat?.color }">
          <div class="hero-top">
            <div class="hero-icon">{{ cat?.icon }}</div>
            <div class="hero-head">
              <h1 class="hero-name">{{ agent.name }}</h1>
              <div class="hero-badges">
                <span
                  v-if="ownerMeta"
                  class="badge owner"
                  :style="{ color: ownerMeta.color, borderColor: ownerMeta.color }"
                >
                  {{ ownerMeta.icon }} {{ ownerMeta.short }}
                </span>
                <span class="badge type" :class="agent.type">
                  {{ agent.type === 'remote' ? '远程' : '本机' }}
                </span>
                <span class="badge status" :class="agent.status">
                  <i class="dot" :style="{ background: STATUS_DOT[agent.status] }" />
                  {{ STATUS_TEXT[agent.status] }}
                </span>
                <span class="badge cat">{{ cat?.label }}</span>
                <span v-if="agent.trusted" class="badge trust">官方认证</span>
                <span
                  v-else-if="agent.provider?.verified"
                  class="badge verified"
                >已认证企业</span>
              </div>
            </div>
          </div>

          <p class="hero-desc">{{ agent.description }}</p>

          <div class="hero-tags">
            <span class="tag" v-for="c in agent.capabilities" :key="c">{{ c }}</span>
            <span v-if="!agent.capabilities.length" class="tag tag--mute">暂未配置</span>
          </div>
        </section>

        <!-- 下半部：左主 / 右栏 -->
        <div class="cols">
          <!-- 主列 -->
          <div class="col-main">
            <!-- 调用示例 -->
            <section v-if="agent.examples?.length" class="block glass">
              <h2 class="block-title">调用示例</h2>
              <div class="examples">
                <div class="example" v-for="(ex, i) in agent.examples" :key="i">
                  <div class="ex-row">
                    <span class="ex-key">输入</span>
                    <span class="ex-val">{{ ex.input }}</span>
                  </div>
                  <div class="ex-arrow">→</div>
                  <div class="ex-row">
                    <span class="ex-key ex-key--out">输出</span>
                    <span class="ex-val">{{ ex.output }}</span>
                  </div>
                </div>
              </div>
            </section>

            <!-- 用户评价 -->
            <section v-if="agent.reviews?.length" class="block glass">
              <h2 class="block-title">
                用户评价
                <span class="rate-inline">
                  <span class="stars" aria-hidden="true">
                    <i
                      v-for="(s, i) in stars"
                      :key="i"
                      class="star"
                      :class="s"
                    >★</i>
                  </span>
                  <span class="rate-num">{{ agent.rating?.toFixed(1) }}</span>
                  <span class="rate-count">{{ agent.reviewCount }} 条评价</span>
                </span>
              </h2>
              <div class="reviews">
                <div
                  class="review"
                  v-for="(rv, i) in agent.reviews.slice(0, 5)"
                  :key="i"
                >
                  <div class="rv-head">
                    <span class="rv-user">{{ rv.user }}</span>
                    <span class="stars stars--sm" aria-hidden="true">
                      <i
                        v-for="(s, j) in reviewStars(rv.score)"
                        :key="j"
                        class="star"
                        :class="s"
                      >★</i>
                    </span>
                    <span class="rv-date">{{ rv.date }}</span>
                  </div>
                  <p class="rv-comment">{{ rv.comment }}</p>
                </div>
              </div>
            </section>
          </div>

          <!-- 右栏 -->
          <aside class="col-side">
            <!-- 提供方 -->
            <section v-if="agent.provider" class="block glass">
              <h2 class="block-title">提供方</h2>
              <div class="provider">
                <div class="pv-row">
                  <span class="pv-label">名称</span>
                  <span class="pv-value">{{ agent.provider.name }}</span>
                </div>
                <div class="pv-row">
                  <span class="pv-label">类型</span>
                  <span class="pv-value">
                    {{ PROVIDER_TEXT[agent.provider.type] }}
                    <span
                      v-if="agent.provider.verified"
                      class="pv-check"
                      title="已认证"
                    >✔ 已认证</span>
                  </span>
                </div>
              </div>
            </section>

            <!-- 定价 -->
            <section v-if="agent.pricing" class="block glass">
              <h2 class="block-title">定价</h2>
              <div class="pricing">
                <div class="price-label">{{ agent.pricing.label }}</div>
                <div v-if="agent.pricing.price" class="price-num">
                  {{ agent.pricing.price }}
                </div>
                <div
                  v-if="agent.type === 'local'"
                  class="price-privacy"
                >🔒 免费 · 数据不出本机</div>
              </div>
            </section>

            <!-- 调用按钮 -->
            <el-button class="call-btn" type="primary" size="large" @click="callAgent">
              调用此智能体
            </el-button>
          </aside>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.detail {
  width: 100%;
  min-height: 100vh;
  background:
    radial-gradient(1200px 600px at 80% -10%, rgba(122, 92, 255, 0.12), transparent 60%),
    radial-gradient(900px 500px at -10% 10%, rgba(91, 140, 255, 0.1), transparent 55%);
}

.detail-inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 32px 24px 64px;
}

/* 返回 */
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 22px;
  padding: 7px 14px;
  font-size: 13.5px;
  color: var(--c-text-dim);
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: 999px;
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}
.back-link:hover {
  color: var(--c-text);
  border-color: var(--c-border-strong);
  transform: translateX(-2px);
}

/* 找不到 */
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 64px 24px;
  text-align: center;
}
.nf-icon {
  font-size: 42px;
  opacity: 0.8;
}
.nf-text {
  margin: 0;
  font-size: 16px;
  color: var(--c-text-dim);
}

/* 标题大卡 */
.hero {
  padding: 26px;
  --cat: var(--c-accent);
}
.hero-top {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}
.hero-icon {
  flex: 0 0 auto;
  width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
  font-size: 30px;
  border-radius: 16px;
  background: color-mix(in srgb, var(--cat) 18%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 42%, transparent);
}
.hero-head {
  min-width: 0;
}
.hero-name {
  margin: 2px 0 10px;
  font-size: 26px;
  font-weight: 750;
  color: var(--c-text);
  letter-spacing: 0.3px;
}
.hero-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 8px;
  border: 1px solid var(--c-border);
  color: var(--c-text-dim);
}
.badge .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.badge.type.local {
  color: #9fd0ff;
  border-color: rgba(91, 140, 255, 0.45);
  background: rgba(91, 140, 255, 0.1);
}
.badge.status.offline {
  color: #6b7488;
}
.badge.cat {
  color: var(--cat);
  background: color-mix(in srgb, var(--cat) 14%, transparent);
  border-color: color-mix(in srgb, var(--cat) 35%, transparent);
}
.badge.trust {
  color: #ffd98a;
  background: rgba(247, 183, 51, 0.12);
  border-color: rgba(247, 183, 51, 0.35);
}
.badge.verified {
  color: #cdeac0;
  background: rgba(52, 211, 153, 0.1);
  border-color: rgba(52, 211, 153, 0.32);
}
.badge.owner {
  background: rgba(255, 255, 255, 0.04);
}
.hero-desc {
  margin: 18px 0 0;
  font-size: 14px;
  line-height: 1.8;
  color: var(--c-text-dim);
}
.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}
.tag {
  font-size: 12px;
  padding: 4px 11px;
  border-radius: 8px;
  color: var(--c-text-dim);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--c-border);
}
.tag--mute {
  color: var(--c-text-mute);
}

/* 两栏 */
.cols {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 20px;
  margin-top: 22px;
  align-items: start;
}
.col-main,
.col-side {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

/* 通用区块卡 */
.block {
  padding: 22px;
}
.block-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 700;
  color: var(--c-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

/* 调用示例 */
.example {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--c-surface);
  border: 1px solid var(--c-border);
}
.example + .example {
  margin-top: 12px;
}
.ex-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.ex-key {
  flex: 0 0 auto;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 6px;
  color: #9fd0ff;
  background: rgba(91, 140, 255, 0.12);
  border: 1px solid rgba(91, 140, 255, 0.3);
}
.ex-key--out {
  color: #cdeac0;
  background: rgba(52, 211, 153, 0.1);
  border-color: rgba(52, 211, 153, 0.3);
}
.ex-val {
  font-size: 13px;
  line-height: 1.6;
  color: var(--c-text);
}
.ex-arrow {
  margin: 6px 0 6px 4px;
  font-size: 13px;
  color: var(--c-text-mute);
}

/* 评价 */
.rate-inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}
.rate-num {
  font-size: 14px;
  color: var(--c-amber);
}
.rate-count {
  font-size: 12px;
  color: var(--c-text-mute);
}
.stars {
  display: inline-flex;
  gap: 1px;
  font-size: 14px;
  line-height: 1;
}
.stars--sm {
  font-size: 12px;
}
.star {
  color: rgba(255, 255, 255, 0.18);
}
.star.full {
  color: var(--c-amber);
}
.star.half {
  background: linear-gradient(90deg, var(--c-amber) 50%, rgba(255, 255, 255, 0.18) 50%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.review {
  padding: 14px;
  border-radius: var(--radius-sm);
  background: var(--c-surface);
  border: 1px solid var(--c-border);
}
.review + .review {
  margin-top: 12px;
}
.rv-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.rv-user {
  font-size: 13px;
  font-weight: 600;
  color: var(--c-text);
}
.rv-date {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--c-text-mute);
}
.rv-comment {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--c-text-dim);
}

/* 提供方 */
.provider {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pv-row {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.pv-label {
  flex: 0 0 48px;
  font-size: 12.5px;
  color: var(--c-text-mute);
}
.pv-value {
  font-size: 13.5px;
  color: var(--c-text);
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.pv-check {
  font-size: 11.5px;
  padding: 1px 8px;
  border-radius: 6px;
  color: #cdeac0;
  background: rgba(52, 211, 153, 0.1);
  border: 1px solid rgba(52, 211, 153, 0.3);
}

/* 定价 */
.pricing {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.price-label {
  font-size: 13.5px;
  color: var(--c-text);
}
.price-num {
  font-size: 22px;
  font-weight: 750;
  color: var(--c-accent);
}
.price-privacy {
  font-size: 12.5px;
  color: #cdeac0;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(52, 211, 153, 0.08);
  border: 1px solid rgba(52, 211, 153, 0.28);
}

/* 调用按钮 */
.call-btn {
  width: 100%;
}

/* 窄屏单列 */
@media (max-width: 768px) {
  .cols {
    grid-template-columns: 1fr;
  }
  .hero-name {
    font-size: 22px;
  }
  .detail-inner {
    padding: 24px 16px 56px;
  }
}
</style>
