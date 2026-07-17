import { ref } from 'vue'
import { getNodeInfo, type NodeInfoItem } from '@/api/knowledgeGraph'
import type { KnowledgeGraphNode, KnowledgeGraphEdge } from '@/config/agents'

import agentIcon2 from '@/assets/images/agent/icon2.png'
import agentIcon3 from '@/assets/images/agent/icon3.png'
import agentIcon4 from '@/assets/images/agent/icon4.png'
import agentIcon5 from '@/assets/images/agent/icon5.png'
import agentIcon6 from '@/assets/images/agent/icon6.png'
import logo1 from '@/assets/images/logo/logo1.png'
import logo2 from '@/assets/images/logo/logo2.png'
import logo3 from '@/assets/images/logo/logo3.png'
import logo4 from '@/assets/images/logo/logo4.png'
import logo5 from '@/assets/images/logo/logo5.png'
import logo6 from '@/assets/images/logo/logo6.png'
import logo7 from '@/assets/images/logo/logo7.png'
import logo8 from '@/assets/images/logo/logo8.png'
import logo9 from '@/assets/images/logo/logo9.png'
import logo10 from '@/assets/images/logo/logo10.png'
import logo11 from '@/assets/images/logo/logo11.png'
import logo12 from '@/assets/images/logo/logo12.png'
import logo13 from '@/assets/images/logo/logo13.png'
import logo14 from '@/assets/images/logo/logo14.png'
import logo15 from '@/assets/images/logo/logo15.png'
import logo16 from '@/assets/images/logo/logo16.png'
import logo17 from '@/assets/images/logo/logo17.png'
import logo18 from '@/assets/images/logo/logo18.png'
import logo19 from '@/assets/images/logo/logo19.png'
import logo20 from '@/assets/images/logo/logo20.png'
import logo21 from '@/assets/images/logo/logo21.png'
import logo22 from '@/assets/images/logo/logo22.png'
import logo23 from '@/assets/images/logo/logo23.png'
import logo24 from '@/assets/images/logo/logo24.png'
import logo25 from '@/assets/images/logo/logo25.png'
import logo26 from '@/assets/images/logo/logo26.png'
import logo27 from '@/assets/images/logo/logo27.png'
import logo28 from '@/assets/images/logo/logo28.png'
import logo29 from '@/assets/images/logo/logo29.png'
import logo30 from '@/assets/images/logo/logo30.png'
import logo31 from '@/assets/images/logo/logo31.png'
import logo32 from '@/assets/images/logo/logo32.png'
import logo33 from '@/assets/images/logo/logo33.png'
import logo34 from '@/assets/images/logo/logo34.png'
import logo35 from '@/assets/images/logo/logo35.png'
import logo36 from '@/assets/images/logo/logo36.png'
import logo37 from '@/assets/images/logo/logo37.png'
import logo38 from '@/assets/images/logo/logo38.png'
import logo39 from '@/assets/images/logo/logo39.png'
import logo40 from '@/assets/images/logo/logo40.png'
import logo41 from '@/assets/images/logo/logo41.png'
import logo42 from '@/assets/images/logo/logo42.png'
import logo43 from '@/assets/images/logo/logo43.png'
import logo44 from '@/assets/images/logo/logo44.png'
import logo45 from '@/assets/images/logo/logo45.png'
import logo46 from '@/assets/images/logo/logo46.png'
import logo47 from '@/assets/images/logo/logo47.png'
import logo48 from '@/assets/images/logo/logo48.png'
import logo49 from '@/assets/images/logo/logo49.png'
import logo50 from '@/assets/images/logo/logo50.png'
import logo51 from '@/assets/images/logo/logo51.png'
import logo52 from '@/assets/images/logo/logo52.png'
import logo53 from '@/assets/images/logo/logo53.png'
import logo54 from '@/assets/images/logo/logo54.png'
import logo55 from '@/assets/images/logo/logo55.png'
import logo56 from '@/assets/images/logo/logo56.png'
import logo57 from '@/assets/images/logo/logo57.png'

const LOGO_POOL = [
  logo1, logo2, logo3, logo4, logo5, logo6, logo7, logo8, logo9, logo10,
  logo11, logo12, logo13, logo14, logo15, logo16, logo17, logo18, logo19, logo20,
  logo21, logo22, logo23, logo24, logo25, logo26, logo27, logo28, logo29, logo30,
  logo31, logo32, logo33, logo34, logo35, logo36, logo37, logo38, logo39, logo40,
  logo41, logo42, logo43, logo44, logo45, logo46, logo47, logo48, logo49, logo50,
  logo51, logo52, logo53, logo54, logo55, logo56, logo57,
]

const MANUAL_UPSTREAM_NODES: KnowledgeGraphNode[] = [
  {
    id: 'manual-up-wmd',
    company: '万贸达',
    city: '',
    lat: 0,
    lon: 0,
    logoLabel: '贸',
    logoUrl: agentIcon2,
    isHub: false,
    isUpstream: true,
    agentType: '商贸经纪人智能体',
    distanceLabel: '',
    statusText: '已接入',
    stats: [],
    features: [],
  },
  {
    id: 'manual-up-wds',
    company: '万大圣',
    city: '',
    lat: 0,
    lon: 0,
    logoLabel: '圣',
    logoUrl: agentIcon3,
    isHub: false,
    isUpstream: true,
    agentType: '供应链管理智能体',
    distanceLabel: '',
    statusText: '已接入',
    stats: [],
    features: [],
  },
  {
    id: 'manual-up-wlme',
    company: '万联摩尔',
    city: '',
    lat: 0,
    lon: 0,
    logoLabel: '摩',
    logoUrl: agentIcon4,
    isHub: false,
    isUpstream: true,
    isLargeNode: true,
    agentType: '商贸经纪人智能体',
    distanceLabel: '',
    statusText: '已接入',
    stats: [],
    features: [],
  },
  {
    id: 'manual-up-wlr',
    company: '万连融',
    city: '',
    lat: 0,
    lon: 0,
    logoLabel: '融',
    logoUrl: agentIcon5,
    isHub: false,
    isUpstream: true,
    agentType: '金融经纪人智能体',
    distanceLabel: '',
    statusText: '已接入',
    stats: [],
    features: [],
  },
  {
    id: 'manual-up-ydb',
    company: '易达宝',
    city: '',
    lat: 0,
    lon: 0,
    logoLabel: '易',
    logoUrl: agentIcon6,
    isHub: false,
    isUpstream: true,
    agentType: '物流经纪人智能体',
    distanceLabel: '',
    statusText: '已接入',
    stats: [],
    features: [],
  },
]

const MANUAL_IDS = new Set(MANUAL_UPSTREAM_NODES.map((n) => n.id))

function parseJsonField<T>(raw: string, fallback: T[] = []): T[] {
  try {
    return JSON.parse(raw) as T[]
  } catch {
    return fallback
  }
}

function convertNodeInfoToKgData(
  item: NodeInfoItem,
  incomingIds: Set<string>,
): KnowledgeGraphNode {
  return {
    id: item.nodeId,
    dbId: item.id,
    company: item.company,
    city: item.city,
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
    logoLabel: item.logoLabel,
    logoUrl: item.logoUrl,
    isHub: item.isHub,
    isUpstream: incomingIds.has(item.nodeId) && !item.isHub,
    agentType: item.agentType,
    distanceLabel: item.distanceLabel,
    statusText: item.statusText,
    stats: parseJsonField<{ label: string; value: string }>(item.stats),
    features: parseJsonField<{ name: string; iconSvg: string }>(item.features),
  }
}

export function useKnowledgeGraph() {
  const kgNodes = ref<KnowledgeGraphNode[]>([])
  const kgEdges = ref<KnowledgeGraphEdge[]>([])
  const selectedNode = ref<KnowledgeGraphNode | null>(null)
  const dataVersion = ref(0)
  const loading = ref(false)
  let drillDownLogoUrl: string | null = null

  function pickRandomLogo(): string {
    if (LOGO_POOL.length === 0) return ''
    return LOGO_POOL[Math.floor(Math.random() * LOGO_POOL.length)]
  }

  async function loadGraphData(nodeId?: string, logoUrl?: string) {
    loading.value = true
    if (logoUrl) drillDownLogoUrl = logoUrl
    try {
      const res = await getNodeInfo(nodeId || '')
      if (res.succeed && res.model) {
        const { nodes: rawNodes, edgeInfo } = res.model
        const incomingIds = new Set(edgeInfo.incoming.map((e) => e.from))
        const usedLogos = new Set<string>()

        const apiNodes = rawNodes.map((n) => {
          const node = convertNodeInfoToKgData(n, incomingIds)
          if (node.isHub && drillDownLogoUrl) {
            node.logoUrl = drillDownLogoUrl
          } else {
            let logo = pickRandomLogo()
            let attempts = 0
            while (usedLogos.has(logo) && attempts < LOGO_POOL.length) {
              logo = pickRandomLogo()
              attempts++
            }
            node.logoUrl = logo
          }
          usedLogos.add(node.logoUrl)
          return node
        })

        drillDownLogoUrl = null

        const hubNode = apiNodes.find((n) => n.isHub)
        const hubId = hubNode?.id || apiNodes[0]?.id || ''

        const manualEdges: KnowledgeGraphEdge[] = MANUAL_UPSTREAM_NODES.map((n) => ({
          from: n.id,
          to: hubId,
          type: 'upstream' as const,
        }))

        const fillEdgeEndpoints = (edges: typeof edgeInfo.incoming) =>
          edges.map((e) => ({
            ...e,
            from: e.from || hubId,
            to: e.to || hubId,
          }))

        kgNodes.value = [...MANUAL_UPSTREAM_NODES, ...apiNodes]
        kgEdges.value = [
          ...manualEdges,
          ...edgeInfo.incoming,
          ...fillEdgeEndpoints(edgeInfo.outgoing),
          ...edgeInfo.amongCompanions,
        ]

        // Web：初始化 / 下钻后都选中中心节点弹详情
        // H5：首次进入只展示图谱；点击节点下钻后再弹企业介绍，叉掉后回到图谱
        const isDrillDown = Boolean(nodeId)
        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
        if (!isMobile || isDrillDown) {
          selectedNode.value = hubNode ?? apiNodes[0] ?? null
        } else {
          selectedNode.value = null
        }
        dataVersion.value++
      }
    } catch {
      // 接口失败时保留当前数据
    } finally {
      loading.value = false
    }
  }

  function selectNode(node: { id: string; company: string }) {
    if (selectedNode.value?.id === node.id) {
      selectedNode.value = null
      return
    }
    const fullNode = kgNodes.value.find((n) => n.id === node.id)
    if (fullNode) {
      selectedNode.value = fullNode
    }
  }

  function deselectNode() {
    selectedNode.value = null
  }

  function isManualUpstream(id: string) {
    return MANUAL_IDS.has(id)
  }

  return {
    kgNodes,
    kgEdges,
    selectedNode,
    dataVersion,
    loading,
    loadGraphData,
    selectNode,
    deselectNode,
    isManualUpstream,
  }
}
