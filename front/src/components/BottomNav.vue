<template>
  <div class="bottom-nav-wrapper h-full w-full" style="background-color: #ffffff;">
    <div class="bottom-nav h-full flex items-center justify-between px-6 relative">
      <div
        v-for="item in navItems"
        :key="item.key"
        class="nav-item flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
        :class="getItemClass(item.key)"
        @click="handleNavClick(item.key)"
      >
        <div
          v-if="item.key === 'dashboard'"
          class="home-button rounded-full p-3 flex items-center justify-center shadow-lg"
          :class="activeKey === item.key ? 'bg-primary text-white' : 'bg-white text-gray-500'"
        >
          <n-icon :component="item.icon" :size="24" />
        </div>
        <template v-else>
          <n-icon :component="item.icon" :size="22" />
          <span class="text-xs mt-1">{{ item.label }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NIcon } from 'naive-ui'
import {
  HomeOutline,
  DocumentTextOutline,
  ListOutline,
  BookOutline,
  PersonCircleOutline
} from '@vicons/ionicons5'

const router = useRouter()
const route = useRoute()

const navItems = [
  { key: 'record', label: '纪实', icon: DocumentTextOutline, path: '/record' },
  { key: 'task', label: '任务', icon: ListOutline, path: '/task' },
  { key: 'dashboard', label: '首页', icon: HomeOutline, path: '/dashboard' },
  { key: 'wiki', label: '百科', icon: BookOutline, path: '/wiki' },
  { key: 'profile', label: '我的', icon: PersonCircleOutline, path: '/profile' }
]

const getActiveKey = () => {
  const path = route.path
  if (path.includes('record')) return 'record'
  if (path.includes('task')) return 'task'
  if (path.includes('wiki')) return 'wiki'
  if (path.includes('profile')) return 'profile'
  return 'dashboard'
}

const activeKey = ref(getActiveKey())

watch(() => route.path, () => {
  activeKey.value = getActiveKey()
})

const getItemClass = (key) => {
  if (key === 'dashboard') {
    return 'relative z-10'
  }
  return activeKey.value === key ? 'text-primary' : 'text-gray-500'
}

const handleNavClick = (key) => {
  activeKey.value = key
  const item = navItems.find(n => n.key === key)
  if (item) {
    router.push(item.path)
  }
}
</script>

<style scoped>
.bottom-nav-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  border-top: 1px solid #e0e0e0;
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom);
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.bottom-nav {
  height: 100%;
  padding: 0 16px;
}

.nav-item {
  flex: 1;
  height: 100%;
  padding: 8px 0;
  transition: all 0.3s ease;
}

.nav-item:active {
  transform: scale(0.95);
}

.home-button {
  width: 52px;
  height: 52px;
  margin-top: -24px;
  border: 3px solid #ffffff;
  box-sizing: border-box;
  transition: all 0.3s ease;
}

.home-button:active {
  transform: scale(0.9);
}

.text-primary {
  color: #1890ff;
}

/* 适配移动端安全区域 */
@supports (padding: max(0px)) {
  .bottom-nav-wrapper {
    padding-left: max(0px, env(safe-area-inset-left));
    padding-right: max(0px, env(safe-area-inset-right));
  }
}
</style>
