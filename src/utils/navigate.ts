/**
 * 是否移动端（与 navigateTo 判定一致）
 */
export function isMobileClient() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768
}

/**
 * 统一外链跳转：
 * - 移动端：当前页跳转（避免弹窗拦截）
 * - 桌面端：新标签页打开
 */
export function navigateTo(url: string) {
  if (!url) return

  if (isMobileClient()) {
    window.location.href = url
    return
  }

  window.open(url, '_blank', 'noopener,noreferrer')
}
