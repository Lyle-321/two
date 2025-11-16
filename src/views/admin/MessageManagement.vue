<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMessageBoardPage, deleteMessage } from '@/api/Message.js'

// 留言列表数据
const messageList = ref([])
// 分页参数
const pageInfo = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
})
// 加载状态
const loading = ref(false)
// 选中的留言详情
const selectedMessage = ref(null)
// 对话框显示状态
const dialogVisible = ref(false)

// 获取留言列表
const fetchMessageList = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pageInfo.value.pageNum,
      pageSize: pageInfo.value.pageSize
    }
    const response = await getMessageBoardPage(params)
    if (response.code === '200') {
      messageList.value = response.data.records
      pageInfo.value.total = response.data.total
    } else {
      ElMessage.error('获取留言列表失败')
    }
  } catch (error) {
    console.error('获取留言列表出错:', error)
    ElMessage.error('获取留言列表出错')
  } finally {
    loading.value = false
  }
}

// 查看留言详情
const viewMessageDetails = (message) => {
  selectedMessage.value = { ...message }
  dialogVisible.value = true
}

// 删除留言
const handleDeleteMessage = (messageId) => {
  ElMessageBox.confirm('确定要删除这条留言吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await deleteMessage(messageId)
      if (response.code === '200') {
        ElMessage.success('删除成功')
        // 重新获取留言列表
        fetchMessageList()
      } else {
        ElMessage.error('删除失败')
      }
    } catch (error) {
      console.error('删除留言出错:', error)
      ElMessage.error('删除留言出错')
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 分页处理
const handlePageChange = (currentPage) => {
  pageInfo.value.pageNum = currentPage
  fetchMessageList()
}

const handleSizeChange = (pageSize) => {
  pageInfo.value.pageSize = pageSize
  pageInfo.value.pageNum = 1
  fetchMessageList()
}

// 组件挂载时获取留言列表
onMounted(() => {
  fetchMessageList()
})
</script>

<template>
  <div class="message-management">
    <div class="page-header">
      <h2>留言管理</h2>
    </div>
    
    <div class="content-wrapper">
      <!-- 留言列表 -->
      <div class="message-list">
        <el-table 
          v-loading="loading" 
          :data="messageList" 
          style="width: 100%"
          border
          stripe
        >
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="nickname" label="用户昵称" width="120" />
          <el-table-column prop="username" label="用户名" width="120" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column prop="content" label="留言内容" min-width="300">
            <template #default="{ row }">
              <div class="content-preview" @click="viewMessageDetails(row)">
                {{ row.content.length > 50 ? row.content.substring(0, 50) + '...' : row.content }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" width="180" />
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <div class="button-group">
                <el-button type="primary" size="small" @click="viewMessageDetails(row)">查看</el-button>
                <el-button type="danger" size="small" @click="handleDeleteMessage(row.id)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination">
          <el-pagination
            v-model:current-page="pageInfo.pageNum"
            v-model:page-size="pageInfo.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pageInfo.total"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
    
    <!-- 留言详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="留言详情"
      width="40vw"
    >
      <div v-if="selectedMessage" class="message-detail">
        <div class="detail-item">
          <span class="label">ID：</span>
          <span class="value">{{ selectedMessage.id }}</span>
        </div>
        <div class="detail-item">
          <span class="label">用户昵称：</span>
          <span class="value">{{ selectedMessage.nickname }}</span>
        </div>
        <div class="detail-item">
          <span class="label">用户名：</span>
          <span class="value">{{ selectedMessage.username }}</span>
        </div>
        <div class="detail-item">
          <span class="label">手机号：</span>
          <span class="value">{{ selectedMessage.phone }}</span>
        </div>
        <div class="detail-item">
          <span class="label">留言内容：</span>
          <div class="content-value">{{ selectedMessage.content }}</div>
        </div>
        <div class="detail-item">
          <span class="label">创建时间：</span>
          <span class="value">{{ selectedMessage.createdAt }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.message-management {
  padding: 1.042vw;
}

.page-header {
  margin-bottom: 1.042vw;
}

.page-header h2 {
  margin: 0;
  color: #333;
  font-size: 1.042vw;
  font-weight: 600;
}

.content-wrapper {
  background: #fff;
  border-radius: 0.417vw;
  padding: 1.042vw;
  box-shadow: 0 0.104vw 0.417vw rgba(0, 0, 0, 0.06);
}

.message-list {
  width: 100%;
}

.content-preview {
  cursor: pointer;
  color: #409eff;
  transition: color 0.3s;
}

.content-preview:hover {
  color: #66b1ff;
  text-decoration: underline;
}

.pagination {
  margin-top: 1.042vw;
  display: flex;
  justify-content: flex-end;
}

.message-detail {
  padding: 0.521vw 0;
}

.detail-item {
  margin-bottom: 0.781vw;
  display: flex;
  align-items: flex-start;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.label {
  font-weight: 600;
  color: #606266;
  width: 8vw;
  flex-shrink: 0;
  white-space: nowrap;
}

.value {
  color: #303133;
  word-break: break-all;
}

.content-value {
  color: #303133;
  word-break: break-all;
  white-space: pre-wrap;
  line-height: 1.6;
}

.button-group {
    display: flex;
    gap: 0.417vw;
    align-items: center;
  }

  /* 响应式设计 */
@media (max-width: 768px) {
  .message-management {
    padding: 0.521vw;
  }
  
  .content-wrapper {
    padding: 0.781vw;
  }
  
  .detail-item {
    flex-direction: column;
  }
  
  .label {
    width: auto;
    margin-bottom: 0.26vw;
  }
}
</style>