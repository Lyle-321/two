<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getArticleDetail } from '@/api/Article.js'

// 获取路由参数
const route = useRoute()

// 响应式变量存储文章详情
const articleDetail = ref(null)
const loading = ref(true)
const error = ref(null)

// 获取文章ID
const getArticleId = () => {
  return route.query.id
}

// 获取文章详情
const fetchArticleDetail = async () => {
  const id = getArticleId()
  if (!id) {
    error.value = '文章ID不存在'
    loading.value = false
    return
  }

  try {
    loading.value = true
    const response = await getArticleDetail(id)
    
    // 检查响应状态
    if (response.code === '200' && response.data) {
      articleDetail.value = response.data
    } else {
      error.value = response.msg || '获取文章详情失败'
    }
  } catch (err) {
    console.error('获取文章详情出错:', err)
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 组件挂载时获取文章详情
onMounted(() => {
  fetchArticleDetail()
})
</script>

<template>
  <div class="article-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      文章加载中...
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error">
      {{ error }}
    </div>

    <!-- 文章详情 -->
    <div v-else-if="articleDetail" class="article-detail">
      <div class="article-header">
        <h1 class="article-title">{{ articleDetail.title }}</h1>
        <div class="article-meta">
          <span class="publish-time">发布时间：{{ articleDetail.createdAt }}</span>
          <span class="view-count">浏览量：{{ articleDetail.viewCount }}</span>
        </div>
      </div>
      
      <div class="article-content" v-html="articleDetail.content"></div>
    </div>

    <!-- 无数据状态 -->
    <div v-else class="no-data">
      暂无文章数据
    </div>
  </div>
</template>

<style scoped>
.article-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.loading, .error, .no-data {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.error {
  color: #f56c6c;
}

.article-detail {
  background: #fff;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.article-header {
  margin-bottom: 30px;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 20px;
}

.article-title {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  line-height: 1.4;
}

.article-meta {
  display: flex;
  gap: 30px;
  font-size: 14px;
  color: #909399;
}

.article-content {
  font-size: 16px;
  line-height: 1.8;
  color: #606266;
}

/* 富文本内容样式 */
.article-content :deep(h2) {
  font-size: 22px;
  margin: 30px 0 20px;
  color: #303133;
}

.article-content :deep(p) {
  margin: 16px 0;
  text-align: justify;
}

.article-content :deep(strong) {
  font-weight: 600;
  color: #303133;
}
</style>
