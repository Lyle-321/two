<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user.js'
import { ElDialog } from 'element-plus'
import { getProductAttributesById } from '@/api/Product'
import { checkUserFavorite, addUserFavoriteProduct, cancelUserFavoriteProduct } from '@/api/User'

// 产品详情数据
const productDetail = ref({})
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const loginDialogVisible = ref(false)
const confirmLogin = () => {
  router.push({ name: 'userlogin', query: { redirect: router.currentRoute.value.fullPath } })
}

// 进页面发送请求
onMounted(async () => {
  window.scrollTo(0, 0)
  const productId = route.query.productId
  const response = await getProductAttributesById(productId)
  productDetail.value = response.data
  await nextTick()
  // applyRichTextMediaStyles()
  // 检查收藏状态
  await checkFavoriteStatus()
})

// 检查收藏状态
const checkFavoriteStatus = async () => {
  try {
    // 从本地存储获取用户信息
    const userInfo = JSON.parse(localStorage.getItem('user')) || {}
    const userId = userInfo.user?.id
    const productId = route.query.productId

    if (!userId || !productId) {
      console.log('用户未登录或产品ID不存在')
      return
    }

    // 调用接口检查收藏状态
    const response = await checkUserFavorite({
      userId: userId,
      productId: productId
    })
    console.log(response)

    if (response.code === '200') {
      // 根据返回的data值(true/false)设置收藏状态
      isFavorite.value = response.data
    }
  } catch (error) {
    console.error('获取收藏状态失败:', error)
  }
}
// 收藏状态管理
const isFavorite = ref(false)

// 切换收藏状态
const toggleFavorite = async () => {
  const userInfo = JSON.parse(localStorage.getItem('user')) || {}
  const userId = userInfo.user?.id
  const rawToken = userStore.getToken() || localStorage.getItem('token') || userInfo.token
  const token = typeof rawToken === 'string' ? rawToken.trim() : ''
  const authed = token !== '' && token !== 'undefined' && token !== 'null' && !!userId
  const productId = route.query.productId
  if (!authed) {
    loginDialogVisible.value = true
    return
  }

  try {
    if (!isFavorite.value) {
      // 添加收藏
      const response = await addUserFavoriteProduct({
        userId: userId,
        productId: productId
      })

      if (response.code === '200') {
        isFavorite.value = true
      } else {
        alert('收藏失败：' + (response.message || '未知错误'))
      }
    } else {
      // 取消收藏
      const response = await cancelUserFavoriteProduct({
        userId: userId,
        productId: productId
      })

      if (response.code === '200') {
        isFavorite.value = false
      } else {
        alert('取消收藏失败：' + (response.message || '未知错误'))
      }
    }
  } catch (error) {
    console.error('收藏操作失败:', error)
    alert('收藏操作失败，请稍后重试')
    // 回滚状态
    isFavorite.value = !isFavorite.value
  }
}




</script>


<template>
  <div class="container">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-nav">
      <router-link :to="{ name: 'home' }" class="breadcrumb-link">首页</router-link>
      <span class="breadcrumb-separator">/</span>
      <router-link :to="{ name: 'product' }" class="breadcrumb-link">产品介绍</router-link>
      <span class="breadcrumb-separator">/</span>
      <router-link :to="{ name: 'food-details' }" class="breadcrumb-link">食品详情</router-link>
    </div>

    <!-- 产品详情容器 -->
    <div class="product-details-wrapper">
      <!-- 上部盒子 - 图文详情区域 -->
      <div class="detail-section">
        <h2 class="section-title">产品详情</h2>
        <div class="detail-content">
          <!-- 这里将显示从后台获取的HTML内容 -->
          <div class="rich-text" ref="richTextRef" v-html="productDetail.content || ''"></div>
        </div>
      </div>

      <!-- 下部盒子 - 属性列表区域 -->
      <div class="attributes-section">
        <h2 class="section-title">产品信息</h2>
        <div class="attributes-grid" v-if="productDetail.attributes && productDetail.attributes.length > 0">
          <div class="attribute-row" v-for="index in Math.ceil(productDetail.attributes.length / 2)" :key="index">
            <div class="attribute-half">
              <div class="attribute-box">
                <div class="attribute-name">{{ productDetail.attributes[(index - 1) * 2].name }}</div>
                <div class="attribute-value">{{ productDetail.attributes[(index - 1) * 2].value }}</div>
              </div>
            </div>
            <!-- 如果有下一个属性，则显示在同一行的右侧 -->
            <div class="attribute-half" v-if="(index - 1) * 2 + 1 < productDetail.attributes.length">
              <div class="attribute-box">
                <div class="attribute-name">{{ productDetail.attributes[(index - 1) * 2 + 1].name }}</div>
                <div class="attribute-value">{{ productDetail.attributes[(index - 1) * 2 + 1].value }}</div>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="no-attributes">
          <p>暂无产品属性信息</p>
        </div>
      </div>
    </div>
  </div>
  <!-- 收藏功能区域 -->
  <div class="favorite-section">
    <div class="favorite-container">
      <div class="favorite-button" @click="toggleFavorite">
        <img
          src="@/assets/beforecoll.svg"
          alt="收藏"
          class="favorite-icon before"
          :class="{ hidden: isFavorite }"
        />
        <img
          src="@/assets/aftercoll.svg"
          alt="已收藏"
          class="favorite-icon after"
          :class="{ hidden: !isFavorite }"
        />
        <span class="favorite-text">{{ isFavorite ? '已收藏' : '收藏商品' }}</span>
      </div>
    </div>
  </div>
  <el-dialog v-model="loginDialogVisible" title="提示" width="360px">
    <span>请先登录</span>
    <template #footer>
      <el-button @click="loginDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmLogin">确定</el-button>
    </template>
  </el-dialog>
</template>
<style scoped>
/* 面包屑导航样式 */
.breadcrumb-nav {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
  margin: 20px 0;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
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

.breadcrumb-current {
  color: #e34949;
  font-weight: 500;
}

/* 产品详情容器 */
.product-details-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

/* 通用区块样式 */
.detail-section,
.attributes-section {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  padding: 30px;
  margin-bottom: 30px;
}

/* 区块标题 */
.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

/* 图文详情样式 */
.rich-text {
  color: #666;
  line-height: 1.8;
}

.rich-text :deep(img) {
  max-width: 100% !important;
  height: auto !important;
  display: block;
  margin: 0.5rem auto;
  object-fit: contain;
}

.rich-text :deep(iframe),
.rich-text :deep(video) {
  width: 100% !important;
  max-width: 100% !important;
  height: auto !important;
}

.rich-text :deep(table) {
  width: 100% !important;
  display: block;
  overflow-x: auto;
}

.rich-text h3 {
  font-size: 18px;
  color: #333;
  margin: 24px 0 16px 0;
}

.rich-text h4 {
  font-size: 16px;
  color: #444;
  margin: 20px 0 12px 0;
}

.rich-text p {
  margin-bottom: 16px;
}

.rich-text ul {
  padding-left: 24px;
  margin-bottom: 16px;
}

.rich-text li {
  margin-bottom: 8px;
}

.detail-image {
  margin: 20px 0;
}

/* 属性列表样式 */
.attributes-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 暂无属性提示样式 */
.no-attributes {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-size: 14px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.attribute-row {
  display: flex;
  gap: 30px;
  flex-wrap: wrap;
}

.attribute-half {
  flex: 1;
  min-width: 280px;
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 16px 20px;
}

.attribute-box {
  display: flex;
  flex-wrap: wrap;
}

.attribute-name {
  flex: 0 0 100px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  padding-right: 15px;
  box-sizing: border-box;
}

.attribute-value {
  flex: 1;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  min-width: 0; /* 允许内容换行 */
}

/* 响应式设计中调整属性盒子布局 */
@media (max-width: 768px) {
  .attribute-box {
    flex-direction: row;
    align-items: flex-start;
  }

  .attribute-name {
    flex: 0 0 40%;
    margin-bottom: 0;
    padding-right: 8px;
    word-break: break-word;
  }

  .attribute-value {
    flex: 1;
    word-break: break-word;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .container {
    padding: 0 15px;
  }

  .detail-section,
  .attributes-section {
    padding: 20px;
  }

  .section-title {
    font-size: 18px;
  }

  .attribute-row {
    gap: 15px;
  }

  .attribute-half {
    flex: 0 0 calc(50% - 8px);
    min-width: calc(50% - 8px);
    padding: 12px 12px;
  }

  .breadcrumb-nav {
    font-size: 12px;
    overflow-x: auto;
    white-space: nowrap;
    padding-bottom: 10px;
  }

  .rich-text h3 {
    font-size: 16px;
  }

  .rich-text h4 {
    font-size: 15px;
  }

  .rich-text :deep(img) {
    width: 100% !important;
  }
}

@media (max-width: 480px) {
  .detail-section,
  .attributes-section {
    padding: 15px;
  }

  .section-title {
    font-size: 16px;
    padding-bottom: 10px;
  }

  .attribute-name,
  .attribute-value {
    font-size: 13px;
  }

  .attribute-half {
    flex: 1 0 100%;
    min-width: 100%;
  }
}

/* 收藏功能样式 */
.favorite-section {
  margin: 40px 0;
  padding: 20px 0;
  border-top: 1px solid #eee;
}

.favorite-container {
  display: flex;
  justify-content: center;
}

.favorite-button {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 30px;
  background-color: #fff5f5;
  border: 2px solid #e34949;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.favorite-button:hover {
  background-color: #ffe0e0;
  /* transform: translateY(-2px); */
  box-shadow: 0 4px 12px rgba(227, 73, 73, 0.25);
  border-color: #d13a3a;
}

.favorite-icon {
  width: 24px;
  height: 24px;
  transition: opacity 0.3s ease;
}

.favorite-icon.before {
  transition: opacity 0.3s ease;
}

.favorite-icon.after {
  position: absolute;
  left: 30px;
  transition: opacity 0.3s ease;
}

.favorite-icon.hidden {
  opacity: 0;
  transform: scale(0.95);
}

.favorite-button:hover .favorite-text {
  color: #d13a3a;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.favorite-button:hover .favorite-icon.before:not(.hidden) {
  transform: scale(1.1);
}

.favorite-button:hover .favorite-icon.after:not(.hidden) {
  transform: scale(1.1);
}

.favorite-text {
  font-size: 16px;
  font-weight: 600;
  color: #e34949;
  transition: all 0.3s ease;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .favorite-section {
    margin: 30px 0;
    padding: 15px 0;
  }

  .favorite-button {
    padding: 10px 24px;
  }

  .favorite-icon {
    width: 20px;
    height: 20px;
  }

  .favorite-text {
    font-size: 14px;
  }

  .favorite-icon.after {
    left: 24px;
  }

  .favorite-button:hover .favorite-text {
    color: #d13a3a;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }
}

@media (max-width: 480px) {
  .favorite-button {
    padding: 8px 20px;
    gap: 8px;
  }

  .favorite-icon {
    width: 18px;
    height: 18px;
  }

  .favorite-text {
    font-size: 13px;
  }

  .favorite-icon.after {
    left: 20px;
  }

  .favorite-button:hover .favorite-text {
    color: #d13a3a;
  }
}
</style>
const richTextRef = ref(null)
const applyRichTextMediaStyles = () => {
  const root = richTextRef.value
  if (!root) return
  const imgs = root.querySelectorAll('img')
  imgs.forEach((img) => {
    img.removeAttribute('width')
    img.removeAttribute('height')
    img.style.setProperty('max-width', '100%', 'important')
    img.style.setProperty('width', '100%', 'important')
    img.style.setProperty('height', 'auto', 'important')
    img.style.display = 'block'
  })
  const tables = root.querySelectorAll('table')
  tables.forEach((table) => {
    table.style.setProperty('width', '100%', 'important')
    table.style.display = 'block'
    table.style.overflowX = 'auto'
  })
  const media = root.querySelectorAll('video, iframe')
  media.forEach((el) => {
    el.style.setProperty('width', '100%', 'important')
    el.style.setProperty('height', 'auto', 'important')
  })
}
