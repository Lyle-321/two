<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserList, createAdmin, deleteAdminById } from '@/api/User.js'
import { useUserStore } from '@/stores/modules/user.js'

const currentAdmin = ref({ id: '', username: '', nickname: '', avatar: '' })
const tableData = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const addDialogVisible = ref(false)
const newAdmin = ref({ username: '', password: '' })
const userStore = useUserStore()

const initCurrentAdmin = () => {
  try {
    const storeUser = userStore.getUser?.() || userStore.user
    if (storeUser && storeUser.username) {
      currentAdmin.value = {
        id: storeUser.id || '',
        username: storeUser.username || '',
        nickname: storeUser.nickname || '',
        avatar: storeUser.avatar || ''
      }
    } else {
      const ls = localStorage.getItem('user')
      if (ls) {
        const data = JSON.parse(ls)
        const u = data?.user || data
        currentAdmin.value = {
          id: u?.id || '',
          username: u?.username || '',
          nickname: u?.nickname || '',
          avatar: u?.avatar || ''
        }
      }
    }
  } catch {}
}

const loadAdmins = async () => {
  loading.value = true
  try {
    const res = await getUserList({ pageNum: currentPage.value, pageSize: pageSize.value })
    const records = Array.isArray(res?.data?.records) ? res.data.records : []
    const admins = records.filter(i => i.role === 'ADMIN' && i.id !== currentAdmin.value.id)
    tableData.value = admins
    total.value = admins.length
  } finally {
    loading.value = false
  }
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadAdmins()
}
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  loadAdmins()
}

const openAddDialog = () => {
  newAdmin.value = { username: '', password: '' }
  addDialogVisible.value = true
}

const submitAddAdmin = async () => {
  if (!newAdmin.value.username || !newAdmin.value.password) {
    ElMessage.error('请输入账号和密码')
    return
  }
  try {
    loading.value = true
    const res = await createAdmin({ username: newAdmin.value.username, password: newAdmin.value.password })
    if (res && res.code === '200') {
      ElMessage.success('添加成功')
      addDialogVisible.value = false
      await loadAdmins()
    } else {
      ElMessage.error(res?.msg || '添加失败')
    }
  } finally {
    loading.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确认删除管理员 ${row.username} 吗？`, '提示', { type: 'warning' })
    loading.value = true
    const res = await deleteAdminById(row.id)
    if (res && res.code === '200') {
      ElMessage.success('删除成功')
      await loadAdmins()
    } else {
      ElMessage.error(res?.msg || '删除失败')
    }
  } catch (e) {
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  initCurrentAdmin()
  loadAdmins()
})
</script>

<template>
  <div class="admin-admin-container">
    <div class="greeting-card">
      <div class="greeting-left">
        <div class="avatar" v-if="currentAdmin.avatar">
          <img :src="currentAdmin.avatar" alt="avatar" loading="lazy" decoding="async" />
        </div>
        <div class="avatar placeholder" v-else>ADMIN</div>
      </div>
      <div class="greeting-right">
        <h2 class="greeting-text">你好 {{ currentAdmin.username || '管理员' }}</h2>
      </div>
    </div>

  <div class="user-list">
    <h3 class="section-title">其他管理员</h3>
      <div class="toolbar">
        <el-button type="primary" @click="openAddDialog">添加管理员</el-button>
      </div>
      <el-table :data="tableData" border fit style="width: 100%;" v-loading="loading" table-layout="auto">
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="username" label="账号" />
        <el-table-column prop="password" label="密码" />
        <el-table-column label="操作" width="160" align="center">
          <template #default="scope">
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
  </div>

  <el-dialog v-model="addDialogVisible" title="添加管理员" width="400px">
    <div class="form-row">
      <el-input v-model="newAdmin.username" placeholder="请输入账号"></el-input>
    </div>
    <div class="form-row" style="margin-top:10px;">
      <el-input v-model="newAdmin.password" placeholder="请输入密码" type="password"></el-input>
    </div>
    <template #footer>
      <el-button @click="addDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitAddAdmin">确定</el-button>
    </template>
  </el-dialog>
</div>
</template>

<style scoped>
.admin-admin-container {
  padding: 1.042vw;
}
.greeting-card {
  display: flex;
  align-items: center;
  gap: 1.042vw;
  background: #fff;
  border-radius: 0.417vw;
  box-shadow: 0 0.104vw 0.417vw rgba(0, 0, 0, 0.1);
  padding: 1.042vw;
  margin-bottom: 1.563vw;
}
.avatar {
  width: 3.125vw;
  height: 3.125vw;
  border-radius: 50%;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.833vw;
  color: #999;
  overflow: hidden;
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.greeting-text {
  font-size: 1.25vw;
  font-weight: 600;
  color: #333;
}
.user-list {
  background: #fff;
  border-radius: 0.417vw;
  box-shadow: 0 0.104vw 0.417vw rgba(0, 0, 0, 0.1);
  padding: 1.042vw;
}
.section-title {
  margin: 0 0 0.781vw 0;
  font-size: 0.938vw;
  color: #333;
}
.toolbar {
  margin-bottom: 0.781vw;
}
.pagination-container {
  margin-top: 1.042vw;
  display: flex;
  justify-content: flex-end;
}
</style>