<template>
  <article class="collab-demo" aria-labelledby="collab-demo-title">
    <header class="demo-head">
      <div>
        <span class="demo-kicker">
          <i /> {{ activeIndustry }}行业协作案例
        </span>
        <h2 id="collab-demo-title">一个需求，智能体自动协作交付</h2>
      </div>
      <div class="demo-head-actions">
        <span class="demo-status" :class="{ 'is-complete': isComplete }">
          <i /> {{ isComplete ? '已完成 · 12.8s' : '多智能体协作中' }}
        </span>
        <button class="demo-demand-entry" type="button" @click="$emit('start-task')">
          提出需求 <b>→</b>
        </button>
      </div>
    </header>

    <section :key="scenario.goal" class="goal-card">
      <span class="goal-label">用户目标</span>
      <p>{{ scenario.goal }}</p>
    </section>

    <div class="agent-flow" aria-label="智能体协作步骤">
      <div
        v-for="(step, index) in steps"
        :key="`${activeIndustry}-${step.agentId}-${step.action}`"
        class="flow-step"
        :class="{
          'is-active': displayStep === index && !isComplete,
          'is-done': isComplete || index < displayStep,
          'is-waiting': !isComplete && index > displayStep,
        }"
        @pointerenter="focusStep(index)"
        @pointerleave="releaseStep"
      >
        <span class="step-index">{{ index + 1 }}</span>
        <span class="step-icon" :style="{ '--step-color': step.color }">{{ step.icon }}</span>
        <div class="step-copy">
          <div class="step-title-row">
            <strong>{{ step.name }}</strong>
            <span>{{ step.action }}</span>
          </div>
          <p>{{ step.output }}</p>
        </div>
        <span class="step-done">{{ stepStatus(index) }}</span>
      </div>
    </div>

    <section class="result-card" :class="{ 'is-ready': isComplete }">
      <div class="result-head">
        <div>
          <span>{{ isComplete ? '最终交付' : '等待各节点完成' }}</span>
          <strong>{{ scenario.resultTitle }}</strong>
        </div>
        <span class="result-check">✓</span>
      </div>
      <div class="result-metrics">
        <span v-for="metric in scenario.metrics" :key="metric.label">
          <strong>{{ metric.value }}</strong>{{ metric.label }}
        </span>
      </div>
      <div class="deliverables">
        <span v-for="item in scenario.deliverables" :key="item">{{ item }}</span>
      </div>
    </section>

  </article>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const emit = defineEmits<{
  'start-task': []
  'step-change': [state: { agentId: string | null; complete: boolean }]
  'scenario-change': [state: { agentIds: string[] }]
}>()

const props = defineProps<{ activeIndustry: string }>()

interface DemoStep {
  agentId: string
  icon: string
  name: string
  action: string
  output: string
  color: string
}

interface DemoScenario {
  goal: string
  resultTitle: string
  metrics: Array<{ value: string; label: string }>
  deliverables: string[]
  steps: DemoStep[]
}

const step = (
  agentId: string,
  icon: string,
  name: string,
  action: string,
  output: string,
  color: string,
): DemoStep => ({ agentId, icon, name, action, output, color })

const SCENARIOS: Record<string, DemoScenario> = {
  全部: {
    goal: '帮我寻找华东地区 9000 吨铝锭货源。',
    resultTitle: '供应商寻源与采购决策包',
    metrics: [
      { value: '12', label: '家候选供应商' }, { value: '3', label: '家优先推荐' },
      { value: '8.4%', label: '预计节省' }, { value: '4', label: '处合同风险' },
    ],
    deliverables: ['供应商清单', '报价对比表', '资质核验', '合同风险报告'],
    steps: [
      step('agent-supply', '⌁', '供应商探子', '发现与初筛', '发现 12 家可供货企业，完成区域、产能和交期初筛。', '#57e7bd'),
      step('mp-tax-compliance', '◇', '财税合规官', '企业核验', '核验工商、履约与历史风险，排除 2 家异常企业。', '#67b8ff'),
      step('agent-compare', '≋', '比价精灵', '报价建模', '统一价格与运输口径，形成 3 家优先供应商建议。', '#ffd36f'),
      step('agent-contract', '⌾', '合同法务', '交付前风控', '审查付款、交期和违约条款，标记 4 处合同风险。', '#b697ff'),
    ],
  },
  生产制造: {
    goal: '为苏州工厂寻找一批高精度轴承，并确保两周内完成交付。',
    resultTitle: '制造业备件采购与交付方案',
    metrics: [
      { value: '18', label: '家备件供应商' }, { value: '5', label: '家产能匹配' },
      { value: '11%', label: '采购降本' }, { value: '14天', label: '预计交付' },
    ],
    deliverables: ['产能匹配表', '技术参数对照', '报价建议', '采购合同'],
    steps: [
      step('agent-supply', '⌁', '供应商探子', '供应网络检索', '检索长三角轴承厂商，筛选具备对应精度与产能的企业。', '#57e7bd'),
      step('mp-steel-buy', '▥', '钢材采购助手', '工业品匹配', '按材质、精度和批量要求完成技术规格匹配。', '#5dd8cf'),
      step('agent-compare', '≋', '比价精灵', '成本测算', '统一含税、运输和交付口径，测算综合采购成本。', '#ffd36f'),
      step('agent-contract', '⌾', '合同法务', '交付保障', '补充质量验收、延期交付和售后责任条款。', '#b697ff'),
    ],
  },
  电商零售: {
    goal: '帮我筛选适合东南亚市场的夏季小家电，并完成利润与履约测算。',
    resultTitle: '跨境选品与利润决策包',
    metrics: [
      { value: '36', label: '个候选商品' }, { value: '8', label: '个潜力单品' },
      { value: '29%', label: '预计毛利' }, { value: '3', label: '套履约方案' },
    ],
    deliverables: ['潜力选品清单', '竞品价格带', '利润模型', '跨境履约方案'],
    steps: [
      step('mp-cross-border', '✦', '跨境电商选品', '市场机会扫描', '分析东南亚平台趋势、搜索热度和竞争强度。', '#ff9b76'),
      step('agent-compare', '≋', '比价精灵', '竞品与价格分析', '聚合平台售价与评价，锁定合理价格区间。', '#ffd36f'),
      step('agent-logistics', '➜', '物流调度', '跨境履约测算', '对比海外仓、直邮与专线的成本和时效。', '#91e676'),
      step('agent-trade', '◇', '交易经纪人', '利润方案汇总', '结合采购、平台费和物流成本输出选品优先级。', '#ffb968'),
    ],
  },
  金融服务: {
    goal: '为一家成长型企业制定融资准备方案，并提前排查财税与合同风险。',
    resultTitle: '企业融资准备与风险诊断报告',
    metrics: [
      { value: '6', label: '类财税风险' }, { value: '9', label: '份关键合同' },
      { value: '3', label: '套融资路径' }, { value: '82分', label: '融资准备度' },
    ],
    deliverables: ['财税风险清单', '合同审查报告', '融资路径对比', '整改计划'],
    steps: [
      step('mp-tax-compliance', '◇', '财税合规官', '财税健康检查', '扫描纳税、发票和申报记录，定位影响融资的风险。', '#67b8ff'),
      step('agent-contract', '⌾', '合同法务', '关键合同审查', '审查收入确认、负债和重大客户合同条款。', '#b697ff'),
      step('mp-financing-advisor', '◈', '企业融资顾问', '融资路径匹配', '对比银行授信、保理和供应链金融的准入条件与综合成本。', '#ffd36f'),
      step('agent-trade', '◇', '交易经纪人', '融资方案编排', '形成融资材料清单、优先路径与谈判要点。', '#ffb968'),
    ],
  },
  医疗健康: {
    goal: '为连锁诊所采购一批检验耗材，兼顾合规资质、价格与冷链配送。',
    resultTitle: '医疗耗材采购与履约方案',
    metrics: [
      { value: '15', label: '家合规供应商' }, { value: '4', label: '家优先推荐' },
      { value: '9.6%', label: '预计节省' }, { value: '24h', label: '冷链覆盖' },
    ],
    deliverables: ['资质核验表', '耗材报价单', '冷链路线', '采购风险提示'],
    steps: [
      step('mp-medical-procurement', '⌁', '医疗耗材采购官', '医疗耗材寻源', '按检验项目与规格筛选具备稳定库存的医疗供应企业。', '#57e7bd'),
      step('mp-medical-compliance', '◇', '医疗资质核验官', '资质合规核验', '核验器械注册证、经营许可、授权链和历史行政风险。', '#67b8ff'),
      step('agent-compare', '≋', '比价精灵', '耗材综合比价', '统一规格、账期和配送条件后输出价格建议。', '#ffd36f'),
      step('agent-logistics', '➜', '物流调度', '冷链配送编排', '规划温控运输、到货批次和异常处置流程。', '#91e676'),
    ],
  },
  教育培训: {
    goal: '为 300 名员工设计一套 AI 能力培训，并完成讲师、排期和预算安排。',
    resultTitle: '企业培训实施方案',
    metrics: [
      { value: '12', label: '位候选讲师' }, { value: '6周', label: '培训周期' },
      { value: '8', label: '个核心模块' }, { value: '17%', label: '预算节省' },
    ],
    deliverables: ['课程体系', '讲师清单', '培训日历', '预算与合同'],
    steps: [
      step('mp-training-design', '✦', '企业培训设计师', '课程体系设计', '分析岗位能力差距，生成八个核心模块与分层学习路径。', '#9b8cff'),
      step('mp-instructor-match', '◉', '讲师匹配官', '讲师能力匹配', '按行业经验、授课评价和档期筛选企业培训讲师。', '#a896ff'),
      step('agent-schedule', '▦', '行程管家', '培训排期', '结合部门时间与教室资源生成六周培训日历。', '#68d9ff'),
      step('agent-contract', '⌾', '合同法务', '培训合同审查', '明确交付标准、知识产权和效果验收条款。', '#b697ff'),
    ],
  },
  交通物流: {
    goal: '把上海仓的 2000 件货物发往成都，优化承运商、时效与运输成本。',
    resultTitle: '全国仓配与运输调度方案',
    metrics: [
      { value: '9', label: '家候选承运商' }, { value: '3', label: '套运输方案' },
      { value: '16%', label: '运费节省' }, { value: '38h', label: '预计送达' },
    ],
    deliverables: ['承运商评分', '线路时效表', '运费测算', '在途追踪方案'],
    steps: [
      step('mp-logistics-pick', '➜', '物流优选', '承运商筛选', '匹配覆盖上海至成都线路的稳定运力。', '#91e676'),
      step('agent-logistics', '↗', '物流调度', '线路与装载编排', '生成提货、干线、中转和末端配送计划。', '#7fdcad'),
      step('agent-compare', '≋', '比价精灵', '运费时效对比', '对比不同承运组合的价格、时效和异常率。', '#ffd36f'),
      step('agent-contract', '⌾', '合同法务', '运输责任确认', '补充货损、延误、保险和赔付责任条款。', '#b697ff'),
    ],
  },
  文旅酒店: {
    goal: '安排北京 3 日商务行程，完成机票、酒店、会议和餐饮预订。',
    resultTitle: '一站式商务差旅行程包',
    metrics: [
      { value: '3天', label: '完整行程' }, { value: '7', label: '项自动预订' },
      { value: '21%', label: '时间节省' }, { value: '1份', label: '同步日历' },
    ],
    deliverables: ['航班订单', '酒店订单', '会议日程', '餐饮预订'],
    steps: [
      step('agent-schedule', '▦', '行程管家', '行程总编排', '根据会议时间和位置生成三日差旅行程。', '#68d9ff'),
      step('agent-flight', '✈', '票务助手', '交通预订', '筛选合适航班并预留可改签票价。', '#79b7ff'),
      step('agent-hotel', '◉', '酒店预订员', '住宿安排', '预订会议地点附近的高评分酒店。', '#a896ff'),
      step('agent-dining', '◌', '点餐小二', '商务餐饮安排', '按人数、预算和忌口完成餐厅预订。', '#ff8d78'),
    ],
  },
  能源化工: {
    goal: '为华东化工厂采购一批工业溶剂，确保危化资质、价格与运输安全。',
    resultTitle: '化工原料采购与安全履约包',
    metrics: [
      { value: '10', label: '家资质供应商' }, { value: '3', label: '家优先推荐' },
      { value: '7.8%', label: '采购节省' }, { value: '5', label: '项安全检查' },
    ],
    deliverables: ['供应资质清单', '含运费报价', '危化运输方案', '安全合同条款'],
    steps: [
      step('mp-chemical-procurement', '⌁', '化工原料采购官', '化工货源发现', '按纯度、包装和批次要求检索具备稳定产能的供应商。', '#57e7bd'),
      step('mp-hazmat-safety', '◇', '危化安全合规官', '经营资质核验', '核查经营许可、运输资质和历史安全处罚记录。', '#67b8ff'),
      step('agent-compare', '≋', '比价精灵', '到厂成本测算', '统一纯度、包装、税费和运输成本后完成比价。', '#ffd36f'),
      step('mp-logistics-pick', '➜', '物流优选', '危化运力匹配', '匹配满足安全要求的承运车辆与可执行运输窗口。', '#91e676'),
    ],
  },
  建筑地产: {
    goal: '为杭州项目采购 1500 吨螺纹钢，完成货源、价格、交期与合同确认。',
    resultTitle: '建筑钢材采购决策包',
    metrics: [
      { value: '14', label: '家钢材供应商' }, { value: '4', label: '家产能匹配' },
      { value: '86元', label: '每吨节省' }, { value: '7天', label: '首批到货' },
    ],
    deliverables: ['钢厂货源表', '规格报价单', '分批到货计划', '采购合同'],
    steps: [
      step('mp-construction-procurement', '▥', '工程材料采购官', '项目需求拆解', '按施工批次拆解钢材规格、数量、到货窗口与堆场容量。', '#5dd8cf'),
      step('mp-steel-buy', '⌁', '钢材采购助手', '钢厂资源匹配', '匹配杭州周边钢厂与贸易商的规格、库存和项目履约记录。', '#57e7bd'),
      step('agent-compare', '≋', '比价精灵', '到场价格比较', '统一品牌、规格、税率和运费后输出推荐方案。', '#ffd36f'),
      step('agent-contract', '⌾', '合同法务', '采购合同起草', '明确价格锁定、分批交付和质量验收责任。', '#b697ff'),
    ],
  },
  互联网科技: {
    goal: '为新上线的 AI 产品选择云服务器方案，兼顾性能、成本与服务条款。',
    resultTitle: '云基础设施选型报告',
    metrics: [
      { value: '8', label: '套候选配置' }, { value: '3', label: '家云服务商' },
      { value: '24%', label: '成本优化' }, { value: '99.95%', label: '目标可用性' },
    ],
    deliverables: ['配置对比表', '压力测算', '成本模型', 'SLA 风险清单'],
    steps: [
      step('mp-cloud-architect', '◈', '云架构选型师', '负载与容量建模', '根据并发、模型调用和数据规模生成候选云资源配置。', '#79b7ff'),
      step('agent-compare', '≋', '比价精灵', '云服务成本对比', '对比计算、存储、带宽和 GPU 资源价格。', '#ffd36f'),
      step('agent-contract', '⌾', '合同法务', 'SLA 条款审查', '检查可用性承诺、数据责任和退出条款。', '#b697ff'),
      step('agent-schedule', '▦', '行程管家', '迁移计划编排', '生成测试、迁移、灰度发布和回滚时间表。', '#68d9ff'),
    ],
  },
  专业服务: {
    goal: '帮助一家初创公司完成注册、财税准备、合同模板和首月运营计划。',
    resultTitle: '企业设立与合规启动包',
    metrics: [
      { value: '7', label: '项注册材料' }, { value: '6', label: '类税务事项' },
      { value: '4', label: '份合同模板' }, { value: '30天', label: '启动计划' },
    ],
    deliverables: ['注册材料包', '税务事项清单', '合同模板库', '首月运营日历'],
    steps: [
      step('mp-company-registration', '◈', '企业注册顾问', '企业设立准备', '整理设立方案、注册材料、登记事项和银行开户清单。', '#79b7ff'),
      step('mp-tax-compliance', '◇', '财税合规官', '税务启动准备', '整理税种认定、发票申领和首期申报事项。', '#67b8ff'),
      step('agent-contract', '⌾', '合同法务', '基础合同起草', '生成劳动、保密、采购和客户服务合同模板。', '#b697ff'),
      step('agent-schedule', '▦', '行程管家', '启动计划编排', '把注册、招聘、财税和获客事项排入首月日历。', '#68d9ff'),
    ],
  },
}

const activeIndustry = computed(() => props.activeIndustry)
const scenario = computed(() => SCENARIOS[props.activeIndustry] ?? SCENARIOS.生产制造)
const steps = computed(() => scenario.value.steps)

const phase = ref(0)
const hoveredStep = ref<number | null>(null)
const isComplete = computed(() => hoveredStep.value === null && phase.value === steps.value.length)
const displayStep = computed(() => hoveredStep.value ?? Math.min(phase.value, steps.value.length - 1))

let phaseTimer: number | null = null

function emitCurrentState() {
  emit('step-change', {
    agentId: isComplete.value ? null : steps.value[displayStep.value].agentId,
    complete: isComplete.value,
  })
}

function focusStep(index: number) {
  hoveredStep.value = index
}

function releaseStep() {
  hoveredStep.value = null
}

function stepStatus(index: number) {
  if (isComplete.value || index < displayStep.value) return '已完成'
  if (index === displayStep.value) return '协作中'
  return '等待'
}

watch([displayStep, isComplete], emitCurrentState, { immediate: true })

watch(
  scenario,
  (nextScenario) => {
    phase.value = 0
    hoveredStep.value = null
    const agentIds = nextScenario.steps.map((item) => item.agentId)
    emit('scenario-change', { agentIds })
    emit('step-change', { agentId: agentIds[0] ?? null, complete: false })
  },
  { immediate: true },
)

onMounted(() => {
  phaseTimer = window.setInterval(() => {
    if (hoveredStep.value !== null) return
    phase.value = (phase.value + 1) % (steps.value.length + 1)
  }, 2600)
})

onBeforeUnmount(() => {
  if (phaseTimer) window.clearInterval(phaseTimer)
})
</script>

<style scoped>
.collab-demo {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 22px;
  overflow: hidden;
  border: 1px solid rgba(126, 166, 255, 0.22);
  border-radius: 18px;
  background:
    radial-gradient(circle at 8% 0%, rgba(91, 140, 255, 0.13), transparent 38%),
    linear-gradient(155deg, rgba(15, 25, 49, 0.96), rgba(5, 9, 21, 0.98));
  box-shadow: inset 0 1px rgba(255, 255, 255, 0.04), 0 24px 70px rgba(0, 0, 0, 0.38);
}

.demo-head,
.result-head,
.step-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.demo-head-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.demo-kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #89b8ff;
  font-size: 10px;
  letter-spacing: 1.4px;
}

.demo-kicker i,
.demo-status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #5be5bb;
  box-shadow: 0 0 10px #5be5bb;
}

.demo-head h2 {
  margin: 5px 0 0;
  color: #f5f8ff;
  font-size: 20px;
  line-height: 1.35;
}

.demo-status {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  border: 1px solid rgba(82, 224, 183, 0.2);
  border-radius: 999px;
  background: rgba(82, 224, 183, 0.07);
  color: #86e8ca;
  font-size: 10px;
}

.demo-status:not(.is-complete) i {
  animation: demo-status-pulse 1.25s ease-in-out infinite;
}

.demo-demand-entry {
  min-width: 96px;
  padding: 8px 12px;
  border: 1px solid rgba(139, 177, 255, 0.52);
  border-radius: 9px;
  background: linear-gradient(105deg, #4e7deb, #7357df);
  color: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
  box-shadow: 0 9px 24px rgba(77, 104, 224, 0.23);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.demo-demand-entry:hover {
  transform: translateY(-2px);
  box-shadow: 0 13px 30px rgba(77, 104, 224, 0.36);
}

.demo-demand-entry b {
  margin-left: 5px;
}

@keyframes demo-status-pulse {
  50% { opacity: 0.35; transform: scale(0.72); }
}

.goal-card {
  margin-top: 16px;
  padding: 13px 14px;
  border: 1px solid rgba(117, 161, 255, 0.2);
  border-radius: 12px;
  background: rgba(89, 128, 220, 0.08);
}

.goal-label {
  color: #81aaff;
  font-size: 10px;
  letter-spacing: 1px;
}

.goal-card p {
  margin: 5px 0 0;
  color: #e6ecf8;
  font-size: 13px;
  line-height: 1.55;
}

.agent-flow {
  position: relative;
  display: grid;
  gap: 7px;
  margin: 12px 0;
}

.agent-flow::before {
  content: '';
  position: absolute;
  top: 24px;
  bottom: 24px;
  left: 15px;
  border-left: 1px dashed rgba(119, 164, 236, 0.25);
}

.flow-step {
  position: relative;
  display: grid;
  grid-template-columns: 30px 34px minmax(0, 1fr) auto;
  align-items: center;
  gap: 9px;
  min-height: 52px;
  padding: 7px 9px 7px 0;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
  cursor: default;
  transition: opacity 0.25s ease, background 0.25s ease, box-shadow 0.25s ease;
}

.flow-step.is-active {
  background: linear-gradient(90deg, rgba(91, 140, 255, 0.13), rgba(91, 140, 255, 0.035));
  box-shadow: inset 2px 0 rgba(105, 164, 255, 0.72);
}

.flow-step.is-waiting {
  opacity: 0.43;
}

.flow-step:hover {
  opacity: 1;
  background: linear-gradient(90deg, rgba(91, 140, 255, 0.15), rgba(91, 140, 255, 0.045));
}

.step-index {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 1px solid rgba(120, 164, 235, 0.3);
  border-radius: 50%;
  background: #0b1327;
  color: #8ca7d0;
  font-size: 10px;
}

.step-icon {
  --step-color: #78c8ff;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid color-mix(in srgb, var(--step-color) 38%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--step-color) 12%, transparent);
  color: var(--step-color);
  box-shadow: 0 0 16px color-mix(in srgb, var(--step-color) 10%, transparent);
}

.step-copy {
  min-width: 0;
}

.step-title-row {
  justify-content: flex-start;
  gap: 8px;
}

.step-title-row strong {
  color: #edf3ff;
  font-size: 12px;
}

.step-title-row span,
.step-done {
  color: #6f87aa;
  font-size: 9px;
}

.step-copy p {
  margin: 3px 0 0;
  overflow: hidden;
  color: #91a2bd;
  font-size: 10px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.step-done {
  color: #65dcb8;
}

.flow-step.is-active .step-done {
  color: #8bb4ff;
}

.flow-step.is-waiting .step-done {
  color: #68758a;
}

.result-card {
  padding: 13px 14px;
  border: 1px solid rgba(83, 221, 180, 0.22);
  border-radius: 12px;
  background:
    radial-gradient(circle at 100% 0%, rgba(77, 219, 181, 0.13), transparent 42%),
    rgba(50, 182, 147, 0.065);
  opacity: 0.48;
  filter: saturate(0.72);
  transition: opacity 0.45s ease, filter 0.45s ease, box-shadow 0.45s ease;
}

.result-card.is-ready {
  opacity: 1;
  filter: none;
  box-shadow: 0 0 28px rgba(77, 219, 181, 0.09);
}

.result-head > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.result-head span {
  color: #65dcb8;
  font-size: 9px;
}

.result-head strong {
  color: #effff9;
  font-size: 13px;
}

.result-check {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(83, 221, 180, 0.15);
  font-size: 15px !important;
}

.result-metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 7px;
  margin-top: 11px;
}

.result-metrics span {
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: #779080;
  font-size: 8px;
}

.result-metrics strong {
  color: #dffcef;
  font-size: 14px;
}

.deliverables {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
}

.deliverables span {
  padding: 3px 7px;
  border-radius: 999px;
  background: rgba(83, 221, 180, 0.08);
  color: #8ebaaa;
  font-size: 8px;
}

@media (max-width: 700px) {
  .collab-demo {
    height: auto;
    padding: 17px;
  }

  .demo-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .demo-head-actions {
    width: 100%;
    justify-content: space-between;
  }

  .demo-head h2 {
    font-size: 18px;
  }

  .flow-step {
    grid-template-columns: 28px 32px minmax(0, 1fr);
  }

  .step-done {
    display: none;
  }

  .result-metrics {
    grid-template-columns: repeat(2, 1fr);
  }

  .demo-demand-entry {
    min-width: 112px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .demo-status:not(.is-complete) i {
    animation: none;
  }
}
</style>
