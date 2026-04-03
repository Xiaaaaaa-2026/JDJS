import axios from 'axios'
import { useUserStore } from '@/stores/user'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 200) {
      window.$message.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res.data
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        window.$message.error('登录已过期，请重新登录')
        window.location.href = '/login'
      } else {
        window.$message.error(error.response.data?.message || '请求失败')
      }
    } else {
      window.$message.error('网络错误')
    }
    return Promise.reject(error)
  }
)

export default request
