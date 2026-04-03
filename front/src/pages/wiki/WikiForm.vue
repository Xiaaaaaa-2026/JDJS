<template>
  <div class="wiki-form">
    <n-card :bordered="false" class="shadow-sm">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="text-lg font-medium">{{ isEdit ? '编辑百科' : '新建百科' }}</span>
          <n-space>
            <n-button @click="handleBack">返回</n-button>
            <n-button type="primary" @click="handleSubmit" :loading="loading">保存</n-button>
          </n-space>
        </div>
      </template>

      <n-form :model="formValue" :rules="formRules" ref="formRef" label-placement="top">
        <n-grid :cols="isMobile ? 1 : 2" :x-gap="24">
          <n-gi>
            <n-form-item label="分类" path="category">
              <n-select
                v-model:value="formValue.category"
                :options="categoryOptions"
                placeholder="请选择分类"
              />
            </n-form-item>
          </n-gi>
          <n-gi>
            <n-form-item label="状态" path="status">
              <n-select
                v-model:value="formValue.status"
                :options="statusOptions"
                placeholder="请选择状态"
              />
            </n-form-item>
          </n-gi>
        </n-grid>

        <n-form-item label="标题" path="title">
          <n-input v-model:value="formValue.title" placeholder="请输入标题" />
        </n-form-item>

        <n-form-item label="摘要" path="summary">
          <n-input
            v-model:value="formValue.summary"
            type="textarea"
            placeholder="请输入摘要"
            :rows="2"
          />
        </n-form-item>

        <n-form-item label="详细内容" path="content">
          <n-input
            v-model:value="formValue.content"
            type="textarea"
            placeholder="请输入详细内容（支持HTML格式）"
            :rows="10"
          />
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const userStore = useUserStore()

const isMobile = computed(() => appStore.isMobile)
const isEdit = computed(() => route.name === 'WikiEdit')

onMounted(() => {
  if (!userStore.isAdmin) {
    window.$message.warning('您没有权限访问此页面')
    router.push('/wiki')
    return
  }

  if (isEdit.value) {
    formValue.category = 'method'
    formValue.status = 'published'
    formValue.title = '列席会议监督'
    formValue.summary = '列席会议监督是指兼职纪检干部列席所在组织的相关会议，对会议程序和内容进行监督。'
    formValue.content = '<p>列席会议监督是一种重要的监督方式，主要监督内容包括：</p><ul><li>会议程序是否符合规定</li><li>讨论事项是否合规</li><li>决议是否民主科学</li><li>是否存在违规违纪问题</li></ul>'
  }
})

const formRef = ref(null)
const loading = ref(false)

const formValue = reactive({
  category: null,
  status: 'published',
  title: '',
  summary: '',
  content: ''
})

const formRules = {
  category: { required: true, message: '请选择分类', trigger: 'change' },
  title: { required: true, message: '请输入标题', trigger: 'blur' },
  content: { required: true, message: '请输入详细内容', trigger: 'blur' }
}

const categoryOptions = [
  { label: '工作职责', value: 'duty' },
  { label: '监督方式', value: 'method' },
  { label: '制度规范', value: 'regulation' },
  { label: '常见问题', value: 'faq' }
]

const statusOptions = [
  { label: '已发布', value: 'published' },
  { label: '草稿', value: 'draft' }
]

const handleBack = () => {
  router.back()
}

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
    loading.value = true
    setTimeout(() => {
      window.$message.success(isEdit.value ? '更新成功' : '创建成功')
      router.push('/wiki')
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}
</script>
