import request, { USER_INFO_KEY } from './request'
import type { BaseResponse } from './user'

const AGENTNET_PREFIX = '/gateway/aim-platform/v1/agentnet'

export interface NodeInfoItem {
  id: number
  nodeId: string
  company: string
  city: string
  lat: string
  lon: string
  logoLabel: string
  logoUrl: string
  agentType: string
  distanceLabel: string
  statusText: string
  /** JSON string: { label, value }[] */
  stats: string
  /** JSON string: { name, iconSvg }[] */
  features: string
  isHub: boolean
}

export interface EdgeItem {
  from: string
  to: string
  type: 'upstream' | 'downstream' | 'peer'
}

export interface NodeInfoResult {
  nodes: NodeInfoItem[]
  edgeInfo: {
    incoming: EdgeItem[]
    outgoing: EdgeItem[]
    amongCompanions: EdgeItem[]
  }
}

/** 主打产品 */
export interface NodeKnowledgeProduct {
  product_name: string
  product_desc?: string
}

/** 合作案例 */
export interface NodeKnowledgeCase {
  cooperation_case_name: string
  cooperation_case_desc?: string
}

/** 企业荣誉 */
export interface NodeKnowledgeHonor {
  honor_cert_name: string
}

/**
 * 节点知识库详情
 * 后端仅返回非空字段，前端归一化后统一使用
 */
export interface NodeKnowledge {
  id: number
  /** 企业名称 */
  name: string
  /** 企业属地 */
  region: string
  /** 企业概述 */
  general_strength: string
  /** 企业特色 / 主营业务 */
  main_business: string
  /** 企业愿景 */
  corporate_vision: string
  /** 主打产品 */
  product_list: NodeKnowledgeProduct[]
  /** 合作案例 */
  cooperation_case_list: NodeKnowledgeCase[]
  /** 企业荣誉 */
  honor_cert_list: NodeKnowledgeHonor[]
  status?: string
  retry_count?: number
  external_company_id?: string | null
  error_message?: string | null
  creator_id?: string | null
  create_time?: string | null
  last_updater_id?: string | null
  last_update_time?: string | null
}

/** 节点知识库接口外层响应 */
export interface NodeKnowledgeResponse {
  code: number
  message: string
  data: Partial<NodeKnowledge> | null
}

/** 节点问答 SSE 请求参数 */
export interface NodeChatStreamParams {
  /** 用户问题 */
  message: string
  /** 节点 ID（enterprise_info.id） */
  node_id?: string | number
  /** 节点类型，如 qa / company */
  node_type?: string
  /** 额外知识库 ID，多个用逗号分隔 */
  node_knowledge_base?: string
  /** 会话 ID，多轮对话时回传 */
  session_id?: string
}

/** 节点问答 SSE 事件回调 */
export interface NodeChatStreamHandlers {
  onSession?: (sessionId: string) => void
  onToken?: (token: string) => void
  onDone?: (sessionId?: string) => void
  onError?: (error: string) => void
}

/** 获取知识图谱节点和边数据 */
export const getNodeInfo = (nodeId = '') => {
  return request.post<unknown, BaseResponse<NodeInfoResult>>(`${AGENTNET_PREFIX}/nodeInfo`, {
    nodeId,
  })
}

/** 将后端稀疏字段归一化为前端统一结构 */
export function normalizeNodeKnowledge(
  raw: Partial<NodeKnowledge> & { id: number; name: string },
): NodeKnowledge {
  return {
    id: raw.id,
    name: raw.name,
    region: raw.region ?? '',
    general_strength: raw.general_strength ?? '',
    main_business: raw.main_business ?? '',
    corporate_vision: raw.corporate_vision ?? '',
    product_list: raw.product_list ?? [],
    cooperation_case_list: raw.cooperation_case_list ?? [],
    honor_cert_list: raw.honor_cert_list ?? [],
    status: raw.status,
    retry_count: raw.retry_count,
    external_company_id: raw.external_company_id ?? null,
    error_message: raw.error_message ?? null,
    creator_id: raw.creator_id ?? null,
    create_time: raw.create_time ?? null,
    last_updater_id: raw.last_updater_id ?? null,
    last_update_time: raw.last_update_time ?? null,
  }
}

/**
 * 节点知识库查询
 * GET /api/v1/node_knowledge/{node_id}
 */
export const getNodeKnowledge = async (nodeId: number | string): Promise<NodeKnowledge> => {
  const url = `/waic/api/v1/node_knowledge/${nodeId}`
  let res: Response
  try {
    res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
  } catch (err) {
    const tip = err instanceof Error ? err.message : '网络异常'
    throw new Error(`知识库服务不可达：${tip}`)
  }

  const text = await res.text()
  let body: NodeKnowledgeResponse
  try {
    body = JSON.parse(text) as NodeKnowledgeResponse
  } catch {
    throw new Error(
      res.ok
        ? '知识库返回非 JSON 数据'
        : `知识库请求失败（HTTP ${res.status}），请检查代理或服务地址`,
    )
  }

  if (body.code === 404 || !body.data) {
    throw new Error(body.message || `未找到节点 ID=${nodeId} 的知识库数据`)
  }

  if (body.code !== 200) {
    throw new Error(body.message || '节点知识库查询失败')
  }

  if (!body.data.id || !body.data.name) {
    throw new Error('节点知识库数据不完整')
  }

  return normalizeNodeKnowledge(body.data as Partial<NodeKnowledge> & { id: number; name: string })
}

/**
 * 解析 SSE 文本块，按行提取 data: 后的 JSON
 */
function consumeSseBuffer(
  buffer: string,
  onEvent: (payload: Record<string, unknown>) => void,
): string {
  const parts = buffer.split('\n')
  const rest = parts.pop() ?? ''

  for (const rawLine of parts) {
    const line = rawLine.trim()
    if (!line || line.startsWith(':')) continue
    if (!line.startsWith('data:')) continue
    const dataStr = line.slice(5).trim()
    if (!dataStr || dataStr === '[DONE]') continue
    try {
      onEvent(JSON.parse(dataStr) as Record<string, unknown>)
    } catch {
      // 忽略无法解析的片段，继续消费后续事件
    }
  }

  return rest
}

/**
 * 通用 SSE 流式问答
 * @param path 如 `/waic/api/chat/stream`、`/waic/api/chat/stream2`
 */
export async function streamChat(
  path: string,
  params: NodeChatStreamParams,
  handlers: NodeChatStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const query = new URLSearchParams()
  query.set('message', params.message)
  if (params.node_id != null && params.node_id !== '') {
    query.set('node_id', String(params.node_id))
  }
  if (params.node_type) query.set('node_type', params.node_type)
  if (params.node_knowledge_base) query.set('node_knowledge_base', params.node_knowledge_base)
  if (params.session_id) query.set('session_id', params.session_id)

  const res = await fetch(`${path}?${query.toString()}`, {
    method: 'GET',
    headers: { Accept: 'text/event-stream' },
    signal,
  })

  if (!res.ok) {
    handlers.onError?.(`问答服务异常（${res.status}）`)
    return
  }

  if (!res.body) {
    handlers.onError?.('浏览器不支持流式读取')
    return
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let finished = false

  const handlePayload = (payload: Record<string, unknown>) => {
    if (typeof payload.error === 'string') {
      handlers.onError?.(payload.error)
      finished = true
      return
    }

    if (typeof payload.session_id === 'string' && payload.token == null && payload.done == null) {
      handlers.onSession?.(payload.session_id)
      return
    }

    if (typeof payload.token === 'string') {
      handlers.onToken?.(payload.token)
    }

    if (payload.done === true) {
      const sid = typeof payload.session_id === 'string' ? payload.session_id : undefined
      if (sid) handlers.onSession?.(sid)
      handlers.onDone?.(sid)
      finished = true
    }
  }

  try {
    while (!finished) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      buffer = consumeSseBuffer(buffer, handlePayload)
    }

    buffer += decoder.decode()
    if (buffer.trim()) {
      buffer = consumeSseBuffer(buffer + '\n', handlePayload)
    }

    if (!finished) {
      handlers.onDone?.()
    }
  } catch (err) {
    if (signal?.aborted) return
    const msg = err instanceof Error ? err.message : '流式问答中断'
    handlers.onError?.(msg)
  } finally {
    try {
      reader.releaseLock()
    } catch {
      // ignore
    }
  }
}

/**
 * 节点知识库问答（SSE）
 * GET /waic/api/chat/stream
 */
export async function streamNodeChat(
  params: NodeChatStreamParams,
  handlers: NodeChatStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  return streamChat('/waic/api/chat/stream', params, handlers, signal)
}

/**
 * 商贸 / 卖方谈判对话（非流式）
 * POST /waic/api/bargin/chat
 */
export interface BargainChatRequest {
  message: string
  /** 用户 ID，默认从 localStorage USER-INFO.userId 读取 */
  userId?: string
}

function getCachedUserId(): string {
  try {
    const raw = localStorage.getItem(USER_INFO_KEY)
    if (!raw) return ''
    const info = JSON.parse(raw) as { userId?: string | number }
    if (info?.userId == null || info.userId === '') return ''
    return String(info.userId)
  } catch {
    return ''
  }
}

export interface BargainState {
  deal_price?: number
  deal_price_times?: number
  /** 0=带款提货，1=货到付款，2=账期(分期) */
  pay_type?: number
  pay_type_times?: number
  deal_quant?: number
  deal_quant_times?: number
  deal_day?: number
  deal_day_times?: number
}

export interface BargainEarn {
  deal_price: number
  pay_type: number
  deal_quant: number
  deal_day: number
  /** 利润率（小数，如 0.0523 即 5.23%） */
  ratio: number
  /** 收益金额（元） */
  money: number
}

export interface BargainChatResponse {
  /** Agent 回复（Markdown） */
  reply: string
  bargain: BargainState
  earn: BargainEarn | null
}

/**
 * 卖方谈判对话
 * POST /waic/api/bargin/chat
 */
export async function postBargainChat(
  params: BargainChatRequest,
  signal?: AbortSignal,
): Promise<BargainChatResponse> {
  const userId = params.userId?.trim() || getCachedUserId()
  let res: Response
  try {
    res = await fetch('/waic/api/bargin/chat', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: params.message,
        userid: userId,
      }),
      signal,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    const tip = err instanceof Error ? err.message : '网络异常'
    throw new Error(`谈判服务不可达：${tip}`)
  }

  const text = await res.text()
  let body: BargainChatResponse
  try {
    body = JSON.parse(text) as BargainChatResponse
  } catch {
    throw new Error(
      res.ok ? '谈判服务返回非 JSON 数据' : `谈判请求失败（HTTP ${res.status}）`,
    )
  }

  if (!res.ok) {
    throw new Error(`谈判请求失败（HTTP ${res.status}）`)
  }

  if (typeof body.reply !== 'string') {
    throw new Error('谈判服务返回数据不完整')
  }

  return {
    reply: body.reply,
    bargain: body.bargain || {},
    earn: body.earn ?? null,
  }
}

/** @deprecated 请使用 postBargainChat；保留别名避免旧引用报错 */
export async function streamTradeAgentChat(
  params: NodeChatStreamParams,
  handlers: NodeChatStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const data = await postBargainChat({ message: params.message }, signal)
    handlers.onToken?.(data.reply)
    handlers.onDone?.()
  } catch (err) {
    if (signal?.aborted) return
    handlers.onError?.(err instanceof Error ? err.message : '谈判对话失败')
  }
}
