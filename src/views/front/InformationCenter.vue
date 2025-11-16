<script setup>
import { ref, onMounted } from 'vue'
import { getAllAdvertisements } from '@/api/Advertisement'
import { getArticleCategoryList, getArticleList } from '@/api/Article'
import router from '@/router'

// 获取信息中心广告
const advertisements = ref()

// 获取广告列表
const getAdvertisements = async () => {
    try {
        const res = await getAllAdvertisements()
        advertisements.value = res.data.filter(item => item.position === '资讯页')
    } catch (error) {
        console.error('获取广告列表失败:', error)
    }
}

// 格式化浏览量显示
const formatViewCount = (count) => {
  if (count === null || count === undefined) {
    return '0'
  }
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}

// 主分类和子分类状态
const activeCategory = ref('')
const activeCategoryId = ref('')
const activeSubCategory = ref('全部')
const activeBrandId = ref('')

// 分类数据
const categories = ref([])
// 子分类数据 - 包含品牌ID
const subCategories = ref([
  { name: '全部', brandId: '' },
  { name: '王殿', brandId: '1' },
  { name: '百姓棕', brandId: '2' },
  { name: '铭记家点心', brandId: '3' }
])

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)

// 真实内容数据
const infoList = ref([])

// 切换主分类
const switchCategory = (category) => {
  // 只有当点击的不是当前激活的分类时才执行切换
  if (activeCategory.value !== category.name) {
    activeCategory.value = category.name
    activeCategoryId.value = category.id
    currentPage.value = 1 // 切换分类时重置到第一页
    fetchData() // 调用API获取数据
  }
}

// 切换子分类
const switchSubCategory = (subCategory) => {
  // 只有当点击的不是当前激活的子分类时才执行切换
  if (activeSubCategory.value !== subCategory.name) {
    activeSubCategory.value = subCategory.name
    activeBrandId.value = subCategory.brandId
    currentPage.value = 1 // 切换子分类时重置到第一页
    fetchData() // 调用API获取数据
  }
}

// 分页变化处理
const handlePageChange = (pageNum) => {
  currentPage.value = pageNum
  fetchData()
}

// 获取数据的方法 - 只渲染已发布(publishStatus=1)的文章
const fetchData = async () => {
  try {
    loading.value = true

    // 构建请求参数
    const params = {
      pageNum: currentPage.value,
      pageSize: pageSize.value
    }

    // 如果有品牌ID，添加到参数中（对应子分类）
    if (activeBrandId.value) {
      params.brandId = activeBrandId.value
    }

    // 如果有分类ID，添加到参数中（对应主分类）
    if (activeCategoryId.value) {
      params.categoryId = activeCategoryId.value
    }

    console.log('请求参数:', params)

    // 调用真实API获取数据
    const response = await getArticleList(params)

    if (response && response.code === '200' && response.data) {
      // 过滤只保留已发布(publishStatus=1)的文章
      const publishedArticles = response.data.records.filter(item => item.publishStatus === 1)

      // 格式化数据，只保留需要的字段
      infoList.value = publishedArticles.map(item => ({
        id: item.id,
        title: item.title,
        createdAt: item.createdAt || '',
        viewCount: item.viewCount
      }))

      // 更新分页信息
      total.value = response.data.total
    }
  } catch (error) {
    console.error('获取文章列表失败:', error)
    infoList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取分类数据
const loadCategories = async () => {
  try {
    const response = await getArticleCategoryList()
    if (response && response.code === '200' && response.data) {
      categories.value = response.data
      // 如果有分类数据，设置第一个为默认激活分类
      if (categories.value.length > 0) {
        activeCategory.value = categories.value[0].name
        activeCategoryId.value = categories.value[0].id
      }
    }
  } catch (error) {
    console.error('获取分类数据失败:', error)
    // 如果API调用失败，使用默认分类数据
    categories.value = [
      { id: 1, name: '食品行业知识' },
      { id: 2, name: '品牌故事' },
      { id: 3, name: '节令美食推荐' }
    ]
    if (categories.value.length > 0) {
      activeCategory.value = categories.value[0].name
      activeCategoryId.value = categories.value[0].id
    }
  }
}

// 组件挂载时获取数据
onMounted(async () => {
  await Promise.all([
    loadCategories(),
    getAdvertisements()
  ])
  // 分类加载完成后获取数据
  fetchData()
})
</script>

<template>
  <!-- 图片 -->
  <div class="container">
    <div class="breadcrumb-nav">
      <router-link :to="{ name: 'home' }" class="breadcrumb-link">首页</router-link>
      <span class="breadcrumb-separator">/</span>
      <router-link :to="{ name: 'information-center' }" class="breadcrumb-link"
        >资讯中心</router-link
      >
    </div>
  </div>

  <div class="container-fluid banner-container">
    <img v-if="advertisements && advertisements.length > 0" :src="advertisements[0].imageUrl" alt="资讯图片" class="info-banner-img" />
      <div v-else class="info-banner-placeholder" style="width: 100%; height: 280px; background-color: #f5f5f5; display: flex; align-items: center; justify-content: center;">资讯横幅占位图</div>
  </div>
  <!-- 内容 -->
  <div class="content">
    <!-- 主分类切换 -->
    <div class="main-categories">
      <div
        v-for="category in categories"
        :key="category.id"
        :class="['category-tab', { active: activeCategory === category.name }]"
        @click="switchCategory(category)"
      >
        {{ category.name }}
      </div>
    </div>

    <!-- 子分类 -->
    <div class="sub-categories">
      <div
        v-for="subCategory in subCategories"
        :key="subCategory.brandId"
        :class="['sub-category', { active: activeSubCategory === subCategory.name }]"
        @click="switchSubCategory(subCategory)"
      >
        {{ subCategory.name }}
      </div>
    </div>

    <!-- 内容展示区 -->
    <div class="info-list-container">
      <div class="info-list">
        <!-- 动态渲染内容行 - 只显示已发布的文章 -->
        <div
          v-for="item in infoList"
          :key="item.id"
          class="info-item"
          @click="router.push(`/article?id=${item.id}`)"
        >
          <div class="info-title">{{ item.title }}</div>
          <div class="info-meta">
            <div class="info-date">{{ item.createdAt.split(' ')[0] }}</div>
            <div class="info-views">浏览量:{{ formatViewCount(item.viewCount) }}</div>
          </div>
        </div>

        <!-- 空状态提示 -->
        <div v-if="infoList.length === 0" class="empty-state">
          <p>暂无相关资讯</p>
        </div>
      </div>
    </div>

    <!-- 分页功能 -->
    <div class="example-pagination-block" v-if="total > 0">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :pager-count="5"
        layout="prev, pager, next"
        :total="total"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>
<style scoped>
.banner-container {
  width: 100%;
  overflow: hidden;
  padding: 0;
  margin: 0;
}

.info-banner-img {
  width: 100%;
  height: 280px;
  object-fit: cover;
  display: block;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .info-banner-img {
    height: 200px;
  }
}

@media (max-width: 480px) {
  .info-banner-img {
    height: 180px;
  }
}
/* 内容区域样式 */
.content {
  max-width: 1260px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* 主分类样式 */
.main-categories {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 10px;
}

.category-tab {
  padding: 10px 30px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  color: #666;
  transition: all 0.3s ease;
}

.category-tab:hover {
  color: #e34949;
}

.category-tab.active {
  color: #e34949;
  border-bottom: 2px solid #e34949;
}

/* 子分类样式 */
.sub-categories {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.sub-category {
  padding: 8px 20px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  background-color: #f5f5f5;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.sub-category:hover {
  background-color: #f8e0e0;
  color: #e34949;
}

.sub-category.active {
  background-color: #e34949;
  color: #fff;
}

/* 内容列表容器 */
.info-list-container {
  margin-bottom: 40px;
}

/* 空状态样式 */
.empty-state {
  padding: 80px 0;
  text-align: center;
  color: #999;
  font-size: 16px;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

/* 内容项样式 */
.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: auto;
  min-height: 84px;
  padding: 20px 40px; /* 增加上下左右内边距 */
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s ease;
}

.info-item:hover {
  background-color: #fafafa;
  cursor: pointer;
}

.info-title {
  flex: 1;
  font-size: 16px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 30px;
  text-align: left;
}

.info-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  margin-left: 30px;
  min-width: 120px;
}

.info-date {
  font-size: 14px;
  color: #999;
  text-align: right;
}

.info-views {
  font-size: 11px;
  color: #666;
  text-align: right;
}

/* 分页样式 */
.example-pagination-block {
  margin-top: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 20px;
}

/* 红色盒子样式的分页组件 */
:deep(.el-pagination) {
  background-color: #fff;
  border-radius: 0;
  font-size: 14px;
}

/* 页码按钮样式 */
:deep(.el-pager li) {
  background-color: #fff;
  border: 1px solid #e34949;
  color: #e34949;
  margin: 0 5px;
  min-width: 36px;
  height: 36px;
  line-height: 36px;
  border-radius: 0;
  transition: all 0.2s ease;
}

:deep(.el-pager li:hover:not(.disabled)) {
  background-color: #fde8e8;
  color: #e34949;
}

:deep(.el-pager li.active) {
  background-color: #e34949;
  color: #fff;
  border-color: #e34949;
}

/* 上一页/下一页按钮样式 */
:deep(.btn-prev),
:deep(.btn-next) {
  background-color: #fff;
  border: 1px solid #e34949;
  color: #e34949;
  min-width: 36px;
  height: 36px;
  border-radius: 0;
  transition: all 0.2s ease;
}

:deep(.btn-prev:hover),
:deep(.btn-next:hover) {
  background-color: #fde8e8;
  color: #e34949;
}

/* 禁用状态样式 */
:deep(.btn-prev.is-disabled),
:deep(.btn-next.is-disabled) {
  background-color: #f5f5f5;
  border-color: #dcdfe6;
  color: #c0c4cc;
}

/* 移动响应式调整 */
@media (max-width: 767px) {
  :deep(.el-pager li) {
    min-width: 30px;
    height: 30px;
    line-height: 30px;
    font-size: 12px;
    margin: 0 3px;
  }

  :deep(.btn-prev),
  :deep(.btn-next) {
    min-width: 30px;
    height: 30px;
    font-size: 12px;
  }
}

/* 移动端响应式样式优化 */
@media (max-width: 767px) {
  /* 分页组件响应式 */
  .example-pagination-block {
    margin-top: 30px;
    padding: 0 15px;
  }

  /* 确保小屏幕上分页组件不溢出容器 */
  .el-pagination {
    flex-wrap: wrap;
    gap: 10px;
  }

  /* 优化移动端上的按钮和页码样式 */
  .el-pagination .btn-prev,
  .el-pagination .btn-next {
    min-width: 32px;
    height: 32px;
    padding: 0;
    font-size: 12px;
  }

  .el-pagination .el-pager li {
    min-width: 32px;
    height: 32px;
    line-height: 32px;
    font-size: 12px;
  }
}

.example-pagination-block + .example-pagination-block {
  margin-top: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content {
    padding: 20px 15px;
  }

  .main-categories {
    gap: 10px;
  }

  .category-tab {
    padding: 8px 15px;
    font-size: 14px;
  }

  .sub-categories {
    flex-wrap: wrap;
    gap: 10px;
  }

  .sub-category {
    padding: 6px 15px;
    font-size: 13px;
  }

  .info-item {
    height: auto;
    min-height: 70px;
    padding: 0 15px;
  }

  .info-title {
    font-size: 14px;
    margin-right: 10px;
  }

  .info-meta {
    gap: 4px;
    margin-left: 15px;
    min-width: 90px;
  }

  .info-date {
    font-size: 12px;
  }

  .info-views {
    font-size: 10px;
    color: #666;
  }

  .pagination {
    flex-wrap: wrap;
    gap: 5px;
  }

  .page-item {
    min-width: 35px;
    height: 35px;
    font-size: 13px;
    padding: 0 12px;
  }
}

@media (max-width: 480px) {
  .main-categories {
    flex-wrap: wrap;
  }

  .info-item {
    flex-direction: row;
    align-items: flex-start;
    height: auto;
    padding: 10px 12px;
    gap: 8px;
  }

  .info-meta {
    align-self: auto;
    align-items: flex-end;
    width: auto;
    margin-left: 8px;
    min-width: 100px;
    gap: 4px;
  }

  .info-title {
    flex: 1;
    margin-right: 8px;
  }
}
.breadcrumb-nav {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
  margin: 20px 0;
}
.breadcrumb-link {
  color: #666;
  text-decoration: none;
  transition: color 0.3s ease;
}

/* .breadcrumb-link:hover {
  color: #e34949;
} */
.breadcrumb-separator {
  margin: 0 8px;
  color: #999;
}
</style>
