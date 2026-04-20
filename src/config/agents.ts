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
  company: string
  city: string
  lat: number
  lon: number
  /** 圆形 Logo 上展示的文字（首字或缩写） */
  logoLabel: string
  isHub: boolean
}

/** 知识图谱边：连接两个节点 id（hub 辐射 + 部分城市间互联） */
export interface KnowledgeGraphEdge {
  from: string
  to: string
}

/** 约 18 个节点：北京万联易达为 hub，其余为主要城市企业 mock */
export const KNOWLEDGE_GRAPH_NODES: KnowledgeGraphNode[] = [
  {
    id: 'kg-hub',
    company: '万联易达',
    city: '北京',
    lat: 39.9042,
    lon: 116.4074,
    logoLabel: '万',
    isHub: true,
  },
  {
    id: 'kg-sh',
    company: '上海***科技',
    city: '上海',
    lat: 31.2304,
    lon: 121.4737,
    logoLabel: '沪',
    isHub: false,
  },
  {
    id: 'kg-gz',
    company: '广州***贸易',
    city: '广州',
    lat: 23.1291,
    lon: 113.2644,
    logoLabel: '穗',
    isHub: false,
  },
  {
    id: 'kg-sz',
    company: '深圳***制造',
    city: '深圳',
    lat: 22.5431,
    lon: 114.0579,
    logoLabel: '深',
    isHub: false,
  },
  {
    id: 'kg-hz',
    company: '杭州***网络',
    city: '杭州',
    lat: 30.2741,
    lon: 120.1551,
    logoLabel: '杭',
    isHub: false,
  },
  {
    id: 'kg-cd',
    company: '成都***生物',
    city: '成都',
    lat: 30.5728,
    lon: 104.0668,
    logoLabel: '蓉',
    isHub: false,
  },
  {
    id: 'kg-wh',
    company: '武汉***汽车',
    city: '武汉',
    lat: 30.5928,
    lon: 114.3055,
    logoLabel: '汉',
    isHub: false,
  },
  {
    id: 'kg-nj',
    company: '南京***软件',
    city: '南京',
    lat: 32.0603,
    lon: 118.7969,
    logoLabel: '宁',
    isHub: false,
  },
  {
    id: 'kg-xa',
    company: '西安***航天',
    city: '西安',
    lat: 34.3416,
    lon: 108.9398,
    logoLabel: '陕',
    isHub: false,
  },
  {
    id: 'kg-cq',
    company: '重庆***装备',
    city: '重庆',
    lat: 29.563,
    lon: 106.5516,
    logoLabel: '渝',
    isHub: false,
  },
  {
    id: 'kg-tj',
    company: '天津***港口',
    city: '天津',
    lat: 39.3434,
    lon: 117.3616,
    logoLabel: '津',
    isHub: false,
  },
  {
    id: 'kg-suz',
    company: '苏州***半导体',
    city: '苏州',
    lat: 31.2989,
    lon: 120.5853,
    logoLabel: '苏',
    isHub: false,
  },
  {
    id: 'kg-qd',
    company: '青岛***海洋',
    city: '青岛',
    lat: 36.0671,
    lon: 120.3826,
    logoLabel: '青',
    isHub: false,
  },
  {
    id: 'kg-xm',
    company: '厦门***跨境',
    city: '厦门',
    lat: 24.4798,
    lon: 118.0819,
    logoLabel: '厦',
    isHub: false,
  },
  {
    id: 'kg-zz',
    company: '郑州***物流',
    city: '郑州',
    lat: 34.7466,
    lon: 113.6254,
    logoLabel: '郑',
    isHub: false,
  },
  {
    id: 'kg-cs',
    company: '长沙***工程',
    city: '长沙',
    lat: 28.2278,
    lon: 112.9388,
    logoLabel: '湘',
    isHub: false,
  },
  {
    id: 'kg-sy',
    company: '沈阳***机床',
    city: '沈阳',
    lat: 41.8057,
    lon: 123.4328,
    logoLabel: '沈',
    isHub: false,
  },
  {
    id: 'kg-hrb',
    company: '哈尔滨***新区',
    city: '哈尔滨',
    lat: 45.8038,
    lon: 126.535,
    logoLabel: '哈',
    isHub: false,
  },
  {
    id: 'kg-hf',
    company: '合肥***显示',
    city: '合肥',
    lat: 31.8206,
    lon: 117.2272,
    logoLabel: '合',
    isHub: false,
  },
  {
    id: 'kg-fs',
    company: '佛山***智能',
    city: '佛山',
    lat: 23.0218,
    lon: 113.1218,
    logoLabel: '佛',
    isHub: false,
  },
  {
    id: 'kg-dg',
    company: '东莞***精密',
    city: '东莞',
    lat: 23.0205,
    lon: 113.7518,
    logoLabel: '莞',
    isHub: false,
  },
  {
    id: 'kg-nb',
    company: '宁波***新材料',
    city: '宁波',
    lat: 29.8683,
    lon: 121.544,
    logoLabel: '甬',
    isHub: false,
  },
  {
    id: 'kg-dl',
    company: '大连***重工',
    city: '大连',
    lat: 38.914,
    lon: 121.6147,
    logoLabel: '连',
    isHub: false,
  },
  {
    id: 'kg-km',
    company: '昆明***花卉',
    city: '昆明',
    lat: 25.0389,
    lon: 102.7183,
    logoLabel: '昆',
    isHub: false,
  },
  {
    id: 'kg-nn',
    company: '南宁***东盟',
    city: '南宁',
    lat: 22.817,
    lon: 108.3665,
    logoLabel: '邕',
    isHub: false,
  },
  {
    id: 'kg-gy',
    company: '贵阳***数据',
    city: '贵阳',
    lat: 26.647,
    lon: 106.6302,
    logoLabel: '贵',
    isHub: false,
  },
  {
    id: 'kg-cc',
    company: '长春***光电',
    city: '长春',
    lat: 43.8171,
    lon: 125.3235,
    logoLabel: '春',
    isHub: false,
  },
  {
    id: 'kg-wlmq',
    company: '乌鲁木齐***能源',
    city: '乌鲁木齐',
    lat: 43.8256,
    lon: 87.6168,
    logoLabel: '乌',
    isHub: false,
  },
  {
    id: 'kg-lz',
    company: '兰州***石化',
    city: '兰州',
    lat: 36.0611,
    lon: 103.8343,
    logoLabel: '兰',
    isHub: false,
  },
  {
    id: 'kg-nc',
    company: '南昌***航空',
    city: '南昌',
    lat: 28.682,
    lon: 115.8579,
    logoLabel: '昌',
    isHub: false,
  },
  {
    id: 'kg-ty',
    company: '太原***能源',
    city: '太原',
    lat: 37.8706,
    lon: 112.5489,
    logoLabel: '并',
    isHub: false,
  },
  {
    id: 'kg-sjz',
    company: '石家庄***医药',
    city: '石家庄',
    lat: 38.0428,
    lon: 114.5149,
    logoLabel: '石',
    isHub: false,
  },
  {
    id: 'kg-fz',
    company: '福州***电子',
    city: '福州',
    lat: 26.0745,
    lon: 119.2965,
    logoLabel: '榕',
    isHub: false,
  },
  {
    id: 'kg-hk',
    company: '海口***旅游',
    city: '海口',
    lat: 20.044,
    lon: 110.352,
    logoLabel: '海',
    isHub: false,
  },
  {
    id: 'kg-yt',
    company: '烟台***化工',
    city: '烟台',
    lat: 37.4638,
    lon: 121.4479,
    logoLabel: '烟',
    isHub: false,
  },
  {
    id: 'kg-wf',
    company: '潍坊***动力',
    city: '潍坊',
    lat: 36.7068,
    lon: 119.1619,
    logoLabel: '潍',
    isHub: false,
  },
]

/** 边：全部连 hub + 区域互联 */
export const KNOWLEDGE_GRAPH_EDGES: KnowledgeGraphEdge[] = (() => {
  const hub = 'kg-hub'
  const spokes = KNOWLEDGE_GRAPH_NODES.filter((n) => !n.isHub).map((n) => ({
    from: hub,
    to: n.id,
  }))
  const extra: KnowledgeGraphEdge[] = [
    { from: 'kg-sh', to: 'kg-suz' },
    { from: 'kg-sh', to: 'kg-hz' },
    { from: 'kg-sh', to: 'kg-nb' },
    { from: 'kg-gz', to: 'kg-sz' },
    { from: 'kg-gz', to: 'kg-fs' },
    { from: 'kg-gz', to: 'kg-dg' },
    { from: 'kg-nj', to: 'kg-hz' },
    { from: 'kg-nj', to: 'kg-hf' },
    { from: 'kg-cd', to: 'kg-cq' },
    { from: 'kg-cd', to: 'kg-gy' },
    { from: 'kg-cd', to: 'kg-km' },
    { from: 'kg-wh', to: 'kg-cs' },
    { from: 'kg-wh', to: 'kg-nc' },
    { from: 'kg-qd', to: 'kg-yt' },
    { from: 'kg-qd', to: 'kg-wf' },
    { from: 'kg-xm', to: 'kg-fz' },
    { from: 'kg-sy', to: 'kg-dl' },
    { from: 'kg-sy', to: 'kg-cc' },
    { from: 'kg-hrb', to: 'kg-cc' },
    { from: 'kg-ty', to: 'kg-sjz' },
    { from: 'kg-nn', to: 'kg-hk' },
    { from: 'kg-lz', to: 'kg-wlmq' },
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
