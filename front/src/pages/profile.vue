<template>
  <div class="profile">
    <n-card :bordered="false" class="shadow-sm">
      <div class="profile-header flex flex-col items-center pb-6 border-b border-gray-200">
        <div class="avatar-wrapper w-20 h-20 rounded-full bg-primary flex items-center justify-center mb-4">
          <span class="text-3xl text-white font-bold">{{ userInitials }}</span>
        </div>
        <h2 class="text-xl font-medium">{{ userStore.userInfo.realname }}</h2>
        <p class="text-gray-500 mt-1">{{ userStore.userInfo.organization }}</p>
        <n-tag :type="userStore.isAdmin ? 'error' : 'info'" class="mt-2">
          {{ userStore.isAdmin ? '系统管理员' : '兼职纪检干部' }}
        </n-tag>
      </div>

      <div class="profile-info mt-6">
        <n-descriptions :column="1" label-placement="left">
          <n-descriptions-item label="用户名">
            {{ userStore.userInfo.username }}
          </n-descriptions-item>
          <n-descriptions-item label="真实姓名">
            {{ userStore.userInfo.realname }}
          </n-descriptions-item>
          <n-descriptions-item label="所属组织">
            {{ userStore.userInfo.organization }}
          </n-descriptions-item>
          <n-descriptions-item label="联系电话">
            {{ userStore.userInfo.phone || '未填写' }}
          </n-descriptions-item>
          <n-descriptions-item label="用户角色">
            {{ userStore.isAdmin ? '系统管理员' : '兼职纪检干部' }}
          </n-descriptions-item>
        </n-descriptions>
      </div>

      <div class="profile-actions mt-6 space-y-3">
        <n-button block type="primary" @click="showEditModal = true">
          <template #icon>
            <n-icon :component="CreateOutline" />
          </template>
          完善基本信息
        </n-button>
        <n-button block :type="userStore.isAdmin ? 'warning' : 'info'" @click="handleToggleRole">
          <template #icon>
            <n-icon :component="SwapHorizontalOutline" />
          </template>
          {{ userStore.isAdmin ? '切换为普通用户' : '切换为管理员' }}
        </n-button>
        <n-button block type="error" ghost @click="handleLogout">
          <template #icon>
            <n-icon :component="LogOutOutline" />
          </template>
          退出登录
        </n-button>
      </div>
    </n-card>

    <n-modal v-model:show="showEditModal" preset="card" title="完善基本信息" style="width: 90%; max-width: 400px;">
      <n-form :model="editForm" label-placement="top">
        <n-form-item label="真实姓名">
          <n-input v-model:value="editForm.realname" placeholder="请输入真实姓名" />
        </n-form-item>
        <n-form-item label="联系电话">
          <n-input v-model:value="editForm.phone" placeholder="请输入联系电话" />
        </n-form-item>
        <n-form-item label="所属组织">
          <n-input v-model:value="editForm.organization" placeholder="请输入所属组织" />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-space justify="end">
          <n-button @click="showEditModal = false">取消</n-button>
          <n-button type="primary" @click="handleSaveProfile">保存</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { NIcon } from 'naive-ui'
import { CreateOutline, LogOutOutline, SwapHorizontalOutline } from '@vicons/ionicons5'

const router = useRouter()
const userStore = useUserStore()

const showEditModal = ref(false)

const editForm = reactive({
  realname: '',
  phone: '',
  organization: ''
})

const userInitials = computed(() => {
  const name = userStore.userInfo.realname || '用户'
  return name.slice(0, 1)
})

const handleSaveProfile = () => {
  userStore.setUserInfo({
    ...userStore.userInfo,
    ...editForm
  })
  window.$message.success('保存成功')
  showEditModal.value = false
}

const handleToggleRole = () => {
  if (userStore.isAdmin) {
    userStore.setUserInfo({
      id: 2,
      username: 'user01',
      realname: '张伟',
      role: 'user',
      organization: '第一党支部',
      phone: '13800138001'
    })
    window.$message.success('已切换为普通用户')
  } else {
    userStore.setUserInfo({
      id: 1,
      username: 'admin',
      realname: '系统管理员',
      role: 'admin',
      organization: '纪委机关',
      phone: '13800138000'
    })
    window.$message.success('已切换为管理员')
  }
}

const handleLogout = () => {
  window.$dialog.warning({
    title: '确认退出',
    content: '确定要退出登录吗？',
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: () => {
      userStore.logout()
      router.push('/login')
    }
  })
}

editForm.realname = userStore.userInfo.realname || ''
editForm.phone = userStore.userInfo.phone || ''
editForm.organization = userStore.userInfo.organization || ''
</script>

<style scoped>
.profile-header {
  text-align: center;
}
</style>
