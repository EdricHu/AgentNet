import type { BroadcastEvent } from '@/types/agent'

/**
 * 脱敏工具。
 * 平台首页对未登录用户展示脱敏后的播报，登录后展示完整信息。
 */

/** 按登录态选择展示文案：匿名用脱敏版，登录用完整版 */
export function pickMessage(event: BroadcastEvent, isLoggedIn: boolean): string {
  if (isLoggedIn) return event.message
  return event.privacy === 'login' ? event.desensitizedMessage : event.message
}

/** 对一段文本做通用脱敏：中文姓名、公司名、手机号、身份证等打码 */
export function maskText(text: string): string {
  return text
    .replace(/1[3-9]\d{9}/g, '1*********')
    .replace(/(\d{6})\d{8}(\w{4})/g, '$1********$2')
    .replace(/[一-龥]{2,4}(科技|集团|公司|有限|企业|股份)/g, (m) => '**' + m.slice(-2))
    .replace(/([赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨][先生女士]?)/g, '***')
}
