/** 智能体类型预设 */
const AGENT_TYPES = [
  '商贸经纪人智能体',
  '供应链管理智能体',
  '金融风控智能体',
  '市场拓展智能体',
  '智能报价智能体',
  '数据分析智能体',
  '物流调度智能体',
  '合同审核智能体',
  '舆情追踪智能体',
  '产业问数智能体',
]

/** 球体按钮图标类型预设 */
const ICON_TYPES = [
  'search',
  'chart',
  'leaf',
  'tag',
  'money',
  'line-chart',
  'truck',
  'clipboard',
  'megaphone',
  'bank',
]

/** 轮播卡片图标背景色预设 */
const ICON_BACKGROUNDS = [
  'linear-gradient(180deg, rgba(189, 188, 255, 1) 0%, rgba(148, 142, 255, 1) 74%)',
  'linear-gradient(180deg, #61dca5 0%, #3fa87e 74%)',
  'linear-gradient(180deg, #4881fc 0%, #2c62e6 74%)',
  'linear-gradient(180deg, #c55aff 0%, #a855f7 74%)',
  'linear-gradient(180deg, #fcc04d 0%, #e8a020 74%)',
  'linear-gradient(180deg, #ff6b6b 0%, #ee5a24 74%)',
  'linear-gradient(180deg, #48dbfb 0%, #0abde3 74%)',
  'linear-gradient(180deg, #ff9ff3 0%, #f368e0 74%)',
  'linear-gradient(180deg, #54a0ff 0%, #2e86de 74%)',
  'linear-gradient(180deg, #5f27cd 0%, #341f97 74%)',
]

/** 轮播卡片主图标 SVG 预设 */
const CARD_ICONS = [
  '<polyline points="4,16 8,10 12,13 18,6" stroke="white" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="6" r="1.5" fill="white"/>',
  '<rect x="4" y="8" width="10" height="7" rx="1" fill="white" opacity="0.85"/><path d="M14 10H17L19 13V15H14V10Z" fill="white" opacity="0.7"/><circle cx="8" cy="16" r="1.5" fill="white"/><circle cx="16" cy="16" r="1.5" fill="white"/>',
  '<rect x="5" y="10" width="14" height="8" rx="2" stroke="white" stroke-width="1.5" fill="none"/><path d="M5 10L12 5L19 10" stroke="white" stroke-width="1.5" fill="none"/>',
  '<path d="M6 9V15H9L15 18V6L9 9H6Z" fill="white" opacity="0.85"/><path d="M17 9.5C18 10.5 18 13.5 17 14.5" stroke="white" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
  '<circle cx="12" cy="12" r="6" stroke="white" stroke-width="1.2" fill="none"/><text x="12" y="15" text-anchor="middle" fill="white" font-size="9" font-weight="bold">¥</text>',
  '<path d="M12 4L4 8V16L12 20L20 16V8L12 4Z" stroke="white" stroke-width="1.2" fill="none"/><circle cx="12" cy="12" r="3" fill="white" opacity="0.6"/>',
  '<path d="M4 6H20M4 12H20M4 18H20" stroke="white" stroke-width="1.2" stroke-linecap="round"/><circle cx="8" cy="6" r="1.5" fill="white"/><circle cx="16" cy="12" r="1.5" fill="white"/><circle cx="10" cy="18" r="1.5" fill="white"/>',
  '<rect x="4" y="3" width="16" height="18" rx="2" stroke="white" stroke-width="1.2" fill="none"/><path d="M8 8H16M8 12H14M8 16H12" stroke="white" stroke-width="0.8" stroke-linecap="round"/>',
  '<circle cx="12" cy="8" r="4" stroke="white" stroke-width="1.2" fill="none"/><path d="M6 20C6 16 9 14 12 14C15 14 18 16 18 20" stroke="white" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
  '<path d="M12 4V12L16 16" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="9" stroke="white" stroke-width="1.2" fill="none"/>',
]

/** 特征图标 SVG 预设 */
const FEATURE_ICONS = {
  price:
    '<rect x="2" y="2" width="12" height="5.33" fill="#A7A6AA" opacity="0.6"/><rect x="2.33" y="9.33" width="1.33" height="4.67" fill="#A7A6AA"/><rect x="9" y="9.33" width="1.33" height="4.67" fill="#A7A6AA"/><rect x="5.67" y="7.33" width="1.33" height="6.67" fill="#A7A6AA"/><rect x="12.33" y="7.33" width="1.33" height="6.67" fill="#A7A6AA"/>',
  shopping:
    '<path d="M2 2H4L5.68 10.39C5.77 10.83 6.15 11.15 6.6 11.15H12.4C12.85 11.15 13.23 10.83 13.32 10.39L14 7H5" stroke="#A7A6AA" stroke-width="1" fill="none"/>',
  business:
    '<circle cx="8" cy="5" r="3" stroke="#A7A6AA" stroke-width="1" fill="none"/><path d="M2 14C2 11.79 5.58 10 8 10C10.42 10 14 11.79 14 14" stroke="#A7A6AA" stroke-width="1" fill="none"/>',
  policy:
    '<rect x="3" y="2" width="10" height="12" rx="1" stroke="#A7A6AA" stroke-width="1" fill="none"/><line x1="5" y1="5" x2="11" y2="5" stroke="#A7A6AA" stroke-width="0.8"/><line x1="5" y1="7.5" x2="11" y2="7.5" stroke="#A7A6AA" stroke-width="0.8"/><line x1="5" y1="10" x2="9" y2="10" stroke="#A7A6AA" stroke-width="0.8"/>',
  report:
    '<rect x="2" y="1" width="12" height="14" rx="1.5" stroke="#A7A6AA" stroke-width="1" fill="none"/><line x1="5" y1="4" x2="11" y2="4" stroke="#A7A6AA" stroke-width="0.8"/><line x1="5" y1="6.5" x2="11" y2="6.5" stroke="#A7A6AA" stroke-width="0.8"/><line x1="5" y1="9" x2="8" y2="9" stroke="#A7A6AA" stroke-width="0.8"/>',
}

/** 特征标签预设组 */
const FEATURE_GROUPS = [
  [
    { name: '价格预测', iconSvg: FEATURE_ICONS.price },
    { name: '采购寻源', iconSvg: FEATURE_ICONS.shopping },
    { name: '商机猎手', iconSvg: FEATURE_ICONS.business },
    { name: '合同管理', iconSvg: FEATURE_ICONS.policy },
    { name: '报告创作', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '路径规划', iconSvg: FEATURE_ICONS.price },
    { name: '仓储管理', iconSvg: FEATURE_ICONS.shopping },
    { name: '需求预测', iconSvg: FEATURE_ICONS.business },
    { name: '质量检测', iconSvg: FEATURE_ICONS.policy },
  ],
  [
    { name: '信用评分', iconSvg: FEATURE_ICONS.price },
    { name: '交易监控', iconSvg: FEATURE_ICONS.shopping },
    { name: '合规审查', iconSvg: FEATURE_ICONS.policy },
    { name: '报表生成', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '客户画像', iconSvg: FEATURE_ICONS.business },
    { name: '精准推送', iconSvg: FEATURE_ICONS.shopping },
    { name: '效果分析', iconSvg: FEATURE_ICONS.price },
    { name: '活动策划', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '行情分析', iconSvg: FEATURE_ICONS.price },
    { name: '竞品监控', iconSvg: FEATURE_ICONS.shopping },
    { name: '利润优化', iconSvg: FEATURE_ICONS.business },
    { name: '自动报价', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '趋势分析', iconSvg: FEATURE_ICONS.price },
    { name: '异常检测', iconSvg: FEATURE_ICONS.policy },
    { name: '智能推荐', iconSvg: FEATURE_ICONS.business },
    { name: '可视报表', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '运力调配', iconSvg: FEATURE_ICONS.shopping },
    { name: '轨迹追踪', iconSvg: FEATURE_ICONS.price },
    { name: '时效管控', iconSvg: FEATURE_ICONS.policy },
    { name: '成本核算', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '条款审核', iconSvg: FEATURE_ICONS.policy },
    { name: '风险识别', iconSvg: FEATURE_ICONS.price },
    { name: '智能比对', iconSvg: FEATURE_ICONS.business },
    { name: '归档管理', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '舆情监测', iconSvg: FEATURE_ICONS.price },
    { name: '情感分析', iconSvg: FEATURE_ICONS.business },
    { name: '预警推送', iconSvg: FEATURE_ICONS.policy },
    { name: '报告生成', iconSvg: FEATURE_ICONS.report },
  ],
  [
    { name: '产业图谱', iconSvg: FEATURE_ICONS.business },
    { name: '智能问答', iconSvg: FEATURE_ICONS.shopping },
    { name: '政策解读', iconSvg: FEATURE_ICONS.policy },
    { name: '数据洞察', iconSvg: FEATURE_ICONS.price },
  ],
]

/** 统计数据预设组 */
const STAT_GROUPS = [
  [
    { label: '识别商机', value: '24+' },
    { label: '订单撮合', value: '96+' },
  ],
  [
    { label: '运输调度', value: '156+' },
    { label: '库存优化', value: '42+' },
  ],
  [
    { label: '风险预警', value: '88+' },
    { label: '授信评估', value: '210+' },
  ],
  [
    { label: '客户触达', value: '320+' },
    { label: '转化订单', value: '67+' },
  ],
  [
    { label: '报价生成', value: '580+' },
    { label: '成交匹配', value: '134+' },
  ],
  [
    { label: '数据处理', value: '1200+' },
    { label: '报表输出', value: '345+' },
  ],
  [
    { label: '路线优化', value: '230+' },
    { label: '准时率', value: '98%' },
  ],
  [
    { label: '合同审核', value: '450+' },
    { label: '风险条款', value: '76+' },
  ],
  [
    { label: '舆情捕获', value: '860+' },
    { label: '预警推送', value: '120+' },
  ],
  [
    { label: '知识检索', value: '2400+' },
    { label: '问答交互', value: '680+' },
  ],
]

/** 100 家企业名称 */
const COMPANY_NAMES = [
  '北京***科技公司',
  '上海***集团',
  '广州***贸易有限公司',
  '深圳***制造厂',
  '杭州***网络公司',
  '成都***生物医药',
  '武汉***汽车零部件',
  '南京***软件公司',
  '西安***航天科技',
  '重庆***智能装备',
  '苏州***半导体',
  '天津***港口集团',
  '青岛***海洋工程',
  '长沙***工程机械',
  '宁波***新材料',
  '郑州***物流园',
  '合肥***显示科技',
  '佛山***智能家居',
  '东莞***精密制造',
  '厦门***跨境电商',
  '大连***重工装备公司',
  '沈阳***机床股份',
  // '长春***汽车零部件',
  // '哈尔滨***农业科技',
  // '南昌***航空科技公司',
  // '济南***生物医药集团',
  // '青岛***视像技术',
  // '烟台***化学集团',
  // '潍坊***动力股份',
  // '临沂***商贸物流园',
  // '太原***煤机重工',
  // '包头***钢铁集团',
  // '呼和浩特***乳业公司',
  // '乌鲁木齐***新能源基地',
  // '兰州***石化集团',
  // '西宁***光伏材料厂',
  // '银川***算力中心',
  // '贵阳***大数据交易所',
  // '昆明***花卉科技公司',
  // '南宁***东盟贸易公司',
  // '海口***热带农业集团',
  // '三亚***旅游服务公司',
  // '香港***国际金融中心',
  // '澳门***文旅集团',
  // '台北***半导体科技',
  // '北京***人工智能研究院',
  // '上海***人工智能实验室',
  // '广州***超算中心',
  // '深圳***鲲鹏生态公司',
  // '杭州***城市大脑运营中心',
  // '成都***超算中心',
  // '武汉***国家存储器基地',
  // '南京***紫金山实验室',
  // '西安***电子谷',
  // '重庆***两江协同创新区',
  // '苏州***工业园区',
  // '天津***滨海新区',
  // '青岛***蓝谷',
  // '长沙***马栏山文创园',
  // '宁波***前湾新区',
  // '郑州***航空港区',
  // '合肥***高新区',
  // '佛山***顺德高新区',
  // '东莞***松山湖',
  // '厦门***火炬高新区',
  '大连***高新区',
  '沈阳***浑南科技城',
  '长春***净月高新区',
  '哈尔滨***新区',
  '南昌***赣江新区',
  '济南***新旧动能转换起步区',
  '青岛***上合示范区',
  '烟台***裕龙岛炼化一体化项目',
  '潍坊***国家农综区',
  '临沂***商城',
  '太原***转型综改示范区',
  '包头***稀土高新区',
  '呼和浩特***和林格尔新区',
  '乌鲁木齐***经开区',
  '兰州***新区',
  '西宁***生物园区',
  '银川***丝路经济园',
  '贵阳***数博大道',
  '昆明***斗南花卉市场',
  '南宁***五象新区',
  '海口***江东新区',
  '三亚***崖州湾科技城',
  '香港***科学园',
  '澳门***横琴粤澳深度合作区',
  '台北***内湖科技园',
  '北京***未来科学城',
  '上海***张江科学城',
  '广州***科学城',
  '深圳***光明科学城',
  '杭州***城西科创大走廊',
  '成都***天府新区',
  '武汉***光谷',
  '南京***江北新区',
  '西安***高新区',
  '重庆***两江新区',
]

/** 中国知识图谱节点（城市经纬度 + 公司 mock） */
export interface KnowledgeGraphNode {
  id: string
  /** 节点知识库接口用的数值 ID（对应 nodeInfo 的 id） */
  dbId?: number
  company: string
  city: string
  lat: number
  lon: number
  /** 圆形 Logo 上展示的文字（首字或缩写） */
  logoLabel: string
  isHub: boolean
  /** 是否是上游节点 */
  isUpstream?: boolean
  /** logo 图片路径（相对 src/assets） */
  logoUrl?: string
  /** 是否为外围节点 */
  isOuter?: boolean
  /** 是否为大号节点（半径翻倍） */
  isLargeNode?: boolean
  /** 弹窗展示用字段 */
  agentType: string
  distanceLabel: string
  statusText: string
  stats: { label: string; value: string }[]
  features: { name: string; iconSvg: string }[]
}

/** 知识图谱边：连接两个节点 id（hub 辐射 + 部分城市间互联） */
export type KgEdgeType = 'upstream' | 'downstream' | 'peer'
export interface KnowledgeGraphEdge {
  from: string
  to: string
  type?: KgEdgeType
}

import companyLogo from '@/assets/images/logo/wanlian-logo.png'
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

const LOGO_POOL = [
  logo1,
  logo2,
  logo3,
  logo4,
  logo5,
  logo6,
  logo7,
  logo8,
  logo9,
  logo10,
  logo11,
  logo12,
  logo13,
  logo14,
  logo15,
  logo16,
  logo17,
  logo18,
  logo19,
  logo20,
  logo21,
  logo22,
]

/** 为 KG 节点自动分配弹窗 mock 数据 */
function kgPopupData(idx: number) {
  const typeIdx = idx % AGENT_TYPES.length
  const peerCount = 10 + (idx % 30)
  const dist = [
    190, 680, 920, 850, 530, 1120, 960, 420, 770, 310, 560, 1040, 640, 780, 350, 260, 1380, 1960,
    480, 890, 1540, 1280, 2730, 1060,
  ]
  return {
    agentType: AGENT_TYPES[typeIdx],
    distanceLabel: `全国·产业枢纽·距您${dist[idx % dist.length]}km`,
    statusText: `已接入产业智能体互联网，正在与 ${peerCount} 个上下游智能体 实时协同交互`,
    stats: STAT_GROUPS[typeIdx],
    features: FEATURE_GROUPS[typeIdx],
  }
}

/** 固定 5 个上游节点（万联摩尔最大） */
const UPSTREAM_NODES: KnowledgeGraphNode[] = [
  {
    id: 'kg-up-wlme',
    company: '万联摩尔',
    city: '武汉',
    lat: 30.7,
    lon: 114.2,
    logoLabel: '摩',
    isHub: false,
    isUpstream: true,
    isLargeNode: true,
    logoUrl: companyLogo,
    ...kgPopupData(0),
  },
  {
    id: 'kg-up-wds',
    company: '万大圣',
    city: '武汉',
    lat: 30.5,
    lon: 113.8,
    logoLabel: '圣',
    isHub: false,
    isUpstream: true,
    logoUrl: companyLogo,
    ...kgPopupData(1),
  },
  {
    id: 'kg-up-wlr',
    company: '万连融',
    city: '武汉',
    lat: 30.3,
    lon: 114.6,
    logoLabel: '融',
    isHub: false,
    isUpstream: true,
    logoUrl: companyLogo,
    ...kgPopupData(2),
  },
  {
    id: 'kg-up-ydb',
    company: '易达宝',
    city: '武汉',
    lat: 31.0,
    lon: 114.0,
    logoLabel: '易',
    isHub: false,
    isUpstream: true,
    logoUrl: companyLogo,
    ...kgPopupData(3),
  },
  {
    id: 'kg-up-wmd',
    company: '万贸达',
    city: '武汉',
    lat: 30.9,
    lon: 114.5,
    logoLabel: '贸',
    isHub: false,
    isUpstream: true,
    logoUrl: companyLogo,
    ...kgPopupData(4),
  },
]

type DownstreamSeed = Omit<
  KnowledgeGraphNode,
  'agentType' | 'distanceLabel' | 'statusText' | 'stats' | 'features'
>

/** 数据集 A：30 条下游企业（脱敏） */
const DOWNSTREAM_SET_A: DownstreamSeed[] = [
  {
    id: 'kg-a-01',
    company: '鹤旭食品',
    city: '哈尔滨',
    lat: 45.75,
    lon: 126.65,
    logoLabel: '鹤',
    isHub: false,
    logoUrl: LOGO_POOL[5],
  },
  {
    id: 'kg-a-02',
    company: '清源智创环保',
    city: '太原',
    lat: 37.87,
    lon: 112.55,
    logoLabel: '清',
    isHub: false,
    logoUrl: LOGO_POOL[6],
  },
  {
    id: 'kg-a-03',
    company: '睿珏杉水利',
    city: '合肥',
    lat: 31.82,
    lon: 117.23,
    logoLabel: '睿',
    isHub: false,
    logoUrl: LOGO_POOL[7],
  },
  {
    id: 'kg-a-04',
    company: '成三饲料',
    city: '大连',
    lat: 38.91,
    lon: 121.61,
    logoLabel: '成',
    isHub: false,
    logoUrl: LOGO_POOL[8],
  },
  {
    id: 'kg-a-05',
    company: '聚鑫鼎泰贸易',
    city: '贵阳',
    lat: 26.65,
    lon: 106.63,
    logoLabel: '聚',
    isHub: false,
    logoUrl: LOGO_POOL[9],
  },
  {
    id: 'kg-a-06',
    company: '普图塔科技',
    city: '沈阳',
    lat: 41.81,
    lon: 123.43,
    logoLabel: '普',
    isHub: false,
    logoUrl: LOGO_POOL[10],
  },
  {
    id: 'kg-a-07',
    company: '展格供应链',
    city: '杭州',
    lat: 30.27,
    lon: 120.15,
    logoLabel: '展',
    isHub: false,
    logoUrl: LOGO_POOL[11],
  },
  {
    id: 'kg-a-08',
    company: '经久链传动',
    city: '吉林',
    lat: 43.84,
    lon: 126.55,
    logoLabel: '经',
    isHub: false,
    logoUrl: LOGO_POOL[12],
  },
  {
    id: 'kg-a-09',
    company: '雷曼金属',
    city: '沈阳',
    lat: 41.75,
    lon: 123.38,
    logoLabel: '雷',
    isHub: false,
    logoUrl: LOGO_POOL[13],
  },
  {
    id: 'kg-a-10',
    company: '金达钼业',
    city: '朝阳',
    lat: 41.57,
    lon: 120.45,
    logoLabel: '金',
    isHub: false,
    logoUrl: LOGO_POOL[14],
  },
  {
    id: 'kg-a-11',
    company: '拓赛迪五金',
    city: '大连',
    lat: 38.95,
    lon: 121.55,
    logoLabel: '拓',
    isHub: false,
    logoUrl: LOGO_POOL[15],
  },
  {
    id: 'kg-a-12',
    company: '华琦商贸',
    city: '长春',
    lat: 43.88,
    lon: 125.32,
    logoLabel: '华',
    isHub: false,
    logoUrl: LOGO_POOL[16],
  },
  {
    id: 'kg-a-13',
    company: '正高阀门',
    city: '铁岭',
    lat: 42.29,
    lon: 123.84,
    logoLabel: '正',
    isHub: false,
    logoUrl: LOGO_POOL[17],
  },
  {
    id: 'kg-a-14',
    company: '楷信新能源',
    city: '沈阳',
    lat: 41.85,
    lon: 123.5,
    logoLabel: '楷',
    isHub: false,
    logoUrl: LOGO_POOL[18],
  },
  {
    id: 'kg-a-15',
    company: '三强自控',
    city: '吉林',
    lat: 43.9,
    lon: 126.5,
    logoLabel: '三',
    isHub: false,
    logoUrl: LOGO_POOL[19],
  },
  {
    id: 'kg-a-16',
    company: '北洋矿业',
    city: '南京',
    lat: 32.06,
    lon: 118.8,
    logoLabel: '北',
    isHub: false,
    logoUrl: LOGO_POOL[20],
  },
  {
    id: 'kg-a-17',
    company: '孚泰资源',
    city: '天津',
    lat: 39.34,
    lon: 117.36,
    logoLabel: '孚',
    isHub: false,
    logoUrl: LOGO_POOL[21],
  },
  {
    id: 'kg-a-18',
    company: '易金卡网络',
    city: '北京',
    lat: 39.9,
    lon: 116.41,
    logoLabel: '卡',
    isHub: false,
    logoUrl: LOGO_POOL[0],
  },
  {
    id: 'kg-a-19',
    company: '新先达测控',
    city: '成都',
    lat: 30.57,
    lon: 104.07,
    logoLabel: '先',
    isHub: false,
    logoUrl: LOGO_POOL[1],
  },
  {
    id: 'kg-a-20',
    company: '文昕科技',
    city: '吉林',
    lat: 43.8,
    lon: 126.6,
    logoLabel: '昕',
    isHub: false,
    logoUrl: LOGO_POOL[2],
  },
  {
    id: 'kg-a-21',
    company: '力威液压',
    city: '太原',
    lat: 37.85,
    lon: 112.5,
    logoLabel: '力',
    isHub: false,
    logoUrl: LOGO_POOL[3],
  },
  {
    id: 'kg-a-22',
    company: '艾克斯机电',
    city: '呼和浩特',
    lat: 40.84,
    lon: 111.75,
    logoLabel: '艾',
    isHub: false,
    logoUrl: LOGO_POOL[4],
  },
  {
    id: 'kg-a-23',
    company: '恒固建材',
    city: '长春',
    lat: 43.85,
    lon: 125.35,
    logoLabel: '恒',
    isHub: false,
    logoUrl: LOGO_POOL[5],
  },
  {
    id: 'kg-a-24',
    company: '兰顿鞋业',
    city: '上海',
    lat: 31.23,
    lon: 121.47,
    logoLabel: '兰',
    isHub: false,
    logoUrl: LOGO_POOL[6],
  },
  {
    id: 'kg-a-25',
    company: '中泽建材',
    city: '吉林',
    lat: 43.82,
    lon: 126.58,
    logoLabel: '泽',
    isHub: false,
    logoUrl: LOGO_POOL[7],
  },
  {
    id: 'kg-a-26',
    company: '恒太碳素',
    city: '银川',
    lat: 38.49,
    lon: 106.23,
    logoLabel: '碳',
    isHub: false,
    logoUrl: LOGO_POOL[8],
  },
  {
    id: 'kg-a-27',
    company: '寰宇电子',
    city: '长春',
    lat: 43.9,
    lon: 125.3,
    logoLabel: '寰',
    isHub: false,
    logoUrl: LOGO_POOL[9],
  },
  {
    id: 'kg-a-28',
    company: '星莱金属',
    city: '沈阳',
    lat: 41.78,
    lon: 123.45,
    logoLabel: '星',
    isHub: false,
    logoUrl: LOGO_POOL[10],
  },
  {
    id: 'kg-a-29',
    company: '萨拜迪咖啡',
    city: '昆明',
    lat: 25.04,
    lon: 102.72,
    logoLabel: '萨',
    isHub: false,
    logoUrl: LOGO_POOL[11],
  },
  {
    id: 'kg-a-30',
    company: '恒运通农业',
    city: '哈尔滨',
    lat: 45.8,
    lon: 126.5,
    logoLabel: '运',
    isHub: false,
    logoUrl: LOGO_POOL[12],
  },
]

/** 数据集 B：31 条下游企业（脱敏） */
const DOWNSTREAM_SET_B: DownstreamSeed[] = [
  {
    id: 'kg-b-01',
    company: '珲春矿业煤炭',
    city: '珲春',
    lat: 42.86,
    lon: 130.37,
    logoLabel: '珲',
    isHub: false,
    logoUrl: LOGO_POOL[13],
  },
  {
    id: 'kg-b-02',
    company: '炳曜经贸',
    city: '哈尔滨',
    lat: 45.78,
    lon: 126.6,
    logoLabel: '炳',
    isHub: false,
    logoUrl: LOGO_POOL[14],
  },
  {
    id: 'kg-b-03',
    company: '华睿煤炭运销',
    city: '呼和浩特',
    lat: 40.85,
    lon: 111.7,
    logoLabel: '睿',
    isHub: false,
    logoUrl: LOGO_POOL[15],
  },
  {
    id: 'kg-b-04',
    company: '万联易达供应链',
    city: '宝鸡',
    lat: 34.36,
    lon: 107.15,
    logoLabel: '宝',
    isHub: false,
    logoUrl: LOGO_POOL[16],
  },
  {
    id: 'kg-b-05',
    company: '世纪云天化农业',
    city: '哈尔滨',
    lat: 45.82,
    lon: 126.55,
    logoLabel: '云',
    isHub: false,
    logoUrl: LOGO_POOL[17],
  },
  {
    id: 'kg-b-06',
    company: '佳佳宏贸易',
    city: '太原',
    lat: 37.9,
    lon: 112.55,
    logoLabel: '佳',
    isHub: false,
    logoUrl: LOGO_POOL[18],
  },
  {
    id: 'kg-b-07',
    company: '荣达晟兴信息',
    city: '南宁',
    lat: 22.82,
    lon: 108.37,
    logoLabel: '荣',
    isHub: false,
    logoUrl: LOGO_POOL[19],
  },
  {
    id: 'kg-b-08',
    company: '裕禾源商贸',
    city: '锦州',
    lat: 41.1,
    lon: 121.13,
    logoLabel: '裕',
    isHub: false,
    logoUrl: LOGO_POOL[20],
  },
  {
    id: 'kg-b-09',
    company: '恒峰镁业',
    city: '榆林',
    lat: 38.28,
    lon: 109.73,
    logoLabel: '峰',
    isHub: false,
    logoUrl: LOGO_POOL[21],
  },
  {
    id: 'kg-b-10',
    company: '金鼎泰钒氮',
    city: '九江',
    lat: 29.71,
    lon: 116.0,
    logoLabel: '鼎',
    isHub: false,
    logoUrl: LOGO_POOL[0],
  },
  {
    id: 'kg-b-11',
    company: '九洲电气',
    city: '哈尔滨',
    lat: 45.76,
    lon: 126.63,
    logoLabel: '洲',
    isHub: false,
    logoUrl: LOGO_POOL[1],
  },
  {
    id: 'kg-b-12',
    company: '锦晟源贸易',
    city: '凭祥',
    lat: 22.1,
    lon: 106.77,
    logoLabel: '锦',
    isHub: false,
    logoUrl: LOGO_POOL[2],
  },
  {
    id: 'kg-b-13',
    company: '伊格迩化学',
    city: '上海',
    lat: 31.2,
    lon: 121.5,
    logoLabel: '伊',
    isHub: false,
    logoUrl: LOGO_POOL[3],
  },
  {
    id: 'kg-b-14',
    company: '光林包装',
    city: '昆明',
    lat: 25.0,
    lon: 102.75,
    logoLabel: '林',
    isHub: false,
    logoUrl: LOGO_POOL[4],
  },
  {
    id: 'kg-b-15',
    company: '孚德机械',
    city: '大连',
    lat: 38.9,
    lon: 121.65,
    logoLabel: '德',
    isHub: false,
    logoUrl: LOGO_POOL[5],
  },
  {
    id: 'kg-b-16',
    company: '中信重工机械',
    city: '洛阳',
    lat: 34.62,
    lon: 112.45,
    logoLabel: '中',
    isHub: false,
    logoUrl: LOGO_POOL[6],
  },
  {
    id: 'kg-b-17',
    company: '精芯科技',
    city: '吉林',
    lat: 43.85,
    lon: 126.55,
    logoLabel: '芯',
    isHub: false,
    logoUrl: LOGO_POOL[7],
  },
  {
    id: 'kg-b-18',
    company: '澳通橡胶',
    city: '衡水',
    lat: 37.74,
    lon: 115.67,
    logoLabel: '澳',
    isHub: false,
    logoUrl: LOGO_POOL[8],
  },
  {
    id: 'kg-b-19',
    company: '高科炭素',
    city: '吉林',
    lat: 43.88,
    lon: 126.52,
    logoLabel: '高',
    isHub: false,
    logoUrl: LOGO_POOL[9],
  },
  {
    id: 'kg-b-20',
    company: '富德林保温',
    city: '长春',
    lat: 43.86,
    lon: 125.33,
    logoLabel: '富',
    isHub: false,
    logoUrl: LOGO_POOL[10],
  },
  {
    id: 'kg-b-21',
    company: '欧信环保',
    city: '吉林',
    lat: 43.83,
    lon: 126.57,
    logoLabel: '欧',
    isHub: false,
    logoUrl: LOGO_POOL[11],
  },
  {
    id: 'kg-b-22',
    company: '鑫奇特工艺',
    city: '滨州',
    lat: 37.38,
    lon: 117.97,
    logoLabel: '奇',
    isHub: false,
    logoUrl: LOGO_POOL[12],
  },
  {
    id: 'kg-b-23',
    company: '安博斯新材料',
    city: '抚顺',
    lat: 41.88,
    lon: 123.96,
    logoLabel: '博',
    isHub: false,
    logoUrl: LOGO_POOL[13],
  },
  {
    id: 'kg-b-24',
    company: '瑞恒测控',
    city: '西安',
    lat: 34.34,
    lon: 108.94,
    logoLabel: '瑞',
    isHub: false,
    logoUrl: LOGO_POOL[14],
  },
  {
    id: 'kg-b-25',
    company: '新牧人饲料',
    city: '海口',
    lat: 20.02,
    lon: 110.35,
    logoLabel: '牧',
    isHub: false,
    logoUrl: LOGO_POOL[15],
  },
  {
    id: 'kg-b-26',
    company: '金艺教学设备',
    city: '哈尔滨',
    lat: 45.79,
    lon: 126.58,
    logoLabel: '艺',
    isHub: false,
    logoUrl: LOGO_POOL[16],
  },
  {
    id: 'kg-b-27',
    company: '胜天汽车销售',
    city: '怀化',
    lat: 27.55,
    lon: 109.97,
    logoLabel: '胜',
    isHub: false,
    logoUrl: LOGO_POOL[17],
  },
  {
    id: 'kg-b-28',
    company: '昊盛石材装饰',
    city: '呼和浩特',
    lat: 40.82,
    lon: 111.73,
    logoLabel: '昊',
    isHub: false,
    logoUrl: LOGO_POOL[18],
  },
  {
    id: 'kg-b-29',
    company: '飞盛材料',
    city: '景德镇',
    lat: 29.27,
    lon: 117.18,
    logoLabel: '飞',
    isHub: false,
    logoUrl: LOGO_POOL[19],
  },
  {
    id: 'kg-b-30',
    company: '南小派农业',
    city: '广州',
    lat: 23.13,
    lon: 113.26,
    logoLabel: '派',
    isHub: false,
    logoUrl: LOGO_POOL[20],
  },
  {
    id: 'kg-b-31',
    company: '兴拓文化科技',
    city: '贵阳',
    lat: 26.6,
    lon: 106.65,
    logoLabel: '兴',
    isHub: false,
    logoUrl: LOGO_POOL[21],
  },
]

/** hub 节点 */
/** hub A: 大地粮油（上游包含万联摩尔） */
const HUB_WLYIDA: KnowledgeGraphNode = {
  id: 'kg-hub',
  company: '大地粮油',
  city: '佳木斯',
  lat: 46.8,
  lon: 130.35,
  logoLabel: '大',
  isHub: true,
  logoUrl: LOGO_POOL[7],
  ...kgPopupData(0),
}

function dataRng(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleArraySeeded<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 外围节点：分布在图谱最外围，往左右展开 */
const OUTER_NODES: DownstreamSeed[] = [
  {
    id: 'kg-o-01',
    company: '天域鞋业',
    city: '乌鲁木齐',
    lat: 43.8,
    lon: 87.6,
    logoLabel: '天',
    isHub: false,
    logoUrl: LOGO_POOL[0],
  },
  {
    id: 'kg-o-02',
    company: '侨盛贸易',
    city: '丽水',
    lat: 28.5,
    lon: 119.9,
    logoLabel: '侨',
    isHub: false,
    logoUrl: LOGO_POOL[1],
  },
  {
    id: 'kg-o-03',
    company: '漓泉酒业',
    city: '桂林',
    lat: 25.3,
    lon: 110.3,
    logoLabel: '漓',
    isHub: false,
    logoUrl: LOGO_POOL[2],
  },
  {
    id: 'kg-o-04',
    company: '顺达科技',
    city: '北京',
    lat: 39.9,
    lon: 116.4,
    logoLabel: '顺',
    isHub: false,
    logoUrl: LOGO_POOL[3],
  },
  {
    id: 'kg-o-05',
    company: '金瀑农产品',
    city: '安顺',
    lat: 26.1,
    lon: 105.8,
    logoLabel: '瀑',
    isHub: false,
    logoUrl: LOGO_POOL[4],
  },
  {
    id: 'kg-o-06',
    company: '畅达运输',
    city: '南通',
    lat: 32.0,
    lon: 120.9,
    logoLabel: '畅',
    isHub: false,
    logoUrl: LOGO_POOL[5],
  },
  {
    id: 'kg-o-07',
    company: '联创商贸',
    city: '南京',
    lat: 32.1,
    lon: 118.8,
    logoLabel: '联',
    isHub: false,
    logoUrl: LOGO_POOL[6],
  },
  {
    id: 'kg-o-08',
    company: '崃川科技',
    city: '邛崃',
    lat: 30.4,
    lon: 103.5,
    logoLabel: '崃',
    isHub: false,
    logoUrl: LOGO_POOL[7],
  },
  {
    id: 'kg-o-09',
    company: '屯堡食品',
    city: '安顺',
    lat: 26.2,
    lon: 105.9,
    logoLabel: '屯',
    isHub: false,
    logoUrl: LOGO_POOL[8],
  },
  {
    id: 'kg-o-10',
    company: '钜丰贸易',
    city: '石家庄',
    lat: 38.0,
    lon: 114.5,
    logoLabel: '钜',
    isHub: false,
    logoUrl: LOGO_POOL[9],
  },
  {
    id: 'kg-o-11',
    company: '铜达科技',
    city: '铜仁',
    lat: 27.7,
    lon: 109.2,
    logoLabel: '铜',
    isHub: false,
    logoUrl: LOGO_POOL[10],
  },
  {
    id: 'kg-o-12',
    company: '企联电站',
    city: '哈尔滨',
    lat: 45.8,
    lon: 126.5,
    logoLabel: '企',
    isHub: false,
    logoUrl: LOGO_POOL[11],
  },
  {
    id: 'kg-o-13',
    company: '卓越信息',
    city: '芒市',
    lat: 24.4,
    lon: 98.6,
    logoLabel: '卓',
    isHub: false,
    logoUrl: LOGO_POOL[12],
  },
  {
    id: 'kg-o-14',
    company: '东方泵业',
    city: '上海',
    lat: 31.2,
    lon: 121.5,
    logoLabel: '东',
    isHub: false,
    logoUrl: LOGO_POOL[13],
  },
  {
    id: 'kg-o-15',
    company: '宏华线缆',
    city: '无锡',
    lat: 31.6,
    lon: 120.3,
    logoLabel: '宏',
    isHub: false,
    logoUrl: LOGO_POOL[14],
  },
  {
    id: 'kg-o-16',
    company: '新投能源',
    city: '北京',
    lat: 39.9,
    lon: 116.4,
    logoLabel: '投',
    isHub: false,
    logoUrl: LOGO_POOL[15],
  },
  {
    id: 'kg-o-17',
    company: '绥东粮库',
    city: '绥滨',
    lat: 47.3,
    lon: 131.9,
    logoLabel: '绥',
    isHub: false,
    logoUrl: LOGO_POOL[16],
  },
  {
    id: 'kg-o-18',
    company: '坤朋运输',
    city: '哈尔滨',
    lat: 45.8,
    lon: 126.5,
    logoLabel: '坤',
    isHub: false,
    logoUrl: LOGO_POOL[17],
  },
  {
    id: 'kg-o-19',
    company: '明泽生物',
    city: '济南',
    lat: 36.7,
    lon: 117.0,
    logoLabel: '明',
    isHub: false,
    logoUrl: LOGO_POOL[18],
  },
  {
    id: 'kg-o-20',
    company: '津达机械',
    city: '洛阳',
    lat: 34.6,
    lon: 112.5,
    logoLabel: '津',
    isHub: false,
    logoUrl: LOGO_POOL[19],
  },
]

/** 固定种子选一套数据集组装完整的节点和边 */
function buildRandomDataset(): {
  nodes: KnowledgeGraphNode[]
  edges: KnowledgeGraphEdge[]
} {
  const rng = dataRng(12345)

  const hubNode = HUB_WLYIDA
  const upstreamPool = UPSTREAM_NODES

  const setChoice = rng() < 0.5 ? DOWNSTREAM_SET_A : DOWNSTREAM_SET_B
  const downstreamCount = 20 + Math.floor(rng() * 11)
  const shuffled = shuffleArraySeeded(setChoice, rng)
  const selected = shuffled.slice(0, Math.min(downstreamCount, shuffled.length))

  const downstreamNodes: KnowledgeGraphNode[] = selected.map((d, i) => ({
    ...d,
    ...kgPopupData(i + 5),
  }))

  const outerNodes: KnowledgeGraphNode[] = OUTER_NODES.map((d, i) => ({
    ...d,
    isOuter: true,
    ...kgPopupData(i + 40),
  }))

  const nodes: KnowledgeGraphNode[] = [hubNode, ...upstreamPool, ...downstreamNodes, ...outerNodes]

  const edges: KnowledgeGraphEdge[] = []

  for (const up of upstreamPool) {
    edges.push({ from: up.id, to: hubNode.id, type: 'upstream' })
  }

  for (const dn of downstreamNodes) {
    edges.push({ from: hubNode.id, to: dn.id, type: 'downstream' })
  }

  for (const outer of outerNodes) {
    const targetIdx = Math.floor(rng() * downstreamNodes.length)
    edges.push({ from: downstreamNodes[targetIdx].id, to: outer.id, type: 'peer' })
  }

  const peerCount = Math.floor(downstreamNodes.length * 0.8)
  const peerPairs = new Set<string>()
  let attempts = 0
  while (peerPairs.size < peerCount && attempts < peerCount * 5) {
    attempts++
    const a = Math.floor(rng() * downstreamNodes.length)
    const b = Math.floor(rng() * downstreamNodes.length)
    if (a === b) continue
    const key = [downstreamNodes[a].id, downstreamNodes[b].id].sort().join('|')
    if (peerPairs.has(key)) continue
    peerPairs.add(key)
    edges.push({ from: downstreamNodes[a].id, to: downstreamNodes[b].id, type: 'peer' })
  }

  return { nodes, edges }
}

const _cachedDataset = buildRandomDataset()

export const CLICK_KG_NODES: KnowledgeGraphNode[] = _cachedDataset.nodes
export const CLICK_KG_EDGES: KnowledgeGraphEdge[] = _cachedDataset.edges

/** 首屏hover中国展开的知识图谱数据（万联易达为中心 + 城市企业） */
export const KNOWLEDGE_GRAPH_NODES: KnowledgeGraphNode[] = [
  {
    id: 'kg-hub',
    company: '万联易达',
    city: '武汉',
    lat: 30.5928,
    lon: 114.3055,
    logoLabel: '万',
    isHub: true,
    logoUrl: companyLogo,
    ...kgPopupData(0),
  },
  {
    id: 'kg-sh',
    company: '上海***科技',
    city: '上海',
    lat: 31.2304,
    lon: 121.4737,
    logoLabel: '沪',
    isHub: false,
    logoUrl: LOGO_POOL[0],
    ...kgPopupData(1),
  },
  {
    id: 'kg-gz',
    company: '广州***贸易',
    city: '广州',
    lat: 23.1291,
    lon: 113.2644,
    logoLabel: '穗',
    isHub: false,
    logoUrl: LOGO_POOL[1],
    ...kgPopupData(2),
  },
  {
    id: 'kg-sz',
    company: '深圳***制造',
    city: '深圳',
    lat: 22.5431,
    lon: 114.0579,
    logoLabel: '深',
    isHub: false,
    logoUrl: LOGO_POOL[2],
    ...kgPopupData(3),
  },
  {
    id: 'kg-hz',
    company: '杭州***网络',
    city: '杭州',
    lat: 30.2741,
    lon: 120.1551,
    logoLabel: '杭',
    isHub: false,
    logoUrl: LOGO_POOL[3],
    ...kgPopupData(4),
  },
  {
    id: 'kg-cd',
    company: '成都***生物',
    city: '成都',
    lat: 30.5728,
    lon: 104.0668,
    logoLabel: '蓉',
    isHub: false,
    logoUrl: LOGO_POOL[4],
    ...kgPopupData(5),
  },
  {
    id: 'kg-wh',
    company: '北京***科技',
    city: '北京',
    lat: 39.9042,
    lon: 116.4074,
    logoLabel: '京',
    isHub: false,
    logoUrl: LOGO_POOL[5],
    ...kgPopupData(6),
  },
  {
    id: 'kg-nj',
    company: '南京***软件',
    city: '南京',
    lat: 32.0603,
    lon: 118.7969,
    logoLabel: '宁',
    isHub: false,
    logoUrl: LOGO_POOL[6],
    ...kgPopupData(7),
  },
  {
    id: 'kg-xa',
    company: '西安***航天',
    city: '西安',
    lat: 34.3416,
    lon: 108.9398,
    logoLabel: '陕',
    isHub: false,
    logoUrl: LOGO_POOL[7],
    ...kgPopupData(8),
  },
  {
    id: 'kg-cq',
    company: '重庆***装备',
    city: '重庆',
    lat: 29.563,
    lon: 106.5516,
    logoLabel: '渝',
    isHub: false,
    logoUrl: LOGO_POOL[8],
    ...kgPopupData(9),
  },
  {
    id: 'kg-tj',
    company: '天津***港口',
    city: '天津',
    lat: 39.3434,
    lon: 117.3616,
    logoLabel: '津',
    isHub: false,
    logoUrl: LOGO_POOL[9],
    ...kgPopupData(10),
  },
  {
    id: 'kg-suz',
    company: '苏州***半导体',
    city: '苏州',
    lat: 31.2989,
    lon: 120.5853,
    logoLabel: '苏',
    isHub: false,
    logoUrl: LOGO_POOL[10],
    ...kgPopupData(11),
  },
  {
    id: 'kg-qd',
    company: '青岛***海洋',
    city: '青岛',
    lat: 36.0671,
    lon: 120.3826,
    logoLabel: '青',
    isHub: false,
    logoUrl: LOGO_POOL[11],
    ...kgPopupData(12),
  },
  {
    id: 'kg-xm',
    company: '厦门***跨境',
    city: '厦门',
    lat: 24.4798,
    lon: 118.0819,
    logoLabel: '厦',
    isHub: false,
    logoUrl: LOGO_POOL[12],
    ...kgPopupData(13),
  },
  {
    id: 'kg-zz',
    company: '郑州***物流',
    city: '郑州',
    lat: 34.7466,
    lon: 113.6254,
    logoLabel: '郑',
    isHub: false,
    logoUrl: LOGO_POOL[13],
    ...kgPopupData(14),
  },
  {
    id: 'kg-cs',
    company: '长沙***工程',
    city: '长沙',
    lat: 28.2278,
    lon: 112.9388,
    logoLabel: '湘',
    isHub: false,
    logoUrl: LOGO_POOL[14],
    ...kgPopupData(15),
  },
  {
    id: 'kg-sy',
    company: '沈阳***机床',
    city: '沈阳',
    lat: 41.8057,
    lon: 123.4328,
    logoLabel: '沈',
    isHub: false,
    logoUrl: LOGO_POOL[15],
    ...kgPopupData(16),
  },
  {
    id: 'kg-hrb',
    company: '哈尔滨***新区',
    city: '哈尔滨',
    lat: 45.8038,
    lon: 126.535,
    logoLabel: '哈',
    isHub: false,
    logoUrl: LOGO_POOL[16],
    ...kgPopupData(17),
  },
  {
    id: 'kg-hf',
    company: '合肥***显示',
    city: '合肥',
    lat: 31.8206,
    lon: 117.2272,
    logoLabel: '合',
    isHub: false,
    logoUrl: LOGO_POOL[17],
    ...kgPopupData(18),
  },
  {
    id: 'kg-dl',
    company: '大连***重工',
    city: '大连',
    lat: 38.914,
    lon: 121.6147,
    logoLabel: '连',
    isHub: false,
    logoUrl: LOGO_POOL[18],
    ...kgPopupData(19),
  },
  {
    id: 'kg-km',
    company: '昆明***花卉',
    city: '昆明',
    lat: 25.0389,
    lon: 102.7183,
    logoLabel: '昆',
    isHub: false,
    logoUrl: LOGO_POOL[19],
    ...kgPopupData(20),
  },
  {
    id: 'kg-nn',
    company: '南宁***东盟',
    city: '南宁',
    lat: 22.817,
    lon: 108.3665,
    logoLabel: '邕',
    isHub: false,
    logoUrl: LOGO_POOL[20],
    ...kgPopupData(21),
  },
  {
    id: 'kg-wlmq',
    company: '乌鲁木齐***能源',
    city: '乌鲁木齐',
    lat: 43.8256,
    lon: 87.6168,
    logoLabel: '乌',
    isHub: false,
    logoUrl: LOGO_POOL[21],
    ...kgPopupData(22),
  },
  {
    id: 'kg-lz',
    company: '兰州***石化',
    city: '兰州',
    lat: 36.0611,
    lon: 103.8343,
    logoLabel: '兰',
    isHub: false,
    logoUrl: LOGO_POOL[0],
    ...kgPopupData(23),
  },
  {
    id: 'kg-hhht',
    company: '呼和浩特***乳业',
    city: '呼和浩特',
    lat: 40.8414,
    lon: 111.7494,
    logoLabel: '呼',
    isHub: false,
    logoUrl: LOGO_POOL[1],
    ...kgPopupData(24),
  },
  {
    id: 'kg-bt',
    company: '包头***稀土',
    city: '包头',
    lat: 40.6571,
    lon: 109.8401,
    logoLabel: '包',
    isHub: false,
    logoUrl: LOGO_POOL[2],
    ...kgPopupData(25),
  },
  {
    id: 'kg-xn',
    company: '西宁***盐湖',
    city: '西宁',
    lat: 36.6171,
    lon: 101.7782,
    logoLabel: '宁',
    isHub: false,
    logoUrl: LOGO_POOL[3],
    ...kgPopupData(26),
  },
  {
    id: 'kg-gy',
    company: '贵阳***大数据',
    city: '贵阳',
    lat: 26.647,
    lon: 106.6302,
    logoLabel: '筑',
    isHub: false,
    logoUrl: LOGO_POOL[4],
    ...kgPopupData(27),
  },
  {
    id: 'kg-zy',
    company: '遵义***白酒',
    city: '遵义',
    lat: 27.7254,
    lon: 106.9271,
    logoLabel: '遵',
    isHub: false,
    logoUrl: LOGO_POOL[5],
    ...kgPopupData(28),
  },
  {
    id: 'kg-zz2',
    company: '株洲***轨道',
    city: '株洲',
    lat: 27.8274,
    lon: 113.1341,
    logoLabel: '株',
    isHub: false,
    logoUrl: LOGO_POOL[6],
    ...kgPopupData(29),
  },
  {
    id: 'kg-yy',
    company: '岳阳***石化',
    city: '岳阳',
    lat: 29.3572,
    lon: 113.1289,
    logoLabel: '岳',
    isHub: false,
    logoUrl: LOGO_POOL[7],
    ...kgPopupData(30),
  },
  {
    id: 'kg-elds',
    company: '鄂尔多斯***煤化',
    city: '鄂尔多斯',
    lat: 39.6086,
    lon: 109.7811,
    logoLabel: '鄂',
    isHub: false,
    logoUrl: LOGO_POOL[8],
    ...kgPopupData(31),
  },
]

export const KNOWLEDGE_GRAPH_EDGES: KnowledgeGraphEdge[] = (() => {
  const hub = 'kg-hub'
  const spokes: KnowledgeGraphEdge[] = KNOWLEDGE_GRAPH_NODES.filter((n) => !n.isHub).map((n, i) => {
    const isUpstream = i % 3 === 0
    return {
      from: isUpstream ? n.id : hub,
      to: isUpstream ? hub : n.id,
      type: (isUpstream ? 'upstream' : 'downstream') as KgEdgeType,
    }
  })
  const extra: KnowledgeGraphEdge[] = [
    { from: 'kg-sh', to: 'kg-suz' },
    { from: 'kg-sh', to: 'kg-hz' },
    { from: 'kg-sh', to: 'kg-nj' },
    { from: 'kg-nj', to: 'kg-hz' },
    { from: 'kg-nj', to: 'kg-hf' },
    { from: 'kg-nj', to: 'kg-suz' },
    { from: 'kg-hz', to: 'kg-suz' },
    { from: 'kg-hf', to: 'kg-suz' },
    { from: 'kg-hf', to: 'kg-hz' },
    { from: 'kg-sh', to: 'kg-hf' },
    { from: 'kg-gz', to: 'kg-sz' },
    { from: 'kg-gz', to: 'kg-nn' },
    { from: 'kg-sz', to: 'kg-xm' },
    { from: 'kg-xm', to: 'kg-gz' },
    { from: 'kg-nn', to: 'kg-xm' },
    { from: 'kg-nn', to: 'kg-km' },
    { from: 'kg-wh', to: 'kg-cs' },
    { from: 'kg-wh', to: 'kg-nj' },
    { from: 'kg-wh', to: 'kg-hf' },
    { from: 'kg-cs', to: 'kg-gz' },
    { from: 'kg-cs', to: 'kg-nn' },
    { from: 'kg-zz', to: 'kg-wh' },
    { from: 'kg-zz', to: 'kg-xa' },
    { from: 'kg-zz', to: 'kg-nj' },
    { from: 'kg-cs', to: 'kg-cq' },
    { from: 'kg-cd', to: 'kg-cq' },
    { from: 'kg-cd', to: 'kg-km' },
    { from: 'kg-cd', to: 'kg-lz' },
    { from: 'kg-cq', to: 'kg-km' },
    { from: 'kg-cq', to: 'kg-xa' },
    { from: 'kg-lz', to: 'kg-wlmq' },
    { from: 'kg-lz', to: 'kg-xa' },
    { from: 'kg-xa', to: 'kg-cd' },
    { from: 'kg-wh', to: 'kg-tj' },
    { from: 'kg-tj', to: 'kg-qd' },
    { from: 'kg-wh', to: 'kg-qd' },
    { from: 'kg-sy', to: 'kg-dl' },
    { from: 'kg-sy', to: 'kg-hrb' },
    { from: 'kg-dl', to: 'kg-tj' },
    { from: 'kg-dl', to: 'kg-qd' },
    { from: 'kg-hrb', to: 'kg-dl' },
    { from: 'kg-hhht', to: 'kg-bt' },
    { from: 'kg-hhht', to: 'kg-elds' },
    { from: 'kg-bt', to: 'kg-elds' },
    { from: 'kg-hhht', to: 'kg-wh' },
    { from: 'kg-hhht', to: 'kg-tj' },
    { from: 'kg-bt', to: 'kg-xa' },
    { from: 'kg-xn', to: 'kg-lz' },
    { from: 'kg-xn', to: 'kg-cd' },
    { from: 'kg-xn', to: 'kg-wlmq' },
    { from: 'kg-gy', to: 'kg-zy' },
    { from: 'kg-gy', to: 'kg-km' },
    { from: 'kg-gy', to: 'kg-cq' },
    { from: 'kg-gy', to: 'kg-cs' },
    { from: 'kg-zy', to: 'kg-cq' },
    { from: 'kg-zy', to: 'kg-cs' },
    { from: 'kg-gy', to: 'kg-nn' },
    { from: 'kg-cs', to: 'kg-zz2' },
    { from: 'kg-cs', to: 'kg-yy' },
    { from: 'kg-zz2', to: 'kg-yy' },
    { from: 'kg-zz2', to: 'kg-gz' },
    { from: 'kg-yy', to: 'kg-hf' },
    { from: 'kg-sh', to: 'kg-qd' },
    { from: 'kg-qd', to: 'kg-zz' },
    { from: 'kg-km', to: 'kg-gz' },
    { from: 'kg-wlmq', to: 'kg-xa' },
    { from: 'kg-sz', to: 'kg-sh' },
    { from: 'kg-hf', to: 'kg-cs' },
    { from: 'kg-elds', to: 'kg-lz' },
    { from: 'kg-xn', to: 'kg-xa' },
    { from: 'kg-gy', to: 'kg-gz' },
    { from: 'kg-yy', to: 'kg-zz' },
  ]
  return [...spokes, ...extra]
})()

/** 球体智能体数据类型 */
export interface AgentItem {
  id: string
  name: string
  iconType: string
  size: number
  iconBg: string
  iconSvg: string
}

/** 轮播卡片数据类型 */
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

/** 完整智能体配置列表 */
export const AGENTS_CONFIG = COMPANY_NAMES.map((company, idx) => {
  const typeIdx = idx % AGENT_TYPES.length
  const peerCount = 10 + (idx % 30)
  return {
    id: `agent-${idx}`,
    company,
    agentType: AGENT_TYPES[typeIdx],
    iconType: ICON_TYPES[typeIdx],
    size: 38 + (idx % 6) * 3,
    iconBg: ICON_BACKGROUNDS[typeIdx],
    iconSvg: CARD_ICONS[typeIdx],
    statusText: `已接入产业智能体互联网，正在与 ${peerCount} 个上下游智能体 实时协同交互`,
    stats: STAT_GROUPS[typeIdx],
    features: FEATURE_GROUPS[typeIdx],
  }
})

/** 提取球体智能体列表（仅球体渲染所需字段） */
export function getSphereAgents(): AgentItem[] {
  return AGENTS_CONFIG.map(({ id, company, iconType, size, iconBg, iconSvg }) => ({
    id,
    name: company,
    iconType,
    size,
    iconBg,
    iconSvg,
  }))
}

/** 提取轮播卡片列表 */
export function getCarouselCards(): AgentCard[] {
  return AGENTS_CONFIG.map(
    ({ id, company, agentType, statusText, iconBg, iconSvg, stats, features }) => ({
      id,
      company,
      agentType,
      statusText,
      iconBg,
      iconSvg,
      stats,
      features,
    }),
  )
}
