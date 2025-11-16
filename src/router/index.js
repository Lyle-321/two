import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/modules/user.js'
import { ElMessage } from 'element-plus'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Layout',
      component: () => import('@/views/front/LayoutPage.vue'),
      children: [
        {
          path: '/',
          name: 'home',
          component: () => import('@/views/front/HomePage.vue'),
        },
        {
          path: '/product',
          name: 'product',
          component: () => import('@/views/front/ProductIntroduction.vue'),
        },
        {
          path: '/message',
          name: 'message',
          component: () => import('@/views/front/OnlineMessage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: '/food-details',
          name: 'food-details',
          component: () => import('@/views/front/FoodDetails.vue'),
        },
        {
          path: '/information-center',
          name: 'information-center',
          component: () => import('@/views/front/InformationCenter.vue'),
        },
        {
          path: '/contact',
          name: 'contact',
          component: () => import('@/views/front/ContactUs.vue'),
        },
        {
          path: '/article',
          name: 'article',
          component: () => import('@/views/front/ArticlePage.vue'),
        },
        {
          path: '/my-collection',
          name: 'my-collection',
          component: () => import('@/views/front/UserCollect.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: '/my-profile',
          name: 'my-profile',
          component: () => import('@/views/front/UserProfile.vue'),
        },
      ],
    },
    {
      path: '/userlogin',
      name: 'userlogin',
      component: () => import('@/views/front/UserLogin.vue'),
    },

    // 后台路由设置
    {
      path: '/AdminLogin',
      name: 'AdminLogin',
      component: () => import('@/views/admin/AdminLogin.vue'),
    },
    {
      path: '/AdminLayout',
      name: 'AdminLayout',
      component: () => import('@/views/admin/AdminLayout.vue'),
      redirect: '/AdminHome',
      children: [
        {
          path: '/AdminHome',
          name: 'AdminHome',
          component: () => import('@/views/admin/AdminHome.vue'),
        },
        {
          path: '/BrandProducts',
          name: 'BrandProducts',
          component: () => import('@/views/admin/brand/BrandProducts.vue'),
        },
        {
          path: '/AnnouncementManagement',
          name: 'AnnouncementManagement',
          component: () => import('@/views/admin/Announcement/AnnouncementManagement.vue'),
        },
        {
          path: '/UserManagement',
          name: 'UserManagement',
          component: () => import('@/views/admin/UserAdmin/UserAdmin.vue'),
        },
        {
          path: '/ClassificationManagement',
          name: 'ClassificationManagement',
          component: () => import('@/views/admin/ClassificationManagement.vue/ClassificationManagement.vue'),
        },
        {
          path: '/AddProduct',
          name: 'AddProduct',
          component: () => import('@/views/admin/brand/AddProduct.vue'),
        },
        {
          path: '/ArticleAdmin',
          name: 'ArticleAdmin',
          component: () => import('@/views/admin/ArticleAdmin/ArticleAdmin.vue'),
        },
        {
          path: '/admin/ArticleAdmin/ArticleDetail',
          name: 'ArticleDetail',
          component: () => import('@/views/admin/ArticleAdmin/ArticleDetail.vue'),
        },
        {
          path: '/MessageManagement',
          name: 'MessageManagement',
          component: () => import('@/views/admin/MessageManagement.vue'),
        },
        {
          path: '/AdminAdmin',
          name: 'AdminAdmin',
          component: () => import('@/views/admin/AdminAdmin.vue'),
        }
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const rawToken = userStore.getToken() || localStorage.getItem('token')
  const token = typeof rawToken === 'string' ? rawToken.trim() : ''
  const authed = token !== '' && token !== 'undefined' && token !== 'null'
  if (to.matched.some(record => record.meta && record.meta.requiresAuth)) {
    if (!authed) {
      ElMessage({ message: '请先登录', type: 'warning' })
      next({ name: 'userlogin', query: { redirect: to.fullPath } })
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
