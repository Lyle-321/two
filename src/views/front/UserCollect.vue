<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/modules/user'
import { getUserFavoriteList, cancelUserFavoriteProduct } from '@/api/User.js'
import { useRouter } from 'vue-router'


const userStore = useUserStore()

// 从Pinia获取用户信息
const userlist = ref({})

// 收藏数据
const allCollections = ref([])
const loading = ref(false)
const error = ref('')
const total = ref(0)
const pages = ref(0)

// 获取收藏列表的方法
const fetchCollections = async () => {
  if (!userlist.value.id) {
    error.value = '用户未登录'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const response = await getUserFavoriteList({
      current: currentPage.value,
      size: pageSize.value,
      userId: userlist.value.id
    })

    if (response.code === '200' && response.data) {
      allCollections.value = response.data.records || []
      total.value = response.data.total || 0
      pages.value = response.data.pages || 0
    } else {
      error.value = response.msg || '获取收藏列表失败'
    }
  } catch (err) {
    console.error('获取收藏列表失败:', err)
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 添加组件挂载时的逻辑
  onMounted(() => {
    window.scrollTo(0, 0)
    userlist.value = userStore.user || {}
    console.log('用户信息:', userlist.value)
    fetchCollections()
  })

  // 分页相关状态
  const currentPage = ref(1)
  const pageSize = ref(8)

  // 计算当前页显示的数据 - 使用API返回的数据
  const collections = computed(() => {
    return allCollections.value
  })

const router = useRouter()

  // 静态移除收藏功能（仅UI反馈）
  const removeCollection = async (productId) => {
    if (!productId) return
    const uid = userlist.value?.id
    if (!uid) return
    const res = await cancelUserFavoriteProduct({ userId: uid, productId })
    if (res && res.code === '200') {
      allCollections.value = allCollections.value.filter(item => item.productId !== productId)
      ElMessage.success('已取消收藏')
      if (collections.value.length === 0 && currentPage.value > 1) {
        currentPage.value--
        await fetchCollections()
      }
    } else {
      ElMessage.error(res?.msg || '取消收藏失败')
    }
  }

  // 导航到产品详情
  const navigateToDetail = (brand, productId) => {
    if (!productId) return
    router.push({ name: 'food-details', query: { productId } })
  }

  // 处理页码变化 - 重新获取数据
  const handleCurrentChange = async (val) => {
    currentPage.value = val
    await fetchCollections()
  }

  // 日期格式化函数
  const formatDate = (dateString) => {
    if (!dateString) return '未知时间'

    const date = new Date(dateString)
    if (isNaN(date.getTime())) return '未知时间'

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }
</script>

<template>
  <div class="user-collect-page">
    <!-- 面包屑导航 -->
    <div class="container py-4">
      <div class="breadcrumb-nav">
        <router-link :to="{ name: 'home' }" class="breadcrumb-link">首页</router-link>
        <span class="breadcrumb-separator">/</span>
        <router-link :to="{ name: 'my-collection' }" class="breadcrumb-link">收藏列表</router-link>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="container py-6">
      <!-- 头部区域 - 用户名展示 -->
      <div class="user-header-section">
        <div class="user-info">
          <div class="user-details">
            <div class="user-avatar-container">
              <img
                :src="userlist.avatar || '/src/assets/default/默认头像.svg'"
                :alt="userlist.nickname || '用户头像'"
                class="user-avatar"
                @error="$event.target.src = '/src/assets/default/默认头像.svg'"
              />
            </div>
            <div class="user-text-container">
              <h1 class="user-name">{{ userlist.nickname || '用户' }}</h1>
              <p class="user-collection-count">共收藏 {{ collections.length }} 件产品</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 收藏内容区域 -->
      <div class="collection-content-section">
        <div class="collection-header">
          <h2 class="collection-title">{{ userlist.nickname || '用户' }} 的收藏</h2>
        </div>

        <!-- 加载状态 -->
          <div v-if="loading" class="loading-container">
            <div class="loading-spinner"></div>
            <p>正在加载收藏列表...</p>
          </div>

          <!-- 错误状态 -->
          <div v-else-if="error" class="error-message">
            <p>{{ error }}</p>
            <div class="error-actions">
              <button class="retry-btn" @click="fetchCollections">重试</button>
              <button v-if="error.includes('未登录')" class="login-btn" @click="$router.push('/login')">去登录</button>
            </div>
          </div>

          <!-- 空状态 -->
        <div v-else-if="collections.length === 0" class="empty-state">
          <div class="empty-icon">
            <svg width="80" height="80" viewBox="0 0 1024 1024" fill="currentColor">
              <path d="M928 160H96c-17.7 0-32 14.3-32 32v640c0 17.7 14.3 32 32 32h832c17.7 0 32-14.3 32-32V192c0-17.7-14.3-32-32-32zm-40 660H136V232h752v588zM512 473c-81.7 0-149.8 45.8-184 112.3-4.6 9.3-16.2 9.3-20.8 0C272.2 518.8 339.3 473 421 473c32.8 0 64.3 10.8 90 29.6 25.7-18.8 57.2-29.6 90-29.6zm0 320c-70.5 0-128-57.5-128-128 0-38.3 16.5-72.5 42.5-96.5l91.3 91.4c5.9 5.9 15.3 5.9 21.2 0s5.9-15.3 0-21.2l-91.3-91.4c-1.3-1.3-2.9-2.5-4.4-3.6C415.5 609.3 416 615.6 416 622c0 44.2-35.8 80-80 80s-80-35.8-80-80c0-57.4 46.6-104 104-104 18.9 0 37.1 5.3 52.4 14.5 1.5-1.3 3.1-2.6 4.7-3.7l89.5-89.4c17.7-17.7 46.5-17.7 64.2 0s17.7 46.5 0 64.2l-89.5 89.4c-16 11.1-34.9 17.3-54.7 17.3z" />
            </svg>
          </div>
          <h3 class="empty-title">暂无收藏商品</h3>
          <p class="empty-description">您还没有收藏任何商品，去商城逛逛吧~</p>
          <router-link :to="{ name: 'product' }" class="go-shopping-btn">去逛逛</router-link>
        </div>

        <!-- 收藏列表 -->
        <div v-else class="collection-list">
          <div v-for="item in collections" :key="item.id" class="collection-item">
            <!-- 左边图片部分 -->
              <div class="product-image-container">
                <img
                  :src="item.productImage?.trim() || '/src/assets/placeholder.jpg'"
                  :alt="item.productName || '商品图片'"
                  class="product-image"
                  @error="$event.target.src = '/src/assets/placeholder.jpg'"
                />
              </div>

              <!-- 右边信息部分 -->
              <div class="product-info-container">
                <h3 class="product-name">{{ item.productName || '商品名称' }}</h3>
                <div class="product-meta">

                  <p v-if="!item.productName" class="product-warning">商品信息不完整</p>
                </div>
                <div class="action-buttons">
                  <button
                    class="view-detail-btn"
                    @click="navigateToDetail('default', item.productId)"
                    :disabled="!item.productId"
                    :class="{ 'disabled-btn': !item.productId }"
                  >
                    {{ item.productId ? '详情' : '无法查看' }}
                  </button>
                  <button
                    class="remove-collection-btn"
                    @click="removeCollection(item.productId)"
                  >
                    取消收藏
                  </button>
                </div>
              </div>
          </div>
        </div>

          <!-- 分页组件 -->
          <div v-if="total > 0" class="example-pagination-block">
            <el-pagination :page-size="pageSize" :pager-count="5" layout="prev, pager, next" :total="total" @current-change="handleCurrentChange" />
          </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 面包屑导航样式 */
.breadcrumb-nav {
  font-size: 14px;
  color: #606266;
  margin-bottom: 20px;
}

.breadcrumb-link {
  color: #666;
  text-decoration: none;
  transition: color 0.3s;
}

.breadcrumb-link:hover {
  color: #66b1ff;
}

.breadcrumb-separator {
  margin: 0 10px;
  color: #c0c4cc;
}

.breadcrumb-current {
  color: #606266;
  font-weight: 500;
}

/* 移动端响应式样式 - 面包屑导航 */
@media (max-width: 768px) {
  .breadcrumb-nav {
    font-size: 12px;
    margin-bottom: 15px;
  }

  .breadcrumb-separator {
    margin: 0 5px;
  }
}

.user-collect-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.collection-content-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

/* 移动端响应式样式 - 容器和其他UI元素 */
@media (max-width: 768px) {
  .user-collect-container {
    padding: 10px;
  }

  .collection-content-section {
    padding: 15px;
    border-radius: 6px;
  }

  /* 加载状态 */
  .loading-container {
    padding: 40px 15px;
  }

  .loading-spinner {
    width: 30px;
    height: 30px;
    margin-bottom: 15px;
  }

  /* 错误状态 */
  .error-message {
    padding: 40px 15px;
    margin: 15px 0;
  }

  .error-actions {
    margin-top: 15px;
    gap: 10px;
  }

  .retry-btn, .login-btn {
    padding: 8px 16px;
    font-size: 12px;
  }

  /* 标题样式 */
  .collection-title {
    font-size: 20px;
  }
}

.collection-header {
  margin-bottom: 20px;
}

.collection-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.collection-list {
    margin-bottom: 20px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 15px;
  }

  .collection-item {
    display: flex;
    flex-direction: column;
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    overflow: hidden;
    transition: box-shadow 0.3s;
    background-color: white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    height: auto;
    min-height: 240px;
    max-height: none;
  }

.collection-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.product-image-container {
    width: 100%;
    height: 0;
    padding-bottom: 80%;
    position: relative;
    overflow: hidden;
  }

.product-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info-container {
    flex: 1;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    text-align: left;
    min-height: 80px;
  }

/* 移动端响应式样式 - 收藏列表 */
@media (max-width: 768px) {
    .collection-list {
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }

    .collection-item {
      min-height: 160px;
      max-height: none;
      flex-direction: column;
      padding: 8px;
    }

    .product-image-container {
      width: 100%;
      height: 80px;
      margin-bottom: 6px;
      padding-bottom: 0;
    }

    .product-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .product-info-container {
      padding: 4px;
      min-height: 60px;
      width: 100%;
    }

    .product-name {
      font-size: 11px;
      margin-bottom: 4px;
      line-height: 1.2;
    }

    .product-meta {
      margin-bottom: 4px;
    }

    .collection-date {
      font-size: 9px;
    }

    .product-warning {
      font-size: 8px;
    }

    .action-buttons {
      gap: 3px;
      padding-top: 4px;
      margin-top: 0;
    }

    .view-detail-btn, .remove-collection-btn {
      padding: 2px 4px;
      font-size: 9px;
    }
  }

.product-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    line-height: 1.3;
    text-align: center;
  }

  .product-meta {
    margin: 0;
  }

  .collection-date {
  font-size: 11px;
  color: #999;
  margin: 0;
}

  .product-warning {
    font-size: 10px;
    color: #e6a23c;
    margin: 0;
    background-color: #fdf6ec;
    padding: 1px 4px;
    border-radius: 2px;
    display: inline-block;
  }

/* 移动端响应式样式 - 文本元素 */
@media (max-width: 768px) {
    .product-name {
      font-size: 13px;
      margin-bottom: 4px;
    }

    .product-meta {
      margin-bottom: 6px;
    }

    .collection-date {
      font-size: 10px;
      margin-bottom: 4px;
    }

    .product-warning {
      font-size: 10px;
      padding: 1px 4px;
    }
  }

.action-buttons {
    display: flex;
    gap: 6px;
    margin-top: auto;
    padding-top: 4px;
  }

  .view-detail-btn, .remove-collection-btn {
    padding: 4px 8px;
    border: none;
    border-radius: 3px;
    cursor: pointer;
    font-size: 11px;
    transition: background-color 0.3s;
    flex: 1;
    text-align: center;
  }

.view-detail-btn {
  background-color: #409eff;
  color: white;
}

.view-detail-btn:hover:not(.disabled-btn) {
    background-color: #66b1ff;
  }

  .disabled-btn {
    background-color: #dcdfe6;
    color: #c0c4cc;
    cursor: not-allowed;
  }

  .disabled-btn:hover {
    background-color: #dcdfe6;
    color: #c0c4cc;
  }

  .remove-collection-btn {
    background-color: #f56c6c;
    color: white;
  }

  .remove-collection-btn:hover {
    background-color: #f78989;
  }

/* 移动端响应式样式 - 按钮元素 */
@media (max-width: 768px) {
    .action-buttons {
      gap: 4px;
    }

    .view-detail-btn, .remove-collection-btn {
      padding: 3px 6px;
      font-size: 10px;
    }
  }

.example-pagination-block {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

/* 移动端响应式样式 - 分页组件 */
@media (max-width: 768px) {
  .example-pagination-block {
    margin-top: 15px;
    padding: 0 10px;
  }
}

/* 加载状态 */
.loading-container {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.loading-spinner {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误状态 */
  .error-message {
    text-align: center;
    padding: 60px 20px;
    color: #f56c6c;
    background-color: #fef0f0;
    border-radius: 8px;
    margin: 20px 0;
  }

  .error-actions {
    margin-top: 20px;
    display: flex;
    gap: 15px;
    justify-content: center;
  }

  .retry-btn, .login-btn {
    padding: 10px 20px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.3s;
  }

  .retry-btn {
    background-color: #409eff;
    color: white;
  }

  .retry-btn:hover {
    background-color: #66b1ff;
  }

  .login-btn {
    background-color: #67c23a;
    color: white;
  }

  .login-btn:hover {
    background-color: #85ce61;
  }

/* 用户头部区域样式 */
.user-header-section {
    background-color: white;
    padding: 30px 20px;
    border-radius: 8px;
    margin-bottom: 20px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    border: 1px solid #e0e0e0;
  }

  .user-info {
    max-width: 800px;
    margin: 0 auto;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .user-details {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .user-text-container {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

.user-avatar-container {
    margin-bottom: 0;
  }

  .user-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    border: 3px solid rgba(255, 255, 255, 0.8);
    object-fit: cover;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  .user-name {
    font-size: 28px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  .user-collection-count {
    font-size: 16px;
    color: #666;
    margin: 0;
  }

/* 移动端响应式样式 - 用户头部区域 */
@media (max-width: 768px) {
    .user-header-section {
      padding: 20px 15px;
      margin-bottom: 15px;
    }

    .user-info {
      flex-direction: column;
    }

    .user-details {
      flex-direction: column;
      text-align: center;
      gap: 10px;
    }

    .user-name {
      font-size: 20px;
      margin-bottom: 0;
    }

    .user-collection-count {
      font-size: 14px;
    }
  }

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 120px 20px;
  color: #909399;
  background-color: #fafafa;
  border-radius: 8px;
  margin-top: 20px;
}

.empty-icon {
  margin-bottom: 24px;
  color: #e4e7ed;
}

.empty-title {
  font-size: 16px;
  font-weight: 500;
  color: #606266;
  margin: 0 0 8px 0;
}

.empty-description {
  font-size: 14px;
  color: #909399;
  margin: 0 0 24px 0;
}

.go-shopping-btn {
  display: inline-block;
  padding: 8px 20px;
  background-color: #409eff;
  color: white;
  border-radius: 4px;
  font-size: 14px;
  text-decoration: none;
  transition: background-color 0.3s;
}

.go-shopping-btn:hover {
  background-color: #66b1ff;
  color: white;
}

/* 移动端响应式样式 - 空状态 */
@media (max-width: 768px) {
  .empty-state {
    padding: 80px 15px;
    margin-top: 15px;
  }

  .empty-icon svg {
    width: 60px;
    height: 60px;
  }

  .empty-icon {
    margin-bottom: 16px;
  }

  .empty-title {
    font-size: 14px;
    margin-bottom: 6px;
  }

  .empty-description {
    font-size: 12px;
    margin-bottom: 16px;
  }

  .go-shopping-btn {
    padding: 6px 16px;
    font-size: 12px;
  }
}
</style>
