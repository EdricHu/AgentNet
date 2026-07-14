/** 页面滚动锁（引用计数，支持抽屉 + 弹窗叠开） */
let lockCount = 0

export function lockPageScroll() {
  if (lockCount === 0) {
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
  }
  lockCount += 1
}

export function unlockPageScroll() {
  if (lockCount <= 0) {
    lockCount = 0
    return
  }
  lockCount -= 1
  if (lockCount === 0) {
    document.body.style.overflow = ''
    document.documentElement.style.overflow = ''
  }
}
