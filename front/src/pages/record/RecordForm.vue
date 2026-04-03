<template>  
  <el-card class="record-form" :class="{ 'mobile-record-form': isMobile }">
    <template #header>
      <!-- 移动端头部 -->
      <div class="relative flex items-center">
        <el-button link @click="handleBack" class="mobile-back-btn back-btn">
          <el-icon><arrow-left /></el-icon>
        </el-button>
        <span class="header-title">{{ isEdit ? '编辑纪实' : '新建纪实' }}</span>
          <el-button @click="handleSubmit" :loading="loading" class="submit-btn">
            保存
          </el-button>
        <div style="width: 60px"></div>
      </div>      
    </template>

    <el-form 
      :model="formValue" 
      :rules="formRules" 
      ref="formRef" 
      :label-position="isMobile ? 'top' : 'left'"
    >
      <!-- 统一网格布局 -->
      <div class="form-grid-layout">
        <el-form-item label="组织机构" prop="organizationText">
          <el-input v-model="formValue.organizationText" placeholder="请输入组织机构" />
        </el-form-item>
        
        <el-form-item label="监督方式" prop="method">
          <el-select v-model="formValue.method" placeholder="请选择监督方式">
            <el-option label="会议监督" value="会议监督" />
            <el-option label="访谈交流" value="访谈交流" />
            <el-option label="监督检查" value="监督检查" />
            <el-option label="提出建议" value="提出建议" />
            <el-option label="提醒谈话" value="提醒谈话" />
            <el-option label="宣传教育" value="宣传教育" />
            <el-option label="移交线索" value="移交线索" />
            <el-option label="请示报告" value="请示报告" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="监督时间" prop="datetime">
          <el-date-picker
            v-model="formValue.datetime"
            type="datetime"
            placeholder="请选择监督时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        
        <el-form-item label="监督地点" prop="location">
          <el-input v-model="formValue.location" placeholder="请输入监督地点" />
        </el-form-item>
      </div>
      
      <!-- 通用字段布局 -->
      <div class="general-form-layout">
        <el-form-item label="监督主题" prop="theme">
          <el-input v-model="formValue.theme" placeholder="请输入监督主题" :size="isMobile ? 'large' : 'default'" />
        </el-form-item>

        <el-form-item label="具体内容" prop="content">
          <el-input v-model="formValue.content" type="textarea" placeholder="请输入监督具体内容" :rows="isMobile ? 6 : 4" />
        </el-form-item>

        <el-form-item label="">
          <el-upload
            v-model:file-list="formValue.attachments"
            action="/api/upload"
            multiple
            :limit="2"
            :on-exceed="handleExceed"
            :before-upload="beforeUpload"
            :on-success="handleUploadSuccess"
            :on-remove="handleRemove"
            :on-error="handleUploadError"
            :list-type="'text'"
          >
            <el-button class="upload-btn">
              <el-icon><upload /></el-icon>
              上传附件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                最多可上传3个文件，单个文件不超过5MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-alert
            :title="isEdit ? '正在编辑当前纪实' : '请填写完整的监督信息'"
            type="info"
            :closable="false"
            show-icon
          />
        </el-form-item>
      </div>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'
import { ElMessage } from 'element-plus'
import { Upload, ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const appStore = useAppStore()

const isEdit = computed(() => route.name === 'RecordEdit')
const isMobile = computed(() => appStore.isMobile)

const formRef = ref(null)
const loading = ref(false)

const formValue = reactive({
  organizationText: '',
  method: '',
  datetime: '',
  location: '',
  theme: '',
  content: '',
  attachments: []
})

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

onMounted(() => {
  if (isEdit.value) {
    const recordId = route.params.id
    const record = allMockData.find(item => item.id === parseInt(recordId))
    
    if (record) {
      // 检查权限：只有本人或管理员可以编辑
      if (!userStore.isAdmin && record.userId !== userStore.userInfo.id) {
        ElMessage.warning('您没有权限编辑此纪实')
        router.push('/record')
        return
      }
      
      // 填充表单数据
      Object.assign(formValue, {
        organizationText: record.organization,
        method: record.method,
        datetime: record.datetime,
        location: record.location,
        theme: record.theme,
        content: record.content
      })
    } else {
      ElMessage.error('找不到指定的纪实')
      router.push('/record')
    }
  }
})

const formRules = {
  organizationText: [
    { required: true, message: '请输入组织机构', trigger: 'blur' }
  ],
  method: [
    { required: true, message: '请选择监督方式', trigger: 'change' }
  ],
  datetime: [
    { required: true, message: '请选择监督时间', trigger: 'change' }
  ],
  location: [
    { required: true, message: '请输入监督地点', trigger: 'blur' }
  ],
  theme: [
    { required: true, message: '请输入监督主题', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入具体内容', trigger: 'blur' }
  ]
}

// 文件上传相关方法
const handleExceed = () => {
  ElMessage.warning('最多只能上传 3 个文件')
}

const beforeUpload = (file) => {
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('文件大小不能超过 5MB!')
    return false
  }
  return true
}

const handleUploadSuccess = (response, file) => {
  ElMessage.success(`${file.name} 上传成功`)
}

const handleRemove = (file) => {
  ElMessage.info(`${file.name} 已移除`)
}

const handleUploadError = (error, file) => {
  ElMessage.error(`${file.name} 上传失败`)
}

const handleBack = () => {
  router.back()
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    const valid = await formRef.value.validate()
    if (!valid) return
    
    loading.value = true
    
    // 模拟保存操作
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(isEdit.value ? '纪实编辑成功' : '纪实创建成功')
    
    setTimeout(() => {
      router.back()
    }, 500)
  } catch (error) {
    ElMessage.error('表单验证失败，请检查输入内容')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.el-card {
  max-width: 800px;
  margin: 12px;
  border-radius: 8px;
}

.back-btn {
  font-size: 15px;
  font-weight: 500;
  background-color: transparent !important;
  border:none;
  color: #666;
  padding: 0;
  width: 32px;
  z-index: 10;
  position: relative;
}

.header-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.submit-btn {
  font-size: 15px;
  font-weight: 500;
  background-color: transparent !important;
  border:none;
  color: #0FBB61;
  padding: 0;
  width: 32px;
  z-index: 10;
  position: absolute;
  right: 0;
}

.upload-btn {
  background-color: #0FBB61;
  color: #fff;
  border: none;
  border-radius: 6px;
}

/* 统一网格布局样式 */
.form-grid-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

/* 移动端样式 */
@media (max-width: 768px) {
  .form-grid-layout {
    grid-template-columns: 1fr;
  }

  .el-form {
    margin: 12px;
  }

  :deep.record-form {
    height: calc(100vh - 56px);
    overflow-y: auto;
    margin: 0;
  }

  .header-title {
    text-align: center;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
  }

  :deep(.el-card__body) {    
    overflow-y: auto;
    margin: 0;
    -webkit-overflow-scrolling: touch; /* 启用iOS惯性滚动 */
    scrollbar-width: none; /* Firefox隐藏滚动条 */
    -ms-overflow-style: none; /* IE/Edge隐藏滚动条 */
  }

  :deep(.el-form-item__label) {
    font-size: 12px !important;
    color: #999;
    margin-bottom: 2px;
  }
}
</style>