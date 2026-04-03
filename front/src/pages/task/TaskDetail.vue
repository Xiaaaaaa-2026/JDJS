<template>
  <div class="task-detail">
    <n-card :bordered="false" class="shadow-sm">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="text-lg font-medium">任务详情</span>
          <n-button @click="handleBack">返回</n-button>
        </div>
      </template>

      <n-tabs type="line">
        <n-tab name="basic" title="任务信息"></n-tab>
        <n-tab name="feedback" title="反馈意见"></n-tab>
        <n-tab name="history" title="处理历史"></n-tab>
      </n-tabs>

      <div class="mt-4">
        <n-descriptions :column="2" label-placement="left" bordered>
          <n-descriptions-item label="任务类型">
            <n-tag size="small">{{ taskData.type }}</n-tag>
          </n-descriptions-item>
          <n-descriptions-item label="任务状态">
            <n-tag :type="getStatusType(taskData.status)" size="small">
              {{ getStatusText(taskData.status) }}
            </n-tag>
          </n-descriptions-item>
          <n-descriptions-item label="任务主题" :span="2">{{ taskData.subject }}</n-descriptions-item>
          <n-descriptions-item label="申请人">{{ taskData.applicant }}</n-descriptions-item>
          <n-descriptions-item label="申请时间">{{ taskData.createdAt }}</n-descriptions-item>
          <n-descriptions-item label="涉及人员">{{ taskData.subjectPerson }}</n-descriptions-item>
          <n-descriptions-item label="所属组织">{{ taskData.organization }}</n-descriptions-item>
          <n-descriptions-item label="优先级">
            <n-tag :type="getPriorityType(taskData.priority)" size="small">
              {{ getPriorityText(taskData.priority) }}
            </n-tag>
          </n-descriptions-item>
          <n-descriptions-item label="截止时间">{{ taskData.deadline }}</n-descriptions-item>
        </n-descriptions>

        <n-card title="任务内容" class="mt-4" :bordered="false">
          <n-input
            v-model:value="taskData.content"
            type="textarea"
            :rows="4"
            :readonly="isReadonly"
          />
        </n-card>

        <n-card v-if="taskData.status !== 'pending'" title="我的反馈" class="mt-4" :bordered="false">
          <n-input
            v-model:value="feedbackContent"
            type="textarea"
            :rows="4"
            :placeholder="isReadonly ? '' : '请输入反馈意见'"
            :readonly="isReadonly"
          />
          <div v-if="!isReadonly" class="mt-4 flex justify-end">
            <n-button type="primary" @click="handleSubmitFeedback" :loading="loading">
              提交反馈
            </n-button>
          </div>
        </n-card>

        <n-card title="处理历史" class="mt-4" :bordered="false">
          <n-timeline>
            <n-timeline-item v-for="(item, index) in historyList" :key="index" :type="item.type">
              <template #header>
                <span class="font-medium">{{ item.title }}</span>
              </template>
              <p class="text-gray-500 text-sm">{{ item.content }}</p>
              <p class="text-gray-400 text-xs mt-1">{{ item.time }}</p>
            </n-timeline-item>
          </n-timeline>
        </n-card>
      </div>
    </n-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loading = ref(false)
const feedbackContent = ref('')

const taskData = reactive({
  id: null,
  type: '党风廉政意见',
  status: 'pending',
  subject: '',
  applicant: '',
  createdAt: '',
  subjectPerson: '',
  organization: '',
  priority: 'medium',
  deadline: '',
  content: ''
})

const historyList = ref([
  { type: 'success', title: '任务创建', content: '党委组织部提交了党风廉政意见征求', time: '2024-03-20 10:00' },
  { type: 'info', title: '任务分发', content: '任务已分发至第一党支部纪检委员', time: '2024-03-20 10:05' }
])

const isReadonly = computed(() => taskData.status === 'completed')

const getStatusType = (status) => {
  const map = { pending: 'warning', processing: 'info', completed: 'success' }
  return map[status] || 'default'
}

const getStatusText = (status) => {
  const map = { pending: '待处理', processing: '处理中', completed: '已完成' }
  return map[status] || status
}

const getPriorityType = (priority) => {
  const map = { high: 'error', medium: 'warning', low: 'info' }
  return map[priority] || 'default'
}

const getPriorityText = (priority) => {
  const map = { high: '高', medium: '中', low: '低' }
  return map[priority] || priority
}

const handleBack = () => {
  router.back()
}

const handleSubmitFeedback = () => {
  if (!feedbackContent.value.trim()) {
    window.$message.warning('请输入反馈意见')
    return
  }

  loading.value = true
  setTimeout(() => {
    window.$message.success('反馈提交成功')
    taskData.status = 'completed'
    historyList.value.push({
      type: 'success',
      title: '反馈提交',
      content: feedbackContent.value,
      time: new Date().toLocaleString()
    })
    loading.value = false
  }, 500)
}

onMounted(() => {
  const id = route.params.id
  taskData.id = id
  taskData.subject = '关于李明同志的党风廉政意见征求'
  taskData.applicant = '党委组织部'
  taskData.createdAt = '2024-03-20 10:00'
  taskData.subjectPerson = '李明'
  taskData.organization = '第一党支部'
  taskData.priority = 'high'
  taskData.deadline = '2024-03-25'
  taskData.content = '党委组织部来函征求李明同志的党风廉政意见。李明同志，男，1975年出生，现任项目管理部经理，拟提拔为副总经理。请纪委出具党风廉政意见。'
})
</script>
