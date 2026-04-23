import request from './request'

const GATEWAY_PREFIX = '/gateway/aim-platform/v1/wlydMid/gtsp-orch-platform'

export interface BaseResponse<T = unknown> {
  succeed: boolean
  code: string
  message: string
  model: T
  total?: number
  errCode?: string
  errMsg?: string
}

export interface UserProfile {
  userId: string
  userName: string
  moerUserName: string
  loginName: string
  phoneNumber: string
  companyId: number
  expireTime: string
  attributes: {
    betaFlag: number
    internalFlag: number
  }
  systemContext: string
}

export interface LoginResult {
  token: string
}

/** 发送短信验证码 */
export const sendSmsCode = (phone: string) => {
  return request.post<unknown, BaseResponse<null>>(
    `${GATEWAY_PREFIX}/user/c/sms/verify-code/send`,
    {
      telephone: phone,
      codeType: 'LOGIN',
      sysType: '0',
      createSource: '1',
      rememberMe: true,
    },
  )
}

/** 手机号验证码登录 */
export const loginByPhone = (phone: string, code: string) => {
  return request.post<unknown, BaseResponse<LoginResult>>(
    `${GATEWAY_PREFIX}/user/c/login/by-telephone?channel=iagentnet`,
    {
      telephone: phone,
      smsVerificationCode: code,
      createSource: '1',
      sysType: '0',
      rememberMe: true,
    },
  )
}

/** 获取用户信息 */
export const getUserProfile = () => {
  return request.get<unknown, BaseResponse<UserProfile>>('/gateway/aim-platform/v1/user/profile')
}

/** 用户登出 */
export const logout = () => {
  return request.post<unknown, BaseResponse<null>>(`${GATEWAY_PREFIX}/user/c/login-out`, {
    sysType: '0',
    createSource: '1',
  })
}

const AGENTNET_PREFIX = '/gateway/aim-platform/v1/agentnet'

/** 创建用户公司信息 */
export const createUserCompany = (mobile: string, companyName: string) => {
  return request.post<unknown, BaseResponse<null>>(`${AGENTNET_PREFIX}/user/create`, {
    mobile,
    companyName,
  })
}

export interface CompanyInfoItem {
  id: number
  creatorId: string
  createTime: string
  lastUpdaterId: string
  lastUpdateTime: string
  userId: string
  mobile: string
  companyCode: string
  companyName: string
}

/** 查询用户公司信息 */
export const getCompanyInfo = () => {
  return request.post<unknown, BaseResponse<CompanyInfoItem[]>>(`${AGENTNET_PREFIX}/companyInfo`)
}

export interface RecentNode {
  companyName: string
  nodeIndex: number
}

export interface CurStatResult {
  totalCompanyCount: number
  recentNodes: RecentNode[]
}

/** 获取当前统计信息（企业总数 + 最新节点） */
export const getCurStat = (params: any) => {
  return request.post<unknown, BaseResponse<CurStatResult>>(`${AGENTNET_PREFIX}/curStat`, params)
}

export interface TicketResult {
  ticket: string
}

/** 获取跳转 ticket */
export const generateTicket = (sysType: number = 0) => {
  const token = localStorage.getItem('WANLAN-TOKEN') || ''
  return request.post<unknown, BaseResponse<TicketResult>>(
    `${GATEWAY_PREFIX}/token/generate/ticket`,
    {
      token,
      sysType,
    },
  )
}
