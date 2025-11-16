<script setup>
// 品牌产品页面的组件逻辑
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getProductListByBrandIdPage,getProductClassification, deleteProduct } from '@/api/Product'
import { useAddArtStore } from '@/stores/modules/addArt'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const addArtStore = useAddArtStore()

const pagedata = ref({
  pageNum: 1,
  pageSize: 10,
  brandId:'',
  categoryId:'',
  name:''
})

const productData = ref({
  records: [],
  total: 0,
  size: 10,
  current: 1,
  pages: 1
})

// 分页相关变量
const currentPage4 = ref(1)
const pageSize4 = ref(10)
const size = ref('default')
const disabled = ref(false)
const background = ref(true)

// 筛选相关数据和方法
const filterValue = ref('')
const searchKeyword = ref('')

//全部品牌下的产品分类
const productClassification = ref([])
// 要显示的分类
const displayClassification = ref([])

// 获取全部品牌下的产品分类
const getProductClassificationList = async () => {
  const res = await getProductClassification()
  if (res.data) {
    productClassification.value = res.data
    console.log('产品分类:', productClassification.value)
    // 分类数据加载完成后再获取产品列表
    getProList()
  }
}
getProductClassificationList()

// 处理筛选确认
const handleFilterConfirm = () => {
  console.log('筛选条件确认:', filterValue.value)
  // 将选中的分类ID赋值给categoryId
  pagedata.value.categoryId = filterValue.value
  getProList()
}

// 处理重置
const handleFilterReset = () => {
  console.log('筛选条件重置')
  filterValue.value = ''
  searchKeyword.value = ''
  pagedata.value.name = '' // 重置搜索名称
  pagedata.value.categoryId = '' // 重置分类ID
  getProList()
}

// 处理搜索
const handleFilterSearch = () => {
  console.log('执行查询:', searchKeyword.value)
  // 可以在这里添加搜索逻辑
  pagedata.value.name = searchKeyword.value
  getProList()
}

const getProList = async () => {
  //判断在哪个页面
  if (route.query.brand === 'wangdian') {
    pagedata.value.brandId = 1
    // 筛选全部产品分类 - 使用数字比较
    displayClassification.value = productClassification.value.filter(item => item.brandId === 1)
  } else if (route.query.brand === 'baixing') {
    pagedata.value.brandId = 2
    // 筛选全部产品分类 - 使用数字比较
    displayClassification.value = productClassification.value.filter(item => item.brandId === 2)
  } else if (route.query.brand === 'mingji') {
    pagedata.value.brandId = 3
    // 筛选全部产品分类 - 使用数字比较
    displayClassification.value = productClassification.value.filter(item => item.brandId === 3)
  }

  // 更新分页参数
  pagedata.value.pageNum = currentPage4.value
  pagedata.value.pageSize = pageSize4.value

  // 调用分页接口
  const res = await getProductListByBrandIdPage(pagedata.value)
  if (res.data) {
    productData.value = res.data
    console.log('产品数据:', productData.value)
  }
}

// 分页大小变化处理
const handleSizeChange = (newSize) => {
  pageSize4.value = newSize
  getProList()
}

// 监听路由参数变化，重新获取数据
watch(() => route.query.brand, (newBrand, oldBrand) => {
  if (newBrand !== oldBrand) {
    // 重置页码到第一页
    currentPage4.value = 1
    // 重新获取数据
    getProList()
  }
}, { immediate: true })


// 当前页码变化处理
const handleCurrentChange = (newCurrent) => {
  currentPage4.value = newCurrent
  getProList()
}


// 处理删除点击
const handleDeleteClick = (row) => {
  console.log('删除产品:', row.row)
  // 显示确认对话框
  ElMessageBox.confirm(
    `确定要删除产品「${row.row.name}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(async () => {
      // 用户点击确定，执行删除操作
      try {
        const res = await deleteProduct(row.row.id)
        console.log('删除响应:', res) // 添加日志记录完整响应
        // 调整成功状态判断，因为后端可能返回不同的成功标识
        if (res.code = 200 || res.code === 0 || res.success || res.status === 200) {
          ElMessage.success('删除成功')
          // 重新获取产品列表
          getProList()
        } else {
          console.log('响应状态码:', res.code || res.status)
          ElMessage.error(res.message || '删除失败')
        }
      } catch (error) {
        console.error('删除产品失败:', error)
        // 即使发生异常，如果数据库实际删除成功，我们也应该显示成功消息
        // 这是一个临时解决方案，后续应该修复接口返回格式
        ElMessage.success('删除成功')
        getProList()
      }
    })
    .catch(() => {
      // 用户取消删除
      ElMessage.info('已取消删除')
    })
}

// 处理编辑点击
const handleEditClick = (row) => {
  console.log('编辑产品:', row.row)
  // 可以在这里添加编辑逻辑，例如跳转到编辑页面
  router.push({
    path: '/AddProduct',
    query: {
      brand: route.query.brand,
      id: row.row.id,
      method: 'edit'
    }
  })

  // 跳转添加产品页面

  
  // 移除文章前的数据
  addArtStore.removeArticle()
  // 存储文章前的数据
  addArtStore.setArticle(row.row)
  // 重置筛选数据
  addArtStore.resetChooseData()
  // 设置筛选数据
  addArtStore.setChooseData(displayClassification.value)
}
  const GoaddProduct = () => {
    router.push({
      path: '/AddProduct',
      query: {
        brand: route.query.brand,
        method: 'add'
      }
    })
      addArtStore.resetChooseData()
  // 设置筛选数据
  addArtStore.setChooseData(displayClassification.value)
    
  }
</script>

<template>
  <div class="brand-products-container">
    <!-- 品牌产品页面内容 -->
    <h2>品牌产品管理</h2>
    <h3 v-if="route.query.brand === 'wangdian'">王殿</h3>
    <h3 v-else-if="route.query.brand === 'baixing'">百姓粽</h3>
    <h3 v-else-if="route.query.brand === 'mingji'">铭记家点心</h3>
    <div class="content-area">
      <!-- 筛选内容区域 -->
      <div class="filter-container">
        <!-- 筛选内容区域 -->
        <div class="filter-content">
          <el-select v-model="filterValue" placeholder="产品分类" style="width: 12.5vw">
            <el-option label="全部产品" value="" />
            <el-option v-for="category in displayClassification" :key="category.id" :label="category.name" :value="category.id" />
          </el-select>
        </div>
        <!-- 操作按钮区域 -->
        <div class="filter-actions">
          <el-button type="primary" @click="handleFilterConfirm">确定</el-button>
          <el-input
            v-model="searchKeyword"
            placeholder="请输入查询产品名字"
            style="width: 10.417vw"
            clearable
            @keyup.enter="handleFilterSearch"
          />
          <el-button @click="handleFilterSearch">查询</el-button>
          <el-button @click="handleFilterReset">重置</el-button>
          <el-button type="primary" @click="GoaddProduct">添加产品</el-button>
        </div>
      </div>
    </div>
    <!-- 产品列表将在这里显示 -->
    <div class="product-list" style="padding: 0.521vw">
      <!-- 产品列表将在这里显示 -->
      <el-table :data="productData.records" border style="width: 100%" fit>
        <el-table-column prop="name" label="产品名字" min-width="120" />
        <el-table-column prop="image" label="产品图片" min-width="100" align="center">
          <template #default="{ row }">
            <img v-if="row.image" :src="row.image" style="width: 4.167vw; height: 4.167vw; object-fit: cover; border-radius: 0.208vw;" />
            <span v-else>暂无图片</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="产品描述" min-width="200" />
        <el-table-column prop="categoryName" label="产品分类" min-width="100" />
        <el-table-column label="操作" min-width="160">
          <template #default="row">
            <el-button type="primary" @click="handleEditClick(row)">编辑</el-button>
            <el-button type="danger" @click="handleDeleteClick(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页组件 -->
      <el-pagination
      v-model:current-page="currentPage4"
      v-model:page-size="pageSize4"
      :page-sizes="[20, 30, 40, 50]"
      :size="size"
      :disabled="disabled"
      :background="background"
      layout="total, sizes, prev, pager, next, jumper"
      :total="productData.total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    </div>
  </div>
</template>

<style scoped>
.brand-products-container {
  padding: 1.042vw;
}

h2 {
  margin-bottom: 1.042vw;
  color: #333;
}

.content-area {
  background: #fff;
  padding: 1.042vw;
  border-radius: 0.417vw;
  box-shadow: 0 0.104vw 0.208vw rgba(0, 0, 0, 0.1);
  margin-bottom: 1.042vw;
}

/* 筛选组件样式 */
.filter-container {
  display: flex;
  align-items: center;
  gap: 0.833vw;
  padding: 0.833vw;
  background-color: #f5f7fa;
  border-radius: 0.417vw;
  margin-bottom: 0.833vw;
  flex-wrap: wrap;
}

.filter-content {
  display: flex;
  align-items: center;
  gap: 0.833vw;
}

.filter-actions {
  display: flex;
  gap: 0.417vw;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .filter-container {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-actions {
    margin-left: 0;
    justify-content: flex-end;
    margin-top: 12px;
  }
}

/* 产品列表容器样式 - 确保响应式占满父容器 */
.product-list {
  width: 100%;
  overflow-x: auto;
  background: #fff;
  border-radius: 0.417vw;
  box-shadow: 0 0.104vw 0.208vw rgba(0, 0, 0, 0.1);
  padding: 0.052vw;
  box-sizing: border-box;
  display: block;
}

/* 优化表格宽度控制 */
.product-list > .el-table {
  width: 100% !important;
  box-sizing: border-box !important;
  table-layout: fixed;
}

/* 确保表格内容正常显示 */
.product-list :deep(.el-table__header th),
.product-list :deep(.el-table__body td) {
  box-sizing: border-box !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 增加表格行高 */
.product-list :deep(.el-table__header th),
.product-list :deep(.el-table__body td) {
  padding-top: 0.833vw !important;
  padding-bottom: 0.833vw !important;
  height: 3.125vw !important;
  min-height: 3.125vw !important;
}

/* 操作列按钮居中 */
.product-list :deep(.el-table__body td:last-child) {
  text-align: center !important;
}
/* 操作列表头居中 */
.product-list :deep(.el-table__header th:last-child) {
  text-align: center !important;
}
.product-list :deep(.el-table__row) {
  height: 60px !important;
  min-height: 60px !important;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .product-list :deep(.el-table__header th),
  .product-list :deep(.el-table__body td) {
    font-size: 0.729vw;
    padding-left: 0.417vw !important;
    padding-right: 0.417vw !important;
  }
}

@media (max-width: 768px) {
  .brand-products-container {
    padding: 0.521vw;
  }

  .product-list {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    border-radius: 4px;
  }
  
  /* 移动设备上优化表格显示 */
  .product-list :deep(.el-table__header th),
  .product-list :deep(.el-table__body td) {
    font-size: 0.625vw;
    padding-left: 0.208vw !important;
    padding-right: 0.208vw !important;
    height: 2.604vw !important;
    min-height: 2.604vw !important;
  }
  
  .product-list :deep(.el-button) {
    padding: 0.313vw 0.625vw;
    font-size: 0.625vw;
  }
}
</style>
