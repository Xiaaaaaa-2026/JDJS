import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const collapsed = ref(false)
  const isMobile = ref(window.innerWidth < 768)

  const toggleCollapsed = () => {
    collapsed.value = !collapsed.value
  }

  const checkMobile = () => {
    const newIsMobile = window.innerWidth < 768
    if (newIsMobile !== isMobile.value) {
      isMobile.value = newIsMobile
      if (isMobile.value) {
        collapsed.value = false
      }
    }
  }

  // 添加防抖优化
  let resizeTimeout
  const handleResize = () => {
    clearTimeout(resizeTimeout)
    resizeTimeout = setTimeout(checkMobile, 250)
  }

  // 初始化监听
  const initResizeListener = () => {
    window.addEventListener('resize', handleResize)
    checkMobile()
  }

  // 清理监听
  const cleanupResizeListener = () => {
    window.removeEventListener('resize', handleResize)
    clearTimeout(resizeTimeout)
  }

  return {
    collapsed,
    isMobile,
    toggleCollapsed,
    checkMobile,
    initResizeListener,
    cleanupResizeListener
  }
})
