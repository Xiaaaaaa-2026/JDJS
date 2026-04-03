<template>
  <div class="record-view">
    <el-card class="record-view-card shadow-sm">
      <!-- 页面头部 -->
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-medium">纪实详情</span>
          <div class="flex gap-2">
            <el-button @click="handleBack" size="small">返回</el-button>
            <el-button v-if="canEdit" type="primary" @click="handleEdit" size="small">编辑</el-button>
          </div>
        </div>
      </template>

      <!-- 详情内容 -->
      <div class="view-container">
        <el-descriptions :column="isMobile ? 1 : 2" border>
          <el-descriptions-item label="组织机构">
            {{ recordData.organizationText || recordData.organization }}
          </el-descriptions-item>
          
          <el-descriptions-item label="监督方式">
            <el-tag :type="getMethodTagType(recordData.method)" size="small">
              {{ recordData.method }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="监督时间">
            {{ recordData.datetime }}
          </el-descriptions-item>
          
          <el-descriptions-item label="监督地点">
            {{ recordData.location }}
          </el-descriptions-item>
          
          <el-descriptions-item :span="isMobile ? 1 : 2" label="监督主题">
            <span class="font-medium text-gray-900">{{ recordData.theme }}</span>
          </el-descriptions-item>
          
          <el-descriptions-item :span="isMobile ? 1 : 2" label="具体内容">
            <div class="content-box">
              <p class="whitespace-pre-wrap text-gray-700">{{ recordData.content }}</p>
            </div>
          </el-descriptions-item>
          
          <el-descriptions-item v-if="recordData.attachments && recordData.attachments.length > 0" :span="isMobile ? 1 : 2" label="附件">
            <div class="attachments">
              <div v-for="file in recordData.attachments" :key="file.name" class="attachment-item">
                <el-icon><document /></el-icon>
                <span class="file-name">{{ file.name }}</span>
                <el-button link type="primary" size="small">下载</el-button>
              </div>
            </div>
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 创建信息 -->
        <div class="create-info">
          <el-divider />
          <div class="flex justify-between items-center text-sm text-gray-500">
            <span>创建人：{{ recordData.creator || '系统用户' }}</span>
            <span>创建时间：{{ recordData.createdAt || recordData.datetime }}</span>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { Document } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const userStore = useUserStore()

const isMobile = computed(() => appStore.isMobile)
const recordId = route.params.id

// 模拟数据
const allMockData = [
  { id: 1, userId: 1, theme: '党支部三会一课监督', method: '会议监督', datetime: '2024-03-20 14:00', location: '党委会议室', organization: '第一党支部', content: '监督党支部三会一课制度执行情况，确保组织生活规范有序' },
  { id: 2, userId: 1, theme: '工程项目招标监督', method: '监督检查', datetime: '2024-03-19 09:00', location: '招投标中心', organization: '第二党支部', content: '对工程项目招标过程进行监督检查，确保公平公正' },
  { id: 3, userId: 2, theme: '部门经费使用检查', method: '监督检查', datetime: '2024-03-18 15:00', location: '财务部', organization: '第一党支部', content: '检查部门经费使用情况，确保合规合理' },
  { id: 4, userId: 1, theme: '中层干部任前廉政谈话', method: '提醒谈话', datetime: '2024-03-17 10:00', location: '纪委办公室', organization: '纪委机关', content: '对新任中层干部进行任前廉政谈话，筑牢思想防线' },
  { id: 5, userId: 2, theme: '重点项目进度调研', method: '访谈交流', datetime: '2024-03-16 14:00', location: '项目现场', organization: '第三党支部', content: '调研重点项目进展情况，协调解决存在问题' },
  { id: 6, userId: 1, theme: '物资采购招标监督', method: '监督检查', datetime: '2024-03-15 09:30', location: '采购中心', organization: '第二党支部', content: '监督物资采购招标过程，防止违规操作' },
  { id: 7, userId: 2, theme: '新员工入职廉政谈话', method: '提醒谈话', datetime: '2024-03-14 10:30', location: '人力资源部', organization: '第三党支部', content: '对新入职员工进行廉政教育，树立廉洁意识' },
  { id: 8, userId: 1, theme: '季度财务审计检查', method: '监督检查', datetime: '2024-03-13 14:30', location: '财务部', organization: '纪委机关', content: '开展季度财务审计检查，确保财务规范' },
  { id: 9, userId: 2, theme: '支部党员大会监督', method: '会议监督', datetime: '2024-03-12 15:00', location: '党员活动室', organization: '第一党支部', content: '监督支部党员大会召开情况，确保程序规范' },
  { id: 10, userId: 1, theme: '业务招待费抽查', method: '监督检查', datetime: '2024-03-11 10:00', location: '综合管理部', organization: '第二党支部', content: '抽查业务招待费使用情况，防止铺张浪费' }
]

const recordData = ref({})
const canEdit = computed(() => {
  return userStore.isAdmin || recordData.value.userId === userStore.userInfo.id
})

const getMethodTagType = (method) => {
  const typeMap = {
    '会议监督': 'primary',
    '访谈交流': 'primary',
    '监督检查': 'success',
    '提出建议': 'success',
    '提醒谈话': 'warning',
    '宣传教育': 'success',
    '移交线索': 'danger',
    '请示报告': 'info'
  }
  return typeMap[method] || 'info'
}

onMounted(() => {
  // 根据ID获取数据
  const record = allMockData.find(item => item.id === parseInt(recordId))
  if (record) {
    recordData.value = record
  } else {
    // 如果找不到数据，返回列表页
    router.push('/record')
  }
})

const handleBack = () => {
  router.push('/record')
}

const handleEdit = () => {
  router.push(`/record/edit/${recordId}`)
}
</script>

<style scoped>
.record-view {
  height: 100%;
}

.record-view-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.view-container {
  flex: 1;
  overflow-y: auto;
}

.content-box {
  background: #f8f9fa;
  border-radius: 4px;
  padding: 16px;
  margin: 8px 0;
}

.attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.file-name {
  flex: 1;
  color: #666;
}

.create-info {
  margin-top: 24px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .record-view-card {
    margin: 0;
    border-radius: 0;
  }
  
  .content-box {
    padding: 12px;
  }
}
</style>