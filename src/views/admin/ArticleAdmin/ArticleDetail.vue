<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
// 导入文章相关的API
import { getArticleDetail, updateArticle, addArticle, getArticleCategoryList } from '@/api/Article.js'
// 导入文件上传API
import { uploadFile } from '@/api/Advertisement.js'
// 导入富文本编辑器组件
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'

// 路由相关
const route = useRoute()
const router = useRouter()

// 表单引用
const formRef = ref(null)
// 富文本编辑器引用
const editorRef = ref(null)
const editorInstance = ref(null)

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

// 富文本编辑器配置
const editorConfig = {
  placeholder: '请输入文章内容...',
  MENU_CONF: {
    // 自定义图片上传
    uploadImage: {
      async customUpload(file, insertFn) {
        try {
          // 使用项目中的文件上传接口
          const res = await uploadFile(file)
          
          // 获取返回的真实图片地址
          const realUrl = res && res.data ? (res.data.url || res.data) : (res && res.url ? res.url : '')
          
          if (realUrl) {
            // 将实际的图片地址插入到编辑器
            insertFn(realUrl)
          } else {
            ElMessage.error('上传图片失败：未返回有效图片地址')
          }
        } catch (error) {
          console.error('上传图片失败:', error)
          ElMessage.error('上传图片失败，请重试')
        }
      },
      // 其他配置
      fieldName: 'file',
      maxFileSize: 5 * 1024 * 1024, // 5MB
      accept: ['image/jpg', 'image/jpeg', 'image/png', 'image/gif']
    }
  }
}

// 工具栏配置
const toolbarConfig = {
  // 默认全部工具栏选项
}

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

// 编辑器创建成功回调
const handleEditorCreated = (editor) => {
  editorInstance.value = editor
}

// 编辑器内容变化回调
const handleEditorChange = (editor) => {
  formData.content = editor.getHtml()
}

// 编辑器销毁回调
const handleEditorDestroyed = () => {
  editorInstance.value = null
}

// 加载文章详情
const loadArticleDetail = async () => {
  if (!isEditMode.value || !articleId.value) return
  
  try {
    const response = await getArticleDetail(articleId.value)
    if (response && response.code === '200' && response.data) {
      // 填充表单数据
      Object.assign(formData, response.data)
      
      // 等待编辑器初始化完成后再设置内容
      nextTick(() => {
        if (editorInstance.value && formData.content) {
          editorInstance.value.setHtml(formData.content)
        }
      })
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
      // 确保publishStatus正确转换为整数类型(1为发布，0为草稿)
      publishStatus: parseInt(formData.publishStatus, 10) || 0,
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
    // 等待编辑器组件初始化完成后再加载文章详情
    await nextTick()
    await loadArticleDetail()
  }
})

// 页面卸载时销毁编辑器
onUnmounted(() => {
  if (editorInstance.value) {
    editorInstance.value.destroy()
  }
})
</script>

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
          <div class="editor-container">
            <!-- 工具栏 -->
            <Toolbar
              :editor="editorInstance"
              :defaultConfig="toolbarConfig"
              style="border-bottom: 0.052vw solid #ccc"
            />
            <!-- 编辑器 -->
            <Editor
              v-model="formData.content"
              ref="editorRef"
              :defaultConfig="editorConfig"
              :mode="'default'"
              style="height: 20.833vw; overflow-y: hidden;"
              @onCreated="handleEditorCreated"
              @onChange="handleEditorChange"
              @onDestroyed="handleEditorDestroyed"
            />
          </div>
        </el-form-item>
        
        <!-- 查看人数 -->
        <el-form-item label="查看人数" prop="viewCount">
          <el-input v-model.number="formData.viewCount" placeholder="请输入查看人数" type="number" min="0"></el-input>
        </el-form-item>
        
        <!-- 发布状态 -->
        <el-form-item label="发布状态" prop="publishStatus">
          <el-switch v-model="formData.publishStatus" :active-value="1" :inactive-value="0" active-text="已发布" inactive-text="草稿"></el-switch>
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

<style scoped>
.article-detail-container {
  padding: 1.042vw;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header-section {
  margin-bottom: 1.25vw;
  padding-bottom: 0.833vw;
  border-bottom: 0.104vw solid #e4e7ed;
}

.header-section .header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-section h1 {
  font-size: 1.458vw;
  font-weight: 600;
  margin: 0;
  color: #303133;
  font-family: 'Arial', sans-serif;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 0.208vw;
}

.form-section {
  background-color: #fff;
  padding: 1.25vw;
  border-radius: 0.417vw;
  box-shadow: 0 0.104vw 0.625vw 0 rgba(0, 0, 0, 0.1);
}

/* 表单样式优化 */
:deep(.el-form-item) {
  margin-bottom: 1.25vw;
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

/* 文本域高度设置 */
:deep(.el-textarea__inner) {
  min-height: 12.5vw;
  resize: vertical;
}

/* 文本提示样式 */
.text-tips {
  margin-top: 0.417vw;
  font-size: 0.625vw;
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
  box-shadow: 0 0.104vw 0.417vw rgba(64, 158, 255, 0.3);
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .article-detail-container {
    padding: 0.833vw;
  }
  
  .header-section h1 {
    font-size: 1.25vw;
  }
  
  .form-section {
    padding: 0.833vw;
  }
  
  :deep(.el-form-item__label) {
    width: 5.208vw;
    font-size: 0.729vw;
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
