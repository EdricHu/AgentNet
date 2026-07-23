import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Agent,
  AgentExample,
  AgentLogEntry,
  AgentProvider,
  AgentPricing,
  AgentReview,
  AgentDoneFeed,
  BroadcastEvent,
  BroadcastTask,
  Task,
  TaskOutcomeFeed,
  TaskResult,
  TaskResultKind,
} from '@/types/agent'
import { BUILTIN_AGENTS, MARKETPLACE_AGENTS } from '@/config/agentCatalog'
import { useUserStore } from './user'
import {
  buildLogEntry,
  buildTaskBroadcast,
  makeAgentDoneFeed,
  makeAmbientBroadcast,
  makeBroadcastTask,
  makeTaskOutcome,
  pickFailureReason,
  planTask,
  randInt,
} from '@/services/agentSimulator'

const MAX_BROADCAST = 40
const MAX_LOG = 60
const MAX_BT = 16
const MAX_FEED = 14

/** 不同分类智能体的调用示例（详情页展示，概念原型 mock） */
const CAT_EXAMPLES: Record<string, AgentExample[]> = {
  schedule: [{ input: '帮我安排下周三北京出差行程', output: '生成 3 天日程：会议 + 通勤 + 餐饮' }],
  travel: [{ input: '规划云南 5 日游', output: '输出每日景点 + 住宿 + 交通攻略' }],
  supply: [{ input: '找华东地区钢材供应商', output: '返回 5 家认证供应商及报价区间' }],
  trade: [{ input: '螺纹钢 1000 吨采购谈判', output: '生成报价单与谈判要点' }],
  dining: [{ input: '公司 20 人团建点餐', output: '推荐套餐并生成订单' }],
  compare: [{ input: '对比三款云服务器', output: '给出性价比对比表' }],
  logistics: [{ input: '上海到成都发货', output: '推荐物流方案与时效' }],
  other: [{ input: '执行一个综合任务', output: '调度多智能体协作产出' }],
}
const MOCK_REVIEWS: AgentReview[] = [
  { user: '张**', score: 5, comment: '响应快，结果可直接用，省了不少事。', date: '2026-06-18' },
  { user: '李**', score: 4, comment: '整体不错，偶尔需要二次确认参数。', date: '2026-05-30' },
  { user: '王**', score: 5, comment: '接入我们系统很顺，调用稳定。', date: '2026-05-12' },
]

/** 补全 Agent 运行时统计 + 详情页 mock 数据（提供方 / 定价 / 评分 / 评价 / 示例） */
function enrichAgent(a: Agent): Agent {
  if (a.provider && a.reviews) return a
  const provider: AgentProvider = a.provider
    ?? (a.trusted
      ? { name: 'CNNIC 官方', type: 'official', verified: true }
      : a.ownerId
        ? { name: `${a.name} 团队`, type: 'enterprise', verified: true }
        : { name: '平台个人开发者', type: 'personal', verified: false })
  const pricing: AgentPricing = a.type === 'local'
    ? { model: 'free', label: '免费 · 数据不出本机' }
    : { model: 'per_call', label: '按调用计费', price: `¥${(Math.random() * 0.4 + 0.08).toFixed(2)}/次` }
  const rating = +(3.9 + Math.random() * 1.0).toFixed(1)
  const examples = CAT_EXAMPLES[a.category] ?? CAT_EXAMPLES.other
  return {
    ...a,
    provider,
    pricing,
    rating,
    reviewCount: randInt(18, 520),
    reviews: MOCK_REVIEWS,
    examples,
  }
}

/** 依任务描述推断成果类型 */
function detectKind(prompt: string): TaskResultKind {
  if (/比价|对比|选(个|哪)|性价比/.test(prompt)) return 'comparison'
  if (/行程|安排|日程|计划/.test(prompt)) return 'itinerary'
  if (/旅游|玩|景点|攻略/.test(prompt)) return 'guide'
  return 'generic'
}

/** 概念原型：根据任务描述生成结构化成果 mock（价值交付落点） */
function generateTaskResult(prompt: string): TaskResult {
  const kind = detectKind(prompt)
  if (kind === 'comparison') {
    return {
      kind,
      title: '智能体比价结果',
      summary: `针对「${prompt}」已调度比价智能体，输出 3 款方案对比`,
      columns: ['对比维度', '方案 A', '方案 B', '方案 C'],
      rows: [
        { '对比维度': '价格', '方案 A': '¥1,280', '方案 B': '¥1,460', '方案 C': '¥1,120' },
        { '对比维度': '时效', '方案 A': '2 天', '方案 B': '次日达', '方案 C': '3 天' },
        { '对比维度': '评分', '方案 A': '4.7', '方案 B': '4.5', '方案 C': '4.8' },
      ],
    }
  }
  if (kind === 'itinerary') {
    return {
      kind,
      title: '行程安排',
      summary: `已为你编排「${prompt}」的协作行程`,
      items: [
        { time: '09:00', title: '行程规划智能体 · 生成日程', detail: '按偏好排布景点与通勤，避开高峰' },
        { time: '12:00', title: '餐饮智能体 · 预订餐厅', detail: '调用本地生活接口锁定 2 家餐厅' },
        { time: '15:00', title: '交通智能体 · 规划路线', detail: '对接地图服务输出最优路线' },
        { time: '19:00', title: '物流智能体 · 行李前置', detail: '酒店行李已预约配送' },
      ],
    }
  }
  if (kind === 'guide') {
    return {
      kind,
      title: '旅游攻略',
      summary: `多智能体协作产出「${prompt}」攻略`,
      items: [
        { title: 'DAY 1 · 城市探索', detail: '景点 A + 景点 B，附开放时间与门票' },
        { title: 'DAY 2 · 自然风光', detail: '路线 + 装备清单 + 天气提示' },
        { title: 'DAY 3 · 美食地图', detail: '本地推荐餐厅与预约方式' },
        { title: '实用贴士', detail: '交通卡、紧急联系、避坑指南' },
      ],
    }
  }
  return {
    kind: 'generic',
    title: '任务成果',
    summary: `「${prompt}」已由多智能体协作完成`,
    items: [{ title: '执行摘要', detail: '各智能体按编排顺序交付，结果已汇总至本页' }],
  }
}

export const useAgentNetworkStore = defineStore('agentNetwork', () => {
  const agents = ref<Agent[]>([
    ...BUILTIN_AGENTS.map((a) => enrichAgent(a)),
    ...MARKETPLACE_AGENTS.map((a) => enrichAgent(a)),
  ])
  const broadcasts = ref<BroadcastEvent[]>([])
  const logs = ref<AgentLogEntry[]>([])
  const tasks = ref<Task[]>([])
  const todayCompleted = ref(randInt(2800, 3600))
  const collaborationCalls = ref(randInt(8500, 10500))

  /** 实时播报卡片（任务级）与成果播报流（右栏两个子模块的数据源） */
  const broadcastTasks = ref<BroadcastTask[]>([])
  const outcomeFeeds = ref<TaskOutcomeFeed[]>([])
  const agentDoneFeeds = ref<AgentDoneFeed[]>([])

  let ambientTimer: number | null = null
  let feedTimer: number | null = null
  let ambientStarted = false

  /** 预置一批演示数据（时间错开，最新在前），营造平台繁荣景象 */
  function seedBroadcastData() {
    const now = Date.now()
    for (let i = 9; i >= 0; i--) {
      const bt = makeBroadcastTask(agents.value)
      bt.createdAt = now - (i + 1) * randInt(25, 70) * 1000
      broadcastTasks.value.unshift(bt)
    }
    for (let i = 9; i >= 0; i--) {
      const oc = makeTaskOutcome()
      oc.completedAt = now - (i + 1) * randInt(40, 120) * 1000
      outcomeFeeds.value.unshift(oc)
    }
    for (let i = 9; i >= 0; i--) {
      const ad = makeAgentDoneFeed()
      ad.completedAt = now - (i + 1) * randInt(35, 100) * 1000
      agentDoneFeeds.value.unshift(ad)
    }
  }

  const onlineAgents = computed(() => agents.value.filter((a) => a.status !== 'offline').length)
  const isLoggedIn = computed(() => useUserStore().isLoggedIn)
  const activeCallCount = computed(
    () => tasks.value.reduce(
      (n, t) => n + t.steps.filter((s) => s.status === 'running').length,
      0,
    ),
  )

  function pushBroadcast(bc: BroadcastEvent) {
    broadcasts.value.unshift(bc)
    if (broadcasts.value.length > MAX_BROADCAST) broadcasts.value.pop()
    logs.value.unshift(buildLogEntry(bc, agents.value))
    if (logs.value.length > MAX_LOG) logs.value.pop()
  }

  /** 启动环境播报流（平台繁荣景象），仅在 dev 演示阶段由前端仿真驱动 */
  function startAmbient() {
    if (ambientStarted) return
    ambientStarted = true
    seedBroadcastData()
    for (let i = 0; i < 8; i++) pushBroadcast(makeAmbientBroadcast(agents.value))
    ambientTimer = window.setInterval(() => {
      pushBroadcast(makeAmbientBroadcast(agents.value))
      todayCompleted.value += randInt(1, 4)
      collaborationCalls.value += randInt(1, 3)
    }, 3500)
    // 实时播报卡片 + 右栏成果播报流
    feedTimer = window.setInterval(() => {
      broadcastTasks.value.unshift(makeBroadcastTask(agents.value))
      if (broadcastTasks.value.length > MAX_BT) broadcastTasks.value.pop()
      if (Math.random() < 0.6) {
        outcomeFeeds.value.unshift(makeTaskOutcome())
        if (outcomeFeeds.value.length > MAX_FEED) outcomeFeeds.value.pop()
      }
      if (Math.random() < 0.6) {
        agentDoneFeeds.value.unshift(makeAgentDoneFeed())
        if (agentDoneFeeds.value.length > MAX_FEED) agentDoneFeeds.value.pop()
      }
    }, 4000)
  }

  function stopAmbient() {
    if (ambientTimer) {
      clearInterval(ambientTimer)
      ambientTimer = null
    }
    if (feedTimer) {
      clearInterval(feedTimer)
      feedTimer = null
    }
    ambientStarted = false
  }

  /** 用户下达任务：规划 → 编排执行 → 实时播报。agentIds 可选，指定由哪些智能体协作 */
  function submitTask(prompt: string, agentIds?: string[]): Task {
    const userStore = useUserStore()
    const task = planTask(
      prompt,
      agents.value,
      userStore.isLoggedIn ? userStore.userInfo?.userId : undefined,
      agentIds,
    )
    // 登录用户下达的任务归属为"个人"发起人
    if (userStore.isLoggedIn && userStore.userInfo) {
      task.initiatorType = 'personal'
      task.initiatorName = userStore.userInfo.moerUserName || userStore.userInfo.userName || '我'
    }
    tasks.value.unshift(task)
    task.structuredResult = generateTaskResult(task.prompt)
    pushBroadcast(buildTaskBroadcast(task, 'task_start'))
    runTask(task)
    return task
  }

  function runTask(task: Task) {
    task.status = 'running'
    let i = 0
    const tick = () => {
      if (i >= task.steps.length) {
        task.status = 'done'
        task.finishedAt = Date.now()
        task.result = `已通过 ${task.steps.length} 个智能体协作完成：${task.prompt}`
        pushBroadcast(buildTaskBroadcast(task, 'task_done'))
        todayCompleted.value += 1
        collaborationCalls.value += task.steps.length
        return
      }
      const step = task.steps[i]
      const agent = agents.value.find((a) => a.id === step.agentId)
      if (agent) {
        agent.status = 'busy'
        agent.lastActiveAt = Date.now()
      }
      step.status = 'running'
      step.startedAt = Date.now()
      const fromAgent = i > 0 ? task.steps[i - 1].agentName : undefined
      pushBroadcast(buildTaskBroadcast(task, 'agent_call', { step, fromAgent }))

      const dur = randInt(1400, 2600)
      const failed = Math.random() < 0.1
      window.setTimeout(() => {
        if (failed) {
          const reason = pickFailureReason()
          step.status = 'failed'
          step.finishedAt = Date.now()
          step.output = `失败：${reason}`
          if (agent) {
            agent.status = 'idle'
            agent.callsCount += 1
            agent.failCount = (agent.failCount ?? 0) + 1
            agent.lastFailureReason = reason
            agent.lastResult = `${step.action}失败`
            agent.lastActiveAt = Date.now()
          }
          pushBroadcast(buildTaskBroadcast(task, 'agent_fail', { step, reason }))
          i += 1
          tick()
          return
        }
        step.status = 'done'
        step.finishedAt = Date.now()
        step.output = `${step.action}结果`
        if (agent) {
          agent.status = 'idle'
          agent.callsCount += 1
          agent.successCount = (agent.successCount ?? 0) + 1
          agent.earnings = (agent.earnings ?? 0) + randInt(3, 18)
          agent.lastResult = `${step.action}完成`
          agent.lastActiveAt = Date.now()
        }
        pushBroadcast(buildTaskBroadcast(task, 'agent_done', { step }))
        collaborationCalls.value += 1
        i += 1
        tick()
      }, dur)
    }
    tick()
  }

  /** 创建智能体（远程 / 本机），写入互联网络 */
  function createAgent(
    input: Pick<Agent, 'name' | 'type' | 'category'> &
      Partial<Pick<Agent, 'description' | 'capabilities' | 'endpoint' | 'localRuntime'>>,
  ): Agent {
    const userStore = useUserStore()
    const agent: Agent = {
      id: `agent-user-${Date.now().toString(36)}`,
      name: input.name,
      type: input.type,
      category: input.category,
      description: input.description ?? '用户创建的智能体',
      status: 'idle',
      capabilities: input.capabilities ?? [],
      trusted: false,
      callsCount: 0,
      successCount: 0,
      failCount: 0,
      earnings: 0,
      createdByUser: true,
      ownerId: userStore.isLoggedIn ? userStore.userInfo?.userId : undefined,
      ...(input.type === 'remote'
        ? { endpoint: input.endpoint }
        : { localRuntime: input.localRuntime ?? '浏览器内 Worker / WASM' }),
    }
    const enriched = enrichAgent(agent)
    agents.value.push(enriched)
    return enriched
  }

  return {
    agents,
    broadcasts,
    logs,
    tasks,
    broadcastTasks,
    outcomeFeeds,
    agentDoneFeeds,
    todayCompleted,
    collaborationCalls,
    onlineAgents,
    isLoggedIn,
    activeCallCount,
    startAmbient,
    stopAmbient,
    submitTask,
    createAgent,
  }
})
