<template>
  <div class="task-list">
    <el-card class="shadow-sm">
      <template #header>
        <div class="flex items-center justify-end gap-4">
          <el-input v-model="searchKey" placeholder="搜索任务主题" clearable style="width: 150px" />
          <el-date-picker v-model="searchDateRange" type="daterange" clearable placeholder="选择日期范围" style="width: 220px" />
          <el-button @click="handleSearch">查询</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-click="handleTabChange" class="mt-2">
        <el-tab-pane label="待处理" name="pending" />
        <el-tab-pane label="处理中" name="processing" />
        <el-tab-pane label="已完成" name="completed" />
      </el-tabs>

      <el-table :data="tableData" :border="false" :loading="loading" class="mt-4">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="type" label="任务类型" width="100" />
        <el-table-column prop="subject" label="任务主题" show-overflow-tooltip />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)" size="small">
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="120" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="row.status !== 'completed'" link type="primary" size="small" @click="handleProcess(row)">
              {{ row.status === 'pending' ? '受理' : '处理' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="mt-4 flex justify-end">
        <el-pagination v-model:current-page="page" :page-count="totalPages" @current-change="handlePageChange" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const activeTab = ref('pending')
const searchKey = ref('')
const searchDateRange = ref(null)
const page = ref(1)
const totalPages = ref(1)

const tableData = ref([])

const getStatusType = (status) => {
  const map = { pending: 'warning', processing: 'info', completed: 'success' }
  return map[status] || 'default'
}

const getStatusText = (status) => {
  const map = { pending: '待处理', processing: '处理中', completed: '已完成' }
  return map[status] || status
}

const getPriorityType = (priority) => {
  const map = { high: 'danger', medium: 'warning', low: 'info' }
  return map[priority] || 'default'
}

const getPriorityText = (priority) => {
  const map = { high: '高', medium: '中', low: '低' }
  return map[priority] || priority
}

const handleTabChange = (tab) => {
  activeTab.value = tab.paneName
  loadData()
}

const handleSearch = () => {
  page.value = 1
  loadData()
}

const handlePageChange = (p) => {
  page.value = p
  loadData()
}

const handleView = (row) => {
  router.push(`/task/${row.id}`)
}

const handleProcess = (row) => {
  router.push(`/task/${row.id}`)
}

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    const allData = [
      { id: 1, type: '党风廉政意见', subject: '关于李明同志的党风廉政意见征求', applicant: '党委组织部', priority: 'high', status: 'pending', createdAt: '2024-03-20' },
      { id: 2, type: '党风廉政意见', subject: '关于王芳同志的党风廉政意见征求', applicant: '人力资源部', priority: 'medium', status: 'pending', createdAt: '2024-03-19' },
      { id: 3, type: '党风廉政意见', subject: '关于张伟同志的党风廉政意见征求', applicant: '项目管理部', priority: 'high', status: 'processing', createdAt: '2024-03-18' },
      { id: 4, type: '监督检查', subject: '关于工程项目招标专项监督', applicant: '纪委机关', priority: 'medium', status: 'processing', createdAt: '2024-03-17' },
      { id: 5, type: '党风廉政意见', subject: '关于刘洋同志的党风廉政意见征求', applicant: '财务部', priority: 'low', status: 'completed', createdAt: '2024-03-16' }
    ]
    tableData.value = allData.filter(item => item.status === activeTab.value)
    loading.value = false
  }, 500)
}

onMounted(() => {
  loadData()
})
</script>