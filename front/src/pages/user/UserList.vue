<template>
  <div class="user-list">
    <el-card class="shadow-sm">
      <template #header>
        <div class="flex items-center justify-end gap-4">
          <el-button type="primary" @click="handleCreate">
            <el-icon><plus /></el-icon>
            新建
          </el-button>
          <el-input v-model="searchKey" placeholder="搜索用户" clearable style="width: 120px" />
          <el-select v-model="searchRole" :options="roleOptions" placeholder="选择角色" clearable style="width: 130px" />
          <el-button @click="handleSearch">查询</el-button>
        </div>
      </template>

      <el-table :data="tableData" :border="false" :loading="loading" class="mt-4">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="realname" label="真实姓名" />
        <el-table-column prop="organization" label="所属组织" />
        <el-table-column prop="role" label="角色" />
        <el-table-column prop="phone" label="联系电话" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'default'" size="small">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="mt-4 flex justify-end">
        <el-pagination v-model:current-page="page" :page-count="totalPages" @current-change="handlePageChange" />
      </div>
    </el-card>

    <el-dialog v-model="showModal" :title="isEdit ? '编辑用户' : '新建用户'" width="500px">
      <el-form :model="formValue" :rules="formRules" ref="formRef" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formValue.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realname">
          <el-input v-model="formValue.realname" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="所属组织" prop="organization">
          <el-cascader
            v-model="formValue.organization"
            :options="orgOptions"
            placeholder="请选择所属组织"
            clearable
          />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="formValue.role" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="formValue.phone" placeholder="请输入联系电话" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showModal = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const showModal = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const searchRole = ref(null)
const page = ref(1)
const totalPages = ref(1)

onMounted(() => {
  if (!userStore.isAdmin) {
    ElMessage.warning('您没有权限访问此页面')
    router.push('/dashboard')
    return
  }
  loadData()
})

const formRef = ref(null)
const formValue = reactive({
  id: null,
  username: '',
  realname: '',
  organization: null,
  role: null,
  phone: ''
})

const formRules = {
  username: { required: true, message: '请输入用户名', trigger: 'blur' },
  realname: { required: true, message: '请输入真实姓名', trigger: 'blur' },
  role: { required: true, message: '请选择角色', trigger: 'change' }
}

const roleOptions = [
  { label: '系统管理员', value: 'admin' },
  { label: '纪委管理员', value: 'jiwei' },
  { label: '兼职纪检干部', value: 'user' }
]

const orgOptions = [
  { value: '1', label: '纪委机关' },
  { 
    value: '2', 
    label: '第一党支部',
    children: [
      { value: '2-1', label: '综合管理部' },
      { value: '2-2', label: '财务部' }
    ]
  },
  { 
    value: '3', 
    label: '第二党支部',
    children: [
      { value: '3-1', label: '项目管理部' },
      { value: '3-2', label: '质量安全部' }
    ]
  }
]

const tableData = ref([])

const handleSearch = () => {
  page.value = 1
  loadData()
}

const handlePageChange = (p) => {
  page.value = p
  loadData()
}

const handleCreate = () => {
  isEdit.value = false
  Object.assign(formValue, { id: null, username: '', realname: '', organization: null, role: null, phone: '' })
  showModal.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(formValue, row)
  showModal.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除用户 ${row.realname} 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    tableData.value = tableData.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  })
}

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
    if (isEdit.value) {
      const index = tableData.value.findIndex(item => item.id === formValue.id)
      if (index !== -1) {
        tableData.value[index] = { ...formValue }
      }
      ElMessage.success('更新成功')
    } else {
      tableData.value.unshift({ ...formValue, id: Date.now(), status: 'active' })
      ElMessage.success('创建成功')
    }
    showModal.value = false
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      { id: 1, username: 'admin', realname: '系统管理员', organization: '纪委机关', role: '系统管理员', phone: '13800138000', status: 'active' },
      { id: 2, username: 'zhangwei', realname: '张伟', organization: '第一党支部', role: '兼职纪检干部', phone: '13800138001', status: 'active' },
      { id: 3, username: 'wanglihua', realname: '王丽华', organization: '第二党支部', role: '兼职纪检干部', phone: '13800138002', status: 'active' },
      { id: 4, username: 'liuyong', realname: '刘勇', organization: '项目管理部', role: '兼职纪检干部', phone: '13800138003', status: 'active' },
      { id: 5, username: 'chenxi', realname: '陈希', organization: '财务部', role: '兼职纪检干部', phone: '13800138004', status: 'active' }
    ]
    loading.value = false
  }, 500)
}
</script>