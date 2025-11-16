<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '@/api/User.js'
import { useUserStore } from '@/stores/modules/user.js'

const router = useRouter()
const userStore = useUserStore()

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
  rememberMe: false
})

// 错误信息
const errors = reactive({
  username: '',
  password: ''
})

// 加载状态
const isLoading = ref(false)

// 验证表单
const validateForm = () => {
  let isValid = true
  
  // 清空错误信息
  errors.username = ''
  errors.password = ''
  
  // 验证用户名
  if (!loginForm.username.trim()) {
    errors.username = '请输入管理员账号'
    isValid = false
  }
  
  // 验证密码
  if (!loginForm.password.trim()) {
    errors.password = '请输入密码'
    isValid = false
  }
  
  return isValid
}

// 处理登录
const handleLogin = async () => {
  if (!validateForm()) {
    return
  }
  
  isLoading.value = true
  
  try {
    const response = await login({
      username: loginForm.username,
      password: loginForm.password
    }, {
      params: {
        mangerLogin: true
      }
    })
    
    ElMessage.success('登录成功')
    userStore.setUser(response.data)
    userStore.setToken(response.data)
    router.push('/AdminHome')
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '登录失败，请检查账号密码')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-container">
      <!-- 左侧品牌信息 -->
      <div class="login-brand">
        <h1 class="brand-title">万年贸易</h1>
        <p class="brand-subtitle">后台管理系统</p>
      </div>

      <!-- 右侧登录表单 -->
      <div class="login-form-wrapper">
        <div class="login-form-header">
          <h2 class="login-title">管理员登录</h2>
          <p class="login-subtitle">请输入您的账号和密码</p>
        </div>

        <form class="login-form" @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="username" class="form-label">账号</label>
            <div class="input-wrapper">
              <i class="input-icon"><img src="@/assets/adminimg/count.svg" alt="" /></i>
              <input type="text" id="username" class="form-input" placeholder="请输入管理员账号" v-model="loginForm.username" :class="{ error: errors.username }" />
            </div>
          </div>

          <div class="form-group">
            <label for="password" class="form-label">密码</label>
            <div class="input-wrapper">
              <i class="input-icon"><img src="@/assets/adminimg/password.svg" alt="" /></i>
              <input type="password" id="password" class="form-input" placeholder="请输入密码" v-model="loginForm.password" :class="{ error: errors.password }" />
            </div>
          </div>

          <div class="form-options">
            <label class="remember-me">
              <input type="checkbox" class="checkbox" v-model="loginForm.rememberMe" />
              <span class="checkbox-label">记住我</span>
            </label>
          </div>

          <button type="submit" class="login-button" :disabled="isLoading">
            {{ isLoading ? '登录中...' : '登录' }}
          </button>
        </form>

        <div class="login-footer">
          <p class="copyright">© 2025 万年贸易管理系统</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 登录页面基础样式 */
.login-page {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 登录容器 */
.login-container {
  display: flex;
  width: 44.271vw;
  max-width: 90%;
  height: 26.042vw;
  background: white;
  border-radius: 0.625vw;
  box-shadow: 0 1.042vw 2.083vw rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

/* 左侧品牌区域 */
.login-brand {
  width: 40%;
  background: linear-gradient(135deg, #4a58c2 0%, #6b46c1 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  padding: 0 2.083vw;
}

.brand-title {
  font-size: 1.667vw;
  font-weight: 700;
  margin-bottom: 0.521vw;
  text-align: center;
}

.brand-subtitle {
  font-size: 0.938vw;
  opacity: 0.9;
  text-align: center;
  line-height: 1.4;
}

/* 右侧登录表单区域 */
.login-form-wrapper {
  width: 60%;
  display: flex;
  flex-direction: column;
  padding: 2.604vw;
}

/* 表单头部 */
.login-form-header {
  margin-bottom: 1.563vw;
}

.login-title {
  font-size: 1.25vw;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.417vw;
}

.login-subtitle {
  font-size: 0.729vw;
  color: #666;
}

/* 表单样式 */
.login-form {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.form-group {
  margin-bottom: 1.042vw;
}

.form-label {
  display: block;
  font-size: 0.729vw;
  font-weight: 500;
  color: #333;
  margin-bottom: 0.417vw;
}

.input-wrapper {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 0.781vw;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-icon img {
  width: 1.042vw;
  height: 1.042vw;
  display: block;
}

.form-input {
  width: 100%;
  height: 2.344vw;
  padding: 0 0.781vw 0 2.344vw;
  border: 1px solid #ddd;
  border-radius: 0.313vw;
  font-size: 0.729vw;
  color: #333;
  background-color: #fafafa;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  background-color: white;
  box-shadow: 0 0 0 0.156vw rgba(102, 126, 234, 0.1);
}

.form-input.error {
  border-color: #f56c6c;
}

.form-input::placeholder {
  color: #999;
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.563vw;
  font-size: 0.677vw;
}

.remember-me {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.checkbox {
  width: 0.833vw;
  height: 0.833vw;
  margin-right: 0.313vw;
  cursor: pointer;
}

.checkbox-label {
  color: #666;
  cursor: pointer;
}

.forgot-password {
  color: #667eea;
  text-decoration: none;
  transition: color 0.3s ease;
}

.forgot-password:hover {
  color: #4a58c2;
  text-decoration: underline;
}

/* 登录按钮 */
.login-button {
  width: 100%;
  height: 2.344vw;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 0.313vw;
  font-size: 0.833vw;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 1.042vw;
}

.login-button:hover {
  transform: translateY(-0.104vw);
  box-shadow: 0 0.313vw 0.833vw rgba(102, 126, 234, 0.4);
}

.login-button:active {
  transform: translateY(0);
}

/* 表单底部 */
.login-footer {
  text-align: center;
  margin-top: auto;
}

.copyright {
  font-size: 0.625vw;
  color: #999;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
    height: auto;
    max-width: 95%;
  }

  .login-brand {
    width: 100%;
    padding: 2.083vw 1.042vw;
    text-align: center;
  }

  .login-form-wrapper {
    width: 100%;
    padding: 1.563vw 1.042vw;
  }

  .brand-title {
    font-size: 1.458vw;
  }

  .brand-subtitle {
    font-size: 0.833vw;
  }

  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.521vw;
  }
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(1.042vw);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-form-wrapper {
  animation: fadeIn 0.6s ease-out;
}

.login-brand {
  animation: fadeIn 0.8s ease-out;
}

.form-group {
  animation: fadeIn 1s ease-out;
}
</style>
