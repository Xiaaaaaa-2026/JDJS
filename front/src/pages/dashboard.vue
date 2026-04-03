<template>
  <div class="dashboard">
    <el-row :gutter="16">
      <el-col :xs="24" :sm="12" :md="6">
        <StatCard
          title="纪实总数"
          :value="stats.totalRecords"
          suffix="条"
          :icon="Document"
          color="#1890ff"
          :trend="12"
        />
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <StatCard
          title="本月纪实"
          :value="stats.monthRecords"
          suffix="条"
          :icon="Calendar"
          color="#52c41a"
          :trend="8"
        />
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <StatCard
          title="待办任务"
          :value="stats.pendingTasks"
          suffix="条"
          :icon="List"
          color="#faad14"
        />
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <StatCard
          title="百科条目"
          :value="stats.wikiCount"
          suffix="条"
          :icon="Notebook"
          color="#722ed1"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-4">
      <el-col :xs="24" :sm="24" :md="12">
        <el-card class="shadow-sm">
          <template #header>
            <span class="text-lg font-medium">纪实统计</span>
          </template>
          <div class="chart-container h-64 flex items-center justify-center text-gray-400">
            <el-icon :size="48"><data-analysis /></el-icon>
            <span class="ml-2">图表区域</span>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="24" :md="12">
        <el-card class="shadow-sm">
          <template #header>
            <span class="text-lg font-medium">任务统计</span>
          </template>
          <div class="chart-container h-64 flex items-center justify-center text-gray-400">
            <el-icon :size="48"><data-analysis /></el-icon>
            <span class="ml-2">图表区域</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="mt-4 shadow-sm">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-medium">最近纪实</span>
          <el-button link type="primary" @click="$router.push('/record')">
            查看更多
            <el-icon><arrow-right /></el-icon>
          </el-button>
        </div>
      </template>
      <el-table :data="recentRecords" :border="false">
        <el-table-column prop="theme" label="主题" />
        <el-table-column prop="method" label="监督方式" />
        <el-table-column prop="date" label="时间" />
        <el-table-column prop="location" label="地点" />
      </el-table>
    </el-card>

    <el-card class="mt-4 shadow-sm">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-medium">待办任务</span>
          <el-button link type="primary" @click="$router.push('/task')">
            查看更多
            <el-icon><arrow-right /></el-icon>
          </el-button>
        </div>
      </template>
      <div class="task-list">
        <div v-for="task in pendingTasks" :key="task.id" class="task-item">
          <el-tag :type="getTaskType(task.status)" size="small" class="mr-3">
            {{ getTaskStatusText(task.status) }}
          </el-tag>
          <div class="task-content">
            <div class="task-subject">{{ task.subject }}</div>
            <div class="task-date">{{ task.createdAt }}</div>
          </div>
        </div>
        <el-empty v-if="pendingTasks.length === 0" description="暂无待办任务" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import StatCard from '@/components/StatCard.vue'
import { Document, Calendar, List, Notebook, DataAnalysis, ArrowRight } from '@element-plus/icons-vue'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)

const stats = reactive({
  totalRecords: 0,
  monthRecords: 0,
  pendingTasks: 0,
  wikiCount: 0
})

const recentRecords = ref([])
const pendingTasks = ref([])

const getTaskType = (status) => {
  const map = { pending: 'warning', processing: 'info', completed: 'success' }
  return map[status] || 'default'
}

const getTaskStatusText = (status) => {
  const map = { pending: '待处理', processing: '处理中', completed: '已完成' }
  return map[status] || status
}

onMounted(() => {
  stats.totalRecords = 156
  stats.monthRecords = 23
  stats.pendingTasks = 5
  stats.wikiCount = 12

  recentRecords.value = [
    { id: 1, theme: '党支部三会一课监督', method: '列席会议', date: '2024-03-20', location: '党委会议室' },
    { id: 2, theme: '工程项目招标监督', method: '现场监督', date: '2024-03-19', location: '招投标中心' },
    { id: 3, theme: '部门经费使用检查', method: '查阅资料', date: '2024-03-18', location: '财务部' }
  ]

  pendingTasks.value = [
    { id: 1, subject: '关于李明同志的党风廉政意见', status: 'pending', createdAt: '2024-03-20' },
    { id: 2, subject: '关于王芳同志的党风廉政意见', status: 'pending', createdAt: '2024-03-19' },
    { id: 3, subject: '关于张伟同志的党风廉政意见', status: 'processing', createdAt: '2024-03-18' }
  ]
})
</script>

<style scoped>
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.chart-container {
  background: #fafafa;
  border-radius: 8px;
}

.task-list {
  min-height: 200px;
}

.task-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.task-item:last-child {
  border-bottom: none;
}

.task-content {
  flex: 1;
}

.task-subject {
  font-weight: 500;
  color: #333;
}

.task-date {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
</style>