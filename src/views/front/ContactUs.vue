<script setup>
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user.js'
import { addMessage } from '@/api/messages.js'

// 表单数据 - 只保留内容字段
const formData = reactive({
  content: '',
})

// 表单验证规则 - 只保留内容验证
const rules = {
  content: [
    { required: true, message: '请输入留言内容', trigger: 'blur' },
    { min: 10, max: 500, message: '内容长度在 10 到 500 个字符', trigger: 'blur' },
  ],
}

// 表单引用
const formRef = ref(null)
const router = useRouter()
const userStore = useUserStore()
const loginDialogVisible = ref(false)
const confirmLogin = () => {
  loginDialogVisible.value = false
  router.push({ name: 'userlogin', query: { redirect: router.currentRoute.value.fullPath } })
}
const handleSubmitClick = () => {
  const rawToken = userStore.getToken() || localStorage.getItem('token')
  const token = typeof rawToken === 'string' ? rawToken.trim() : ''
  const authed = token !== '' && token !== 'undefined' && token !== 'null'
  if (!authed) {
    loginDialogVisible.value = true
    return
  }
  submitForm()
}

// 提交表单
const submitForm = async () => {
  const valid = await formRef.value.validate()
  if (!valid) {
    ElMessage({ message: '请完善表单信息', type: 'warning' })
    return
  }
  const storeUser = userStore.getUser ? userStore.getUser() : userStore.user
  let userId = storeUser?.id || null
  if (!userId) {
    try {
      const ls = localStorage.getItem('user')
      if (ls) {
        const data = JSON.parse(ls)
        userId = data?.user?.id || data?.id || null
      }
    } catch {}
  }
  if (!userId) {
    ElMessage({ message: '用户信息缺失，请重新登录', type: 'error' })
    loginDialogVisible.value = true
    return
  }
  const payload = { userId, content: formData.content.trim() }
  try {
    const res = await addMessage(payload)
    if (res && res.code === '200') {
      ElMessage({ message: '留言提交成功，感谢您的反馈！', type: 'success' })
      formRef.value.resetFields()
    } else {
      ElMessage({ message: res?.msg || '提交失败，请稍后重试', type: 'error' })
    }
  } catch (e) {
    ElMessage({ message: '提交失败，请稍后重试', type: 'error' })
  }
}
</script>

<template>
  <div class="contact-us-container">
    <!-- 面包屑导航 -->
    <div class="container py-4">
      <div class="breadcrumb-nav">
        <router-link :to="{ name: 'home' }" class="breadcrumb-link">首页</router-link>
        <span class="breadcrumb-separator">/</span>
        <router-link :to="{ name: 'contact' }" class="breadcrumb-link">联系我们</router-link>
      </div>
    </div>

    <div class="container py-8">
      <!-- 页面标题 -->
      <h1 class="page-title text-3xl font-bold text-center mb-12">联系我们</h1>

      <!-- 联系信息区域 -->
      <div class="contact-content">
        <!-- 公司名称 -->
        <div class="contact-section company-name-section">
          <h2 class="section-title">万年贸易有限公司</h2>
          <div class="decorative-line"></div>
        </div>

        <!-- 留言表单 -->
        <div class="contact-form-section">
          <div class="form-title">在线留言</div>
          <el-form
            ref="formRef"
            :model="formData"
            :rules="rules"
            label-width="100px"
            class="contact-form"
          >
            <!-- 内容 -->
            <el-form-item label="留言内容" prop="content">
              <el-input
                v-model="formData.content"
                type="textarea"
                :rows="10"
                placeholder="请输入您的留言内容，至少10个字符"
                maxlength="500"
                show-word-limit
                resize="none"
              />
            </el-form-item>

            <!-- 操作按钮 -->
            <el-form-item>
              <el-button type="primary" @click="handleSubmitClick" class="submit-button">提交留言</el-button>
            </el-form-item>
          </el-form>
        </div>

        <el-dialog v-model="loginDialogVisible" title="提示" width="360px">
          <span>请先登录</span>
          <template #footer>
            <el-button @click="loginDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="confirmLogin">确定</el-button>
          </template>
        </el-dialog>


        <!-- 地址信息 -->
        <div class="contact-info-grid">
          <!-- 办公地址 -->
          <div class="contact-info-item">
            <div class="info-icon">
              <img style="width: 3rem; height: 3rem" src="@/assets/build.svg" alt="" />
            </div>
            <div class="info-content">
              <h3 class="info-title">办公地址</h3>
              <p class="info-text">上海市浦东新区张江高科技园区博云路2号浦软大厦11层</p>
            </div>
          </div>

          <!-- 提货地址 -->
          <div class="contact-info-item">
            <div class="info-icon">
              <img style="width: 3rem; height: 3rem" src="@/assets/car.svg" alt="" />
            </div>
            <div class="info-content">
              <h3 class="info-title">提货地址</h3>
              <p class="info-text">上海市嘉定区江桥镇金园五路123号物流中心B区</p>
            </div>
          </div>

          <!-- 联络人 -->
          <div class="contact-info-item">
            <div class="info-icon">
              <img style="width: 2.5rem; height: 2.5rem" src="@/assets/people.svg" alt="" />
            </div>
            <div class="info-content">
              <h3 class="info-title">联络人</h3>
              <p class="info-text">张先生</p>
            </div>
          </div>

          <!-- 电话 -->
          <div class="contact-info-item">
            <div class="info-icon">
              <img style="width: 2.5rem; height: 2.5rem" src="@/assets/phone.svg" alt="" />
            </div>
            <div class="info-content">
              <h3 class="info-title">电话</h3>
              <p class="info-text"><a href="tel:+862158888888">+86 21-5888-8888</a></p>
            </div>
          </div>

          <!-- 邮箱 -->
          <div class="contact-info-item">
            <div class="info-icon">
              <img style="width: 2.5rem; height: 2.5rem" src="@/assets/email.svg" alt="" />
            </div>
            <div class="info-content">
              <h3 class="info-title">邮箱</h3>
              <p class="info-text">
                <a href="mailto:info@wanniantrade.com">info@wanniantrade.com</a>
              </p>
            </div>
          </div>

          <!-- WhatsApp -->
          <div class="contact-info-item">
            <div class="info-icon">
              <img style="width: 2.5rem; height: 2.5rem" src="@/assets/message.svg" alt="" />
            </div>
            <div class="info-content">
              <h3 class="info-title">WhatsApp</h3>
              <p class="info-text">
                <a href="https://wa.me/8613800138000" target="_blank">+86 138-0013-8000</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 页面容器样式 */
.contact-us-container {
  min-height: 80vh;
  background-color: #fafafa;
}

/* 页面标题样式 */
.page-title {
  color: #333;
  position: relative;
  display: inline-block;
  margin-bottom: 2.5rem;
  left: 50%;
  transform: translateX(-50%);
}

/* 公司名称区域样式 */
.company-name-section {
  text-align: center;
  margin-bottom: 3rem;
  position: relative;
}

.section-title {
  font-size: 2.2rem;
  color: #e34949;
  margin-bottom: 1rem;
  font-weight: bold;
}

.decorative-line {
  width: 100px;
  height: 3px;
  background-color: #e34949;
  margin: 0 auto;
  border-radius: 1.5px;
}

/* 联系信息网格布局 */
.contact-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

/* 单个联系信息项样式 */
.contact-info-item {
  display: flex;
  align-items: flex-start;
  background: linear-gradient(135deg, #ffffff 0%, #f9f9f9 100%);
  padding: 1.5rem;
  border-left: 4px solid #e34949;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

/* 移除hover效果 */

.info-icon {
  font-size: 2rem;
  margin-right: 1rem;
  color: #e34949;
  flex-shrink: 0;
}

.info-content {
  flex: 1;
}

.info-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
}

.info-text {
  color: #666;
  font-size: 1rem;
  line-height: 1.6;
}

.info-text a {
  color: #e34949;
  text-decoration: none;
  transition: color 0.3s ease;
}

.info-text a:hover {
  color: #c23a3a;
  text-decoration: underline;
}

/* 联系表单样式 */
.contact-form-section {
  margin-bottom: 3rem;
  background: linear-gradient(135deg, #ffffff 0%, #f9f9f9 100%);
  padding: 2rem;
  border-left: 4px solid #e34949;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.form-title {
  font-size: 1.6rem;
  color: #333;
  margin-bottom: 1.5rem;
  font-weight: 600;
}

.contact-form {
  max-width: 100%;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #333;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  background-color: #fff;
  font-size: 1rem;
  transition:
    border-color 0.3s ease,
    box-shadow 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #e34949;
  box-shadow: 0 0 0 2px rgba(227, 73, 73, 0.1);
}

.submit-button {
  background-color: #e34949;
  color: white;
  border: none;
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.3s ease,
    transform 0.2s ease;
}

.submit-button:hover {
  background-color: #c23a3a;
  transform: translateY(-2px);
}

/* 地图区域样式 */
.map-section {
  background: linear-gradient(135deg, #ffffff 0%, #f9f9f9 100%);
  padding: 2rem;
  border-left: 4px solid #e34949;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.map-title {
  font-size: 1.6rem;
  color: #333;
  margin-bottom: 1.5rem;
  font-weight: 600;
}

.map-placeholder {
  height: 300px;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 1.2rem;
}

.map-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

/* 面包屑导航样式 */
.breadcrumb-nav {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
}

.breadcrumb-link {
  color: #666;
  text-decoration: none;
  transition: color 0.3s ease;
}

.breadcrumb-link:hover {
  color: #333;
}

.breadcrumb-separator {
  margin: 0 8px;
  color: #999;
}

.breadcrumb-current {
  color: #333;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .contact-info-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .section-title {
    font-size: 1.8rem;
  }

  .page-title {
    font-size: 2rem;
  }

  .contact-info-item,
  .contact-form-section,
  .map-section {
    padding: 1.2rem;
  }

  .info-icon {
    font-size: 1.5rem;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.8rem;
  }

  .section-title {
    font-size: 1.6rem;
  }

  .map-placeholder {
    height: 200px;
  }

  .map-icon {
    font-size: 2rem;
  }
}
</style>
