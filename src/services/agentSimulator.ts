// 前端仿真引擎：在后端尚未提供多智能体编排/实时推送能力前，
// 按与后端一致的数据契约（见 types/agent.ts）生成平台繁荣景象与任务编排流。
// 后端就绪后，仅需把本模块替换为真实 SSE/WebSocket 数据源，UI 无需改动。

import { BUILTIN_AGENTS, CATEGORY_KEYWORDS, CATEGORY_META } from '@/config/agentCatalog'
import type {
  Agent,
  AgentCategory,
  AgentLogEntry,
  AgentProvider,
  ProviderType,
  BroadcastEvent,
  BroadcastKind,
  BroadcastTask,
  Task,
  TaskOutcomeFeed,
  AgentDoneFeed,
  TaskStep,
  TaskStatus,
  StepStatus,
} from '@/types/agent'

let seq = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`

export function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}
export function randInt(a: number, b: number): number {
  return Math.floor(Math.random() * (b - a + 1)) + a
}

const ACTION_BY_CAT: Record<AgentCategory, string> = {
  schedule: '编排行程',
  travel: '生成攻略',
  supply: '挖掘上下游',
  trade: '撮合交易',
  dining: '完成点餐',
  compare: '对比商品',
  logistics: '发出货品',
  other: '处理任务',
}

/** 各分类智能体执行后产出的示例（函数形式，每次动态生成） */
const OUTPUT_BY_CAT: Record<AgentCategory, (() => string)[]> = {
  schedule: [
    () => `生成 ${randInt(3, 7)} 日行程表并预留弹性时间`,
    () => `预订 ${randInt(2, 5)} 家酒店并同步日历`,
    () => `协调 ${randInt(2, 6)} 个会议时段`,
  ],
  travel: [
    () => '产出含门票/交通的完整攻略',
    () => `推荐 ${randInt(4, 8)} 个本地体验并标注意愿`,
    () => '生成每日路线图',
  ],
  supply: [
    () => `匹配 ${randInt(3, 12)} 家潜在供应商`,
    () => '完成企业资质与产能画像',
    () => '输出比价清单与联系人',
  ],
  trade: [
    () => `撮合 ${randInt(2, 6)} 轮议价`,
    () => '生成合同草案与风险提示',
    () => '确认交付周期与付款方式',
  ],
  dining: [
    () => `预订 ${randInt(2, 5)} 家餐厅并留位`,
    () => '生成兼顾预算的菜单方案',
    () => '同步团建人员忌口信息',
  ],
  compare: [
    () => '输出参数/价格/服务三维度对比表',
    () => '标出性价比最优选项',
    () => '给出采购建议',
  ],
  logistics: [
    () => `调度 ${randInt(5, 30)} 车次运力`,
    () => '生成运单与在途追踪链接',
    () => `时效较基准提升 ${randInt(8, 25)}%`,
  ],
  other: [
    () => '完成子任务处理',
    () => '输出结构化中间结果',
    () => '向下游节点传递上下文',
  ],
}

// 匿名用户 / 公司名（繁荣景象脱敏素材）
const SURNAMES = '赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨'.split('')
// 真实感的 B2B 企业名素材：地域/品牌 + 行业 + 后缀（如"山西快运贸易公司""讯火科技OPC"）
const REGION = ['山西', '华东', '华南', '华北', '渤海', '长江', '齐鲁', '中原', '江浙', '申城', '鹏城', '津门', '渝', '汉', '蓉', '甬', '苏', '赣', '湘', '闽']
const BRAND = ['讯火', '万联', '领劲', '华川', '恒达', '云贸', '锐仕', '盛鲜', '万贸达', '中税', '博远', '金鼎', '鼎晟', '联创', '海鑫', '宏图', '天合', '正泰', '舜宇', '歌尔', '远图', '景元']
const INDUSTRY = ['快运', '物流', '贸易', '供应链', '钢铁', '金属', '能源', '实业', '科技', '智能', '工业', '装备', '化工', '建材', '机电', '煤炭', '矿石', '铝业', '铜业', '石化', '制造', '材料']
const COMPANY_SUFFIX = ['公司', '集团', '股份', '实业', '控股', '有限']
export function fakeUserName(): string {
  return rand(SURNAMES) + (Math.random() < 0.5 ? '先生' : '女士')
}
export function fakeCompany(): string {
  const r = Math.random()
  if (r < 0.34) return rand(REGION) + rand(INDUSTRY) + rand(COMPANY_SUFFIX)
  if (r < 0.6) return rand(BRAND) + rand(INDUSTRY) + 'OPC'
  return rand(BRAND) + rand(INDUSTRY) + rand(COMPANY_SUFFIX)
}

/** 随机发起人：个人 / 企业，概念原型中企业占比更高（约 65%） */
export function pickInitiator(): { type: 'personal' | 'enterprise'; name: string } {
  return Math.random() < 0.65
    ? { type: 'enterprise', name: fakeCompany() }
    : { type: 'personal', name: fakeUserName() }
}

/** 随机失败原因（驱动"我的智能体"失败原因展示） */
const FAILURE_REASONS = [
  '上游智能体返回超时',
  '数据源临时不可用',
  '参数校验未通过',
  '调用额度已用尽',
  '下游节点拒绝连接',
  '解析结果格式异常',
]
export function pickFailureReason(): string {
  return rand(FAILURE_REASONS)
}

/** 根据任务文本匹配相关智能体分类 */
export function matchCategories(prompt: string): AgentCategory[] {
  const hit: AgentCategory[] = []
  ;(Object.keys(CATEGORY_KEYWORDS) as AgentCategory[]).forEach((cat) => {
    if (CATEGORY_KEYWORDS[cat].some((k) => prompt.includes(k))) hit.push(cat)
  })
  return hit
}

/**
 * 规划任务：把匹配到的分类映射为智能体，串成带 dependsOn 的调用链，
 * 体现"智能体之间互相调用"（上游产出 → 下游消费）。
 */
export function planTask(
  prompt: string,
  agents: Agent[],
  userId?: string,
  agentIds?: string[],
): Task {
  const steps: TaskStep[] = []

  // 用户显式指定了要调用的智能体：以选中顺序串成调用链
  const picked = (agentIds ?? [])
    .map((id) => agents.find((a) => a.id === id))
    .filter((a): a is Agent => Boolean(a))
  const usePicked = picked.length > 0

  if (usePicked) {
    picked.forEach((agent, i) => {
      const step: TaskStep = {
        id: uid('step'),
        agentId: agent.id,
        agentName: agent.name,
        action: ACTION_BY_CAT[agent.category],
        status: 'pending',
      }
      if (i > 0) step.dependsOn = [steps[i - 1].id] // 链式依赖 = 互调关系
      steps.push(step)
    })
  } else {
    let cats = matchCategories(prompt)
    if (cats.length === 0) cats = ['travel', 'schedule', 'logistics', 'compare']
    cats = Array.from(new Set(cats)).slice(0, 4)
    cats.forEach((cat, i) => {
      const agent = agents.find((a) => a.category === cat) ?? rand(agents)
      const step: TaskStep = {
        id: uid('step'),
        agentId: agent.id,
        agentName: agent.name,
        action: ACTION_BY_CAT[cat],
        status: 'pending',
      }
      if (i > 0) step.dependsOn = [steps[i - 1].id] // 链式依赖 = 互调关系
      steps.push(step)
    })
  }

  return {
    id: uid('task'),
    userId,
    prompt,
    status: 'queued',
    createdAt: Date.now(),
    steps,
    ...pickInitiator(),
  }
}

/** 构建一条任务相关的播报事件（同时产出完整版与脱敏版） */
export function buildTaskBroadcast(
  task: Task,
  kind: BroadcastKind,
  opts?: { step?: TaskStep; fromAgent?: string; reason?: string },
): BroadcastEvent {
  const createdAt = Date.now()
  const id = uid('bc')
  const privacy: 'public' | 'login' = kind === 'task_done' ? 'login' : 'public'
  const promptShort = task.prompt.length > 18 ? task.prompt.slice(0, 18) + '…' : task.prompt

  if (kind === 'task_start') {
    const who = task.initiatorName ? `${task.initiatorName} 的` : ''
    const msg = `新任务接入：${who}「${promptShort}」`
    return { id, taskId: task.id, kind, message: msg, desensitizedMessage: msg, privacy, createdAt, initiatorType: task.initiatorType, initiatorName: task.initiatorName }
  }

  if (kind === 'agent_fail' && opts?.step) {
    const reason = opts.reason ?? '调用超时'
    const msg = `${opts.step.agentName} ${opts.step.action}失败：${reason}`
    return { id, taskId: task.id, kind, agentName: opts.step.agentName, message: msg, desensitizedMessage: msg, privacy, createdAt }
  }

  if (kind === 'agent_call' && opts?.step) {
    const from = opts.fromAgent ? `（承接 ${opts.fromAgent} 产出）` : ''
    const msg = `${opts.step.agentName} 开始${opts.step.action}${from}`
    return { id, taskId: task.id, kind, agentName: opts.step.agentName, message: msg, desensitizedMessage: msg, privacy, createdAt }
  }

  if (kind === 'agent_done' && opts?.step) {
    const msg = `${opts.step.agentName} 完成${opts.step.action}`
    return { id, taskId: task.id, kind, agentName: opts.step.agentName, message: msg, desensitizedMessage: msg, privacy, createdAt }
  }

  // task_done
  const chain = task.steps.map((s) => s.agentName).join(' → ')
  const full = `任务「${promptShort}」完成 ✓ 调用链路：${chain}`
  const publicMsg = `任务「${promptShort}」完成，共调度 ${task.steps.length} 个智能体`
  return {
    id,
    taskId: task.id,
    kind,
    message: full,
    desensitizedMessage: publicMsg,
    privacy,
    createdAt,
    metrics: { 步骤: String(task.steps.length) },
  }
}

/** 环境播报：模拟其它用户/企业的任务完成，营造平台繁荣景象 */
export function makeAmbientBroadcast(agents: Agent[]): BroadcastEvent {
  const agent = rand(agents)
  const initiator = pickInitiator()
  const n = randInt(1, 6)
  const calls = randInt(1, 4)
  const createdAt = Date.now()
  const id = uid('bc')
  const full = `${initiator.name} 的「${n}项${CATEGORY_META[agent.category].label}」由 ${agent.name} 完成，跨 ${calls} 个智能体协作`
  const desensitized =
    initiator.type === 'enterprise'
      ? `${initiator.name} 的「${n}项${CATEGORY_META[agent.category].label}」由 ${agent.name} 完成`
      : `用户*** 的「${n}项${CATEGORY_META[agent.category].label}」由 ${agent.name} 完成`
  return {
    id,
    taskId: uid('task'),
    kind: 'task_done',
    agentName: agent.name,
    message: full,
    desensitizedMessage: desensitized,
    privacy: 'public',
    createdAt,
    metrics: { 调用: String(calls) },
    initiatorType: initiator.type,
    initiatorName: initiator.name,
  }
}

/** 由播报事件派生一条时间线日志 */
export function buildLogEntry(bc: BroadcastEvent, agents: Agent[]): AgentLogEntry {
  const agent = bc.agentName ? agents.find((a) => a.name === bc.agentName) : undefined
  const category = agent?.category ?? 'other'
  return {
    id: bc.id,
    agentId: agent?.id ?? '',
    agentName: bc.agentName ?? '平台',
    category,
    text: bc.message,
    createdAt: bc.createdAt,
    sensitive: bc.privacy === 'login',
  }
}

// ======== 实时播报卡片 / 成果播报 / 智能体完成播报（前端仿真素材） ========

/** 实时播报卡片场景：任务名 → 涉及的智能体分类链（体现智能体之间的任务流转） */
const BROADCAST_SCENARIOS: { taskName: string; cats: AgentCategory[] }[] = [
  { taskName: '沙钢 1000 吨螺纹钢采购对接', cats: ['supply', 'trade', 'logistics'] },
  { taskName: '北京 3 日商务行程编排', cats: ['schedule', 'travel', 'dining'] },
  { taskName: '华东铝锭 9000 吨货源寻源', cats: ['supply', 'trade'] },
  { taskName: '云南 5 日小众旅行攻略', cats: ['travel', 'dining'] },
  { taskName: '三款云服务器性价比对比', cats: ['compare', 'trade'] },
  { taskName: '上海至成都 2000 件发货调度', cats: ['logistics', 'trade'] },
  { taskName: '公司 20 人团建餐厅预订', cats: ['dining', 'schedule'] },
  { taskName: '深圳工厂上下游供应商挖掘', cats: ['supply', 'compare'] },
  { taskName: '跨境出海选品与利润测算', cats: ['compare', 'trade'] },
  { taskName: '钢材合同审查与条款起草', cats: ['trade', 'supply'] },
]

/** 生成一个实时播报卡片（任务级：含表头 + 智能体调用链） */
export function makeBroadcastTask(agents: Agent[]): BroadcastTask {
  const sc = rand(BROADCAST_SCENARIOS)
  const chainAgents = sc.cats
    .map((cat) => agents.find((a) => a.category === cat))
    .filter((a): a is Agent => Boolean(a))
  const used = chainAgents.length >= 2 ? chainAgents : [rand(agents), rand(agents)]

  const r = Math.random()
  let overStatus: TaskStatus = 'running'
  if (r < 0.4) overStatus = 'done'
  else if (r > 0.9) overStatus = 'failed'

  const steps: TaskStep[] = used.map((agent, i) => {
    let status: StepStatus
    if (overStatus === 'done') status = 'done'
    else if (overStatus === 'failed') status = i === used.length - 1 ? 'failed' : 'done'
    else status = i === used.length - 1 ? 'running' : 'done'
    const outputPool = OUTPUT_BY_CAT[agent.category] ?? OUTPUT_BY_CAT.other
    return {
      id: uid('step'),
      agentId: agent.id,
      agentName: agent.name,
      action: ACTION_BY_CAT[agent.category],
      status,
      output: rand(outputPool)(),
      costMs: randInt(300, 2800),
    }
  })
  const initiator = pickInitiator()
  return {
    id: uid('bt'),
    taskName: sc.taskName,
    status: overStatus,
    initiatorType: initiator.type,
    initiatorName: initiator.name,
    createdAt: Date.now(),
    steps,
  }
}

/** 任务成果播报模板（企业/个人在平台达成的真实 B2B 业务成果，含数量/价格等量化指标） */
const OUTCOME_TEMPLATES: ((name: string) => string)[] = [
  (n) => `${n}在平台完成一笔${randInt(50, 2000)}吨的螺纹钢交易，交易价格${randInt(28, 38) * 100}元/吨`,
  (n) => `${n}在平台完成公司注册业务`,
  (n) => `${n}通过平台撮合，以${randInt(29, 37) * 100}元/吨锁定${randInt(200, 1500)}吨热轧卷板`,
  (n) => `${n}在平台完成一笔${randInt(100, 5000)}吨铝锭采购，到岸价${randInt(180, 210) * 100}元/吨`,
  (n) => `${n}在平台成交${randInt(50, 800)}吨阴极铜，单价${randInt(600, 720) * 100}元/吨`,
  (n) => `${n}完成${randInt(500, 5000)}吨动力煤采购，到岸价${randInt(6, 9) * 100}元/吨`,
  (n) => `${n}通过智能体匹配${randInt(3, 20)}家上下游供应商并完成资质核验`,
  (n) => `${n}在平台完成跨境结算，累计收付${randInt(20, 380)}万美元`,
  (n) => `${n}经财税合规官完成${randInt(3, 12)}类税种风险扫描`,
  (n) => `${n}由物流优选完成${randInt(10, 50)}车钢材发运，时效缩短${randInt(10, 30)}%`,
  (n) => `${n}在平台完成工商变更与资质认证业务`,
  (n) => `${n}借助跨境电商选品测算，潜力单品利润提升至${randInt(20, 45)}%`,
]

/** 生成一条任务成果播报 */
export function makeTaskOutcome(): TaskOutcomeFeed {
  const initiator = pickInitiator()
  const tpl = rand(OUTCOME_TEMPLATES)
  return {
    id: uid('oc'),
    title: tpl(initiator.name),
    initiatorType: initiator.type,
    initiatorName: initiator.name,
    completedAt: Date.now(),
  }
}

/**
 * 智能体完成情况播报人设库（概念原型 mock）。
 * 每个智能体 = 公司/个人 + 业务角色，产出带量化指标的成果，
 * 标题格式贴合示例：「领劲科技采销Agent 帮商家找到9000吨铝锭真实货源，获得800元收益」。
 * 文案统一为"完成任务 + 获得收益"句式，每条都明确收益，呼应服务商靠完成任务获利的商业模式。
 * ownerType 体现"个人 + 公司、公司更多"的多样性。
 */
interface AgentPersona {
  name: string
  ownerName: string
  ownerType: ProviderType
  achievements: (() => string)[]
}
const AGENT_PERSONAS: AgentPersona[] = [
  {
    name: '万联易达法律咨询',
    ownerName: '万联易达',
    ownerType: 'enterprise',
    achievements: [
      () => `完成一次法务合规咨询，获得${randInt(120, 600)}元收益`,
      () => `完成一份合同风险审查，标记${randInt(3, 12)}处条款风险，获得${randInt(80, 400)}元收益`,
      () => `为企业起草保密协议，获得${randInt(150, 500)}元收益`,
    ],
  },
  {
    name: '领劲科技采销',
    ownerName: '领劲科技',
    ownerType: 'enterprise',
    achievements: [
      () => `帮商家找到${randInt(1000, 9000)}吨铝锭真实货源，获得${randInt(200, 800)}元收益`,
      () => `帮采购方锁定${randInt(500, 3000)}吨螺纹钢现货，获得${randInt(150, 600)}元收益`,
      () => `为贸易商对接${randInt(3, 15)}家钢厂直供渠道，获得${randInt(100, 500)}元收益`,
    ],
  },
  {
    name: '华川物流优选',
    ownerName: '华川物流科技',
    ownerType: 'enterprise',
    achievements: [
      () => `为货主调度${randInt(10, 60)}车运力，平均时效缩短${randInt(10, 28)}%，获得${randInt(100, 500)}元收益`,
      () => `完成一笔${randInt(50, 500)}吨钢材的全国仓配，获得${randInt(80, 400)}元收益`,
      () => `帮商家降低物流成本${randInt(8, 22)}%，获得${randInt(60, 300)}元收益`,
    ],
  },
  {
    name: '恒达钢材采购',
    ownerName: '恒达供应链',
    ownerType: 'enterprise',
    achievements: [
      () => `帮采购方匹配${randInt(3, 18)}家认证钢厂，获得${randInt(100, 500)}元收益`,
      () => `完成${randInt(500, 5000)}吨螺纹钢供应商报价聚合，获得${randInt(120, 600)}元收益`,
      () => `为贸易商输出产能评估报告，覆盖${randInt(5, 20)}家工厂，获得${randInt(80, 400)}元收益`,
    ],
  },
  {
    name: '中税财税合规',
    ownerName: '中税企业服务',
    ownerType: 'enterprise',
    achievements: [
      () => `完成一次财税合规检查，扫描${randInt(3, 12)}类税种，获得${randInt(100, 500)}元收益`,
      () => `帮企业申报${randInt(2, 9)}项税费，规避${randInt(1, 5)}处风险，获得${randInt(80, 400)}元收益`,
      () => `输出税务健康报告，潜在节税${randInt(3, 18)}%，获得${randInt(60, 300)}元收益`,
    ],
  },
  {
    name: '云贸出海选品',
    ownerName: '云贸出海',
    ownerType: 'enterprise',
    achievements: [
      () => `完成一次跨境选品测算，覆盖${randInt(5, 30)}款商品，获得${randInt(120, 600)}元收益`,
      () => `帮卖家锁定${randInt(2, 10)}个潜力单品，利润提升至${randInt(20, 45)}%，获得${randInt(100, 500)}元收益`,
      () => `输出竞品监控报告，跟踪${randInt(10, 50)}个店铺，获得${randInt(80, 400)}元收益`,
    ],
  },
  {
    name: '锐仕智能招聘',
    ownerName: '锐仕人才',
    ownerType: 'enterprise',
    achievements: [
      () => `完成一次岗位简历初筛，处理${randInt(80, 400)}份简历，获得${randInt(80, 400)}元收益`,
      () => `帮企业锁定${randInt(5, 20)}名候选人，获得${randInt(60, 300)}元收益`,
      () => `生成${randInt(3, 12)}个岗位 JD 并自动发布，获得${randInt(40, 200)}元收益`,
    ],
  },
  {
    name: '盛鲜餐饮供应链',
    ownerName: '盛鲜供链',
    ownerType: 'enterprise',
    achievements: [
      () => `帮连锁餐饮集采${randInt(20, 120)}种食材，成本降低${randInt(8, 18)}%，获得${randInt(60, 300)}元收益`,
      () => `完成一次供应商履约评估，覆盖${randInt(5, 25)}家，获得${randInt(40, 200)}元收益`,
      () => `输出损耗分析报告，损耗率下降${randInt(3, 12)}%，获得${randInt(30, 150)}元收益`,
    ],
  },
  {
    name: '个人旅行规划',
    ownerName: '林先生',
    ownerType: 'personal',
    achievements: [
      () => `为用户定制${randInt(3, 9)}日小众路线，获得${randInt(30, 150)}元收益`,
      () => `完成一次行程排版，节省预算${randInt(15, 40)}%，获得${randInt(20, 100)}元收益`,
    ],
  },
  {
    name: '自由撰稿助手',
    ownerName: '苏女士',
    ownerType: 'personal',
    achievements: [
      () => `完成一篇${randInt(800, 3000)}字文案生成，获得${randInt(20, 120)}元收益`,
      () => `为博主产出${randInt(3, 12)}个选题建议，获得${randInt(15, 80)}元收益`,
    ],
  },
]

/**
 * 生成一条智能体完成情况播报。
 * 标题格式：「<智能体名>Agent <完成任务描述，获得XXX元收益>」，前缀用 span 包裹以便渲染时高亮智能体名。
 * 渲染层（TaskActivityPanel）会对整个标题做数字高亮（含收益数字）。
 */
export function makeAgentDoneFeed(): AgentDoneFeed {
  const p = rand(AGENT_PERSONAS)
  const achievement = rand(p.achievements)()
  return {
    id: uid('ad'),
    agentName: p.name,
    title: `<span class="ta-agent-name">${p.name}Agent</span> ${achievement}`,
    ownerName: p.ownerName,
    ownerType: p.ownerType,
    completedAt: Date.now(),
  }
}

export { BUILTIN_AGENTS }
