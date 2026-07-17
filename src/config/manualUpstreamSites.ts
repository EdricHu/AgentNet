/**
 * 图谱固定上游节点（万贸达 / 万大圣 / 万联摩尔 / 万连融 / 易达宝）官网跳转配置
 *
 * 使用说明：
 * 1. 按环境改对应对象里的 URL 即可（development / test / uat / production）
 * 2. 留空字符串 `''` 表示该环境暂不跳转
 * 3. 当前环境优先取 `window.getEnv()`（与 index.html / CTA 跳转一致，按域名运行时判断），
 *    再回退 `VITE_APP_ENV`；未匹配时回退 development
 *
 * 节点 ID 与 composable 中 MANUAL_UPSTREAM_NODES 保持一致：
 * - manual-up-wmd  万贸达
 * - manual-up-wds  万大圣
 * - manual-up-wlme 万联摩尔
 * - manual-up-wlr  万连融
 * - manual-up-ydb  易达宝
 */

export type ManualUpstreamNodeId =
  | 'manual-up-wmd'
  | 'manual-up-wds'
  | 'manual-up-wlme'
  | 'manual-up-wlr'
  | 'manual-up-ydb'

export type AppEnvKey = 'development' | 'test' | 'uat' | 'production'

export type ManualUpstreamSiteMap = Record<ManualUpstreamNodeId, string>

/** Demo 地址，请按各环境手动改成真实官网 */
export const MANUAL_UPSTREAM_SITE_URLS: Record<AppEnvKey, ManualUpstreamSiteMap> = {
  development: {
    'manual-up-wmd': 'https://ctp-dev.10000mao.com', // 万贸达 — 请改成开发环境官网
    'manual-up-wds': 'https://dev-esp.wdsheng.com', // 万大圣
    'manual-up-wlme': 'https://dev-cioh.wanlianyida.com', // 万联摩尔
    'manual-up-wlr': 'https://www.10000fin.com', // 万连融
    'manual-up-ydb': 'https://trade-test.10000da.vip', // 易达宝
  },
  test: {
    'manual-up-wmd': 'https://ctp-dev.10000mao.com', // 万贸达 — 请改成测试环境官网
    'manual-up-wds': 'https://test-esp.wdsheng.com', // 万大圣 — 请改成测试环境官网
    'manual-up-wlme': 'https://test-cioh.wanlianyida.com', // 万联摩尔 — 请改成测试环境官网
    'manual-up-wlr': 'https://www.10000fin.com', // 万连融 — 请改成测试环境官网
    'manual-up-ydb': 'https://trade-test.10000da.vip', // 易达宝 — 请改成测试环境官网
  },
  uat: {
    'manual-up-wmd': 'https://ctp-uat.10000mao.com', // 万贸达 — 请改成预发环境官网
    'manual-up-wds': 'https://uat-esp.wdsheng.com', // 万大圣 — 请改成预发环境官网
    'manual-up-wlme': 'https://uat-cioh.wanlianyida.com', // 万联摩尔 — 请改成预发环境官网
    'manual-up-wlr': 'https://www.10000fin.com', // 万连融 — 请改成预发环境官网
    'manual-up-ydb': 'https://trade-uat.wanlianyida.com', // 易达宝 — 请改成预发环境官网
  },
  production: {
    'manual-up-wmd': 'https://ctp.10000mao.com', // 万贸达
    'manual-up-wds': 'https://www.wdsheng.com', // 万大圣
    'manual-up-wlme': 'https://www.wanmol.com', // 万联摩尔
    'manual-up-wlr': 'https://www.10000fin.com', // 万连融
    'manual-up-ydb': 'https://trade.10000da56.com', // 易达宝
  },
}

import { navigateTo } from '@/utils/navigate'

/** index.html getEnv: dev/test/uat/prod → 本配置 key */
function mapRuntimeEnv(raw: string): AppEnvKey | null {
  switch (raw) {
    case 'dev':
    case 'development':
      return 'development'
    case 'test':
      return 'test'
    case 'uat':
      return 'uat'
    case 'prod':
    case 'production':
      return 'production'
    default:
      return null
  }
}

function resolveAppEnv(): AppEnvKey {
  // 优先运行时域名判断（与 CTA 的 window.getConfig 一致），避免构建 mode 与线上域名不一致仍跳 dev
  const runtime = typeof window !== 'undefined' ? window.getEnv?.() : undefined
  const fromRuntime = runtime ? mapRuntimeEnv(String(runtime)) : null
  if (fromRuntime) return fromRuntime

  const fromVite = mapRuntimeEnv(String(import.meta.env.VITE_APP_ENV || ''))
  if (fromVite) return fromVite

  return 'development'
}

/** 根据当前环境获取某固定上游节点的官网地址；未配置或为空则返回 null */
export function getManualUpstreamSiteUrl(nodeId: string): string | null {
  const env = resolveAppEnv()
  const map = MANUAL_UPSTREAM_SITE_URLS[env] || MANUAL_UPSTREAM_SITE_URLS.development
  const url = map[nodeId as ManualUpstreamNodeId]
  if (!url || !url.trim()) return null
  return url.trim()
}

/** 打开固定上游节点官网（移动端当前页跳转，桌面端新标签页） */
export function openManualUpstreamSite(nodeId: string): boolean {
  const url = getManualUpstreamSiteUrl(nodeId)
  if (!url) return false
  navigateTo(url)
  return true
}
