<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAllAdvertisements } from '@/api/Advertisement'
import { getProductList } from '@/api/Product'
import { getAllArticle } from '@/api/Article'

// 控制标签切换
const activeTab = ref(0) //默认选中王殿品牌产品
let autoSwitchTimer = null

// 资讯轮播相关数据和方法
const currentInfoSlide = ref(0)
let infoCarouselTimer = null
let bootstrapKickTimer = null

// 轮播图相关
const banners = ref([
  { id: 1, image: '@/assets/fotiaoq.jpg', title: '加载中...', description: '', linkUrl: '' },
])

const message = ref([])

// 获取轮播图
const getbanner = async () => {
  try {
    const res = await getAllAdvertisements()
    message.value = res.data.filter(item => item.position === '首页咨询')
    console.log(message.value)
    // 过滤首页轮播图并处理数据格式，特别是清理反引号
    banners.value = res.data
      .filter((item) => item.position === '首页')
      .map(item => ({
        ...item,
        imageUrl: item.imageUrl ? item.imageUrl.replace(/`/g, '').trim() : '',
        linkUrl: item.linkUrl ? item.linkUrl.replace(/`/g, '').trim() : ''
      }))
    console.log('首页轮播图数据:', banners.value)
  } catch (error) {
    console.error('获取轮播图失败:', error)
  }

}

// 新品上市模块数据
// 王殿
const newwang = ref([])
// 百姓粽
const newbaixin = ref([])
// 铭记家点心
const newremember = ref([])

// 获取
const getnewpro =async () => {
  const res = await getProductList()
  // 处理数据，根据brandId字段分类
  newwang.value = res.data.filter(item => item.brandId === 1).slice(-3)
  console.log(newwang.value)
  newbaixin.value = res.data.filter(item => item.brandId === 2).slice(-3)
  console.log(newbaixin.value)
  newremember.value = res.data.filter(item => item.brandId === 3).slice(-3)
  console.log(newremember.value)
}


getnewpro()




const selectedTab = ref('news')
const newsList = ref([])
const brandList = ref([])
const seasonalList = ref([])
const router = useRouter()

const formatDate = (d) => {
  if (!d) return ''
  const t = Date.parse(d)
  if (!isNaN(t)) {
    const dt = new Date(t)
    const y = dt.getFullYear()
    const m = String(dt.getMonth() + 1).padStart(2, '0')
    const da = String(dt.getDate()).padStart(2, '0')
    return `${y}-${m}-${da}`
  }
  return String(d).slice(0, 10)
}

const pickTop5 = (arr) => {
  return [...arr].sort((a, b) => {
    const ta = Date.parse(a.createdAt)
    const tb = Date.parse(b.createdAt)
    if (!isNaN(ta) && !isNaN(tb)) return tb - ta
    if (!isNaN(ta)) return -1
    if (!isNaN(tb)) return 1
    return (b.id || 0) - (a.id || 0)
  }).slice(0, 5)
}

const cleanUrl = (u) => (typeof u === 'string' ? u.replace(/`/g, '').trim() : '')
const fallbackInfoImg = new URL('../../assets/fotiaoq.jpg', import.meta.url).href

const loadArticles = async () => {
  const res = await getAllArticle()
  const list = Array.isArray(res?.data) ? res.data : []
  const published = list.filter(x => Number(x.publishStatus) === 1)
  newsList.value = pickTop5(published.filter(x => Number(x.categoryId) === 1))
  brandList.value = pickTop5(published.filter(x => Number(x.categoryId) === 2))
  seasonalList.value = pickTop5(published.filter(x => Number(x.categoryId) === 3))
}

const switchInfoTab = (tab) => {
  selectedTab.value = tab
}

const openArticle = (item) => {
  if (!item || !item.id) return
  router.push({ name: 'article', query: { id: item.id } })
}

const goToBrand = (index) => {
  const mapping = ['wangdian', 'baixingzong', 'mingjiadianxin']
  const brand = mapping[index] || 'wangdian'
  router.push({ name: 'product', query: { brand } })
}

// 合并onMounted钩子，避免重复
onMounted(async () => {
  // 加载广告数据 - 直接调用getbanner方法
  await getbanner()

  // 初始化Bootstrap轮播图
  setTimeout(() => {
    const carouselElement = document.getElementById('carouselExampleCaptions')
    if (carouselElement) {
      // 确保轮播图正确初始化并自动播放
      carouselElement.setAttribute('data-bs-interval', '3000') // 设置3秒切换一次
      carouselElement.setAttribute('data-bs-ride', 'carousel') // 自动播放

      // 手动启动轮播
      if (window.bootstrap && window.bootstrap.Carousel) {
        const carousel = new window.bootstrap.Carousel(carouselElement, {
          interval: 3000,
          ride: 'carousel',
          wrap: true,
        })
        carousel.cycle() // 确保开始循环
      }
    }
  }, 100)

  // 开始资讯轮播自动播放
  startInfoCarousel()

  await loadArticles()

  // 进入页面5秒后“触发一次下一张”，用于唤醒自动播放
  bootstrapKickTimer = setTimeout(() => {
    const carouselElement = document.getElementById('carouselExampleCaptions')
    if (!carouselElement) return
    if (window.bootstrap && window.bootstrap.Carousel) {
      let carousel = window.bootstrap.Carousel.getInstance(carouselElement)
      if (!carousel) {
        carousel = new window.bootstrap.Carousel(carouselElement, {
          interval: 3000,
          ride: 'carousel',
          wrap: true,
        })
      }
      carousel.next()
      carousel.cycle()
    } else {
      const nextBtn = carouselElement.querySelector('.carousel-control-next')
      if (nextBtn) nextBtn.click()
    }
  }, 5000)

  // 添加轮播控制事件监听
  const prevControl = document.querySelector('.info-carousel-control.prev')
  const nextControl = document.querySelector('.info-carousel-control.next')
  if (prevControl) prevControl.addEventListener('click', prevInfoSlide)
  if (nextControl) nextControl.addEventListener('click', nextInfoSlide)

  // 添加指示器点击事件
  document.querySelectorAll('.info-carousel-dot').forEach((dot, index) => {
    dot.addEventListener('click', () => {
      goToInfoSlide(index)
    })
  })

  // 开始标签自动切换
  startAutoSwitch()
})

onUnmounted(() => {
  // 清理定时器
  if (infoCarouselTimer) {
    clearInterval(infoCarouselTimer)
  }
  if (bootstrapKickTimer) {
    clearTimeout(bootstrapKickTimer)
    bootstrapKickTimer = null
  }
  stopAutoSwitch()

  // 清理轮播图实例
  const carouselElement = document.getElementById('carouselExampleCaptions')
  if (carouselElement && window.bootstrap && window.bootstrap.Carousel.getInstance) {
    const carousel = window.bootstrap.Carousel.getInstance(carouselElement)
    if (carousel) {
      carousel.dispose()
    }
  }
})

// 保留资讯切换为响应式，模板中处理

// 资讯轮播控制方法
const prevInfoSlide = () => {
  const slides = document.querySelectorAll('.info-carousel-item')
  currentInfoSlide.value = (currentInfoSlide.value - 1 + slides.length) % slides.length
  updateInfoCarouselDisplay()
}

const nextInfoSlide = () => {
  const slides = document.querySelectorAll('.info-carousel-item')
  currentInfoSlide.value = (currentInfoSlide.value + 1) % slides.length
  updateInfoCarouselDisplay()
}

const goToInfoSlide = (index) => {
  currentInfoSlide.value = index
  updateInfoCarouselDisplay()
}

// 更新资讯轮播显示
const updateInfoCarouselDisplay = () => {
  const slides = document.querySelectorAll('.info-carousel-item')
  const dots = document.querySelectorAll('.info-carousel-dot')

  // 更新幻灯片显示
  slides.forEach((slide, index) => {
    if (index === currentInfoSlide.value) {
      slide.classList.add('active')
    } else {
      slide.classList.remove('active')
    }
  })

  // 更新指示器状态
  dots.forEach((dot, index) => {
    if (index === currentInfoSlide.value) {
      dot.classList.add('active')
    } else {
      dot.classList.remove('active')
    }
  })
}

// 开始资讯轮播自动播放
const startInfoCarousel = () => {
  infoCarouselTimer = setInterval(() => {
    nextInfoSlide()
  }, 5000) // 5秒切换一次
}

// 切换到下一个标签
const switchToNextTab = () => {
  activeTab.value = (activeTab.value + 1) % 3 // 循环切换0,1,2
}

// 开始自动切换
const startAutoSwitch = () => {
  // 清除可能存在的定时器
  if (autoSwitchTimer) {
    clearInterval(autoSwitchTimer)
  }
  // 设置新的定时器，每5秒切换一次
  autoSwitchTimer = setInterval(switchToNextTab, 5000)
}

// 停止自动切换
const stopAutoSwitch = () => {
  if (autoSwitchTimer) {
    clearInterval(autoSwitchTimer)
    autoSwitchTimer = null
  }
}

// 点击标签处理函数
const handleTabClick = (index) => {
  stopAutoSwitch() // 停止自动切换
  activeTab.value = index // 更新选中的标签
  startAutoSwitch() // 重新开始自动切换（可选：如果希望点击后重新计时）
}
</script>
<template>
  <!-- 轮播图 -->
  <div class="banner">
    <div
      id="carouselExampleCaptions"
      class="carousel slide"
      data-bs-ride="carousel"
      data-bs-interval="3000"
    >
      <div class="carousel-indicators">
        <button
          v-for="(banner, index) in banners"
          :key="banner.id"
          type="button"
          data-bs-target="#carouselExampleCaptions"
          :data-bs-slide-to="index"
          :class="{ active: index === 0 }"
          :aria-current="index === 0"
          :aria-label="`Slide ${index + 1}`"
        ></button>
      </div>
  <div class="carousel-inner">
    <div
      v-for="(banner, index) in banners"
      :key="banner.id"
      class="carousel-item"
      :class="{ active: index === 0 }"
    >
      <a v-if="banner.linkUrl" class="carousel-link" @click.prevent="goToBrand(index)" style="cursor: pointer;">
        <img
          :src="banner.imageUrl || banner.image || `@/assets/fotiaoq.jpg`"
          class="d-block w-100"
          :alt="banner.title"
        />
      </a>
      <img
        v-else
        :src="banner.imageUrl || banner.image || `@/assets/fotiaoq.jpg`"
        class="d-block w-100"
        :alt="banner.title"
        @click="goToBrand(index)"
        style="cursor: pointer;"
      />
      <div class="carousel-caption d-none d-md-block">
        <!-- <h5>{{ banner.title }}</h5> -->
        <p>{{ banner.description }}</p>
      </div>
    </div>
  </div>
      <button
        class="carousel-control-prev"
        type="button"
        data-bs-target="#carouselExampleCaptions"
        data-bs-slide="prev"
      >
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Previous</span>
      </button>
      <button
        class="carousel-control-next"
        type="button"
        data-bs-target="#carouselExampleCaptions"
        data-bs-slide="next"
      >
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Next</span>
      </button>
    </div>
  </div>

  <!-- 新品上市模块 -->

  <div class="container">
    <div class="new">
      <div class="re-head">
        <h2>新品上市</h2>
      </div>
      <!-- 产品展示 -->
      <div class="recom">
        <!-- 左侧选择按钮切换 -->
        <div class="tap">
          <div class="box" :class="{ active: activeTab === 0 }" @click="handleTabClick(0)">
            王殿品牌
          </div>
          <div class="box" :class="{ active: activeTab === 1 }" @click="handleTabClick(1)">
            百姓粽
          </div>
          <div class="box" :class="{ active: activeTab === 2 }" @click="handleTabClick(2)">
            铭记家点心
          </div>
        </div>
        <!-- 右侧产品展示 -->
        <div class="show">
          <!-- 王殿品牌产品 -->
          <div class="item" v-show="activeTab === 0">
            <div class="card" v-for="item in newwang" :key="item.id">
              <img :src="item.image" alt="王殿品牌佛跳墙" loading="lazy" decoding="async" />
              <h3 style="text-align: center;">{{ item.name }}</h3>
              <p>
                {{ item.description }}
              </p>
            </div>
          </div>

          <!-- 百姓粽产品 -->
          <div class="item" v-show="activeTab === 1">
            <div class="card" v-for="item in newbaixin" :key="item.id">
              <img :src="item.image" alt="百姓粽鲜肉粽" loading="lazy" decoding="async" />
              <h3 style="text-align: center;">{{ item.name }}</h3>
              <p>{{ item.description }}</p>
            </div>
          </div>

          <!-- remember家点心产品 -->
          <div class="item" v-show="activeTab === 2">
            <div class="card" v-for="item in newremember" :key="item.id">
              <img :src="item.image" alt="铭记家奶黄包" loading="lazy" decoding="async" />
              <h3 style="text-align: center;">{{ item.name }}</h3>
              <p>{{ item.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 资讯板块 -->
  <div class="container">
    <div class="re-head">
      <h2>资讯动态</h2>
    </div>
    <div class="info">
      <!-- 左侧三张图片轮播区域 -->
      <div class="left-banner">
        <div id="infoCarousel" class="info-carousel" >
          <div class="info-carousel-inner" >
            <div
              v-for="(item, index) in message"
              :key="index"
              :class="['info-carousel-item', { active: index === currentInfoSlide }]"
            >
              <img
                :src="cleanUrl(item.imageUrl) || cleanUrl(item.image) || fallbackInfoImg"
                class="info-carousel-img"
                alt="资讯轮播图"
                loading="lazy"
                decoding="async"
              />
              <div class="info-carousel-caption">
                <p>{{ item.title }}</p>
              </div>
            </div>
          </div>
          <button class="info-carousel-control prev" @click="prevInfoSlide">
            <span class="info-carousel-control-icon">&lt;</span>
          </button>
          <button class="info-carousel-control next" @click="nextInfoSlide">
            <span class="info-carousel-control-icon">&gt;</span>
          </button>
          <div class="info-carousel-indicators">
            <button
              v-for="(item, idx) in message"
              :key="'dot-'+idx"
              class="info-carousel-dot"
              :class="{ active: idx === currentInfoSlide }"
              @click="goToInfoSlide(idx)"
            ></button>
          </div>
        </div>
      </div>
      <!-- 右侧信息公告 -->
      <div class="right-info">
        <!-- 头部三个切换按钮 -->
        <div class="info-tabs">
          <button class="info-tab" :class="{ active: selectedTab==='news' }" @click="switchInfoTab('news')">食品行业新闻</button>
          <button class="info-tab" :class="{ active: selectedTab==='brand' }" @click="switchInfoTab('brand')">品牌动态</button>
          <button class="info-tab" :class="{ active: selectedTab==='seasonal' }" @click="switchInfoTab('seasonal')">节令推荐</button>
        </div>
        <!-- 信息内容区域 -->
        <div class="info-content">
          <!-- 行业新闻内容 -->
          <div class="info-panel" id="news-panel" v-show="selectedTab==='news'">
            <div class="info-item" v-for="item in newsList" :key="item.id" @click="openArticle(item)">
              <span class="info-title">{{ item.title }}</span>
              <span class="info-date">{{ formatDate(item.createdAt) }}</span>
            </div>
          </div>
          <!-- 品牌动态内容 -->
          <div class="info-panel" id="brand-panel" v-show="selectedTab==='brand'">
            <div class="info-item" v-for="item in brandList" :key="item.id" @click="openArticle(item)">
              <span class="info-title">{{ item.title }}</span>
              <span class="info-date">{{ formatDate(item.createdAt) }}</span>
            </div>
          </div>
          <!-- 节令推荐内容 -->
          <div class="info-panel" id="seasonal-panel" v-show="selectedTab==='seasonal'">
            <div class="info-item" v-for="item in seasonalList" :key="item.id" @click="openArticle(item)">
              <span class="info-title">{{ item.title }}</span>
              <span class="info-date">{{ formatDate(item.createdAt) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.banner {
  /* 基础高度设置，确保在各种设备上有良好的显示效果 */
  height: 80vh;
  /* 限制最大高度，避免在大屏幕上过高 */
  max-height: 800px;
  /* 确保轮播图容器填满父容器 */
  width: 100%;
  overflow: hidden;
  /* margin-top: 56px; */
}

#carouselExampleCaptions {
  /* 确保轮播图组件填满整个banner容器 */
  height: 100%;
  width: 100%;
}

.carousel-inner {
  /* 确保轮播内容区域填满轮播容器 */
  height: 100%;
  width: 100%;
}

.carousel-item {
  /* 确保每个轮播项都填满整个内容区域 */
  height: 100%;
  width: 100%;
}

.carousel-item img {
  /* 使图片覆盖整个轮播项，同时保持宽高比 */
  height: 100%;
  object-fit: cover;
  /* 移除Bootstrap默认的宽度限制，让图片完全填满 */
  width: 100% !important;
}

/* 响应式设计，在较小的屏幕上调整高度 */
@media (max-width: 768px) {
  .banner {
    height: 50vh;
    max-height: 400px;
  }
}

@media (max-width: 576px) {
  .banner {
    height: 40vh;
    max-height: 300px;
  }
}

/* 推荐产品 */
.recommend {
  padding: 8rem 0;
  /* 黄色 */
}
.brand-tabs {
  margin-top: 2rem;
}

.section-news .card-body a:hover h5 {
  color: var(--bs-primary);
}
.cards {
  background-color: #ffefd5;
}

.heigh {
  height: 10rem;
}
.more {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: 1rem;
  font-size: 1.2rem;
}

.more p {
  margin: 0;
  display: inline-block;
  vertical-align: middle;
}

.more i {
  margin-left: 0.5rem;
  display: inline-block;
  vertical-align: middle;
  font-size: 0.9em; /* 调整图标大小与文字更协调 */
}

/* 产品卡片图片固定大小和响应式设计 */
.product-card-img {
  width: 100%;
  height: 240px;
  object-fit: cover;
}

/* 响应式设计 */
@media (max-width: 1199.98px) {
  .product-card-img {
    height: 220px;
  }
}

@media (max-width: 991.98px) {
  .product-card-img {
    height: 200px;
  }
}

@media (max-width: 767.98px) {
  .product-card-img {
    height: 180px;
  }
}

@media (max-width: 575.98px) {
  .product-card-img {
    height: 160px;
  }
}

/* 重新tap样式 */
.recom {
  border: 0.0625rem solid #ed9c1b;
  display: flex;
  width: 100%;
  max-width: 81.25rem;
  margin: 0 auto;
  padding: 0.625rem;
  box-sizing: border-box;
}
.tap {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 18vw;
  height: 18vw;
  border-right: 0.0625rem solid #ed9c1b;
}
.show {
  width: calc(100% - 18vw);
  height: auto;
  min-height: 18vw;
  padding: 2vw;
  box-sizing: border-box;
  overflow: visible;
}
.box {
  cursor: pointer;
  padding: 1.2vw 0.8vw;
  text-align: center;
  font-size: clamp(0.9rem, 1.1vw, 1.25rem);
  border-bottom: 1px solid #eee;
  transition: all 0.3s ease;
  position: relative;
  width: 100%;
  background-color: white;
}
.box:last-child {
  border-bottom: none;
}
.box:hover {
  background-color: #f8f8f8;
}
.box.active {
  background-color: #fff5eb;
  color: #ed9c1b;
  font-weight: bold;
}
.box.active::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 0.3vw;
  height: 1.2vw;
  background-color: #ed9c1b;
}
.item {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: flex-start;
}
.card {
  flex: 0 0 calc(32% - 0.9375rem);
  box-sizing: border-box;
  padding: 1.5rem 1.25rem;
  border: 0.0625rem solid #eee;
  border-radius: 0.625rem;
  background-color: #fff;
  margin: 0 0.5rem;
  min-height: 280px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.card img {
  width: 10rem;
  height: 10rem;
  object-fit: cover;
  border-radius: 0.375rem;
  margin: 0 auto 1.25rem auto;
  display: block;
  box-shadow: 0 0.125rem 0.5rem rgba(0,0,0,0.1);
}

.card p {
  /* 优化文字显示，确保内容可见性 */
  display: block;
  overflow: visible;
  text-overflow: clip;
  line-height: 1.6;
  height: auto;
  margin-bottom: 15px;
  font-size: 0.9rem;
  color: #555;
}

.card h3 {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .recom {
    flex-direction: column;
    max-width: 100%;
    padding: 0.3125rem;
  }
  .tap {
    width: 100%;
    height: auto;
    border-right: none;
    border-bottom: 0.0625rem solid #ed9c1b;
  }
  .show {
    width: 100%;
    height: auto;
    padding: 5vw;
    overflow: visible;
  }
  .box {
    padding: 4vw 0;
    font-size: 3.2vw;
  }
  .card {
    margin: 0 0.3125rem 0.9375rem 0.3125rem;
    padding: 1.25rem 1rem;
    min-height: 240px;
  }
  .card img {
    width: 8rem;
    height: 8rem;
  }
  .card h3 {
    font-size: 1rem;
    margin-bottom: 0.75rem;
  }
  .card p {
    font-size: 0.85rem;
    line-height: 1.5;
  }
}

/* 992px以下断点 - 左侧标签移到上方，卡片一行显示一个 */
@media (max-width: 992px) {
  .recom {
    flex-direction: column;
    max-width: 100%;
  }
  .tap {
    width: 100%;
    height: auto;
    border-right: none;
    border-bottom: 0.0625rem solid #ed9c1b;
    flex-direction: row;
    justify-content: space-between;
  }
  .show {
    width: 100%;
    padding: 4vw;
    overflow: visible;
  }
  .box {
    flex: 1;
    border-bottom: none;
    border-right: 0.0625rem solid #f0f0f0;
    padding: 2.5vw 2vw;
  }
  .box:last-child {
    border-right: none;
  }
  .item {
    flex-direction: column;
    gap: 1.5625rem;
  }
  .card {
    width: 100%;
    margin-bottom: 0;
    margin: 0;
    min-height: 220px;
    padding: 1.125rem;
  }
  .card img {
    width: 7rem;
    height: 7rem;
  }
  .card h3 {
    font-size: 0.95rem;
  }
  .card p {
    font-size: 0.8rem;
  }
}

/* 确保在中等屏幕上仍保持左右布局 */
@media (min-width: 993px) {
  .recom {
    flex-direction: row;
  }
  .tap {
    width: 18vw;
    height: 18vw;
    border-right: 0.0625rem solid #ed9c1b;
    flex-direction: column;
  }
  .show {
    width: calc(100% - 18vw);
    padding: 2vw;
    overflow: visible;
  }
  .item {
    flex-direction: row;
    justify-content: space-between;
  }
  .card {
    flex: 0 0 calc(32% - 15px);
    margin: 0 0.5rem;
    min-height: 280px;
  }
}

/* 平板设备优化 */
@media (min-width: 769px) and (max-width: 1024px) {
  .recom {
    max-width: 95%;
  }
  .show {
    padding: 1.5rem;
    overflow: visible;
  }
  .card {
    margin: 0 5px;
  }
}

/* 资讯动态模块样式 */
.info {
  display: flex;
  width: 100%;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

/* 左侧轮播图样式 */
.left-banner {
  flex: 0 0 45%;
  position: relative;
  width: 480px;
  height: 400px;
  overflow: hidden;
}

.info-carousel {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.info-carousel-inner {
  position: relative;
  height: 100%;
  transition: transform 0.5s ease;
}

.info-carousel-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.5s ease;
}

.info-carousel-item.active {
  opacity: 1;
  position: relative;
}

.info-carousel-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.info-carousel-caption {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 10px 20px;
  font-size: 14px;
}

.info-carousel-control {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 10;
  opacity: 0;
}

.left-banner:hover .info-carousel-control {
  opacity: 1;
}

.info-carousel-control:hover {
  background: rgba(0, 0, 0, 0.8);
  transform: scale(1.1);
}

.info-carousel-control.prev {
  left: 15px;
  transform: translateY(-50%);
}

.info-carousel-control.next {
  right: 15px;
  transform: translateY(-50%);
}

.info-carousel-control-icon {
  font-weight: bold;
}

.info-carousel-indicators {
  position: absolute;
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 10;
}

.info-carousel-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
}

.info-carousel-dot.active,
.info-carousel-dot:hover {
  background: #ed9c1b;
  transform: scale(1.2);
}

/* 右侧信息公告样式 */
.right-info {
  flex: 0 0 55%;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.info-tabs {
  display: flex;
  border-bottom: 2px solid #ed9c1b;
  margin-bottom: 20px;
}

.info-tab {
  flex: 1;
  padding: 12px 16px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  color: #333;
  transition: all 0.3s ease;
  position: relative;
}

.info-tab:hover {
  color: #ed9c1b;
}

.info-tab.active {
  color: #ed9c1b;
  font-weight: bold;
}

.info-tab.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #ed9c1b;
}

/* 信息列表样式 */
.info-content {
  flex: 1;
  overflow-y: auto;
  cursor: pointer;
}

.info-panel {
  display: block;
}

.info-panel.hidden {
  display: none;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #eee;
  transition: all 0.3s ease;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item:hover {
  background: #f9f9f9;
}

.info-title {
  flex: 1;
  font-size: 15px;
  color: #333;
  line-height: 1.5;
  padding-right: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.3s ease;
  /* 设置最大宽度，大约显示15个汉字 */
  max-width: 300px;
}

.info-item:hover .info-title {
  color: #ed9c1b;
}

.info-date {
  color: #999;
  font-size: 14px;
  white-space: nowrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .info {
    flex-direction: column;
  }

  .left-banner {
    flex: none;
    width: 100%;
    height: 250px;
    overflow: hidden;
  }

  .right-info {
    flex: none;
    padding: 15px;
  }

  .info-tabs {
    margin-bottom: 15px;
  }

  .info-tab {
    padding: 10px 12px;
    font-size: 14px;
  }

  .info-item {
    padding: 12px 0;
  }

  .info-title {
    font-size: 14px;
    /* 设置最大宽度，大约显示15个汉字 */
    max-width: 150px;
  }

  .info-date {
    font-size: 13px;
  }

  .info-carousel-control {
    width: 35px;
    height: 35px;
    font-size: 18px;
    opacity: 0;
  }

  .left-banner:hover .info-carousel-control {
    opacity: 1;
  }

  .info-carousel-caption {
    padding: 10px 15px;
    font-size: 14px;
  }

  .info-carousel-indicators {
    bottom: 50px;
  }

  .info-carousel-dot {
    width: 10px;
    height: 10px;
  }
}

@media (max-width: 480px) {
  .info-item {
    flex-direction: column;
    align-items: flex-start;
    padding: 12px 0;
  }

  .info-date {
    margin-top: 5px;
  }

  .info-tabs {
    flex-direction: column;
    border-bottom: none;
  }

  .info-tab {
    border-bottom: 1px solid #eee;
    padding: 12px;
  }

  .info-tab.active::after {
    display: none;
  }

  .info-carousel-control {
    width: 30px;
    height: 30px;
    font-size: 16px;
    opacity: 0;
  }

  .left-banner:hover .info-carousel-control {
    opacity: 1;
  }

  .info-carousel-caption {
    padding: 8px 12px;
    font-size: 13px;
  }
}

/* 平板设备优化 */
@media (min-width: 769px) and (max-width: 1024px) {
  .left-banner {
    flex: 0 0 40%;
    width: 320px;
    height: 350px;
    overflow: hidden;
  }

  .right-info {
    flex: 0 0 60%;
    padding: 15px;
  }
}
.re-head {
  margin-top: 8rem;
  margin-bottom: 4rem;
  text-align: center;
}
</style>

/* 添加轮播图链接样式 */ .carousel-link { display: block; width: 100%; height: 100%; }
const preloadImages = (list) => {
  list.forEach(i => {
    const u = typeof i.image === 'string' ? i.image.trim() : ''
    if (u) {
      const img = new Image()
      img.src = u
    }
  })
}
