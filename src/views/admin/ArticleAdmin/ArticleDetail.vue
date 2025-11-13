<template>
  <div class="article-detail-container">
    <div class="header-section">
      <div class="header-content">
        <h1>{{ isEditMode ? '编辑文章' : '添加文章' }}</h1>
        <el-button type="default" @click="handleCancel" class="back-button">
          返回
        </el-button>
      </div>
    </div>
    
    <div class="form-section">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <!-- 文章标题 -->
        <el-form-item label="文章标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="100" show-word-limit></el-input>
        </el-form-item>
        
        <!-- 文章品牌 -->
        <el-form-item label="文章品牌" prop="brandId">
          <el-select v-model="formData.brandId" placeholder="请选择文章品牌">
            <el-option v-for="brand in brandOptions" :key="brand.value" :label="brand.label" :value="brand.value"></el-option>
          </el-select>
        </el-form-item>
        
        <!-- 文章子分类 -->
        <el-form-item label="文章子分类" prop="categoryId">
          <el-select v-model="formData.categoryId" placeholder="请选择文章子分类" :loading="loadingCategories">
            <el-option v-for="category in categoryOptions" :key="category.value" :label="category.label" :value="category.value"></el-option>
          </el-select>
        </el-form-item>
        
        <!-- 文章内容 -->
        <el-form-item label="文章内容" prop="content">
          <!-- 由于没有指定富文本编辑器库，暂时使用增强的textarea，实际项目中可替换为TinyMCE、Quill等富文本编辑器 -->
          <el-input 
            v-model="formData.content" 
            type="textarea" 
            placeholder="请输入文章内容（支持富文本格式）" 
            :rows="12"
            resize="vertical"
          ></el-input>
          <div class="text-tips">注：此处可根据项目需求集成富文本编辑器（如TinyMCE、Quill、wangEditor等）</div>
        </el-form-item>
        
        <!-- 查看人数 -->
        <el-form-item label="查看人数" prop="viewCount">
          <el-input v-model.number="formData.viewCount" placeholder="请输入查看人数" type="number" min="0"></el-input>
        </el-form-item>
        
        <!-- 发布状态 -->
        <el-form-item label="发布状态" prop="publishStatus">
          <el-switch v-model="formData.publishStatus" active-value="1" inactive-value="0" active-text="已发布" inactive-text="草稿"></el-switch>
        </el-form-item>
        
        <!-- 操作按钮 -->
        <el-form-item>
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">{{ isEditMode ? '更新' : '保存' }}</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
// 导入文章相关的API
import { getArticleDetail, updateArticle, addArticle, getArticleCategoryList } from '@/api/Article.js'

// 路由相关
const route = useRoute()
const router = useRouter()

// 表单引用
const formRef = ref(null)

// 提交状态
const submitting = ref(false)

// 加载状态
const loadingCategories = ref(false)

// 判断是否为编辑模式
const isEditMode = computed(() => route.query.method === 'edit' && !!route.query.id)
const articleId = computed(() => route.query.id)

// 品牌选项
const brandOptions = [
  { label: '王殿', value: 1 },
  { label: '百姓粽', value: 2 },
  { label: '铭记家点心', value: 3 }
]

// 分类选项
const categoryOptions = ref([])

// 表单数据
const formData = reactive({
  title: '',
  brandId: '',
  categoryId: '',
  content: '',
  viewCount: 0,
  publishStatus: 0 // 默认为草稿状态
})

// 表单验证规则
const formRules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 1, max: 100, message: '标题长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  brandId: [
    { required: true, message: '请选择文章品牌', trigger: 'change' }
  ],
  categoryId: [
    { required: true, message: '请选择文章子分类', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' }
  ]
}

// 加载文章子分类
const loadCategories = async () => {
  try {
    loadingCategories.value = true
    const response = await getArticleCategoryList()
    if (response && response.code === '200' && response.data) {
      // 转换为选择器需要的格式
      categoryOptions.value = response.data.map(item => ({
        label: item.name,
        value: item.id
      }))
    } else {
      throw new Error(response?.msg || '获取文章分类失败')
    }
  } catch (error) {
    console.error('加载文章分类失败:', error)
    ElMessage.error('加载文章分类失败: ' + (error.message || '未知错误'))
    categoryOptions.value = []
  } finally {
    loadingCategories.value = false
  }
}

// 加载文章详情
const loadArticleDetail = async () => {
  if (!isEditMode.value || !articleId.value) return
  
  try {
    const response = await getArticleDetail(articleId.value)
    if (response && response.code === '200' && response.data) {
      // 填充表单数据
      Object.assign(formData, response.data)
    } else {
      throw new Error(response?.msg || '获取文章详情失败')
    }
  } catch (error) {
    console.error('加载文章详情失败:', error)
    ElMessage.error('加载文章详情失败: ' + (error.message || '未知错误'))
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    // 准备提交数据，确保数字类型正确
    const submitData = {
      ...formData,
      // 确保所有数字字段转换为整数类型
      brandId: formData.brandId ? Number(formData.brandId) : undefined,
      categoryId: formData.categoryId ? Number(formData.categoryId) : undefined,
      publishStatus: Number(formData.publishStatus),
      viewCount: formData.viewCount ? Number(formData.viewCount) : 0
    }
    
    console.log('准备提交的数据:', submitData)
    
    let response
    if (isEditMode.value) {
      // 更新文章，添加ID字段
      response = await updateArticle({
        ...submitData,
        id: articleId.value
      })
    } else {
      // 创建新文章
      response = await addArticle(submitData)
    }
    
    console.log('API响应:', response)
    
    if (response && response.code === '200') {
      ElMessage.success(isEditMode.value ? '文章更新成功' : '文章创建成功')
      // 跳回文章列表页
      router.push('/ArticleAdmin')
    } else {
      throw new Error(response?.msg || (isEditMode.value ? '文章更新失败' : '文章创建失败'))
    }
  } catch (error) {
    console.error('提交表单失败:', error)
    // 排除取消验证的情况
    if (error !== 'cancel') {
      ElMessage.error('提交失败: ' + (error.message || '未知错误'))
    }
  } finally {
    submitting.value = false
  }
}

// 取消操作
const handleCancel = () => {
  router.push('/ArticleAdmin')
}

// 页面挂载时加载数据
onMounted(async () => {
  // 首先加载分类数据
  await loadCategories()
  // 如果是编辑模式，加载文章详情
  if (isEditMode.value) {
    await loadArticleDetail()
  }
})
</script>

<style scoped>
.article-detail-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header-section {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #e4e7ed;
}

.header-section .header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-section h1 {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  color: #303133;
  font-family: 'Arial', sans-serif;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 4px;
}

.form-section {
  background-color: #fff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 表单样式优化 */
:deep(.el-form-item) {
  margin-bottom: 24px;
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
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

/* 文本域高度设置 */
:deep(.el-textarea__inner) {
  min-height: 240px;
  resize: vertical;
}

/* 文本提示样式 */
.text-tips {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
  font-style: italic;
}

/* 按钮样式优化 */
:deep(.el-button) {
  transition: all 0.3s ease;
}

:deep(.el-button:hover) {
  transform: translateY(-1px);
}

:deep(.el-button--primary:hover) {
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .article-detail-container {
    padding: 16px;
  }
  
  .header-section h1 {
    font-size: 24px;
  }
  
  .form-section {
    padding: 16px;
  }
  
  :deep(.el-form-item__label) {
    width: 100px;
    font-size: 14px;
  }
}

/* 加载状态样式 */
:deep(.el-loading-spinner .path) {
  stroke: #409eff;
}

/* 消息提示样式 */
:deep(.el-message) {
  min-width: 300px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
