<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox, ElDialog, ElForm, ElFormItem, ElInput, ElButton } from 'element-plus'
import { Plus, Delete, Edit } from '@element-plus/icons-vue'
import { useRouter, useRoute } from 'vue-router'
import { useAddArtStore } from '@/stores/modules/addArt'
import { uploadFile, deleteFile } from '@/api/Advertisement'
import { addProduct, addProductDetail, getProductAttributesById,updateProductDetailByProductId  ,updateProduct, updateProductDetail, addProductAttribute, deleteProductAttribute, updateProductAttribute } from '@/api/Product'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'

const router = useRouter()
const route = useRoute()
const productFormRef = ref(null)
const addStore = useAddArtStore()

// 富文本编辑器相关
const editorRef = ref(null)
const mode = 'default' // or 'simple'

// 工具栏配置
const toolbarConfig = {}

// 不再需要临时图片存储，直接上传并使用真实地址

// 编辑器配置
const editorConfig = {
  placeholder: '请输入产品详情...',
  scroll: true,
  MENU_CONF: {
    uploadImage: {
      // 自定义图片上传逻辑
      async customUpload(file, insertFn) {
        try {
          // 直接调用uploadFile接口上传图片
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
      }
    }
  }
}

// 一开始的服务部内容


// 富文本内容提交表单
const richtext = ref({
  productId: '',
  content: ''
})

// 编辑器创建完成后的回调函数
const handleCreated = (editor) => {
  editorRef.value = editor // 存储编辑器实例
}

// 产品表单数据
const productForm = reactive({
  id: '', // 产品ID
  brandId: '', // 品牌ID
  name: '', // 产品名称
  description:'', // 产品描述
  categoryId: '', // 产品分类ID
  image: '', // 产品封面图片
  content: '' // 富文本内容
})
// 编辑获取来的
const subForm = ref()
// 分类数据
const chooseData = ref([])

// 组件挂载时设置默认品牌ID
onMounted(() => {
  // 可以从路由参数或全局状态获取品牌ID
  // 这里暂时设置为 '1' 作为示例
  if (route.query.brand === 'wangdian' ) {
    productForm.brandId = '1'
  }else if (route.query.brand === 'baixing') {
    productForm.brandId = '2'
  } else {
    productForm.brandId = '3'
  }
})

// 预览的本地图片
const previewUrl = ref('')
// 获取来的图片
const oldImage = ref('')

// 产品属性
const attributes = ref([])
// 弹窗相关
const dialogVisible = ref(false)
const editingAttribute = ref(null)
const attributeForm = reactive({
  name: '',
  value: ''
})

// 判断富文本一开始是否为空
const pded = ref(false)


// 根据地址参数判断是新增还是编辑
if (route.query?.method === 'edit') {
  productForm.id = route.query?.id || ''
  // 编辑模式，填充表单数据
  const loadProductDetail = async () => {
    try {
      subForm.value = addStore.getArticleData()
      console.log('编辑开局获取:', subForm.value)
      previewUrl.value = subForm.value.image || ''
      richtext.value.productId = subForm.value.id || ''
      // 通过id异步获取产品详情
      const productDetail = await getProductAttributesById(richtext.value.productId)
      console.log('获取产品详情:', productDetail)
      // 产品属性
      attributes.value = productDetail.data.attributes || []
      console.log('产品属性:', attributes.value)
      richtext.value.content = productDetail.data.content || ''
      // 如果富文本不为空，设置pded为true
      if (richtext.value.content.trim() !== '') {
        pded.value = true
      }

      oldImage.value = productDetail.data.image || ''

      console.log('编辑模式数据:', subForm.value)
      // 将获取的数据映射到表单数据中，实现数据回显
      if (subForm.value) {
        Object.assign(productForm, {
          brandId: subForm.value.brandId || '',
          name: subForm.value.name || '',
          description: subForm.value.description || '',
          categoryId: subForm.value.categoryId || '',
          image: subForm.value.image || '',
          content: subForm.value.content || ''
        })
      }
    } catch (error) {
      console.error('获取产品详情失败:', error)
      ElMessage.error('获取产品详情失败')
    }
  }
  
  // 立即执行异步函数
  loadProductDetail()
}
  chooseData.value = addStore.getChooseData()


// 选择的图片
const selectedFile = ref(null)

// 触发器
const ddl = ref('') 

// 处理图片变化
const handleImageChange = (file) => {
  if(route.query?.method === 'edit') {
    ddl.value = 1
  }else if (file) {
    ddl.value = 2
  }
  console.log('选择的图片:', file)
  // Element Plus的上传组件传入的file对象可能包含raw属性，需要使用正确的文件对象
  const fileToUse = file.raw || file
  // 使用外部定义的previewUrl ref变量
  previewUrl.value = URL.createObjectURL(fileToUse)
  // 保存选中的文件
  selectedFile.value = fileToUse
  console.log('selectedFile.value:', selectedFile.value)
}










// 表单验证规则
const formRules = reactive({
  name: [
    { required: true, message: '请输入产品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '产品名称长度在2到50个字符之间', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入产品描述', trigger: 'blur' },
    { min: 5, message: '产品描述至少5个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择产品分类', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入产品详情', trigger: 'change' }
  ]
})






// 提交表单
// 图片压缩函数
const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    // 创建FileReader读取图片
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      // 创建Image对象加载图片
      const img = new Image()
      img.src = event.target.result
      img.onload = () => {
        // 创建canvas进行压缩
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        // 设置压缩后的尺寸（保持原比例）
        let width = img.width
        let height = img.height
        const maxWidth = 1024 // 最大宽度
        const maxHeight = 1024 // 最大高度
        
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }
        
        canvas.width = width
        canvas.height = height
        
        // 绘制压缩后的图片
        ctx.drawImage(img, 0, 0, width, height)
        
        // 转换为Blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              // 创建新的File对象
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now()
              })
              resolve(compressedFile)
            } else {
              reject(new Error('图片压缩失败'))
            }
          },
          file.type || 'image/jpeg',
          0.6 // 压缩质量（0-1之间）
        )
      }
      img.onerror = () => reject(new Error('图片加载失败'))
    }
    reader.onerror = () => reject(new Error('文件读取失败'))
  })
}

const handleSubmit = async () => {
  console.log('开始提交表单，当前模式:', route.query?.method)
  console.log('提交的富文本内容:', richtext.value.content)
  console.log('提交前的richtext.productId:', richtext.value.productId)
  
  // 检查是否选择了文件
  // if (!selectedFile.value) {
  //   ElMessage.error('请上传产品封面图片')
  //   return
  // }
  
  // 富文本中的图片已在上传时使用真实地址，无需额外处理
  
  // 将富文本内容添加到表单数据中      
  try {
    // 处理图片上传逻辑
    if (ddl.value === 1) {
      const res = await deleteFile(oldImage.value.split('/').pop())
      console.log('删除旧图片响应:', res)
      // 先压缩图片再上传
      const compressedFile = await compressImage(selectedFile.value)
      console.log('压缩前图片大小:', (selectedFile.value.size / 1024).toFixed(2) + 'KB')
      console.log('压缩后图片大小:', (compressedFile.size / 1024).toFixed(2) + 'KB')
      const ress = await uploadFile(compressedFile)
      // 更新产品表单中的图片路径
      productForm.image = ress.data.url || ress.data
    } else if (ddl.value === 2) {
      // 先压缩图片再上传
      const compressedFile = await compressImage(selectedFile.value)
      console.log('压缩前图片大小:', (selectedFile.value.size / 1024).toFixed(2) + 'KB')
      console.log('压缩后图片大小:', (compressedFile.size / 1024).toFixed(2) + 'KB')
      const ress = await uploadFile(compressedFile)
      // 更新产品表单中的图片路径
      productForm.image = ress.data.url || ress.data
    }
    
    // 确保在编辑模式下productId已设置
    if (route.query?.method === 'edit' && !richtext.value.productId) {
      // 如果productId未设置，尝试从表单或路由参数获取
      richtext.value.productId = productForm.id || route.query?.id
      console.log('编辑模式下补充设置productId:', richtext.value.productId)
    }
    
    // 这里可以发送请求保存产品数据
    console.log('提交的产品数据:', productForm)
    let productId = ''
    
    if (route.query?.method === 'edit') {
      // 编辑模式，更新产品
      const ress = await updateProduct(productForm)
      console.log('更新产品响应:', ress)
      
      // 确保productId存在 - 多层保障机制
      productId = richtext.value.productId || productForm.id || route.query?.id
      console.log('编辑模式下确定的productId:', productId, '来源:', 
        richtext.value.productId ? 'richtext' : (productForm.id ? 'productForm' : (route.query?.id ? 'route' : '无')))
      
      if (!productId) {
        console.error('编辑模式下缺少productId，无法更新产品详情')
        ElMessage.error('缺少产品ID，无法更新产品详情')
        return
      }
      
      // 检查富文本内容
      if (!richtext.value.content) {
        console.error('富文本内容为空')
        ElMessage.error('富文本内容不能为空')
        return
      }
      
      // 构造参数对象
      const detailParams = {
        productId: productId,
        content: richtext.value.content
      }
      
      console.log('准备调用updateProductDetail，参数:', detailParams)
      
      try {
        // 强制调用更新产品详情API
        const resDetail = await updateProductDetailByProductId (detailParams)
        console.log('更新产品详情响应:', resDetail)
        
        if (resDetail.code === 200) {
          ElMessage.success('产品详情更新成功')
        } else {
          ElMessage.error('产品详情更新失败: ' + (resDetail.message || '未知错误'))
        }
      } catch (detailError) {
        console.error('调用updateProductDetailByProductId 接口失败:', detailError)
        ElMessage.error('更新产品详情时出错: ' + (detailError.message || '网络错误'))
      }
    } else {
      // 新增模式，添加产品
      const ress = await addProduct(productForm)
      console.log('添加产品响应:', ress)
      // 新增产品时，将返回的产品ID设置到richtext对象中
      richtext.value.productId = ress.data.id
      productId = ress.data.id
      console.log('产品ID赋值成功:', productId)
      
      // 确保有产品ID才提交详情
      console.log('检查产品ID前的值:', productId)
      if (!productId) {
        ElMessage.error('无法获取产品ID，无法添加产品详情')
        return
      }
      
      // 新增模式，调用添加产品详情API，传递productId和content参数
      const detailParams = {
        productId: productId,
        content: richtext.value.content
      }
      const resDetail = await addProductDetail(detailParams)
      console.log('新增产品详情响应:', resDetail)
      if (resDetail.code === 200) {
        ElMessage.success('产品详情添加成功')
      } else {
        ElMessage.error('产品详情添加失败')
      }
    }
    
    // 批量处理属性变更
    await processAttributeChanges(productId)
    
    // 返回上一页
    setTimeout(() => {
      router.back()
    }, 1500)
  } catch (error) {
    console.error('提交表单失败:', error)
    // 更具体的错误信息
    if (error.response && error.response.data && error.response.data.message) {
      ElMessage.error('提交失败: ' + error.response.data.message)
    } else {
      ElMessage.error('提交失败，请重试')
    }
  }
}

// 批量处理属性变更
const processAttributeChanges = async (productId) => {
  if (!productId) {
    console.error('缺少productId，无法处理属性变更')
    return
  }
  
  console.log('开始处理属性变更，productId:', productId)
  console.log('当前属性列表:', attributes.value)
  
  let hasChanges = false
  
  // 处理删除的属性
  const deletedAttributes = attributes.value.filter(attr => attr._changeStatus === 'deleted')
  if (deletedAttributes.length > 0) {
    hasChanges = true
    console.log('删除的属性数量:', deletedAttributes.length)
    
    for (const attr of deletedAttributes) {
      try {
        await deleteProductAttribute(attr.id)
        console.log('删除属性成功:', attr.id)
      } catch (error) {
        console.error('删除属性失败:', attr.id, error)
        // 继续处理其他属性，不中断整个流程
      }
    }
  }
  
  // 处理更新的属性
  const updatedAttributes = attributes.value.filter(attr => attr._changeStatus === 'updated')
  if (updatedAttributes.length > 0) {
    hasChanges = true
    console.log('更新的属性数量:', updatedAttributes.length)
    
    for (const attr of updatedAttributes) {
      try {
        await updateProductAttribute({
          id: attr.id,
          productId,
          name: attr.name,
          value: attr.value
        })
        console.log('更新属性成功:', attr.id)
      } catch (error) {
        console.error('更新属性失败:', attr.id, error)
        // 继续处理其他属性，不中断整个流程
      }
    }
  }
  
  // 处理新增的属性
  const createdAttributes = attributes.value.filter(attr => attr._changeStatus === 'created')
  if (createdAttributes.length > 0) {
    hasChanges = true
    console.log('新增的属性数量:', createdAttributes.length)
    
    for (const attr of createdAttributes) {
      try {
        await addProductAttribute({
          productId,
          name: attr.name,
          value: attr.value
        })
        console.log('新增属性成功:', attr.name)
      } catch (error) {
        console.error('新增属性失败:', attr.name, error)
        // 继续处理其他属性，不中断整个流程
      }
    }
  }
  
  if (hasChanges) {
    ElMessage.success('产品属性更新成功')
  }
}
  
// 取消操作
const handleCancel = () => {
  ElMessageBox.confirm('确定要取消吗？未保存的内容将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    router.back()
  }).catch(() => {
    // 取消操作
  })
}

// 打开添加属性弹窗
const openAddAttributeDialog = () => {
  editingAttribute.value = null
  attributeForm.name = ''
  attributeForm.value = ''
  dialogVisible.value = true
}

// 打开编辑属性弹窗
const openEditAttributeDialog = (attr) => {
  editingAttribute.value = attr
  attributeForm.name = attr.name
  attributeForm.value = attr.value
  dialogVisible.value = true
}

// 删除属性
const handleDeleteAttribute = (attr) => {
  ElMessageBox.confirm(
    `确定要删除属性「${attr.name}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = attributes.value.findIndex(item => item.id === attr.id)
    if (index !== -1) {
      // 检查是否是临时新增的属性（未提交到服务器的）
      if (attr.id.startsWith('temp_')) {
        // 临时新增的属性直接从数组中移除
        attributes.value.splice(index, 1)
      } else {
        // 已存在的属性标记为待删除
        attributes.value[index] = {
          ...attributes.value[index],
          _changeStatus: 'deleted'
        }
      }
    }
    
    ElMessage.success('属性已标记为删除')
  }).catch(() => {
    // 用户取消删除，无需处理
  })
}

// 保存属性
const handleSaveAttribute = () => {
  if (!attributeForm.name.trim()) {
    ElMessage.error('请输入属性名称')
    return
  }
  
  if (!attributeForm.value.trim()) {
    ElMessage.error('请输入属性值')
    return
  }
  
  if (editingAttribute.value) {
    // 更新属性
    const index = attributes.value.findIndex(attr => attr.id === editingAttribute.value.id)
    if (index !== -1) {
      attributes.value[index] = {
        ...attributes.value[index],
        name: attributeForm.name,
        value: attributeForm.value,
        _changeStatus: 'updated' // 标记为已更新
      }
    }
    
    ElMessage.success('属性已更新')
  } else {
    // 添加新属性，使用临时ID，提交时会替换
    const tempId = `temp_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    attributes.value.push({
      id: tempId,
      name: attributeForm.name,
      value: attributeForm.value,
      _changeStatus: 'created' // 标记为新增
    })
    
    ElMessage.success('属性已添加')
  }
  
  dialogVisible.value = false
}

// 组件销毁时的清理工作
onUnmounted(() => {
  // 销毁富文本编辑器实例
  if (editorRef.value) {
    editorRef.value.destroy()
  }
  
  // 无需清理临时URL，图片已直接上传并使用真实地址
})
</script>
  


<template>
  <div class="product-detail-container">
    <div class="pagehead">
      <h2 class="page-title" v-if="route.query?.method !== 'edit'">添加产品</h2>
      <h2 class="page-title" v-else>编辑产品</h2>
      <el-button type="primary" @click="router.back()">返回</el-button>      
    </div>
    <!-- 表单区域 -->
    <el-form
      ref="productFormRef"
      :model="productForm"
      :rules="formRules"
      label-width="5.208vw"
      class="product-form"
    >
      <!-- 上半部分：基本信息 -->
      <div class="basic-info-section">
        <div class="headers">
           <h3 class="section-title">基本信息</h3>
           <div class="button"></div>
        </div>
       
        <el-form-item label="产品名称" prop="name">
          <el-input
            v-model="productForm.name"
            placeholder="请输入产品名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="封面图片" prop="image">
         <el-upload
          class="avatar-uploader"
          :show-file-list="false"
          :on-change="handleImageChange"
  >
    <img v-if="previewUrl" :src="previewUrl" class="avatar" />
    <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
  </el-upload>
          <div class="upload-tip">请上传产品封面图片建议尺寸1:1</div>
        </el-form-item>
        <el-form-item label="产品描述" prop="description">
          <el-input
            v-model="productForm.description"
            type="textarea"
            placeholder="请输入产品描述"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="品牌ID" prop="brandId" v-if="false">
          <el-input
            v-model="productForm.brandId"
            placeholder="品牌ID"
            type="hidden"
          />
        </el-form-item>
        <el-form-item label="产品分类" prop="categoryId">
          <el-select
            v-model="productForm.categoryId"
            placeholder="请选择产品分类"
            clearable
          >
            <el-option
              v-for="category in chooseData"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
      </div>
      
      <!-- 产品属性展示区域 -->
      <div class="attributes-section" v-if="route.query?.method === 'edit' || (route.query?.method !== 'edit')">
        <div class="headers">
          <h3 class="section-title">产品属性</h3>
          <div class="button">
            <el-button type="primary" size="small" @click="openAddAttributeDialog">
              <el-icon><Plus /></el-icon>
              添加属性
            </el-button>
          </div>
        </div>
        
        <div class="attributes-list">
          <div v-for="attr in attributes" :key="attr.id" class="attribute-item">
            <span class="attribute-label">{{ attr.name }}:</span>
            <span class="attribute-value">{{ attr.value }}</span>
            <div class="attribute-actions">
              <el-button type="text" size="small" @click="openEditAttributeDialog(attr)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button type="text" size="small" @click="handleDeleteAttribute(attr)" danger>
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 属性编辑弹窗 -->
      <el-dialog v-model="dialogVisible" title="编辑产品属性" width="20.833vw">
        <el-form :model="attributeForm" label-width="4.167vw">
          <el-form-item label="属性名称">
            <el-input v-model="attributeForm.name" placeholder="请输入属性名称" />
          </el-form-item>
          <el-form-item label="属性值">
            <el-input v-model="attributeForm.value" placeholder="请输入属性值" />
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="handleSaveAttribute">确定</el-button>
          </span>
        </template>
      </el-dialog>
      
      <!-- 富文本编辑器区域 -->
      <div class="editor-section">
        <div class="headers">
          <h3 class="section-title">产品详情</h3>
          <div class="button"></div>
        </div>
        
        <div class="editor-container">
          <!-- 工具栏 -->
          <div class="toolbar-wrapper">
            <Toolbar
              :editor="editorRef"
              :default-config="toolbarConfig"
              :mode="mode"
            />
          </div>
          <!-- 编辑器 -->
          <div class="editor-wrapper">
            <Editor
              v-model="richtext.content"
              :default-config="editorConfig"
              :mode="mode"
              @onCreated="handleCreated"
              placeholder="请输入产品详情内容"
            />
          </div>
        </div>
      </div>
      
      <!-- 操作按钮 -->
      <div class="form-actions">
        <el-button type="primary" @click="handleSubmit">确定</el-button>
        <el-button @click="handleCancel">取消</el-button>
      </div>
    </el-form>
  </div>
</template>


  <style scoped>
  .pagehead {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.042vw;
  }

  .product-detail-container {
    padding: 1.042vw;
    background-color: #f5f7fa;
    min-height: 100vh;
  }
  
  .page-title {
    margin-bottom: 1.042vw;
    color: #333;
    font-size: 1.042vw;
    font-weight: 600;
  }
  
  .product-form {
    background-color: #fff;
    padding: 1.042vw;
    border-radius: 0.417vw;
    box-shadow: 0 0.104vw 0.625vw 0 rgba(0, 0, 0, 0.1);
  }
  
  .basic-info-section {
    margin-bottom: 1.563vw;
  }
  
  /* 编辑器区域样式 */
  .editor-section {
    margin-bottom: 1.563vw;
  }
  
  .editor-container {
    border: 0.052vw solid #dcdfe6;
    border-radius: 0.208vw;
    overflow: hidden;
  }
  
  .toolbar-wrapper {
    border-bottom: 0.052vw solid #dcdfe6;
  }
  
  .editor-wrapper {
    height: 20.833vw;
    overflow-y: auto;
  }
  
  /* 编辑器工具栏样式覆盖 */
  .w-e-toolbar {
    border: none;
    background-color: #f5f7fa;
  }
  
  /* 编辑器内容区域样式覆盖 */
  .w-e-editor {
    border: none;
  }
  
  /* 响应式设计中的编辑器样式 */
   @media (max-width: 768px) {
     .editor-wrapper {
       height: 15.625vw;
     }
   }
   
    .section-title {
    font-size: 0.833vw;
    font-weight: 600;
    color: #606266;
    margin-bottom: 0.781vw;
    padding-bottom: 0.521vw;
    border-bottom: 0.052vw solid #ebeef5;
  }
  

  
  /* 封面图片上传样式 */
  .cover-upload {
    width: 7.813vw;
    height: 7.813vw;
  }
  
  .cover-upload :deep(.el-upload) {
    width: 100%;
    height: 100%;
  }
  
  .cover-upload :deep(.el-upload-dragger) {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .cover-upload :deep(.el-upload--picture-card) {
    width: 100%;
    height: 100%;
  }
  
  .cover-preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .cover-upload-actions {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    background: rgba(0, 0, 0, 0.5);
    color: white;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 1.563vw;
    cursor: pointer;
  }
  
  .upload-tip {
    margin-top: 0.521vw;
    color: #909399;
    font-size: 0.625vw;
  }
  
  /* 控制图片预览大小 */
  .avatar {
    width: 6.25vw;
    height: 6.25vw;
    object-fit: cover;
    border-radius: 0.417vw;
  }
  
  /* 优化上传图标容器样式 */
  .avatar-uploader-icon {
    width: 6.25vw;
    height: 6.25vw;
    background-color: #f0f2f5;
    border: 0.052vw dashed #dcdfe6;
    border-radius: 0.417vw;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 1.25vw;
    transition: all 0.3s;
  }
  
  .avatar-uploader-icon:hover {
    border-color: #409eff;
    color: #409eff;
  }


  
  /* 产品属性区域样式 */
  .attributes-section {
    margin-bottom: 0.781vw;
    padding: 0.417vw;
    background-color: #fafafa;
    border-radius: 0.208vw;
    border: 0.052vw solid #ebeef5;
    /* 响应式容器 */
    box-sizing: border-box;
  }
  
  .attributes-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.417vw;
  }
  
  .attribute-item {
    display: flex;
    align-items: center;
    padding: 0.313vw 0.521vw;
    background-color: #fff;
    border: 0.052vw solid #dcdfe6;
    border-radius: 0.156vw;
    min-width: 7.292vw;
    flex: 1;
    max-width: calc(50% - 0.208vw);
    font-size: 0.625vw;
    /* 确保内容不会溢出 */
    overflow: hidden;
    box-sizing: border-box;
  }
  
  .attribute-actions {
    margin-left: auto;
    display: flex;
    gap: 0.26vw;
    /* 确保操作按钮不会被挤压 */
    flex-shrink: 0;
  }
  
  .attribute-item .el-button--text {
    padding: 0 0.26vw;
    /* 确保按钮在小屏幕上也能正常点击 */
    min-width: 1.25vw;
    height: 1.25vw;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  /* 响应式设计优化 */
   @media (max-width: 768px) {
    .attributes-section {
      padding: 0.313vw;
      margin-bottom: 0.521vw;
    }
    
    .attributes-list {
      gap: 0.313vw;
    }
    
    .attribute-item {
      /* 在移动设备上改为单列布局 */
      max-width: 100%;
      min-width: auto;
      padding: 0.417vw;
      font-size: 0.573vw;
    }
    
    .attribute-label {
      font-size: 0.521vw;
      margin-right: 0.208vw;
    }
    
    .attribute-value {
      font-size: 0.573vw;
      /* 确保在小屏幕上有足够的空间显示内容 */
      flex: 1;
      min-width: 0;
    }
    
    .attribute-actions {
      gap: 0.156vw;
    }
    
    .attribute-item .el-button--text {
      padding: 0 0.208vw;
      min-width: 1.042vw;
      height: 1.042vw;
    }
  }
  
  @media (max-width: 480px) {
   .attributes-section {
    padding: 0.208vw;
   }
    
    .attribute-item {
      padding: 0.313vw;
      font-size: 0.521vw;
    }
    
    .attribute-label {
      font-size: 0.469vw;
    }
    
    .attribute-value {
      font-size: 0.521vw;
    }
    
    /* 在极小屏幕上优化按钮显示 */
    .attribute-actions {
      gap: 0.104vw;
    }
    
    .attribute-item .el-button--text {
      padding: 0 0.156vw;
    }
  }
  
  .attribute-label {
    font-size: 0.573vw;
    color: #909399;
    margin-right: 0.313vw;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }
  
  .attribute-value {
    font-size: 0.625vw;
    color: #303133;
    word-break: break-all;
    flex: 1;
  }
  
  .form-actions {
    margin-top: 1.042vw;
    text-align: right;
    padding-top: 1.042vw;
    border-top: 0.052vw solid #ebeef5;
  }
  
  .form-actions .el-button {
    margin-left: 0.521vw;
  }
  
  /* 响应式设计 */
  @media (max-width: 768px) {
    .product-detail-container {
      padding: 0.521vw;
    }
    
    .product-form {
      padding: 0.781vw;
    }
    
    .attribute-item {
      max-width: 100%;
    }
  }
</style>