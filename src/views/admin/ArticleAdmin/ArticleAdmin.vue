<script setup>
import { ref, onMounted } from 'vue'
import { ElButton, ElInput, ElSelect, ElOption, ElTable, ElTableColumn, ElPagination, ElDialog, ElForm, ElFormItem, ElSwitch, ElMessageBox, ElMessage } from 'element-plus'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import { getArticleList } from '@/api/Article.js'
import { useRouter } from 'vue-router'

// 响应式数据
const articleList = ref([]) // 文章列表
const total = ref(0) // 总数
const currentPage = ref(1) // 当前页码
const pageSize = ref(10) // 每页条数
const loading = ref(false) // 加载状态
const currentArticleId = ref(null) // 当前编辑的文章ID

// 路由
const router = useRouter()

// 根据brandId获取品牌名称的函数
const getBrandNameByBrandId = (brandId) => {
  const brandMap = {
    1: '王殿',
    2: '百姓粽',
    3: '铭记家点心'
  }
  return brandMap[brandId] || ''
}

// 路由已在前面定义

// 筛选条件
const mainCategory = ref('') // 主分类
const subCategory = ref('') // 子分类
const searchKeyword = ref('') // 搜索关键词

// 主分类选项
const mainCategoryOptions = [
  { label: '王殿', value: '王殿' },
  { label: '百姓粽', value: '百姓粽' },
  { label: '铭记家点心', value: '铭记家点心' }
]

// 子分类选项
const subCategoryOptions = [
  { label: '食品行业知识', value: '食品行业知识' },
  { label: '品牌故事', value: '品牌故事' },
  { label: '节令美食推荐', value: '节令美食推荐' }
]

// 处理搜索和筛选
const handleSearch = () => {
  currentPage.value = 1 // 搜索时重置到第一页
  loadArticleList()
}

// 处理重置
const handleReset = () => {
  mainCategory.value = ''
  subCategory.value = ''
  searchKeyword.value = ''
  currentPage.value = 1
  loadArticleList()
}

// 显示添加表单 - 跳转到详情页
const showAddArticleForm = () => {
  // 跳转到文章详情页
  router.push('/admin/ArticleAdmin/ArticleDetail')
} 

// 表单相关方法已移除，现在通过路由跳转到ArticleDetail.vue处理添加和编辑

// 处理编辑 - 跳转到详情页
const handleEdit = (row) => {
  console.log('编辑文章:', row)
  // 跳转到文章详情页并传递文章ID和操作类型
  router.push({
    path: '/admin/ArticleAdmin/ArticleDetail',
    query: {
      id: row.id,
      method: 'edit'
    }
  })
}

// 处理删除
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除文章「${row.title}」吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    // 这里应该调用删除API
    ElMessage.success('删除成功')
    // 重新加载列表
    loadArticleList()
  } catch (error) {
    // 用户取消删除
    console.log('取消删除')
  }
}

// 处理页码变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  loadArticleList()
}

// 处理每页条数变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1 // 重置为第一页
  loadArticleList()
}

// 将主分类映射到brandId
const getBrandIdByMainCategory = (categoryName) => {
  const brandMap = {
    '王殿': 1,
    '百姓粽': 2,
    '铭记家点心': 3
  }
  return brandMap[categoryName] || ''
}

// 将子分类映射到categoryId
const getCategoryIdBySubCategory = (categoryName) => {
  const categoryMap = {
    '食品行业知识': 1,
    '品牌故事': 2,
    '节令美食推荐': 3
  }
  return categoryMap[categoryName] || ''
}

// 加载文章列表数据
const loadArticleList = async () => {
  loading.value = true
  try {
    // 构建筛选参数，确保包含必需的pageNum和pageSize
    const params = {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      // 添加brandId和categoryId参数
      ...(mainCategory.value && { brandId: getBrandIdByMainCategory(mainCategory.value) }),
      ...(subCategory.value && { categoryId: getCategoryIdBySubCategory(subCategory.value) }),
      // 保留原有的筛选参数
      ...(mainCategory.value && { mainCategory: mainCategory.value }),
      ...(subCategory.value && { subCategory: subCategory.value }),
      ...(searchKeyword.value && { title: searchKeyword.value }) // 根据API可能需要调整参数名
    }
    console.log('加载文章列表参数:', params)
    
    // 调用真实API
    const response = await getArticleList(params)
    
    // 根据API响应结构处理数据
    if (response && response.code === '200' && response.data) {
      articleList.value = response.data.records || []
      total.value = response.data.total || 0
      currentPage.value = response.data.current || 1
      
      console.log('文章列表加载成功:', articleList.value)
    } else {
      throw new Error(response?.msg || 'API响应格式异常')
    }
  } catch (error) {
    console.error('文章列表加载失败:', error)
    ElMessage.error('加载文章列表失败: ' + (error.message || '未知错误'))
    // 加载失败时显示空数据
    articleList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 页面挂载时加载数据
onMounted(() => {
  loadArticleList()
})
</script>

<template>
  <div class="article-admin-container">
    <div class="header-section">
      <h1>文章管理</h1>
    </div>
    
    <!-- 筛选区域 -->
    <div class="filter-section">
      <div class="filter-left">
        <!-- 主分类选择器 -->
        <el-select v-model="mainCategory" placeholder="请选择主分类" class="filter-item">
          <el-option label="全部" value=""></el-option>
          <el-option v-for="option in mainCategoryOptions" :key="option.value" :label="option.label" :value="option.value"></el-option>
        </el-select>
        
        <!-- 子分类选择器 -->
        <el-select v-model="subCategory" placeholder="请选择子分类" class="filter-item">
          <el-option label="全部" value=""></el-option>
          <el-option v-for="option in subCategoryOptions" :key="option.value" :label="option.label" :value="option.value"></el-option>
        </el-select>
        <!-- 确定按钮 -->
        <el-button @click="handleSearch" type="primary">确定</el-button>
        
        <!-- 搜索框 -->
        <el-input
          v-model="searchKeyword"
          placeholder="请输入文章标题搜索"
          class="filter-item search-input"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch" type="primary">搜索</el-button>
          </template>
        </el-input>
        
        <!-- 重置按钮 -->
        <el-button @click="handleReset">重置</el-button>
        
      </div>
      
      <!-- 右侧添加按钮 -->
      <div class="filter-right">
        <el-button type="primary" @click="showAddArticleForm">
          <Plus /> 添加文章
        </el-button>
      </div>
    </div>
    
    <!-- 文章列表表格 -->
    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="articleList"
        style="width: 100%"
        border
        stripe
        highlight-current-row
        table-layout="auto"
      >
        <el-table-column prop="id" label="ID" align="center" class-name="col-id"></el-table-column>
        <el-table-column prop="title" label="文章名字" class-name="col-title">
          <template #default="scope">
            <span class="article-title" :title="scope.row.title">{{ scope.row.title }}</span>
          </template>
        </el-table-column>
        <el-table-column label="文章品牌" align="center" class-name="col-brand">
          <template #default="scope">
            {{ getBrandNameByBrandId(scope.row.brandId) || scope.row.brandName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="articleCategoryName" label="文章分类" align="center" class-name="col-category"></el-table-column>
        <el-table-column label="查看人数" align="center" class-name="col-views">
          <template #default="scope">
            {{ scope.row.viewCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="publishStatus" label="发布状态" align="center" class-name="col-status">
          <template #default="scope">
            <span :class="['status-tag', scope.row.publishStatus === 1 ? 'status-published' : 'status-draft']">
              {{ scope.row.publishStatus === 1 ? '已发布' : '草稿' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" align="center" class-name="col-created"></el-table-column>
        <el-table-column label="操作" align="center" class-name="col-actions">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)" type="primary" plain>
              <Edit /> 编辑
            </el-button>
            <el-button size="small" @click="handleDelete(scope.row)" type="danger" plain>
              <Delete /> 删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页组件 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    
    <!-- 表单对话框已移除，现在通过路由跳转到ArticleDetail.vue处理添加和编辑 -->
  </div>
</template>

<style scoped>
/* 全局样式重置和基础样式 */
* {
  box-sizing: border-box;
}

.article-admin-container {
  padding: 1.042vw;
  background-color: #f5f7fa;
  min-height: 100vh;
}

/* 头部样式 */
.header-section {
  margin-bottom: 1.25vw;
  padding-bottom: 0.833vw;
  border-bottom: 0.104vw solid #e4e7ed;
}

.header-section h1 {
  font-size: 1.458vw;
  font-weight: 600;
  margin: 0;
  color: #303133;
  font-family: 'Arial', sans-serif;
}

/* 筛选区域样式 */
.filter-section {
  background-color: #fff;
  padding: 1.25vw;
  border-radius: 0.417vw;
  margin-bottom: 1.25vw;
  box-shadow: 0 0.104vw 0.625vw 0 rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: box-shadow 0.3s ease;
}

.filter-section:hover {
  box-shadow: 0 0.208vw 0.833vw 0 rgba(0, 0, 0, 0.15);
}

.filter-left {
  display: flex;
  align-items: center;
  gap: 0.833vw;
  flex-wrap: wrap;
}

.filter-right {
  display: flex;
  align-items: center;
}

.filter-item {
  width: 10.417vw;
}

.search-input {
  width: 15.625vw;
}

/* 表格区域样式 */
.table-section {
  background-color: #fff;
  padding: 1.25vw;
  border-radius: 0.417vw;
  margin-bottom: 1.25vw;
  box-shadow: 0 0.104vw 0.625vw 0 rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.3s ease;
}

.table-section:hover {
  box-shadow: 0 0.208vw 0.833vw 0 rgba(0, 0, 0, 0.15);
}

/* 表格样式优化 */
:deep(.el-table) {
  border-radius: 0.417vw;
  overflow: hidden;
}

:deep(.el-table__header-wrapper),
:deep(.el-table__body-wrapper) {
  overflow-x: auto;
}

:deep(.el-table__header-wrapper th) {
  background-color: #fafafa;
  font-weight: 600;
  color: #303133;
  font-size: 0.729vw;
  height: 2.604vw;
}

:deep(.el-table__body-wrapper td) {
  font-size: 0.729vw;
  height: 2.5vw;
  transition: background-color 0.2s ease;
}

:deep(.el-table .cell) {
  white-space: normal;
  word-break: break-word;
}

:deep(th.col-id),
:deep(td.col-id) { width: 6vw; }
:deep(th.col-title),
:deep(td.col-title) { width: 16vw; }
:deep(th.col-brand),
:deep(td.col-brand) { width: 10vw; }
:deep(th.col-category),
:deep(td.col-category) { width: 12vw; }
:deep(th.col-views),
:deep(td.col-views) { width: 8vw; }
:deep(th.col-status),
:deep(td.col-status) { width: 10vw; }
:deep(th.col-created),
:deep(td.col-created) { width: 14vw; }
:deep(th.col-actions),
:deep(td.col-actions) { width: 14vw; }

:deep(.el-table__row:hover > td) {
  background-color: #f5f7fa !important;
}

/* 文章标题样式 */
.article-title {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #409eff;
  cursor: pointer;
  transition: color 0.3s ease;
}

.article-title:hover {
  color: #66b1ff;
  text-decoration: underline;
}

/* 状态标签样式 */
.status-tag {
  padding: 0.208vw 0.625vw;
  border-radius: 0.208vw;
  font-size: 0.625vw;
  font-weight: 500;
  transition: all 0.3s ease;
}

.status-published {
  background-color: #f0f9ff;
  color: #0094ff;
  border: 0.052vw solid #0094ff;
}

.status-published:hover {
  background-color: #0094ff;
  color: #fff;
}

.status-draft {
  background-color: #fff7e6;
  color: #ff9900;
  border: 0.052vw solid #ff9900;
}

.status-draft:hover {
  background-color: #ff9900;
  color: #fff;
}

/* 分页区域样式 */
.pagination-section {
  display: flex;
  justify-content: flex-end;
  margin-top: 1.25vw;
  padding-top: 1.042vw;
  border-top: 0.052vw solid #ebeef5;
}

/* 按钮样式优化 */
:deep(.el-button) {
  transition: all 0.3s ease;
}

:deep(.el-button:hover) {
  transform: translateY(-1px);
}

:deep(.el-button--primary:hover) {
  box-shadow: 0 0.104vw 0.417vw rgba(64, 158, 255, 0.3);
}

:deep(.el-button--danger:hover) {
  box-shadow: 0 0.104vw 0.417vw rgba(245, 108, 108, 0.3);
}

/* 表单样式优化 */
:deep(.el-dialog) {
  border-radius: 0.417vw;
  overflow: hidden;
}

:deep(.el-dialog__header) {
  background-color: #fafafa;
  border-bottom: 0.052vw solid #ebeef5;
  padding: 1.042vw 1.25vw;
}

:deep(.el-dialog__title) {
  font-size: 0.938vw;
  font-weight: 600;
  color: #303133;
}

:deep(.el-dialog__body) {
  padding: 1.25vw;
}

:deep(.el-form-item) {
  margin-bottom: 1.042vw;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

:deep(.el-input__inner),
:deep(.el-select__wrapper) {
  transition: all 0.3s ease;
}

:deep(.el-input__inner:hover),
:deep(.el-select__wrapper:hover) {
  border-color: #c0c4cc;
}

:deep(.el-input__inner:focus),
:deep(.el-select__wrapper.is-focus) {
  border-color: #409eff;
  box-shadow: 0 0 0 0.104vw rgba(64, 158, 255, 0.1);
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
  .filter-item {
    width: 9.375vw;
  }
  
  .search-input {
    width: 13.021vw;
  }
}

@media screen and (max-width: 992px) {
  .article-admin-container {
    padding: 0.833vw;
  }
  
  .filter-section {
    flex-direction: column;
    gap: 0.833vw;
    align-items: stretch;
  }
  
  .filter-left {
    justify-content: center;
  }
  
  .filter-right {
    justify-content: center;
  }
  
  .filter-item,
  .search-input {
    width: 10.417vw;
  }
}

@media screen and (max-width: 768px) {
  .filter-left {
    flex-direction: column;
    width: 100%;
  }
  
  .filter-item,
  .search-input {
    width: 100%;
  }
  
  .header-section h1 {
    font-size: 1.25vw;
  }
  
  :deep(.el-dialog) {
    width: 90% !important;
    margin: 5vh auto !important;
  }
}

/* 加载状态样式 */
:deep(.el-loading-spinner .path) {
  stroke: #409eff;
}

/* 消息提示样式 */
:deep(.el-message) {
  min-width: 15.625vw;
  box-shadow: 0 0.208vw 0.625vw rgba(0, 0, 0, 0.15);
}
</style>
