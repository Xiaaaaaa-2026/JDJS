import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))

  const isAdmin = computed(() => userInfo.value.role === 'admin')
  const isLoggedIn = computed(() => !!token.value)

  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  const logout = () => {
    token.value = ''
    userInfo.value = {}
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  const hasPermission = (module, action) => {
    if (isAdmin.value) return true
    const permissions = {
      record: { create: true, read: true, update: true, delete: true },
      task: { create: false, read: true, update: true, delete: false },
      wiki: { create: false, read: true, update: false, delete: false },
      user: { create: false, read: false, update: false, delete: false }
    }
    return permissions[module]?.[action] ?? false
  }

  return {
    token,
    userInfo,
    isAdmin,
    isLoggedIn,
    setToken,
    setUserInfo,
    logout,
    hasPermission
  }
})
