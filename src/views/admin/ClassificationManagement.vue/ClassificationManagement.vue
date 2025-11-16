<script setup>
import {ref} from 'vue'
import { getProductClassificationPage, addProductClassification, updateProductClassification, deleteProductClassification } from '@/api/Product'
//分类列表
const categoryList = ref([])

// 弹窗控制和表单数据
const showAddDialog = ref(false)
const editingCategory = ref(null)
const formData = ref({
  name: '',
  brandId: ''
})
const loading = ref(false)

// 关闭弹窗的方法
const closeDialog = () => {
  showAddDialog.value = false
  formData.value = { name: '', brandId: '' }
  editingCategory.value = null
}

// 搜索参数
const searchKeyword = ref('')
const selectedBrand = ref('')

// 分页
const page = ref({
  pageNum: 1,//当前页码
  pageSize: 20//每页显示条数
})
// 总条数
const total = ref(0)
const background = ref(true)

// 处理页面大小变化
const handleSizeChange = (newSize) => {
  page.value.pageSize = newSize
  getCategoryList()
}

// 处理页码变化
const handleCurrentChange = (newCurrent) => {
  page.value.pageNum = newCurrent
  getCategoryList()
}

// 处理搜索
const handleSearch = () => {
  page.value.pageNum = 1
  getCategoryList()
}

// 获取分类列表
const getCategoryList = async () => {
  try {
    loading.value = true
    const params = {
      ...page.value
    }
    
    if (searchKeyword.value.trim()) {
      params.name = searchKeyword.value.trim()
    }
    // 同时考虑selectedBrand和formData.brandId，优先使用selectedBrand
    const brandValue = selectedBrand.value || formData.value.brandId
    if (brandValue) {
      params.brandId = brandValue
    }
    
    const res = await getProductClassificationPage(params)
    console.log('获取分类列表成功:', res)
    categoryList.value = res.data || { records: [] }
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('获取分类列表失败:', error)
    categoryList.value = { records: [] }
  } finally {
    loading.value = false
  }
}

const text = ref({
  pageNum: 1,
  pageSize: 20,
  brandId: 1
})
const test = async () => {
  const res = await getProductClassificationPage(text.value)
  console.log('测试:', res)
}
test()
// 删除分类
const onDelChannel = async (row) => {
  console.log('删除分类:', row)
  try {
    if (confirm(`确定要删除分类"${row.name}"吗？`)) {
      loading.value = true
      // 调用删除API
      await deleteProductClassification(row.id)
      console.log('分类删除成功')
      alert('分类删除成功')
      getCategoryList()
    }
  } catch (error) {
    console.error('删除分类失败:', error)
    alert('删除分类失败，请重试')
  } finally {
    loading.value = false
  }
}

// 保存分类
const saveCategory = async () => {
  if (!formData.value.name.trim()) {
    alert('请输入分类名称')
    return
  }
  
  try {
    loading.value = true
    
    if (editingCategory.value) {
      // 更新分类
      await updateProductClassification(formData.value)
      console.log('分类更新成功')
      alert('分类更新成功')
    } else {
      // 添加分类
      await addProductClassification(formData.value)
      console.log('分类添加成功')
      alert('分类添加成功')
    }
    
    closeDialog()
    getCategoryList()
  } catch (error) {
    console.error('保存分类失败:', error)
    alert('保存分类失败，请重试')
  } finally {
    loading.value = false
  }
}

// 初始化加载数据
getCategoryList()


// 打开编辑弹窗并回显数据
const onEditChannel = (row) => {
  console.log('编辑分类:', row)
  editingCategory.value = row.id
  formData.value = {
    id: row.id,
    name: row.name,
    brandId: row.brandId
  }
  showAddDialog.value = true
}



</script>

<template>
  <div class="classification-management">
    <h1>分类管理</h1>
    
    <!-- 上面盒子：分类筛选和添加分类按钮 -->
    <div class="filter-box">
      <div class="filter-section">
        <el-select 
          v-model="selectedBrand" 
          placeholder="选择分类品牌" 
          clearable
          class="brand-select"
          @change="handleSearch"
        >
          <el-option label="所有品牌" value="" />
          <el-option label="王殿" value="1" />
          <el-option label="百姓粽" value="2" />
          <el-option label="铭记家点心" value="3" />
        </el-select>
      </div>
      <div class="action-section">
        <el-button type="primary" @click="showAddDialog = true">
          <i class="el-icon-plus"></i> 添加分类
        </el-button>
      </div>
    </div>
    
    <!-- 下面盒子：分类表单 -->
    <div class="table-box" >
      <el-table :data="categoryList.records ? [...categoryList.records].reverse() : []"  style="width: 100%" fit table-layout="auto">
        <el-table-column prop="id" label="分类ID" class-name="col-id" />
        <el-table-column prop="name" label="分类名字" class-name="col-name" />
        <el-table-column prop="brandId" label="分类品牌" class-name="col-brand">
          <template #default="{ row }">
            <span v-if="row.brandId === 1 || row.brandId === '1'">王殿</span>
            <span v-else-if="row.brandId === 2 || row.brandId === '2'">百姓粽</span>
            <span v-else-if="row.brandId === 3 || row.brandId === '3'">铭记家点心</span>
            <span v-else>{{ row.brandId || '-' }}</span>
          </template>
        </el-table-column>
           <el-table-column label="操作" align="center" class-name="col-actions">
             <template #default="{row, $index}">
               <div class="action-buttons">
                 <el-button @click="onEditChannel(row, $index)"  class="action-btn">编辑</el-button>
                 <el-button @click="onDelChannel(row, $index)"  class="action-btn">删除</el-button>
               </div>
             </template>
           </el-table-column>
      </el-table>
    </div>
    

    
    <!-- 添加/编辑分类对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="editingCategory ? '编辑分类' : '添加分类'"
      width="26.042vw"
      @close="closeDialog"
    >
      <el-form :model="formData" label-width="100px">
        <el-form-item label="分类名称">
          <el-input v-model="formData.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类品牌">
          <el-select v-model="formData.brandId" placeholder="请选择分类品牌">
            <el-option label="王殿" value="1" />
            <el-option label="百姓粽" value="2" />
            <el-option label="铭记家点心" value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="saveCategory" :loading="loading">确定</el-button>
      </template>
    </el-dialog>
    <div class="pagination-section">
     <el-pagination
      v-model:current-page="page.pageNum"
      v-model:page-size="page.pageSize"
      :page-sizes="[10, 20, 30, 40]"
      :background="background"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    </div>
  </div>
</template>



<style scoped>
.classification-management {
  padding: 1.042vw;
}

h1 {
  margin-bottom: 1.042vw;
  color: #333;
}

/* 筛选盒子样式 */
.filter-box {
  background: #fff;
  padding: 1.042vw;
  border-radius: 0.417vw;
  box-shadow: 0 0.104vw 0.208vw rgba(0, 0, 0, 0.1);
  margin-bottom: 1.042vw;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.781vw;
}

.filter-section {
  display: flex;
  gap: 0.781vw;
  align-items: center;
  flex-wrap: wrap;
}

.search-input {
  width: 15.625vw;
}

.brand-select {
  width: 10.417vw;
}

/* 表格盒子样式 */
.table-box {
  background: #fff;
  border-radius: 0.417vw;
  box-shadow: 0 0.104vw 0.208vw rgba(0, 0, 0, 0.1);
  padding: 0.781vw;
  box-sizing: border-box;
  overflow-x: auto; /* 添加水平滚动条 */
  margin-bottom: 1.042vw;
}

.table-box :deep(.el-table__header-wrapper),
.table-box :deep(.el-table__body-wrapper) {
  overflow-x: auto;
}

.table-box :deep(.el-table .cell) {
  white-space: normal;
  word-break: break-word;
}

.table-box :deep(th.col-id),
.table-box :deep(td.col-id) { width: 8vw; }
.table-box :deep(th.col-name),
.table-box :deep(td.col-name) { width: 28vw; }
.table-box :deep(th.col-brand),
.table-box :deep(td.col-brand) { width: 26vw; }
.table-box :deep(th.col-actions),
.table-box :deep(td.col-actions) { width: 12vw; }

/* 分页部分样式 */
.pagination-section {
  margin-top: 1.042vw;
  padding: 0 1.042vw 1.042vw;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .classification-management {
    padding: 0.521vw;
  }
  
  .filter-box {
    flex-direction: column;
    align-items: stretch;
    gap: 0.521vw;
  }
  
  .filter-section {
    flex-direction: column;
    align-items: stretch;
    gap: 0.521vw;
  }
  
  .search-input,
  .brand-select {
    width: 100%;
  }
  
  .pagination-section {
    padding: 0 0.521vw 0.781vw;
  }
}

/* 操作按钮容器样式 */
.action-buttons {
  display: flex;
  gap: 0.417vw;
  justify-content: center;
}

:deep(.action-btn) {
  padding: 0 0.625vw;
}
</style>
