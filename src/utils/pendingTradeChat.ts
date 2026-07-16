const PENDING_TRADE_CHAT_KEY = 'pendingTradeChat'

/**
 * 刷新 / 新开页时清掉未完成的 pending，避免「直接登录」误弹窗。
 * 仅本次点击「一键登录体验」后、未刷新前登录才会回调打开。
 */
export function clearStalePendingTradeChatOnLoad() {
  try {
    sessionStorage.removeItem(PENDING_TRADE_CHAT_KEY)
  } catch {
    // ignore
  }
}

clearStalePendingTradeChatOnLoad()

export function setPendingTradeChat() {
  sessionStorage.setItem(PENDING_TRADE_CHAT_KEY, '1')
}

export function consumePendingTradeChat(): boolean {
  if (sessionStorage.getItem(PENDING_TRADE_CHAT_KEY) !== '1') return false
  sessionStorage.removeItem(PENDING_TRADE_CHAT_KEY)
  return true
}

export function clearPendingTradeChat() {
  sessionStorage.removeItem(PENDING_TRADE_CHAT_KEY)
}
