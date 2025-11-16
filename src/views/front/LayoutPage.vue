<script setup>
import { ref, onUnmounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user.js'

// 控制导航栏展开状态
const isNavExpanded = ref(false)
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const defaultAvatar = '/src/assets/default/默认头像.svg'
const avatarUrl = computed(() => {
  const storeUser = userStore.getUser ? userStore.getUser() : userStore.user
  let url = storeUser?.avatar || ''
  if (!url) {
    try {
      const ls = localStorage.getItem('user')
      if (ls) {
        const data = JSON.parse(ls)
        url = data?.user?.avatar || data?.avatar || ''
      }
    } catch {}
  }
  return url || defaultAvatar
})
const handleAvatarClick = () => {
  router.push({ name: 'message' })
}

// 处理折叠按钮点击事件
const handleToggleClick = () => {
  isNavExpanded.value = !isNavExpanded.value
  // 切换页面滚动状态
  if (isNavExpanded.value) {
    document.body.classList.add('menu-open')
  } else {
    document.body.classList.remove('menu-open')
  }
}

// 监听路由变化，关闭移动端菜单
watch(() => route.path, () => {
  if (isNavExpanded.value) {
    isNavExpanded.value = false
    document.body.classList.remove('menu-open')
  }
})

// 组件卸载时恢复滚动
onUnmounted(() => {
  document.body.classList.remove('menu-open')
})

// 判断当前路由是否匹配导航项
const isActiveRoute = (path) => {
  return route.path === path
}

// 语言切换
const currentLang = ref('zh-CN')
const switchLanguage = (lang) => {
  currentLang.value = lang
}

const wechatIcon = new URL('../../assets/icons/wechat.svg', import.meta.url).href
const wechatQr = new URL('../../assets/icons/wechat-qr.png', import.meta.url).href
</script>

<template>
  <header class="enterprise-header">
    <div class="header-container">
      <!-- Logo区域 -->
      <router-link to="/" class="logo-wrapper">
        <div class="logo-text">
          <span class="logo-title">万年贸易</span>
          <span class="logo-subtitle">WANNIAN TRADE</span>
        </div>
      </router-link>

      <!-- 桌面端导航 -->
      <nav class="desktop-nav">
        <ul class="nav-menu">
          <li class="nav-item" :class="{ active: isActiveRoute('/') }">
            <router-link to="/" class="nav-link">首页</router-link>
          </li>
          <li class="nav-item" :class="{ active: isActiveRoute('/product') }">
            <router-link to="/product" class="nav-link">产品介绍</router-link>
          </li>
          <li class="nav-item" :class="{ active: isActiveRoute('/information-center') }">
            <router-link to="/information-center" class="nav-link">资讯中心</router-link>
          </li>
          <li class="nav-item" :class="{ active: isActiveRoute('/contact') }">
            <router-link to="/contact" class="nav-link">联系我们</router-link>
          </li>
          <li class="nav-item" :class="{ active: isActiveRoute('/my-collection') }">
            <router-link to="/my-collection" class="nav-link">我的收藏</router-link>
          </li>
          <li class="nav-item" :class="{ active: isActiveRoute('/message') }">
            <router-link to="/message" class="nav-link">我的信息</router-link>
          </li>
        </ul>
      </nav>

      <!-- 桌面端右侧功能区 -->
      <div class="header-actions">
        <!-- 语言切换 -->
        <div class="language-switcher">
          <button
            class="lang-btn"
            :class="{ active: currentLang === 'zh-CN' }"
            @click="switchLanguage('zh-CN')"
          >
            简
          </button>
          <button
            class="lang-btn"
            :class="{ active: currentLang === 'zh-TW' }"
            @click="switchLanguage('zh-TW')"
          >
            繁
          </button>
        </div>

        <!-- 用户头像 -->
        <div class="user-avatar">
          <img :src="avatarUrl" alt="用户头像" @error="(e) => (e.target.src = defaultAvatar)" @click="handleAvatarClick" />
        </div>
      </div>

      <!-- 移动端汉堡菜单 -->
      <button
        class="mobile-menu-toggle"
        @click="handleToggleClick"
        :class="{ active: isNavExpanded }"
        aria-label="Toggle menu"
        v-if="!isNavExpanded"
      >
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>
    </div>

    <!-- 移动端侧边栏菜单 - 企业级设计 -->
    <transition name="slide">
      <div v-if="isNavExpanded" class="mobile-sidebar">
        <div class="mobile-sidebar-header">
          <div class="mobile-header-brand">
            <div class="mobile-header-logo">
              <div class="header-logo-icon">W</div>
              <div class="header-logo-text">
                <span class="logo-main-title">万年贸易</span>
                <span class="logo-sub-title">WANNIAN TRADE</span>
              </div>
            </div>
          </div>
          <button class="mobile-close-button" @click="handleToggleClick" aria-label="关闭菜单">
            <span class="close-icon">×</span>
          </button>
        </div>

        <nav class="mobile-navigation">
          <ul class="mobile-nav-menu">
            <li class="mobile-nav-item" :class="{ active: isActiveRoute('/') }">
              <router-link to="/" class="mobile-nav-link" @click="handleToggleClick">
                <span class="nav-text">首页</span>
                <span class="nav-indicator"></span>
              </router-link>
            </li>
            <li class="mobile-nav-item" :class="{ active: isActiveRoute('/product') }">
              <router-link to="/product" class="mobile-nav-link" @click="handleToggleClick">
                <span class="nav-text">产品介绍</span>
                <span class="nav-indicator"></span>
              </router-link>
            </li>
            <li class="mobile-nav-item" :class="{ active: isActiveRoute('/information-center') }">
              <router-link to="/information-center" class="mobile-nav-link" @click="handleToggleClick">
                <span class="nav-text">资讯中心</span>
                <span class="nav-indicator"></span>
              </router-link>
            </li>
            <li class="mobile-nav-item" :class="{ active: isActiveRoute('/contact') }">
              <router-link to="/contact" class="mobile-nav-link" @click="handleToggleClick">
                <span class="nav-text">联系我们</span>
                <span class="nav-indicator"></span>
              </router-link>
            </li>
            <li class="mobile-nav-item" :class="{ active: isActiveRoute('/my-collection') }">
              <router-link to="/my-collection" class="mobile-nav-link" @click="handleToggleClick">
                <span class="nav-text">我的收藏</span>
                <span class="nav-indicator"></span>
              </router-link>
            </li>
            <li class="mobile-nav-item" :class="{ active: isActiveRoute('/message') }">
              <router-link to="/message" class="mobile-nav-link" @click="handleToggleClick">
                <span class="nav-text">我的信息</span>
                <span class="nav-indicator"></span>
              </router-link>
            </li>
          </ul>
        </nav>

        <div class="mobile-sidebar-footer">
          <div class="mobile-language-selector">
            <button
              class="language-option"
              :class="{ active: currentLang === 'zh-CN' }"
              @click="switchLanguage('zh-CN')"
            >
              简体中文
            </button>
            <button
              class="language-option"
              :class="{ active: currentLang === 'zh-TW' }"
              @click="switchLanguage('zh-TW')"
            >
              繁體中文
            </button>
          </div>
          <div class="mobile-user-welcome">
            <div class="user-avatar-wrapper">
              <img :src="avatarUrl" alt="用户头像" class="user-avatar-img" />
            </div>
            <span class="welcome-text">欢迎访问</span>
          </div>
        </div>
      </div>
    </transition>
  </header>

  <!-- 页面主体内容 -->
  <main class="main-content">
    <router-view></router-view>
  </main>

  <!-- 企业级底部 -->
  <footer class="enterprise-footer">
    <div class="footer-main">
      <div class="footer-container">
        <!-- 公司信息 -->
        <div class="footer-section company-info">
          <div class="footer-logo">
            <div class="logo-icon">W</div>
            <div class="logo-text">
              <h3>万年贸易有限公司</h3>
              <p>WANNIAN TRADE CO., LTD.</p>
            </div>
          </div>
          <p class="company-desc">
            专注于优质产品的进出口贸易，为客户提供专业、高效、可靠的服务。我们致力于打造国际化的贸易平台，连接全球市场。
          </p>
          <div class="social-links">
            <a href="#" class="social-link" title="微信">
              <img :src="wechatIcon" alt="微信" class="social-icon" />
              <div class="qr-popup">
                <img :src="wechatQr" alt="微信二维码" />
              </div>
            </a>
            <a href="#" class="social-link" title="微信">
              <img :src="wechatIcon" alt="微信" class="social-icon" />
              <div class="qr-popup">
                <img :src="wechatQr" alt="微信二维码" />
              </div>
            </a>
            <a href="#" class="social-link" title="微信">
              <img :src="wechatIcon" alt="微信" class="social-icon" />
              <div class="qr-popup">
                <img :src="wechatQr" alt="微信二维码" />
              </div>
            </a>
          </div>
        </div>

        <!-- 快速链接 -->
        <div class="footer-section quick-links">
          <h4 class="section-title">快速导航</h4>
          <ul class="link-list">
            <li><router-link to="/">首页</router-link></li>
            <li><router-link to="/product">产品介绍</router-link></li>
            <li><router-link to="/information-center">资讯中心</router-link></li>
            <li><router-link to="/contact">联系我们</router-link></li>
            <li><router-link to="/my-collection">我的收藏</router-link></li>
            <li><router-link to="/my-profile">我的信息</router-link></li>
          </ul>
        </div>

        <!-- 联系信息 -->
        <div class="footer-section contact-info">
          <h4 class="section-title">联系我们</h4>
          <div class="contact-item">
            <span class="contact-icon">📍</span>
            <span class="contact-text">北京市朝阳区建国路88号万宁大厦15层</span>
          </div>
          <div class="contact-item">
            <span class="contact-icon">📞</span>
            <span class="contact-text">010-88888888</span>
          </div>
          <div class="contact-item">
            <span class="contact-icon">✉️</span>
            <span class="contact-text">info@wanniantrade.com</span>
          </div>
          <div class="contact-item">
            <span class="contact-icon">🕒</span>
            <span class="contact-text">周一至周日 9:00-18:00</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部版权 -->
    <div class="footer-bottom">
      <div class="footer-container">
        <div class="copyright">
          <p>&copy; 2025 万年贸易有限公司 版权所有 | 京ICP备12345678号</p>
        </div>
        <div class="footer-links">
          <router-link to="/privacy">隐私政策</router-link>
          <router-link to="/terms">服务条款</router-link>
          <router-link to="/sitemap">网站地图</router-link>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* ===== 企业级设计变量 - 专业配色方案 ===== */
:root {
  /* 主色调 - 专业深蓝 */
  --primary: #1e40af;
  --primary-dark: #1e3a8a;
  --primary-light: #3b82f6;
  --primary-hover: #2563eb;

  /* 辅助色 */
  --secondary: #64748b;
  --accent: #06b6d4;
  --success: #10b981;
  --warning: #f59e0b;

  /* 中性色 */
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-light: #f8fafc;
  --bg-light: #ffffff;
  --bg-gray: #f1f5f9;
  --bg-dark: #0f172a;
  --bg-hover: #f8fafc;

  /* 边框和阴影 */
  --border: #e2e8f0;
  --border-light: #f1f5f9;
  --border-dark: #cbd5e1;
  --shadow: 0 0.0625rem 0.1875rem 0 rgba(0, 0, 0, 0.1), 0 0.0625rem 0.125rem 0 rgba(0, 0, 0, 0.06);
  --shadow-md: 0 0.25rem 0.375rem -0.0625rem rgba(0, 0, 0, 0.1), 0 0.125rem 0.25rem -0.0625rem rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 0.625rem 0.9375rem -0.1875rem rgba(0, 0, 0, 0.1), 0 0.25rem 0.375rem -0.125rem rgba(0, 0, 0, 0.05);

  /* 圆角 */
  --radius: 0.5rem;
  --radius-md: 0.75rem;
  --radius-lg: 1rem;
  --radius-full: 9999px;

  /* 响应式字体大小 - 基于vw实现等比例缩放 */
  --font-size-base: clamp(0.875rem, 1vw + 0.5rem, 1.125rem);
  --font-size-lg: clamp(1rem, 1.2vw + 0.6rem, 1.375rem);
  --font-size-xl: clamp(1.25rem, 1.5vw + 0.7rem, 1.75rem);
  --font-size-2xl: clamp(1.5rem, 2vw + 0.8rem, 2.25rem);
  --font-size-3xl: clamp(2rem, 2.5vw + 1rem, 3rem);
}

.enterprise-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: var(--bg-light);
  border-bottom: 0.0625rem solid var(--border);
  box-shadow: var(--shadow);
  /* 使用vw单位实现等比例缩放 */
  font-size: calc(0.8vw + 0.6rem);
}

.header-container {
  max-width: 80rem;
  margin: 0 auto;
  padding: 0 2vw;
  height: calc(3vw + 2.5rem);
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: calc(1.2vw + 0.5rem);
}

/* Logo区域 - 企业级设计 */
.logo-wrapper {
  display: flex;
  align-items: center;
  gap: calc(1vw + 0.5rem);
  text-decoration: none;
  transition: all 0.3s ease;
  flex-shrink: 0;
  transform: scale(calc(0.8 + 0.2vw));
}

.logo-wrapper:hover {
  transform: scale(1.01);
}

.logo-icon {
  width: calc(2vw + 1.5rem);
  height: calc(2vw + 1.5rem);
  background: var(--primary);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: calc(1vw + 0.8rem);
  font-weight: 700;
  color: white;
  box-shadow: 0 0.25rem 0.5rem rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
  border: 0.125rem solid white;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.logo-title {
  font-size: calc(0.8vw + 0.7rem);
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: 0.02em;
}

.logo-subtitle {
  font-size: calc(0.4vw + 0.5rem);
  color: var(--text-secondary);
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

/* 桌面端导航 - 企业级风格 */
.desktop-nav {
  display: flex;
  justify-content: center;
  flex: 1;
  min-width: 0;
}

.nav-menu {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 0.8vw;
  justify-content: center;
  margin: 0 auto;
}

.nav-item {
  position: relative;
}

.nav-link {
  display: block;
  padding: 0.7vw 1.2vw;
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
  font-size: 1.2vw;
  border-radius: var(--radius);
  transition: all 0.3s ease;
  position: relative;
  white-space: nowrap;
}

.nav-link:hover {
  color: var(--primary);
  background: var(--bg-hover);
}

.nav-item.active .nav-link {
  color: var(--primary);
  background: rgba(30, 64, 175, 0.08);
  font-weight: 600;
}

.nav-item.active .nav-link::after {
  content: '';
  position: absolute;
  bottom: -0.0625rem;
  left: 50%;
  transform: translateX(-50%);
  width: 1.2vw;
  height: 0.12vw;
  background: var(--primary);
  border-radius: 0.0625rem;
}

/* 桌面端右侧功能区 - 企业级设计 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

/* 语言切换 - 企业级按钮 */
.language-switcher {
  display: flex;
  background: var(--bg-gray);
  border-radius: var(--radius-full);
  padding: 0.25rem;
  border: 1px solid var(--border);
}

.lang-btn {
  padding: calc(0.4vw + 0.3rem) calc(0.8vw + 0.4rem);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: calc(0.5vw + 0.5rem);
  font-weight: 500;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.lang-btn.active {
  background: var(--primary);
  color: blue;
  box-shadow: var(--shadow);
}

.lang-btn:not(.active):hover {
  color: var(--primary);
}

/* 用户头像 - 企业级设计 */
.user-avatar {
  width: calc(2vw + 1.8rem);
  height: calc(2vw + 1.8rem);
  border-radius: 50px;
  overflow: hidden;
  border: 0.2rem solid white;
  box-shadow: 0 0.25rem 0.5rem rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  cursor: pointer;
  flex-shrink: 0;
}

.user-avatar:hover {
  border-color: var(--primary);
  box-shadow: var(--shadow-md);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

/* 移动端汉堡菜单 - 企业级设计 - 强制可见 */
.mobile-menu-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: calc(2vw + 1.2rem);
  height: calc(2vw + 1.2rem);
  background: #6b7280;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s ease;
  gap: calc(0.25vw + 0.2rem);
  position: relative;
  z-index: 1002;
  box-shadow: var(--shadow);
  flex-shrink: 0;
  justify-self: end;
  grid-column: 3;
}

.mobile-menu-toggle:hover {
  background: #4b5563;
}

.mobile-menu-toggle.active {
  background: #374151;
}

.hamburger-line {
  width: calc(1.2vw + 0.7rem);
  height: calc(0.12vw + 0.08rem);
  background: white;
  border-radius: 0.125rem;
  transition: all 0.3s ease;
  transform-origin: center;
}

.mobile-menu-toggle.active .hamburger-line:nth-child(1) {
  transform: rotate(45deg) translate(0.375rem, 0.375rem);
}

.mobile-menu-toggle.active .hamburger-line:nth-child(2) {
  opacity: 0;
  transform: scale(0);
}

.mobile-menu-toggle.active .hamburger-line:nth-child(3) {
  transform: rotate(-45deg) translate(0.375rem, -0.375rem);
}

/* ===== 移动端侧边栏菜单 - 企业级现代化设计 ===== */
.mobile-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: min(25rem, 85vw);
  height: 100vh;
  background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  color: #ffffff;
  box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.3);
  z-index: 1001;
  display: flex;
  flex-direction: column;
  backdrop-filter: blur(1rem);
  border-left: 0.0625rem solid rgba(255, 255, 255, 0.1);
  font-size: clamp(0.875rem, 1.2vw + 0.3rem, 1.125rem);
}

/* 侧边栏头部 - 企业级品牌展示 */
.mobile-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1.25rem;
  background: rgba(31, 41, 55, 0.8);
  border-bottom: 0.0625rem solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(0.5rem);
}

.mobile-header-brand {
  display: flex;
  align-items: center;
}

.mobile-header-logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.header-logo-icon {
  width: 2.5rem;
  height: 2.5rem;
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
  box-shadow: 0 0.25rem 0.75rem rgba(30, 64, 175, 0.4);
  flex-shrink: 0;
  border: 0.125rem solid rgba(255, 255, 255, 0.2);
}

.header-logo-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.logo-main-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.02em;
}

.logo-sub-title {
  font-size: 0.75rem;
  color: #9ca3af;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

/* 关闭按钮 - 现代化设计 */
.mobile-close-button {
  width: 2.25rem;
  height: 2.25rem;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #9ca3af;
  font-size: 1.5rem;
  border-radius: 0.75rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(0.25rem);
  border: 0.0625rem solid rgba(255, 255, 255, 0.1);
}

.mobile-close-button:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  transform: rotate(90deg) scale(1.1);
  border-color: rgba(239, 68, 68, 0.3);
}

.close-icon {
  line-height: 1;
  font-weight: 300;
}

/* 移动端导航菜单 - 现代化设计 */
.mobile-navigation {
  flex: 1;
  padding: 1rem 0;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
}

.mobile-navigation::-webkit-scrollbar {
  width: 0.375rem;
}

.mobile-navigation::-webkit-scrollbar-track {
  background: transparent;
}

.mobile-navigation::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 0.1875rem;
}

.mobile-nav-menu {
  list-style: none;
  margin: 0;
  padding: 0 0.75rem;
}

.mobile-nav-item {
  margin-bottom: 0.375rem;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  color: #d1d5db;
  text-decoration: none;
  font-weight: 500;
  font-size: clamp(0.875rem, 1vw + 0.2rem, 1rem);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 0.75rem;
  position: relative;
  overflow: hidden;
  border: 0.0625rem solid transparent;
}

.mobile-nav-link::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: left 0.6s ease;
}

.mobile-nav-link:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateX(0.25rem);
}

.mobile-nav-link:hover::before {
  left: 100%;
}

.nav-text {
  position: relative;
  z-index: 1;
}

.nav-indicator {
  width: 0.375rem;
  height: 0.375rem;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.mobile-nav-item.active .mobile-nav-link {
  background: linear-gradient(135deg, rgba(30, 64, 175, 0.2) 0%, rgba(59, 130, 246, 0.1) 100%);
  color: #ffffff;
  font-weight: 600;
  border-color: rgba(30, 64, 175, 0.3);
  box-shadow: 0 0.25rem 0.75rem rgba(30, 64, 175, 0.2);
}

.mobile-nav-item.active .nav-indicator {
  background: var(--primary-light);
  box-shadow: 0 0 0.5rem rgba(59, 130, 246, 0.6);
  transform: scale(1.2);
}

/* 侧边栏底部 - 现代化设计 */
.mobile-sidebar-footer {
  padding: 1.25rem;
  background: rgba(31, 41, 55, 0.8);
  border-top: 0.0625rem solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(0.5rem);
}

.mobile-language-selector {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.language-option {
  flex: 1;
  padding: 0.625rem 0.75rem;
  border: 0.0625rem solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: #d1d5db;
  border-radius: 0.5rem;
  font-size: 0.8125rem;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  text-align: center;
}

.language-option:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.language-option.active {
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
  color:  #D9D919;
  border-color: var(--primary);
  box-shadow: 0 0.25rem 0.75rem rgba(30, 64, 175, 0.3);
}

.mobile-user-welcome {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 0.75rem;
  border: 0.0625rem solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(0.25rem);
}

.user-avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.user-avatar-img {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  object-fit: cover;
  border: 0.125rem solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.user-avatar-img:hover {
  transform: scale(1.05);
  border-color: var(--primary-light);
}

.welcome-text {
  font-size: 0.875rem;
  color: #d1d5db;
  font-weight: 500;
  white-space: nowrap;
}

/* 遮罩层 */
.mobile-sidebar::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: -1;
}

/* 页面主体内容 */
.main-content {
  min-height: 100vh;
  padding-top: clamp(3rem, 3vw + 2rem, 5rem);
}

/* ===== 企业级底部 ===== */
.enterprise-footer {
  background: var(--bg-dark);
  color: var(--text-light);
  margin-top: 5rem;
  font-size: calc(0.6vw + 0.7rem);
}

.footer-main {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  padding: calc(4vw + 2rem) 0 calc(3vw + 1.5rem);
}

.footer-container {
  max-width: 80rem;
  margin: 0 auto;
  padding: 0 calc(2vw + 0.5rem);
  display: grid;
  grid-template-columns: 1fr;
  gap: calc(2vw + 1.5rem);
}

.footer-section {
  min-width: 0;
}

.section-title {
  font-size: calc(0.8vw + 0.8rem);
  font-weight: 600;
  color: white;
  margin-bottom: calc(1vw + 0.5rem);
  position: relative;
  padding-bottom: calc(0.5vw + 0.4rem);
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 2.5rem;
  height: 0.125rem;
  background: var(--primary);
  border-radius: 0.0625rem;
}

/* 公司信息 */
.company-info {
  text-align: center;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  justify-content: center;
}

.footer-logo .logo-icon {
  width: 48px;
  height: 48px;
  font-size: 1.5rem;
}

.footer-logo .logo-text h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: white;
  margin: 0;
}

.footer-logo .logo-text p {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin: 0;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.company-desc {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 2rem;
  font-size: 0.95rem;
}

.social-links {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: calc(1.5vw + 1.2rem);
  height: calc(1.5vw + 1.2rem);
  background: #334155;
  border-radius: var(--radius-full);
  text-decoration: none;
  transition: all 0.3s ease;
  font-size: calc(0.8vw + 0.6rem);
  position: relative;
}

.social-link:hover {
  background: var(--primary);
  transform: translateY(-2px);
}

.social-icon {
  width: 70%;
  height: 70%;
  object-fit: contain;
  filter: grayscale(100%);
}

.qr-popup {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  padding: 8px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
  z-index: 10;
}

.qr-popup img {
  width: 160px;
  height: 160px;
  display: block;
}

.social-link:hover .qr-popup {
  opacity: 1;
  pointer-events: auto;
  transform: translateX(-50%) translateY(0);
}

/* 链接列表 */
.link-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.link-list li {
  margin-bottom: 0.75rem;
}

.link-list a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  display: block;
  padding: 0.25rem 0;
}

.link-list a:hover {
  color: white;
  padding-left: 0.5rem;
}

/* 联系信息 */
.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.contact-icon {
  font-size: 1.1rem;
  color: var(--primary);
  margin-top: 0.125rem;
  flex-shrink: 0;
}

.contact-text {
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.5;
}

.enterprise-footer .footer-section {
  padding: 1rem;
  margin: 5rem 0 ;
}

.enterprise-footer .company-desc {
  color: #ffffff;
}

.enterprise-footer .link-list a {
  color: #ffffff;
}

.enterprise-footer .contact-text {
  color: #ffffff;
}

.enterprise-footer .footer-links a {
  color: #ffffff;
}

.enterprise-footer .copyright p {
  color: #ffffff;
}

/* 底部版权 */
.footer-bottom {
  /* margin-top: 20rem; */
  background: #0f172a;
  padding: 1.5rem 0;
  border-top: 0.0625rem solid #334155;
}

.footer-bottom .footer-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-align: center;
}

.copyright p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.footer-links {
  display: flex;
  gap: 1.5rem;
  justify-content: center;
  flex-wrap: wrap;
}

.footer-links a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.875rem;
  transition: all 0.3s ease;
}

.footer-links a:hover {
  color: white;
}

/* ===== 响应式设计 ===== */
@media (max-width: 48rem) {
  .mobile-menu-toggle {
    display: flex !important;
    width: calc(2.5vw + 1.6rem) !important;
    height: calc(2.5vw + 1.6rem) !important;
    background: #6b7280 !important;
  }

  .hamburger-line {
    width: calc(1.6vw + 0.9rem) !important;
    height: calc(0.2vw + 0.1rem) !important;
    background: white !important;
  }

  .desktop-nav {
    display: none !important;
  }

  .header-actions {
    display: none !important;
  }

  .header-container {
    height: calc(7vw + 3rem);
    gap: calc(1.5vw + 0.5rem);
  }

  .main-content {
    padding-top: calc(6vw + 2.5rem);
  }

  .logo-title {
    font-size: calc(1.6vw + 0.9rem);
  }

  .logo-subtitle {
    font-size: calc(0.8vw + 0.45rem);
  }

  .logo-icon {
    width: calc(3.5vw + 1.8rem);
    height: calc(3.5vw + 1.8rem);
    font-size: calc(1.8vw + 0.9rem);
  }

  /* 移动端侧边栏响应式调整 */
  .mobile-sidebar {
    width: min(22rem, 88vw);
    font-size: clamp(0.8125rem, 1.1vw + 0.2rem, 1rem);
  }

  .mobile-sidebar-header {
    padding: 1.25rem 1rem;
  }

  .header-logo-icon {
    width: 2.25rem;
    height: 2.25rem;
    font-size: 1.125rem;
  }

  .logo-main-title {
    font-size: 1rem;
  }

  .logo-sub-title {
    font-size: 0.6875rem;
  }

  .mobile-close-button {
    width: 2rem;
    height: 2rem;
    font-size: 1.375rem;
  }

  .mobile-nav-link {
    padding: 0.875rem 1rem;
    font-size: clamp(0.8125rem, 1vw + 0.1rem, 0.9375rem);
  }

  .mobile-sidebar-footer {
    padding: 1rem;
  }

  .language-option {
    padding: 0.5625rem 0.625rem;
    font-size: 0.75rem;
  }

  .mobile-user-welcome {
    padding: 0.625rem;
  }

  .user-avatar-img {
    width: 1.875rem;
    height: 1.875rem;
  }

  .welcome-text {
    font-size: 0.8125rem;
  }

  .footer-container {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .company-info {
    grid-column: 1 / -1;
    text-align: left;
  }

  .footer-logo {
    justify-content: flex-start;
  }

  .social-links {
    justify-content: flex-start;
  }

  .footer-bottom .footer-container {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    text-align: left;
  }
}

/* 小屏幕手机优化 */
@media (max-width: 30rem) {
  .mobile-sidebar {
    width: 95vw;
  }

  .mobile-sidebar-header {
    padding: 1rem 0.875rem;
  }

  .mobile-nav-link {
    padding: 0.75rem 0.875rem;
  }

  .mobile-language-selector {
    flex-direction: column;
    gap: 0.375rem;
  }

  .language-option {
    padding: 0.5rem;
  }

  .mobile-user-welcome {
    flex-direction: column;
    text-align: center;
    gap: 0.5rem;
  }
}

/* 大屏幕平板优化 */
@media (min-width: 48.0625rem) and (max-width: 64rem) {
  .mobile-sidebar {
    width: min(20rem, 70vw);
  }
}

@media (min-width: 48.0625rem) {
  .mobile-sidebar {
    display: none !important;
  }
}

@media (min-width: 64rem) {
  .footer-container {
    grid-template-columns: 2fr 1fr 1fr;
    gap: 3rem;
  }

  .company-info {
    grid-column: auto;
  }
}

/* ===== 动画效果 ===== */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

.slide-enter-to,
.slide-leave-from {
  transform: translateX(0);
}

/* 防止页面滚动 */
body.menu-open {
  overflow: hidden;
}

/* 企业级悬停效果 */
.nav-link,
.lang-btn,
.mobile-nav-link,
.social-link,
.footer-links a {
  position: relative;
}

.nav-link::after,
.lang-btn::after,
.mobile-nav-link::after,
.social-link::after,
.footer-links a::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 1px;
  background: var(--primary);
  transition: width 0.3s ease;
}

.nav-link:hover::after,
.lang-btn:hover::after,
.mobile-nav-link:hover::after,
.social-link:hover::after,
.footer-links a:hover::after {
  width: 100%;
}
</style>
