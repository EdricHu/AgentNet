// 前端仿真引擎：在后端尚未提供多智能体编排/实时推送能力前，
// 按与后端一致的数据契约（见 types/agent.ts）生成平台繁荣景象与任务编排流。
// 后端就绪后，仅需把本模块替换为真实 SSE/WebSocket 数据源，UI 无需改动。

import { BUILTIN_AGENTS, CATEGORY_KEYWORDS, CATEGORY_META } from '@/config/agentCatalog'
import type {
  Agent,
  AgentCategory,
  AgentLogEntry,
  BroadcastEvent,
  BroadcastKind,
  Task,
  TaskStep,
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

// 匿名用户 / 公司名（繁荣景象脱敏素材）
const SURNAMES = '赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨'.split('')
const COMPANY_PREFIX = ['恒', '华', '中', '远', '通', '联', '盛', '锐', '博', '云']
const COMPANY_CORE = ['达', '创', '源', '信', '智', '链', '科', '贸', '能', '川']
export function fakeUserName(): string {
  return rand(SURNAMES) + (Math.random() < 0.5 ? '先生' : '女士')
}
export function fakeCompany(): string {
  return rand(COMPANY_PREFIX) + rand(COMPANY_CORE) + '科技'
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

export { BUILTIN_AGENTS }
