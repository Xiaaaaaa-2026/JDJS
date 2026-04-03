<template>
  <el-card class="record-list">
    <template #header>
      <div class="relative flex items-center">
        <el-button @click="handleCreate" class="mobile-create-btn">
          新建
        </el-button>
        <span class="header-title">纪实</span>
        <div style="width: 60px"></div> <!-- 占位元素保持平衡 -->
      </div>
    </template>
    
    <!-- 顶部操作栏 -->
    <div class="list-header">
      <div class="search-toolbar">
        <el-input v-if="!isMobile"
          v-model="searchParams.keyword"
          placeholder="搜索主题或内容"
          clearable
          style="width: 200px"
          @input="handleRealTimeSearch"
        >
          <template #prefix>
            <el-icon><search /></el-icon>
          </template>
        </el-input>
        
        <el-date-picker v-if="!isMobile"
          v-model="searchParams.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 240px"
          @change="handleRealTimeSearch"
        />
        <el-button v-if="!isMobile" @click="handleReset">重置</el-button>

        <el-button v-if="isMobile" @click="showMobileFilter = !showMobileFilter">              
          全部纪实
          <el-icon><CaretBottom /></el-icon>
        </el-button>

        <el-button v-if="isMobile" @click="showMobileSearch = !showMobileSearch">
          <el-icon><search /></el-icon>
          查找纪实
        </el-button>
      </div>
  
      <div class="count-tag">
        <el-tag type="primary" size="small">
          共 {{ filteredData.length }} 条
        </el-tag>
      </div>

      <!-- 移动端查询页面 - 全屏覆盖对话框 -->
      <div v-if="isMobile && showMobileSearch" class="mobile-search-full-dialog">
        <div class="search-full-content">
          <div class="search-full-header">       
            <div class="search-full-input-section">
              <el-input
                v-model="searchParams.keyword"
                placeholder="查找"
                clearable
                @input="handleRealTimeSearch"
              >
                <template #prefix>
                  <el-icon><search /></el-icon>
                </template>
              </el-input>
            </div>

            <div class="close-section">
              <el-button link @click="handleMobileSearchCancel" class="close-full-btn">              
                取消
              </el-button>
            </div>
          </div>


          <!-- 实时搜索结果 -->
          <div class="search-full-results-section" v-if="searchParams.keyword">
            <div class="results-full-count">
              找到 {{ filteredData.length }} 条结果
            </div>
            
            <div class="search-full-results-list">
              <div
                v-for="item in filteredData"
                :key="item.id"
                class="search-full-result-item"
                @click="handleView(item)"
              >
                <div class="mobile-grid-layout">
                  <!-- 第一列：监督方式（占1列2行） -->
                  <div class="method-column">
                    <el-tag size="small" :type="getMethodTagType(item.method)" class="method-tag">
                      {{ formatMethod(item.method) }}
                    </el-tag>
                  </div>
                  
                  <!-- 第二列：主题和时间 -->
                  <div class="theme-time-column">
                    <div class="theme-row">{{ item.theme }}</div>
                    <div class="time-row">{{ item.datetime }}</div>
                  </div>
                  
                  <!-- 第三列：纪检干部姓名和机构 -->
                  <div class="name-org-column">
                    <div class="name-row">{{ item.userId === 1 ? '张三' : '李四' }}</div>
                    <div class="org-row">{{ item.organization }}</div>
                  </div>
                </div>
              </div>
              
              <el-empty v-if="filteredData.length === 0" description="未找到相关记录" />
            </div>
          </div>
          
          <!-- 默认提示 -->
          <div class="search-full-default" v-else>
            <div class="default-content">
              <el-icon class="search-icon"><search /></el-icon>
              <p class="default-text">查找纪实</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 移动端筛选面板 -->
      <div v-if="isMobile && showMobileFilter" class="mobile-filter-bottom-dialog">
        <div class="dialog-overlay" @click="showMobileFilter = false"></div>
        <div class="dialog-content">
          <div class="dialog-header">
            <span class="dialog-title">选择筛选项</span>
          </div>
          
          <div class="dialog-body">
            <div class="filter-section">
              <div class="filter-label gray-label">监督方式</div>
              <div class="filter-options">
                <el-button 
                  :type="mobileMethodFilter === '' ? 'primary' : 'default'"
                  @click="handleMobileMethodFilter('')"
                >
                  全部
                </el-button>
                <el-button 
                  v-for="option in methodOptions" 
                  :key="option.value"
                  :type="mobileMethodFilter === option.value ? 'primary' : 'default'"
                  @click="handleMobileMethodFilter(option.value)"
                >
                  {{ option.label }}
                </el-button>
              </div>
            </div>
            
            <div class="filter-section">
              <div class="filter-label gray-label">组织机构</div>
              <div class="filter-options">
                <el-button 
                  :type="mobileOrganizationFilter === '' ? 'primary' : 'default'"
                  @click="handleMobileOrganizationFilter('')"
                >
                  全部
                </el-button>
                <el-button 
                  v-for="option in organizationOptions" 
                  :key="option.value"
                  :type="mobileOrganizationFilter === option.value ? 'primary' : 'default'"
                  @click="handleMobileOrganizationFilter(option.value)"
                >
                  {{ option.label }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 移动端列表布局 -->
    <div v-if="isMobile" class="mobile-list-container">
      <div
        v-for="item in filteredData"
        :key="item.id"
        class="mobile-item"
        @click="handleView(item)"
      >
        <div class="mobile-grid-layout">
          <!-- 第一列：监督方式（占1列2行） -->
          <div class="method-column">
            <el-tag size="small" :type="getMethodTagType(item.method)" class="method-tag">
              {{ formatMethod(item.method) }}
            </el-tag>
          </div>
          
          <!-- 第二列：主题和时间 -->
          <div class="theme-time-column">
            <div class="theme-row">{{ item.theme }}</div>
            <div class="time-row">{{ item.datetime }}</div>
          </div>
          
          <!-- 第三列：纪检干部姓名和机构 -->
          <div class="name-org-column">
            <div class="name-row">{{ item.userId === 1 ? '张三' : '李四' }}</div>
            <div class="org-row">{{ item.organization }}</div>
          </div>
        </div>
      </div>
      <el-empty v-if="filteredData.length === 0" description="暂无数据" />
    </div>

    <!-- PC端表格布局 -->
    <div v-else class="table-container">
      <el-table 
        ref="tableRef"
        :data="filteredData" 
        empty-text="暂无数据" 
        class="simple-table"
        :scrollbar-always-on="true"
        max-height="calc(100vh - 200px)"
        style="width: 100%"
        @filter-change="handleFilterChange"
      >
        <el-table-column type="index" label="" fixed="left" width="60" align="center" />
        <el-table-column 
          prop="method" 
          label="监督方式" 
          fixed="left" 
          width="120"
          :filters="methodFilters"
          :filter-method="filterMethod"
          filter-placement="bottom-end"
          column-key="method"
        >
          <template #default="{ row }">
            <el-tag size="small" :type="getMethodTagType(row.method)">
              {{ row.method }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="theme" label="主题" fixed="left" min-width="200" show-overflow-tooltip />
        <el-table-column prop="datetime" label="时间" width="160" />
        <el-table-column prop="location" label="地点" width="120" />
        <el-table-column 
          prop="organization" 
          label="组织机构" 
          width="150"
          :filters="organizationFilters"
          :filter-method="filterOrganization"
          filter-placement="bottom-end"
          column-key="organization"
        />
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="canEdit(row)" link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button v-if="canDelete(row)" link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Plus, Search, CaretBottom, ArrowLeft, Close } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)
const tableRef = ref(null)
const showMobileSearch = ref(false)
const showMobileFilter = ref(false)

// 搜索参数
const searchParams = reactive({
  keyword: '',
  dateRange: []
})

// 表格筛选参数
const tableFilters = reactive({
  method: '',
  organization: ''
})

// 移动端筛选参数
const mobileMethodFilter = ref('')
const mobileOrganizationFilter = ref('')

// 筛选选项
const methodOptions = [
  { label: '会议监督', value: '会议监督' },
  { label: '访谈交流', value: '访谈交流' },
  { label: '监督检查', value: '监督检查' },
  { label: '提出建议', value: '提出建议' },
  { label: '提醒谈话', value: '提醒谈话' },
  { label: '宣传教育', value: '宣传教育' },
  { label: '移交线索', value: '移交线索' },
  { label: '请示报告', value: '请示报告' }
]

const organizationOptions = [
  { label: '第一党支部', value: '第一党支部' },
  { label: '第二党支部', value: '第二党支部' },
  { label: '第三党支部', value: '第三党支部' },
  { label: '纪委机关', value: '纪委机关' },
  { label: '党委办公室', value: '党委办公室' },
  { label: '人力资源部', value: '人力资源部' },
  { label: '财务部', value: '财务部' },
  { label: '综合管理部', value: '综合管理部' }
]

// 表格筛选器配置
const methodFilters = methodOptions.map(option => ({
  text: option.label,
  value: option.value
}))

const organizationFilters = organizationOptions.map(option => ({
  text: option.label,
  value: option.value
}))

// 模拟数据（包含内容字段）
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

// 筛选后的数据
const filteredData = computed(() => {
  let result = allMockData
  
  // 关键词搜索（主题或内容）
  if (searchParams.keyword) {
    const keyword = searchParams.keyword.toLowerCase()
    result = result.filter(item => 
      item.theme.toLowerCase().includes(keyword) || 
      item.content.toLowerCase().includes(keyword)
    )
  }
  
  // 监督方式筛选（PC端表格列筛选或移动端筛选）
  const methodFilter = isMobile.value ? mobileMethodFilter.value : tableFilters.method
  if (methodFilter) {
    result = result.filter(item => item.method === methodFilter)
  }
  
  // 组织机构筛选（PC端表格列筛选或移动端筛选）
  const organizationFilter = isMobile.value ? mobileOrganizationFilter.value : tableFilters.organization
  if (organizationFilter) {
    result = result.filter(item => item.organization === organizationFilter)
  }
  
  // 时间范围筛选
  if (searchParams.dateRange && searchParams.dateRange.length === 2) {
    const [startDate, endDate] = searchParams.dateRange
    result = result.filter(item => {
      const itemDate = new Date(item.datetime)
      return itemDate >= new Date(startDate) && itemDate <= new Date(endDate)
    })
  }
  
  return result
})

const canEdit = (row) => {
  return userStore.isAdmin || row.userId === userStore.userInfo.id
}

const canDelete = (row) => {
  return userStore.isAdmin || row.userId === userStore.userInfo.id
}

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

const formatMethod = (method) => {
  if (!method) return ''
  if (method.length === 4) {
    return method.slice(0, 2) + '\n' + method.slice(2)
  }
  return method
}

// 实时搜索处理
const handleRealTimeSearch = () => {
  // 搜索逻辑已在computed中实现，这里可以添加搜索提示或动画
}

// 表格筛选变化处理
const handleFilterChange = (filters) => {
  tableFilters.method = filters.method ? filters.method[0] : ''
  tableFilters.organization = filters.organization ? filters.organization[0] : ''
}

// 监督方式筛选方法
const filterMethod = (value, row) => {
  return row.method === value
}

// 组织机构筛选方法
const filterOrganization = (value, row) => {
  return row.organization === value
}

// 重置搜索
const handleReset = () => {
  searchParams.keyword = ''
  searchParams.dateRange = []
  tableFilters.method = ''
  tableFilters.organization = ''
  mobileMethodFilter.value = ''
  mobileOrganizationFilter.value = ''
  
  // 清空表格筛选
  if (tableRef.value) {
    tableRef.value.clearFilter()
  }
  
  // 关闭移动端面板
  showMobileSearch.value = false
  showMobileFilter.value = false
}

// 移动端筛选重置
const handleResetFilter = () => {
  mobileMethodFilter.value = ''
  mobileOrganizationFilter.value = ''
}

// 移动端监督方式筛选
const handleMobileMethodFilter = (value) => {
  mobileMethodFilter.value = mobileMethodFilter.value === value ? '' : value
}

// 移动端组织机构筛选
const handleMobileOrganizationFilter = (value) => {
  mobileOrganizationFilter.value = mobileOrganizationFilter.value === value ? '' : value
}

// 移动端搜索取消
const handleMobileSearchCancel = () => {
  searchParams.keyword = ''
  showMobileSearch.value = false
}

// 移动端筛选取消
const handleMobileFilterCancel = () => {
  mobileMethodFilter.value = ''
  mobileOrganizationFilter.value = ''
  showMobileFilter.value = false
}

const handleCreate = () => {
  router.push('/record/create')
}

const handleView = (row) => {
  router.push(`/record/view/${row.id}`)
}

const handleEdit = (row) => {
  router.push(`/record/edit/${row.id}`)
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除纪实"${row.theme}"吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    const index = allMockData.findIndex(item => item.id === row.id)
    if (index !== -1) {
      allMockData.splice(index, 1)
    }
    ElMessage.success('删除成功')
  })
}
</script>

<style scoped>
.el-card {
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 防止页面整体滚动 */
}

.mobile-create-btn {
  font-size: 15px;
  font-weight: 500;
  background-color: transparent !important;
  border:none;
  color: #0FBB61;
  padding: 0;
  width: 32px;
  z-index: 10;
  position: relative;
}

.header-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  text-align: center;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}



/* 顶部操作栏 */
.list-header {
  padding-bottom: 12px;
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 移动端搜索和筛选按钮 */
.mobile-search-filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.mobile-search-filter-btn {
  display: flex;
  align-items: center;
  gap: 8px;
}




/* 移动端查询页面 - 全屏覆盖对话框 */
.mobile-search-full-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 59px;
  z-index: 2000;
  background: white;
}

.search-full-content {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #EFEFEF;
}

.search-full-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px;
  gap: 8px;
}

.close-full-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #666;
}

.search-full-title {
  font-weight: 500;
  font-size: 16px;
  color: #333;
}


.search-full-input-section {
  padding: 16px 0;
  width: 100%;
}

.search-full-results-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #FFFFFF;
}

.results-full-count {
  padding: 12px 16px;
  font-size: 14px;
  color: #666;
  background: #FFFFFF;
}

.search-full-results-list {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.search-full-results-list::-webkit-scrollbar {
  display: none;
}

.search-full-result-item {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.search-full-result-item:hover {
  background-color: #f8f9fa;
}

.search-full-default {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.default-content {
  text-align: center;
  color: #999;
}

.search-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #ccc;
}

.default-text {
  font-size: 14px;
  margin: 0;
}

/* 移动端筛选面板 - 底部对话框 */
.mobile-filter-bottom-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.dialog-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
}

.dialog-content {
  background: white;
  border-radius: 16px 16px 0 0;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 1;
}

.dialog-header {
  padding: 20px 16px 16px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
}

.dialog-title {
  font-weight: 500;
  font-size: 16px;
  color: #333;
}

.dialog-body {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  max-height: 400px;
}

.dialog-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.cancel-btn {
  flex: 1;
}

.confirm-btn {
  flex: 1;
}

.filter-section {
  margin-bottom: 12px;
}

.filter-label {
  font-weight: 500;
  font-size: 12px;
  margin-bottom: 12px;
  color: #6C6C6C;
}

.filter-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.filter-options .el-button {
  width: 100%;
  margin: 0;
  justify-content: center;
  font-size: 12px;
  color: #1A1A1A;
  background-color: #F7F7F7;
  border: none;
}

.filter-options .el-button--primary {
  width: 100%;
  margin: 0;
  justify-content: center;
  font-size: 12px;
  color: #0FBB61;
  background-color: #E5F9EE;
  border: none;
}

/* 移动端列表容器 */




/* 表格容器 */
.table-container {
  flex: 1;
  padding: 0;
  border:1px solid #e0e0e0;
  border-radius: 6px;
}

.simple-table {
  border: none;
  border-radius: 6px;
}

.method-tag {
  white-space: pre-line;
  text-align: center;
  line-height: 1.4;
}

/* 移动端样式 */
@media (max-width: 768px) {
  .el-card {
    margin: 0;
  }

  .list-header {
    padding-top: 12px;
    background-color: #EFEFEF;
  }
  
  .search-toolbar .el-button {
    font-size: 12px;
    padding:4px 8px;
    border-radius: 16px;
    background-color:#E3E3E3;
    border:none;
    margin: 0;
  }
  
  .mobile-list-container {
    flex: 1;
    overflow-y: auto;
    padding: 0;
    height: calc(100vh - 159px); /* 固定高度，减去头部和底部空间，确保底部不被遮挡 */
    -webkit-overflow-scrolling: touch; /* 启用iOS惯性滚动 */
    scrollbar-width: none; /* Firefox隐藏滚动条 */
    -ms-overflow-style: none; /* IE/Edge隐藏滚动条 */
  }
    
  .mobile-item {
    padding: 12px 12px;
    border-bottom: 1px solid #f0f0f0;
    transition: background-color 0.2s;
  }

  .mobile-grid-layout {
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-rows: auto auto;
    gap: 4px;
    align-items: start;
  }
    
  .method-column {
    grid-column: 1;
    grid-row: 1 / span 2;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-right: 4px;
    min-height: 40px;
  }

  .theme-time-column {
    grid-column: 2;
    grid-row: 1 / span 2;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .name-org-column {
    grid-column: 3;
    grid-row: 1 / span 2;
    display: flex;
    flex-direction: column;
    gap: 4px;
    text-align: right;
    padding-left: 4px;
  }

  .theme-row {
    font-weight: 500;
    color: #1A1A1A;
    font-size: 14px;
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
  }

  .time-row {
    color: #6C6C6C;
    font-size: 12px;
  }

  .name-row {
    color: #1A1A1A;
    font-size: 14px;
    font-weight: 500;
  }

  .org-row {
    color: #6C6C6C;
    font-size: 12px;
  }

  .method-tag {
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    text-align: center;
    word-break: break-all;
    line-height: 1.2;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: normal;
    border-radius: 8px;
  }
}

</style>