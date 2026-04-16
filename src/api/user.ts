import request from './request'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

interface SmsResult {
  expire: number
}

interface RegisterResult {
  id: number
  phone: string
  agentId: string
  nodeIndex: number
}

interface StatsOverview {
  totalAgents: number
  totalTransactions: number
  todayNewAgents: number
  recentJoins: { company: string; nodeIndex: number }[]
}

export const sendSmsCode = (phone: string) => {
  return request.post<unknown, ApiResponse<SmsResult>>('/api/sms/send', { phone })
}

export const registerUser = (phone: string, code: string) => {
  return request.post<unknown, ApiResponse<RegisterResult>>('/api/user/register', { phone, code })
}

export const getStatsOverview = () => {
  return request.get<unknown, ApiResponse<StatsOverview>>('/api/stats/overview')
}

export interface AgentItem {
  id: string
  name: string
  iconType: string
  size: number
}

export const getAgentsList = () => {
  return request.get<unknown, ApiResponse<AgentItem[]>>('/api/agents/list')
}

export interface AgentCard {
  id: string
  company: string
  agentType: string
  statusText: string
  iconBg: string
  iconSvg: string
  stats: { label: string; value: string }[]
  features: { name: string; iconSvg: string }[]
}

export const getAgentCards = () => {
  return request.get<unknown, ApiResponse<AgentCard[]>>('/api/agents/cards')
}

export interface ScrollNotice {
  company: string
  nodeIndex: number
}

export const getScrollNotices = () => {
  return request.get<unknown, ApiResponse<ScrollNotice[]>>('/api/notices/scroll')
}
