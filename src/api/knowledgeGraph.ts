import request from './request'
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

/** 获取知识图谱节点和边数据 */
export const getNodeInfo = (nodeId = '') => {
  return request.post<unknown, BaseResponse<NodeInfoResult>>(`${AGENTNET_PREFIX}/nodeInfo`, {
    nodeId,
  })
}
