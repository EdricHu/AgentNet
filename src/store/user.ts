import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginByPhone, getUserProfile, logout as logoutApi, type UserProfile } from '../api/user'
import { TOKEN_KEY, USER_INFO_KEY } from '../api/request'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const userInfo = ref<UserProfile | null>(
    (() => {
      try {
        const raw = localStorage.getItem(USER_INFO_KEY)
        return raw ? JSON.parse(raw) : null
      } catch {
        return null
      }
    })(),
  )

  const isLoggedIn = computed(() => !!token.value)

  async function login(phone: string, code: string) {
    const res = await loginByPhone(phone, code)
    token.value = res.model.token
    localStorage.setItem(TOKEN_KEY, res.model.token)

    await fetchUserProfile()
    return res.model
  }

  async function fetchUserProfile() {
    const res = await getUserProfile()
    userInfo.value = res.model
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(res.model))
    return res.model
  }

  async function logout() {
    try {
      await logoutApi()
    } catch {
      // 即使登出接口失败也清理本地状态
    }
    clearAuth()
  }

  function clearAuth() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_INFO_KEY)
  }

  // 监听 401 事件，自动清理状态
  window.addEventListener('auth:logout', () => {
    clearAuth()
  })

  return {
    token,
    userInfo,
    isLoggedIn,
    login,
    fetchUserProfile,
    logout,
    clearAuth,
  }
})
