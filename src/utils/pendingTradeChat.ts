const PENDING_TRADE_CHAT_KEY = 'pendingTradeChat'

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
