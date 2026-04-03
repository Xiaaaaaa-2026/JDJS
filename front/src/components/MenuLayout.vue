<template>
  <div class="layout-container" :class="{ 'mobile-layout': isMobile }">
    <div class="header" v-if="!isMobile">
      <div class="logo-container">
        <span v-if="!collapsed" class="logo-text">监督纪实平台</span>
        <span v-else class="logo-text-collapsed">监</span>
      </div>
      <div class="header-left">
        <div class="flex items-center">
          <el-button text @click="toggleCollapsed">
            <el-icon><fold v-if="!collapsed" /><expand v-else /></el-icon>
          </el-button>
          <span class="page-title">{{ pageTitle }}</span>
        </div>
      </div>

      <div class="header-right">
        <div class="user-info">
          <el-dropdown @command="handleUserMenuSelect">
            <div class="user-dropdown">
              <el-avatar 
                size="small" 
                :style="{ backgroundColor: userStore.isAdmin ? '#ff4d4f' : '#1890ff' }"
              >
                {{ userStore.userInfo.realname?.slice(0, 1) || '用户' }}
              </el-avatar>
              <span class="user-name">{{ userStore.userInfo.realname || '用户' }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><user /></el-icon>
                  我的
                </el-dropdown-item>
                <el-divider />
                <el-dropdown-item v-if="!userStore.isAdmin" command="switch-admin">
                  切换为管理员
                </el-dropdown-item>
                <el-dropdown-item v-else command="switch-user">
                  切换为普通用户
                </el-dropdown-item>
                <el-divider />
                <el-dropdown-item command="logout" divided>
                  <el-icon><switch-button /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button text @click="handleLogout">
            <el-icon><switch-button /></el-icon>
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 主内容区域 -->
    <div class="main-content" :class="{ 'collapsed': collapsed && !isMobile }">
      <!-- PC端侧边栏 -->
      <div v-if="!isMobile" class="sidebar" :class="{ 'collapsed': collapsed }">
        <el-menu
          :default-active="activeKey"
          :collapse="collapsed"
          class="sidebar-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="dashboard">
            <el-icon><house /></el-icon>
            <template #title>首页</template>
          </el-menu-item>
          <el-menu-item index="record">
            <el-icon><document /></el-icon>
            <template #title>纪实</template>
          </el-menu-item>
          <el-menu-item index="task">
            <el-icon><list /></el-icon>
            <template #title>任务</template>
          </el-menu-item>
          <el-menu-item index="wiki">
            <el-icon><notebook /></el-icon>
            <template #title>百科</template>
          </el-menu-item>
          <el-menu-item v-if="userStore.isAdmin" index="user">
            <el-icon><user /></el-icon>
            <template #title>用户</template>
          </el-menu-item>
        </el-menu>
      </div>
    
      <div class="content" :class="{ 'mobile-content': isMobile }">
        <router-view />
      </div>
    </div>
    <div>
      <BottomNav v-if="isMobile" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  House,
  Document,
  List,
  Notebook,
  User,
  Fold,
  Expand,
  SwitchButton
} from '@element-plus/icons-vue'
import BottomNav from './BottomNav.vue'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const userStore = useUserStore()

const { collapsed, isMobile, toggleCollapsed } = appStore

const activeKey = ref('dashboard')

const pageTitle = computed(() => {
  const titleMap = {
    dashboard: '首页',
    record: '纪实',
    'record/create': '新建纪实',
    'record/edit': '编辑纪实',
    task: '任务',
    taskDetail: '任务详情',
    wiki: '百科',
    'wiki/create': '新建百科',
    'wiki/edit': '编辑百科',
    user: '用户',
    profile: '我的'
  }
  return titleMap[activeKey.value] || '监督纪实平台'
})

const routeNameMap = {
  'dashboard': 'Dashboard',
  'record': 'Record',
  'task': 'Task',
  'wiki': 'Wiki',
  'user': 'User',
  'profile': 'Profile'
}

const handleMenuSelect = (key) => {
  activeKey.value = key
  const routeName = routeNameMap[key]
  if (routeName) {
    router.push({ name: routeName })
  }
}

const handleUserMenuSelect = (command) => {
  if (command === 'logout') {
    handleLogout()
  } else if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'switch-admin') {
    userStore.setUserInfo({
      id: 1,
      username: 'admin',
      realname: '系统管理员',
      role: 'admin',
      organization: '纪委机关',
      phone: '13800138000'
    })
    ElMessage.success('已切换为管理员')
  } else if (command === 'switch-user') {
    userStore.setUserInfo({
      id: 2,
      username: 'user01',
      realname: '张伟',
      role: 'user',
      organization: '第一党支部',
      phone: '13800138001'
    })
    ElMessage.success('已切换为普通用户')
  }
}

const handleCreate = () => {
  if (activeKey.value === 'record') {
    router.push('/record/create')
  }
}

const handleLogout = () => {
  ElMessageBox.confirm(
    '确定要退出登录吗？',
    '确认退出',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    userStore.logout()
    router.push('/login')
  })
}

const updateActiveKey = (name) => {
  if (name) {
    const lowerName = name.toLowerCase()
    if (lowerName === 'dashboard') activeKey.value = 'dashboard'
    else if (lowerName === 'record' || lowerName === 'recordcreate' || lowerName === 'recordedit') activeKey.value = 'record'
    else if (lowerName === 'task' || lowerName === 'taskdetail') activeKey.value = 'task'
    else if (lowerName === 'wiki' || lowerName === 'wikicreate' || lowerName === 'wikiedit') activeKey.value = 'wiki'
    else if (lowerName === 'user') activeKey.value = 'user'
    else if (lowerName === 'profile') activeKey.value = 'profile'
  }
}

onMounted(() => {
  appStore.initResizeListener()
  updateActiveKey(route.name)
})

// 组件卸载时清理监听
import { onUnmounted } from 'vue'
onUnmounted(() => {
  appStore.cleanupResizeListener()
})

watch(() => route.name, (name) => {
  updateActiveKey(name)
})
</script>

<style scoped>
.layout-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
}

.layout-container.mobile-layout {
  flex-direction: column;
  height: 100vh;
  padding-bottom: 60px; /* 为底部导航留出空间 */
}

.sidebar {
  width: 100px;
  background-color: #ffffff;
  transition: width 0.3s;
  flex-shrink: 0;
}

.sidebar.collapsed {
  width: 64px;
}

.logo-container {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e0e0e0;
  background-color: #ffffff;
}

.logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.logo-text-collapsed {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.sidebar-menu {
  border: none;
  height: calc(100vh - 60px);
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: row;
  transition: margin-left 0.3s;
  padding: 0;
  overflow: hidden; /* 禁止main-content滚动 */
}

.main-content.collapsed {
  margin-left: -156px;
}

.header {
  height: 60px;
  background-color: #FFF;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-left: 16px;
}

.mobile-header-left {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.mobile-create-btn {
  font-size: 14px;
  padding: 0;
  border:none;
  background-color: transparent;
  flex-shrink: 0;
}

.mobile-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-dropdown {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-dropdown:hover {
  background-color: #f0f0f0;
}

.user-name {
  margin-left: 8px;
  font-size: 14px;
  color: #333;
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}


/* 移动端样式 */
@media (max-width: 768px) {
  .content {
    padding: 0;
    margin: 0;
    height: calc(100vh - 60px); /* 减去顶部底部导航高度 */
    overflow: hidden; /* 禁用mobile-content滚动 */
  }
}
</style>