import type { MockMethod } from 'vite-plugin-mock'

const mocks: MockMethod[] = [
  {
    url: '/api/sms/send',
    method: 'post',
    timeout: 1000,
    response: ({ body }: { body: { phone: string } }) => {
      if (!body.phone || !/^1[3-9]\d{9}$/.test(body.phone)) {
        return { code: 400, message: '手机号格式不正确', data: null }
      }
      return { code: 200, message: '验证码发送成功', data: { expire: 60 } }
    },
  },
  {
    url: '/api/user/register',
    method: 'post',
    timeout: 1500,
    response: ({ body }: { body: { phone: string; code: string } }) => {
      if (!body.phone || !body.code) {
        return { code: 400, message: '请填写完整信息', data: null }
      }
      if (body.code !== '123456' && body.code.length !== 6) {
        return { code: 400, message: '验证码不正确', data: null }
      }
      return {
        code: 200,
        message: '注册成功',
        data: {
          id: Math.floor(Math.random() * 10000),
          phone: body.phone,
          agentId: `AGENT-${Date.now()}`,
          nodeIndex: 4657 + Math.floor(Math.random() * 100),
        },
      }
    },
  },
  {
    url: '/api/stats/overview',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: {
          totalAgents: 4657,
          totalTransactions: 128930,
          todayNewAgents: 23,
          recentJoins: [
            { company: '华东***粮油贸易有限公司', nodeIndex: 4634 },
            { company: '兴达***金属材料有限公司', nodeIndex: 4635 },
            { company: '浙江***机械科技有限公司', nodeIndex: 4636 },
          ],
        },
      }
    },
  },
  {
    url: '/api/agents/list',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: [
          { id: 'yuqing', name: '舆情追踪', iconType: 'search', size: 48 },
          { id: 'chanye', name: '产业问数', iconType: 'chart', size: 56 },
          { id: 'green', name: '供应链管理', iconType: 'leaf', size: 46 },
          { id: 'gold', name: '智能采购', iconType: 'tag', size: 44 },
          { id: 'baojia', name: '智能报价', iconType: 'money', size: 52 },
          { id: 'data', name: '数据分析', iconType: 'line-chart', size: 43 },
          { id: 'logistics', name: '物流调度', iconType: 'truck', size: 42 },
          { id: 'contract', name: '合同审核', iconType: 'clipboard', size: 38 },
          { id: 'marketing', name: '市场营销', iconType: 'megaphone', size: 44 },
          { id: 'finance', name: '金融风控', iconType: 'bank', size: 40 },
        ],
      }
    },
  },
  {
    url: '/api/agents/cards',
    method: 'get',
    response: () => {
      const featureIcon = {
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
      const chartIcon =
        '<polyline points="4,16 8,10 12,13 18,6" stroke="white" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="6" r="1.5" fill="white"/>'
      return {
        code: 200,
        message: 'success',
        data: [
          {
            id: 'chanye',
            company: '华东***粮油贸易有限公司',
            agentType: '商贸经纪人智能体',
            statusText: '已接入产业智能体互联网，正在与 30 个上下游智能体 实时协同交互',
            iconBg:
              'linear-gradient(180deg, rgba(189, 188, 255, 1) 0%, rgba(148, 142, 255, 1) 74%)',
            iconSvg: chartIcon,
            stats: [
              { label: '识别商机', value: '24+' },
              { label: '订单撮合', value: '96+' },
            ],
            features: [
              { name: '价格预测', iconSvg: featureIcon.price },
              { name: '采购寻源', iconSvg: featureIcon.shopping },
              { name: '商机猎手', iconSvg: featureIcon.business },
              { name: '合同管理', iconSvg: featureIcon.policy },
              { name: '报告创作', iconSvg: featureIcon.report },
            ],
          },
          {
            id: 'logistics',
            company: '浙江***机械科技有限公司',
            agentType: '供应链管理智能体',
            statusText: '已接入产业智能体互联网，正在与 18 个上下游智能体 实时协同交互',
            iconBg: 'linear-gradient(180deg, #61dca5 0%, #3fa87e 74%)',
            iconSvg:
              '<rect x="4" y="8" width="10" height="7" rx="1" fill="white" opacity="0.85"/><path d="M14 10H17L19 13V15H14V10Z" fill="white" opacity="0.7"/><circle cx="8" cy="16" r="1.5" fill="white"/><circle cx="16" cy="16" r="1.5" fill="white"/>',
            stats: [
              { label: '运输调度', value: '156+' },
              { label: '库存优化', value: '42+' },
            ],
            features: [
              { name: '路径规划', iconSvg: featureIcon.price },
              { name: '仓储管理', iconSvg: featureIcon.shopping },
              { name: '需求预测', iconSvg: featureIcon.business },
              { name: '质量检测', iconSvg: featureIcon.policy },
            ],
          },
          {
            id: 'finance',
            company: '兴达***金属材料有限公司',
            agentType: '金融风控智能体',
            statusText: '已接入产业智能体互联网，正在与 25 个上下游智能体 实时协同交互',
            iconBg: 'linear-gradient(180deg, #4881fc 0%, #2c62e6 74%)',
            iconSvg:
              '<rect x="5" y="10" width="14" height="8" rx="2" stroke="white" stroke-width="1.5" fill="none"/><path d="M5 10L12 5L19 10" stroke="white" stroke-width="1.5" fill="none"/>',
            stats: [
              { label: '风险预警', value: '88+' },
              { label: '授信评估', value: '210+' },
            ],
            features: [
              { name: '信用评分', iconSvg: featureIcon.price },
              { name: '交易监控', iconSvg: featureIcon.shopping },
              { name: '合规审查', iconSvg: featureIcon.policy },
              { name: '报表生成', iconSvg: featureIcon.report },
            ],
          },
          {
            id: 'marketing',
            company: '上海***数字营销有限公司',
            agentType: '市场拓展智能体',
            statusText: '已接入产业智能体互联网，正在与 22 个上下游智能体 实时协同交互',
            iconBg: 'linear-gradient(180deg, #c55aff 0%, #a855f7 74%)',
            iconSvg:
              '<path d="M6 9V15H9L15 18V6L9 9H6Z" fill="white" opacity="0.85"/><path d="M17 9.5C18 10.5 18 13.5 17 14.5" stroke="white" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
            stats: [
              { label: '客户触达', value: '320+' },
              { label: '转化订单', value: '67+' },
            ],
            features: [
              { name: '客户画像', iconSvg: featureIcon.business },
              { name: '精准推送', iconSvg: featureIcon.shopping },
              { name: '效果分析', iconSvg: featureIcon.price },
              { name: '活动策划', iconSvg: featureIcon.report },
            ],
          },
          {
            id: 'baojia',
            company: '广州***化工贸易有限公司',
            agentType: '智能报价智能体',
            statusText: '已接入产业智能体互联网，正在与 15 个上下游智能体 实时协同交互',
            iconBg: 'linear-gradient(180deg, #fcc04d 0%, #e8a020 74%)',
            iconSvg:
              '<circle cx="12" cy="12" r="6" stroke="white" stroke-width="1.2" fill="none"/><text x="12" y="15" text-anchor="middle" fill="white" font-size="9" font-weight="bold">¥</text>',
            stats: [
              { label: '报价生成', value: '580+' },
              { label: '成交匹配', value: '134+' },
            ],
            features: [
              { name: '行情分析', iconSvg: featureIcon.price },
              { name: '竞品监控', iconSvg: featureIcon.shopping },
              { name: '利润优化', iconSvg: featureIcon.business },
              { name: '自动报价', iconSvg: featureIcon.report },
            ],
          },
        ],
      }
    },
  },
  {
    url: '/api/notices/scroll',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: [
        { company: '华东***粮油贸易有限公司', nodeIndex: 4634 },
        { company: '兴达***金属材料有限公司', nodeIndex: 4635 },
        { company: '浙江***机械科技有限公司', nodeIndex: 4636 },
        { company: '广州***化工贸易有限公司', nodeIndex: 4637 },
        { company: '上海***数字营销有限公司', nodeIndex: 4638 },
        { company: '深圳***电子科技有限公司', nodeIndex: 4639 },
        { company: '北京***人工智能有限公司', nodeIndex: 4640 },
        { company: '杭州***供应链管理有限公司', nodeIndex: 4641 },
      ],
    }),
  },
]

export default mocks
