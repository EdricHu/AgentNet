import axios from 'axios'
import { ElMessage } from 'element-plus'

const TOKEN_KEY = 'WANLAN-TOKEN'
const USER_INFO_KEY = 'USER-INFO'

const request = axios.create({
  baseURL: '/',
  timeout: 15000,
})

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      config.headers.Authorization = token
    }
    config.headers['X_CLIENT_TYPE'] = 'pc'
    config.headers['X_CLIENT_VERSION'] = 'v1.0.0'
    return config
  },
  (error) => Promise.reject(error),
)

request.interceptors.response.use(
  (response) => {
    const { data } = response
    if (data.succeed === false) {
      ElMessage.error(data.message || data.errMsg || '请求失败')
      return Promise.reject(new Error(data.message || data.errMsg))
    }
    return data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_INFO_KEY)
      ElMessage.warning('登录已过期，请重新登录')
      window.dispatchEvent(new CustomEvent('auth:logout'))
    } else {
      ElMessage.error(error.message || '网络错误')
    }
    return Promise.reject(error)
  },
)

export { TOKEN_KEY, USER_INFO_KEY }
export default request
