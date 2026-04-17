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
