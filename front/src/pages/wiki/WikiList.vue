<template>
  <el-card class="wiki-list" :class="{ 'mobile-wiki-card': isMobile }">
    <!-- 头部 -->
  <template #header>
    <div class="relative flex items-center">
      <!-- 标题 -->
      <span class="header-title">百科</span>
      <!-- 操作区域 -->
      <el-button v-if="userStore.isAdmin" @click="handleCreate" class="create-btn">
        新建
      </el-button>
    </div>
  </template>

      <!-- 顶部操作栏 -->
      <div class="list-header">
        <div class="header-content">
          <!-- PC端搜索区域 -->
          <div class="search-toolbar pc-search">
            <el-input
              v-model="searchKey"
              placeholder="搜索标题或内容"
              clearable
              @input="handleRealTimeSearch"
            >
              <template #prefix>
                <el-icon><search /></el-icon>
              </template>
            </el-input>
            
            <el-select v-model="searchCategory" placeholder="选择分类" clearable>
              <el-option
                v-for="item in categoryOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            
            <el-button @click="handleReset">重置</el-button>
          </div>
          
          <!-- 移动端搜索和筛选按钮 -->
          <div class="mobile-search-filter">
            <div class="mobile-search-filter-btn">
              <el-button @click="showMobileFilter = !showMobileFilter">              
                全部百科
                <el-icon><caret-bottom /></el-icon>
              </el-button>
              <el-button @click="showMobileSearch = !showMobileSearch">
                <el-icon><search /></el-icon>
                查找百科
              </el-button>
            </div>
            <div class="mobile-count-tag">
              <el-tag type="primary" size="small">
                共 {{ allData.length }} 条
              </el-tag>
            </div>
          </div>
        </div>
        
        <!-- 移动端查询页面 - 全屏覆盖对话框 -->
        <div v-if="isMobile && showMobileSearch" class="mobile-search-full-dialog">
          <div class="search-full-content">
            <div class="search-full-header">       
              <div class="search-full-input-section">
                <el-input
                  v-model="searchKey"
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
            <div class="search-full-results-section" v-if="searchKey">
              <div class="results-full-count">
                找到 {{ displayedData.length }} 条结果
              </div>
              
              <div class="search-full-results-list">
                <div
                  v-for="item in displayedData"
                  :key="item.id"
                  class="search-full-result-item"
                  @click="handleView(item)"
                >
                  <div class="mobile-result-content">
                    <h4 class="result-title">{{ item.title }}</h4>
                    <p class="result-summary">{{ item.summary }}</p>
                    <div class="result-meta">
                      <el-tag :type="getCategoryType(item.category)" size="small">
                        {{ getCategoryText(item.category) }}
                      </el-tag>
                      <span class="result-date">更新于 {{ item.updatedAt }}</span>
                    </div>
                  </div>
                </div>
                
                <el-empty v-if="displayedData.length === 0" description="未找到相关百科" />
              </div>
            </div>
            
            <!-- 默认提示 -->
            <div class="search-full-default" v-else>
              <div class="default-content">
                <el-icon class="search-icon"><search /></el-icon>
                <p class="default-text">输入关键词搜索百科内容</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 移动端筛选面板 -->
        <div v-if="isMobile && showMobileFilter" class="mobile-filter-bottom-dialog">
          <div class="dialog-overlay" @click="showMobileFilter = false"></div>
          <div class="dialog-content">
            <div class="dialog-header">
              <span class="dialog-title">选择分类</span>
            </div>
            
            <div class="dialog-body">
              <div class="filter-section">
                <div class="filter-label gray-label">百科分类</div>
                <div class="filter-options">
                  <el-button 
                    :type="mobileCategoryFilter === '' ? 'primary' : 'default'"
                    @click="handleMobileCategoryFilter('')"
                  >
                    全部
                  </el-button>
                  <el-button 
                    v-for="option in categoryOptions" 
                    :key="option.value"
                    :type="mobileCategoryFilter === option.value ? 'primary' : 'default'"
                    @click="handleMobileCategoryFilter(option.value)"
                  >
                    {{ option.label }}
                  </el-button>
                </div>
              </div>
            </div>
            
            <div class="dialog-footer">
              <el-button @click="handleMobileFilterCancel" size="large" class="cancel-btn">取消</el-button>
              <el-button type="primary" @click="showMobileFilter = false" size="large" class="confirm-btn">确定</el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="wiki-container" :class="{ 'mobile-container': isMobile }">
        <div 
          v-infinite-scroll="loadMore" 
          :infinite-scroll-disabled="loading || noMoreData"
          :infinite-scroll-distance="100"
          class="wiki-grid"
        >
          <div v-for="item in displayedData" :key="item.id" class="wiki-card-wrapper">
            <el-card class="wiki-card cursor-pointer hover:shadow-lg transition-shadow" shadow="hover" @click="handleView(item)">
              <template #header>
                <div class="flex items-center justify-between">
                  <h3 class="text-base font-medium flex-1 truncate">{{ item.title }}</h3>
                  <div class="flex items-center gap-2">
                    <el-tag :type="getCategoryType(item.category)" size="small">
                      {{ getCategoryText(item.category) }}
                    </el-tag>
                    <div v-if="userStore.isAdmin" class="flex gap-2">
                      <el-button link type="primary" size="small" @click.stop="handleEdit(item)">编辑</el-button>
                      <el-button link type="danger" size="small" @click.stop="handleDelete(item)">删除</el-button>
                    </div>
                  </div>
                </div>
              </template>
              <p class="text-gray-500 text-sm line-clamp-3">{{ item.summary }}</p>
              <template #footer>
                <div class="flex items-center justify-between text-xs text-gray-400">
                  <span>更新于 {{ item.updatedAt }}</span>
                  <span>浏览 {{ item.views }}</span>
                </div>
              </template>
            </el-card>
          </div>
        </div>

        <div v-if="loading" class="py-8 text-center">
          <el-icon class="is-loading" size="24">
            <Loading />
          </el-icon>
          <span class="ml-2 text-gray-500">加载中...</span>
        </div>

        <div v-if="noMoreData && displayedData.length > 0" class="py-4 text-center text-gray-400 text-sm">
          没有更多数据了
        </div>

        <div v-if="displayedData.length === 0 && !loading" class="py-12">
          <el-empty description="暂无百科条目" />
        </div>
      </div>
    </el-card>

    <el-dialog v-model="showViewModal" title="百科详情" width="600px">
      <div class="wiki-content">
        <h2 class="text-xl font-bold mb-4">{{ currentWiki.title }}</h2>
        <div class="flex items-center gap-4 mb-4">
          <el-tag :type="getCategoryType(currentWiki.category)" size="small">
            {{ getCategoryText(currentWiki.category) }}
          </el-tag>
          <span class="text-sm text-gray-400">更新于 {{ currentWiki.updatedAt }}</span>
        </div>
        <el-divider />
        <div class="prose max-w-none" v-html="currentWiki.content"></div>
      </div>
      <template #footer>
        <el-button @click="showViewModal = false">关闭</el-button>
      </template>
    </el-dialog>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Loading, ArrowLeft, Search, CaretBottom } from '@element-plus/icons-vue'

const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()
const isMobile = appStore.isMobile

const loading = ref(false)
const showViewModal = ref(false)
const searchKey = ref('')
const searchCategory = ref(null)
const pageSize = 6
const currentPage = ref(1)
const noMoreData = ref(false)
const showMobileSearch = ref(false)
const showMobileFilter = ref(false)
const mobileCategoryFilter = ref('')

const currentWiki = ref({})
const allData = ref([])

const displayedData = computed(() => {
  const startIndex = 0
  const endIndex = currentPage.value * pageSize
  return allData.value.slice(startIndex, endIndex)
})

const categoryOptions = [
  { label: '工作职责', value: 'duty' },
  { label: '监督方式', value: 'method' },
  { label: '制度规范', value: 'regulation' },
  { label: '常见问题', value: 'faq' }
]

const getCategoryType = (category) => {
  const map = { duty: 'info', method: 'success', regulation: 'warning', faq: 'default' }
  return map[category] || 'default'
}

const getCategoryText = (category) => {
  const map = { duty: '工作职责', method: '监督方式', regulation: '制度规范', faq: '常见问题' }
  return map[category] || category
}

const handleSearch = () => {
  currentPage.value = 1
  noMoreData.value = false
  loadData()
}

const loadMore = () => {
  if (loading.value || noMoreData.value) return
  
  loading.value = true
  setTimeout(() => {
    currentPage.value += 1
    
    // 检查是否还有更多数据
    const totalItems = allData.value.length
    const currentEndIndex = currentPage.value * pageSize
    
    if (currentEndIndex >= totalItems) {
      noMoreData.value = true
    }
    
    loading.value = false
  }, 500)
}

const handleCreate = () => {
  router.push('/wiki/create')
}

const handleView = (item) => {
  currentWiki.value = item
  showViewModal.value = true
}

const handleEdit = (item) => {
  router.push(`/wiki/edit/${item.id}`)
}

const handleDelete = (item) => {
  ElMessageBox.confirm(
    `确定要删除百科"${item.title}"吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    allData.value = allData.value.filter(i => i.id !== item.id)
    ElMessage.success('删除成功')
  })
}

const handleBack = () => {
  router.back()
}

// 实时搜索处理
const handleRealTimeSearch = () => {
  loadData()
}

// 重置搜索
const handleReset = () => {
  searchKey.value = ''
  searchCategory.value = null
  mobileCategoryFilter.value = ''
  loadData()
}

// 移动端搜索取消
const handleMobileSearchCancel = () => {
  searchKey.value = ''
  showMobileSearch.value = false
  loadData()
}

// 移动端分类筛选
const handleMobileCategoryFilter = (value) => {
  mobileCategoryFilter.value = mobileCategoryFilter.value === value ? '' : value
  searchCategory.value = mobileCategoryFilter.value
  loadData()
}

// 移动端筛选取消
const handleMobileFilterCancel = () => {
  mobileCategoryFilter.value = ''
  searchCategory.value = null
  showMobileFilter.value = false
  loadData()
}

// 模拟数据源
const mockData = [
  {
    id: 1,
    title: '兼职纪检干部工作职责',
    category: 'duty',
    summary: '本文档规定了兼职纪检干部的工作职责范围，包括监督职责、教育职责、报告职责等。',
    content: '<p>兼职纪检干部是国有企业纪委工作的重要组成部分，主要职责包括：</p><ul><li>监督职责：对所在组织的党员、干部进行监督</li><li>教育职责：开展廉政教育和警示教育</li><li>报告职责：及时报告发现的违规违纪问题</li><li>协助职责：协助纪委开展相关工作</li></ul>',
    updatedAt: '2024-03-15',
    views: 256
  },
  {
    id: 2,
    title: '会议监督',
    category: 'method',
    summary: '参加或列席所在党支部（部门、项目部）的“三会一课”和议事决策会议，重点监督落实“第一议题”制度、落实重大事项集体决策制度、严肃党内政治生活、开展党风廉政建设学习教育和廉洁提醒等有关事项。',
    content: '<p>会议监督是指纪检工作人员参加或列席所在党支部（部门、项目部）的“三会一课”和议事决策会议，重点监督以下事项：</p><ul><li>落实“第一议题”制度情况</li><li>落实重大事项集体决策制度情况</li><li>严肃党内政治生活情况</li><li>开展党风廉政建设学习教育和廉洁提醒情况</li></ul>',
    updatedAt: '2024-03-10',
    views: 189
  },
  {
    id: 3,
    title: '访谈交流',
    category: 'method',
    summary: '定期或不定期主动访谈干部职工，交流思想、学习和工作情况，了解实情，收集形式主义、官僚主义等作风建设问题线索，听取党员干部职工对总院党建、纪检、经营等工作的意见建议。',
    content: '<p>访谈交流是指纪检工作人员定期或不定期主动访谈干部职工，主要工作内容包括：</p><ul><li>交流思想、学习和工作情况，了解实情</li><li>收集形式主义、官僚主义等作风建设问题线索</li><li>听取党员干部职工对总院党建、纪检、经营等工作的意见建议</li></ul>',
    updatedAt: '2024-03-08',
    views: 145
  },
  {
    id: 4,
    title: '监督检查',
    category: 'method',
    summary: '采取日常观察、查阅资料、向有关知情人询问情况等方式，及时发现党员干部职工不当言行和违规违纪苗头性倾向性问题，关注党员干部职工八小时外遵规守纪情况，督促党员干部职工严守纪律和规矩、履职尽责。',
    content: '<p>监督检查是指纪检工作人员采取多种方式进行的监督工作，主要包括：</p><ul><li>日常观察、查阅资料、向有关知情人询问情况</li><li>及时发现党员干部职工不当言行和违规违纪苗头性倾向性问题</li><li>关注党员干部职工八小时外遵规守纪情况</li><li>督促党员干部职工严守纪律和规矩、履职尽责</li></ul>',
    updatedAt: '2024-03-05',
    views: 123
  },
  {
    id: 5,
    title: '提出建议',
    category: 'method',
    summary: '根据会议监督、访谈交流、监督检查等方式掌握情况，向总院纪委和党支部（部门、项目部）、职能部门等反映工作中存在的不足，提出改进工作的意见建议，协调解决党支部（部门、项目部）和党员的实际困难。',
    content: '<p>提出建议是指纪检工作人员根据掌握的情况，向相关组织反映问题并提出改进意见，具体包括：</p><ul><li>向总院纪委和党支部（部门、项目部）、职能部门等反映工作中存在的不足</li><li>提出改进工作的意见建议</li><li>协调解决党支部（部门、项目部）和党员的实际困难</li></ul>',
    updatedAt: '2024-03-01',
    views: 98
  },
  {
    id: 6,
    title: '提醒谈话',
    category: 'method',
    summary: '针对日常发现的党员干部职工在遵守党的政治纪律和政治规矩、廉洁自律、履行职责、工作作风等方面存在苗头性、倾向性问题，及时通过谈心谈话给予提醒，帮助其及时纠正错误、改进不足。',
    content: '<p>提醒谈话是指纪检工作人员针对发现的问题进行谈心谈话，主要适用于：</p><ul><li>党员干部职工在遵守党的政治纪律和政治规矩方面存在苗头性、倾向性问题</li><li>廉洁自律、履行职责、工作作风等方面存在的问题</li><li>及时通过谈心谈话给予提醒，帮助其及时纠正错误、改进不足</li></ul>',
    updatedAt: '2024-02-28',
    views: 87
  },
  {
    id: 7,
    title: '宣传教育',
    category: 'method',
    summary: '结合总院纪委部署的党风廉政建设宣传教育工作，抓住党支部“三会一课”、部门工作例会、项目部会议、小组会等党员干部职工相对集中的契机，开展廉洁提醒，通报典型案例，领学制度文件，明确纪律要求；及时宣传党支部（部门、项目部）纪检工作的亮点。',
    content: '<p>宣传教育是指纪检工作人员开展党风廉政建设宣传教育工作，主要工作内容包括：</p><ul><li>结合总院纪委部署的党风廉政建设宣传教育工作</li><li>抓住党支部“三会一课”、部门工作例会、项目部会议、小组会等契机</li><li>开展廉洁提醒，通报典型案例，领学制度文件，明确纪律要求</li><li>及时宣传党支部（部门、项目部）纪检工作的亮点</li></ul>',
    updatedAt: '2024-02-25',
    views: 156
  },
  {
    id: 8,
    title: '移交线索',
    category: 'method',
    summary: '纪检工作人员发现或收到反映所在党组织（部门、项目部）党员干部问题的来信、来电、来访等线索后，应当第一时间移交至纪委办公室。',
    content: '<p>移交线索是指纪检工作人员处理问题线索的工作流程：</p><ul><li>发现或收到反映所在党组织（部门、项目部）党员干部问题的来信、来电、来访等线索</li><li>应当第一时间移交至纪委办公室</li></ul>',
    updatedAt: '2024-02-20',
    views: 76
  },
  {
    id: 9,
    title: '请示报告',
    category: 'method',
    summary: '纪检工作人员应当严格执行重大事项请示报告制度，对监督工作中发现的重要情况及遇到的重大问题，应当及时向总院纪委请示报告。',
    content: '<p>请示报告是指纪检工作人员执行重大事项请示报告制度：</p><ul><li>严格执行重大事项请示报告制度</li><li>对监督工作中发现的重要情况及遇到的重大问题</li><li>应当及时向总院纪委请示报告</li></ul>',
    updatedAt: '2024-02-18',
    views: 65
  }
]

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    // 过滤数据
    let filteredData = mockData
    
    // 关键词搜索（标题或内容）
    if (searchKey.value) {
      const keyword = searchKey.value.toLowerCase()
      filteredData = filteredData.filter(item => 
        item.title.toLowerCase().includes(keyword) || 
        (item.summary && item.summary.toLowerCase().includes(keyword))
      )
    }
    
    // 分类筛选
    if (searchCategory.value) {
      filteredData = filteredData.filter(item => 
        item.category === searchCategory.value
      )
    }
    
    allData.value = filteredData
    currentPage.value = 1
    noMoreData.value = filteredData.length <= pageSize
    loading.value = false
  }, 300)
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.wiki-card-container {
  max-width: 1200px;
  margin: 12px;
  border-radius: 8px;
}

/* 头部样式 */
.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.create-btn {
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.create-text {
  display: inline;
}

.count-tag {
  display: inline;
}

/* 顶部操作栏样式 */
.list-header {
  padding: 12px;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
}

.search-toolbar.pc-search {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-toolbar.pc-search .el-input {
  width: 200px;
}

.search-toolbar.pc-search .el-select {
  width: 120px;
}

.mobile-search-filter {
  display: none;
}

.mobile-search-filter-btn {
  display: flex;
  gap: 8px;
}

.mobile-search-filter-btn .el-button {
  padding: 8px 16px;
  font-size: 14px;
  border-radius: 6px;
}

.mobile-count-tag {
  margin-left: auto;
}

/* 移动端全屏搜索对话框 */
.mobile-search-full-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: white;
  z-index: 2000;
  display: flex;
  flex-direction: column;
}

.search-full-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.search-full-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.search-full-input-section {
  flex: 1;
  margin-right: 12px;
}

.search-full-input-section .el-input {
  width: 100%;
}

.close-section {
  flex-shrink: 0;
}

.close-full-btn {
  font-size: 16px;
  color: #666;
  padding: 8px 12px;
}

.search-full-results-section {
  flex: 1;
  padding: 16px;
}

.results-full-count {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  padding: 0 4px;
}

.search-full-results-list {
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.search-full-result-item {
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background-color 0.2s;
}

.search-full-result-item:hover {
  background-color: #f8f9fa;
}

.search-full-result-item:last-child {
  border-bottom: none;
}

.mobile-result-content {
  padding: 0 4px;
}

.result-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.4;
}

.result-summary {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.result-date {
  font-size: 12px;
  color: #999;
}

.search-full-default {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
}

.default-content {
  text-align: center;
}

.search-icon {
  font-size: 48px;
  color: #ccc;
  margin-bottom: 16px;
}

.default-text {
  font-size: 16px;
  color: #999;
}

/* 移动端筛选面板 */
.mobile-filter-bottom-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000;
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
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-radius: 16px 16px 0 0;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
}

.dialog-header {
  padding: 20px 16px 16px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
}

.dialog-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.dialog-body {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.filter-section {
  margin-bottom: 24px;
}

.filter-label {
  font-size: 14px;
  margin-bottom: 12px;
  font-weight: 500;
}

.gray-label {
  color: #666;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-options .el-button {
  padding: 8px 16px;
  font-size: 14px;
  border-radius: 6px;
  min-width: 80px;
}

.dialog-footer {
  display: flex;
  padding: 16px;
  gap: 12px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.dialog-footer .cancel-btn {
  flex: 1;
  background: white;
  border: 1px solid #dcdfe6;
}

.dialog-footer .confirm-btn {
  flex: 1;
}

.back-btn {
  font-size: 15px;
  font-weight: 500;
  background-color: transparent !important;
  border: none;
  color: #666;
  padding: 0;
  width: 32px;
  z-index: 10;
  position: relative;
}

.list-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.wiki-container {
  min-height: 400px;
  padding: 0 16px 16px;
}

/* 移动端适配 */
.wiki-container.mobile-container {
  min-height: calc(100vh - 56px);
  padding: 0 0 60px;
}

.wiki-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  margin: 12px 0;
}

.wiki-card-wrapper {
  min-height: 200px;
}

.wiki-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.wiki-card :deep(.el-card__header) {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.wiki-card :deep(.el-card__body) {
  flex: 1;
  padding: 16px;
}

.wiki-card :deep(.el-card__footer) {
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* PC端样式 */
@media (min-width: 769px) {
  .search-toolbar.pc-search {
    display: flex;
  }

  .mobile-search-filter {
    display: none;
  }
}

/* 移动端样式 */
@media (max-width: 768px) {
  /* 头部样式 */
  .header-container {
    justify-content: flex-start;
  }

  .mobile-back-btn {
    display: inline-flex;
    margin-right: 8px;
  }

  .header-title {
    font-size: 16px;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
  }

  .header-actions {
    margin-left: auto;
  }

  .create-text {
    display: none;
  }

  .list-header {
    background-color: #EFEFEF;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  /* 顶部操作栏 */
  .search-toolbar.pc-search {
    display: none;
  }

  .mobile-search-filter {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 48px;
  }

  .wiki-grid {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 0 12px;
  }

}

@media (min-width: 769px) and (max-width: 1024px) {
  .wiki-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1025px) {
  .wiki-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>