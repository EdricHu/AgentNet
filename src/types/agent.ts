// CNNIC 智能互联平台 —— 核心数据模型
// 智能体(节点) / 任务 / 编排步骤 / 实时播报，构成平台互联的基础契约。
// 这些接口既驱动前端仿真引擎，也是将来后端 SSE/WebSocket 对接的协议。

/** 智能体运行形态：远程(平台云端) / 本机(用户电脑) */
export type AgentType = 'remote' | 'local'

/** 智能体能力分类，对应平台典型场景 */
export type AgentCategory =
  | 'schedule' // 行程安排
  | 'travel' // 旅游攻略
  | 'supply' // 供应商上下游
  | 'trade' // 交易
  | 'dining' // 点餐
  | 'compare' // 比价
  | 'logistics' // 物流发货
  | 'other'

export type AgentStatus = 'idle' | 'busy' | 'offline'

/** 一个互联节点：可被用户创建、可被其它智能体调用 */
export interface Agent {
  id: string
  name: string
  type: AgentType
  category: AgentCategory
  description: string
  status: AgentStatus
  /** 能力标签，用于任务意图匹配 */
  capabilities: string[]
  /** 远程智能体：调用地址 */
  endpoint?: string
  /** 本机智能体：浏览器内运行时描述（Worker / WASM） */
  localRuntime?: string
  /** 创建者（平台内置为 undefined） */
  ownerId?: string
  /** 是否为当前用户创建（区分"我的智能体"与平台市场智能体） */
  createdByUser?: boolean
  /** 是否平台信任节点 */
  trusted: boolean
  /** 累计被调用次数（繁荣景象指标） */
  callsCount: number
  /** 累计成功次数（可选，运行时由编排引擎累计） */
  successCount?: number
  /** 累计失败次数 */
  failCount?: number
  /** 累计收益（演示用，单位：元） */
  earnings?: number
  /** 最近一次失败原因 */
  lastFailureReason?: string
  /** 最近一次执行结果摘要 */
  lastResult?: string
  lastActiveAt?: number
  /** 提供方信息（详情页展示） */
  provider?: AgentProvider
  /** 定价信息 */
  pricing?: AgentPricing
  /** 评分 0-5 */
  rating?: number
  /** 评价数 */
  reviewCount?: number
  /** 评价列表 */
  reviews?: AgentReview[]
  /** 调用示例 */
  examples?: AgentExample[]
}

/** 提供方类型：官方 / 企业 / 个人 */
export type ProviderType = 'official' | 'enterprise' | 'personal'
export interface AgentProvider {
  name: string
  type: ProviderType
  /** 是否经过 CNNIC 认证 */
  verified: boolean
}
export type PricingModel = 'free' | 'per_call' | 'subscription'
export interface AgentPricing {
  model: PricingModel
  label: string
  price?: string
}
export interface AgentReview {
  user: string
  score: number
  comment: string
  date: string
}
export interface AgentExample {
  input: string
  output: string
}

export type TaskStatus = 'queued' | 'running' | 'done' | 'failed'
export type StepStatus = 'pending' | 'running' | 'done' | 'failed'

/**
 * 编排步骤：体现"智能体之间互相调用"。
 * dependsOn 引用其它步骤 id，形成调用链（A 产出 → B 消费）。
 */
export interface TaskStep {
  id: string
  agentId: string
  agentName: string
  action: string
  /** 依赖的其它步骤（上游智能体的产出） */
  dependsOn?: string[]
  input?: string
  output?: string
  status: StepStatus
  /** 执行耗时（毫秒），用于实时播报卡片展示 */
  costMs?: number
  startedAt?: number
  finishedAt?: number
}

/** 用户下达的任务，由编排引擎拆解为多个步骤并调度执行 */
export interface Task {
  id: string
  /** 匿名任务无 userId */
  userId?: string
  prompt: string
  status: TaskStatus
  createdAt: number
  steps: TaskStep[]
  result?: string
  /** 结构化成果（价值交付落点，概念原型由仿真生成 mock） */
  structuredResult?: TaskResult
  finishedAt?: number
  /** 发起人类型：个人 / 企业（概念原型中企业占比更高） */
  initiatorType?: 'personal' | 'enterprise'
  /** 发起人名称（公司名或个人昵称） */
  initiatorName?: string
}

/** 任务成果类型：行程表 / 攻略 / 比价 / 通用 */
export type TaskResultKind = 'itinerary' | 'guide' | 'comparison' | 'generic'
export interface TaskResult {
  kind: TaskResultKind
  title: string
  summary: string
  /** 表格类（比价）列与行 */
  columns?: string[]
  rows?: Record<string, string>[]
  /** 清单/日程类（行程/攻略）条目 */
  items?: { time?: string; title: string; detail?: string }[]
}

export type BroadcastKind =
  | 'task_start'
  | 'agent_call'
  | 'agent_done'
  | 'agent_fail'
  | 'task_done'
  | 'milestone'

/**
 * 实时播报事件。
 * message 为完整文案（登录用户可见）；desensitizedMessage 为脱敏文案（匿名用户可见）。
 */
export interface BroadcastEvent {
  id: string
  taskId: string
  kind: BroadcastKind
  agentFrom?: string
  agentTo?: string
  agentName?: string
  message: string
  desensitizedMessage: string
  /** public=匿名也可看；login=仅登录可见完整 */
  privacy: 'public' | 'login'
  createdAt: number
  metrics?: Record<string, string>
  /** 发起人类型（任务/播报归属） */
  initiatorType?: 'personal' | 'enterprise'
  /** 发起人名称 */
  initiatorName?: string
}

/** 智能体协作日志（时间线） */
export interface AgentLogEntry {
  id: string
  agentId: string
  agentName: string
  category: AgentCategory
  text: string
  createdAt: number
  /** 是否敏感（匿名时折叠） */
  sensitive: boolean
}

/**
 * 实时播报卡片（任务级）。
 * 左栏"实时播报"展示：每个卡片 = 一个任务，含表头（任务名/状态/身份/时间）与
 * 智能体调用链（每个智能体一行，状态点区分完成/进行/失败）。
 * 复用 TaskStep 表达智能体流转。
 */
export interface BroadcastTask {
  id: string
  /** 任务名字（摘要） */
  taskName: string
  status: TaskStatus
  /** 发起人类型：个人 / 企业 */
  initiatorType: 'personal' | 'enterprise'
  /** 发起人名称（公司名或个人昵称） */
  initiatorName: string
  /** 发起时间（毫秒时间戳） */
  createdAt: number
  /** 该任务需要调用的智能体链（体现智能体之间的任务流转） */
  steps: TaskStep[]
}

/** 任务成果播报（右栏子模块一）：一个任务完成后达成的业务成果 */
export interface TaskOutcomeFeed {
  id: string
  /** 成果标题，如「山西快运贸易公司在平台以3200元/吨找到沙钢 1000吨」 */
  title: string
  initiatorType: 'personal' | 'enterprise'
  initiatorName: string
  /** 完成时间 */
  completedAt: number
}

/** 智能体完成情况播报（右栏子模块二）：一个智能体运行完成并输出的内容成果 */
export interface AgentDoneFeed {
  id: string
  /** 智能体名称 */
  agentName: string
  /** 标题，格式「智能体名.成果描述」，如「领劲科技采销员.万贸达平台帮商家找到9000吨铝锭真实货源」 */
  title: string
  /** 提供方名称 */
  ownerName: string
  ownerType: ProviderType
  /** 完成时间 */
  completedAt: number
}
