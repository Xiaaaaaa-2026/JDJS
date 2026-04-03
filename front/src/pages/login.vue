<template>
  <div class="login-container min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600">
    <el-card class="login-card w-full max-w-md mx-4" shadow="always">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-gray-800">监督纪实工作平台</h1>
        <p class="text-gray-500 mt-2">国有企业纪委管理工作平台</p>
      </div>

      <el-form
        ref="formRef"
        :model="formValue"
        :rules="rules"
        size="large"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="formValue.username"
            placeholder="请输入用户名"
            @keydown.enter="handleLogin"
          >
            <template #prefix>
              <el-icon><user /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="formValue.password"
            type="password"
            placeholder="请输入密码"
            @keydown.enter="handleLogin"
          >
            <template #prefix>
              <el-icon><lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item>
          <el-checkbox v-model="rememberMe">
            记住登录状态
          </el-checkbox>
        </el-form-item>

        <el-alert v-if="loginError" :title="loginError" type="error" show-icon class="mb-4" />

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            :disabled="loading"
            @click="handleLogin"
            class="w-full"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="mt-6 text-center text-sm text-gray-400">
        <p>管理员账号: admin / 123456</p>
        <p class="mt-1">普通用户账号: user01 / 123456</p>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { User, Lock } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)
const rememberMe = ref(false)
const loginError = ref('')

const formValue = reactive({
  username: '',
  password: ''
})

const rules = {
  username: { required: true, message: '请输入用户名', trigger: 'blur' },
  password: { required: true, message: '请输入密码', trigger: 'blur' }
}

const mockUsers = {
  'admin': {
    id: 1,
    username: 'admin',
    password: '123456',
    realname: '系统管理员',
    role: 'admin',
    organization: '纪委机关',
    phone: '13800138000'
  },
  'user01': {
    id: 2,
    username: 'user01',
    password: '123456',
    realname: '张伟',
    role: 'user',
    organization: '第一党支部',
    phone: '13800138001'
  }
}

const handleLogin = async () => {
  if (loading.value) return

  try {
    await formRef.value?.validate()

    loading.value = true
    loginError.value = ''

    const user = mockUsers[formValue.username]

    if (!user || user.password !== formValue.password) {
      loginError.value = '用户名或密码错误'
      loading.value = false
      return
    }

    const { password, ...userInfo } = user
    const mockToken = 'mock_token_' + Date.now()

    userStore.setToken(mockToken)
    userStore.setUserInfo(userInfo)

    router.push('/')

  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}
</style>