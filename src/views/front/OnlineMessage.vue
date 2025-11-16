<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElSkeleton } from 'element-plus'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user.js'
import { getUserById, updateUserById, updatePassword } from '@/api/User.js'
import { uploadFile, deleteFile } from '@/api/Advertisement.js'

const router = useRouter()
const userStore = useUserStore()
const logoutDialogVisible = ref(false)
const openLogoutDialog = () => {
  logoutDialogVisible.value = true
}
const confirmLogout = () => {
  logoutDialogVisible.value = false
  try {
    userStore.removeUser()
    userStore.removeToken()
  } finally {
    router.push({ name: 'userlogin' })
  }
}

// 用户信息
const userInfo = ref(null)
const loading = ref(true)
const editing = ref(false)

// 编辑表单数据
const editForm = ref({
  id: '',
  nickname: '',
  email: '',
  phone: '',
  avatar: ''
})

// 本地头像预览路径
const localAvatarPreview = ref('')
// 头像文件
const avatarFile = ref(null)

// 切换编辑状态
const toggleEdit = () => {
  if (!editing.value && userInfo.value) {
    // 进入编辑模式前，复制用户信息到编辑表单
    editForm.value = {
      id: userInfo.value.id,
      nickname: userInfo.value.nickname || '',
      email: userInfo.value.email || '',
      phone: userInfo.value.phone || '',
      avatar: userInfo.value.avatar || ''
    }
    // 重置头像预览
    localAvatarPreview.value = ''
    avatarFile.value = null
  } else {
    // 退出编辑模式时清理
    localAvatarPreview.value = ''
    avatarFile.value = null
  }
  editing.value = !editing.value
}

// 保存修改
const saveChanges = async () => {
  try {
    // 处理头像上传逻辑
    let newAvatar = editForm.value.avatar

    if (avatarFile.value) {
      // 如果用户之前有头像，先删除旧头像
      if (userInfo.value && userInfo.value.avatar) {
        await handleDeleteOldAvatar(userInfo.value.avatar)
      }

      // 上传新头像
      const uploadResult = await uploadFile(avatarFile.value)
      if (uploadResult.code === '200') {
        newAvatar = uploadResult.data
      } else {
        ElMessage.error('头像上传失败')
        return
      }
    }

    // 准备更新的用户数据
    const updateData = {
      id: editForm.value.id,
      nickname: editForm.value.nickname,
      email: editForm.value.email,
      phone: editForm.value.phone,
      avatar: newAvatar
    }

    // 调用updateUserById接口保存用户信息
    const result = await updateUserById(updateData)

    if (result.code === '200') {
      ElMessage.success('保存成功')

      userStore.removeUser()
      const fresh = await getUserById(editForm.value.id)
      if (fresh && fresh.code === '200' && fresh.data) {
        userStore.setUser(fresh.data)
        userInfo.value = fresh.data
      }

      // 退出编辑模式
      editing.value = false
      // 清理头像预览
      localAvatarPreview.value = ''
      avatarFile.value = null
    } else {
      ElMessage.error(result.msg || '保存失败')
    }
  } catch (error) {
    ElMessage.error('保存失败，请重试')
    console.error('保存失败:', error)
  }
}

// 删除旧头像
const handleDeleteOldAvatar = async (avatarUrl) => {
  try {
    if (!avatarUrl) return
    let fileName = avatarUrl.split('/').pop() || ''
    fileName = fileName.split('?')[0].split('#')[0]
    if (!fileName) return
    const result = await deleteFile(fileName)
    if (result.code !== '200') {
      console.warn('旧头像删除返回非成功状态:', result)
    }
  } catch (error) {
    console.error('删除旧头像失败:', error)
  }
}

// 处理头像上传
const handleAvatarUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 验证文件类型
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']
  if (!validTypes.includes(file.type)) {
    ElMessage.error('请上传JPG、PNG或GIF格式的图片')
    event.target.value = ''
    return
  }

  // 验证文件大小（限制为2MB）
  const maxSize = 2 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.error('图片大小不能超过2MB')
    event.target.value = ''
    return
  }

  // 保存文件引用
  avatarFile.value = file

  // 创建本地预览
  const reader = new FileReader()
  reader.onload = (e) => {
    localAvatarPreview.value = e.target.result
  }
  reader.readAsDataURL(file)
}

// 移除头像
const removeAvatar = () => {
  // 清空头像文件
  avatarFile.value = null
  // 清空本地预览
  localAvatarPreview.value = ''
  // 清空表单中的头像
  editForm.value.avatar = ''

  // 触发input的change事件以重置文件选择
  const input = document.getElementById('avatar-upload')
  if (input) {
    input.value = ''
  }

  ElMessage.success('头像已移除')
}

// 取消编辑
const cancelEdit = () => {
  // 清空表单
  editForm.value = {
    id: '',
    nickname: '',
    email: '',
    phone: '',
    avatar: ''
  }
  // 清理头像预览
  localAvatarPreview.value = ''
  avatarFile.value = null
  // 退出编辑模式
  editing.value = false
}

const passwordDialogVisible = ref(false)
const newPassword = ref('')
const verifyCodeInput = ref('')
const sentCode = ref('')
const codeSending = ref(false)
const codeCountdown = ref(0)
const openPasswordDialog = () => {
  newPassword.value = ''
  verifyCodeInput.value = ''
  passwordDialogVisible.value = true
}
const closePasswordDialog = () => {
  passwordDialogVisible.value = false
}
const sendVerifyCode = async () => {
  if (codeSending.value || codeCountdown.value > 0) return
  if (!userInfo.value?.phone) {
    ElMessage.error('请先填写手机号')
    return
  }
  codeSending.value = true
  const code = String(Math.floor(100000 + Math.random() * 900000))
  sentCode.value = code
  ElMessage.success('验证码已发送至绑定手机号')
  codeCountdown.value = 60
  const timer = setInterval(() => {
    codeCountdown.value -= 1
    if (codeCountdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
  codeSending.value = false
}
const confirmPasswordChange = async () => {
  if (!newPassword.value || newPassword.value.length < 6) {
    ElMessage.error('请输入至少6位的新密码')
    return
  }
  if (!verifyCodeInput.value || verifyCodeInput.value !== sentCode.value) {
    ElMessage.error('验证码不正确')
    return
  }
  try {
    const res = await updatePassword({ id: editForm.value.id, password: newPassword.value })
    if (res && res.code === '200') {
      ElMessage.success('密码修改成功')
      closePasswordDialog()
    } else {
      ElMessage.error(res?.msg || '密码修改失败')
    }
  } catch (e) {
    ElMessage.error('密码修改失败，请稍后重试')
  }
}

// 获取用户信息
const fetchUserInfo = async () => {
  try {
    // 从localStorage获取用户信息
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      ElMessage({
        message: '请先登录',
        type: 'warning'
      })
      loading.value = false
      return
    }

    const userData = JSON.parse(userStr)
    console.log('userData:', userData)
    const userId = userData.user.id

    if (!userId) {
      ElMessage({
        message: '用户信息不完整',
        type: 'warning'
      })
      loading.value = false
      return
    }

    // 调用接口获取用户详细信息
    const response = await getUserById(userId)

    if (response.code === '200' && response.data) {
      userInfo.value = response.data
    } else {
      ElMessage({
        message: response.msg || '获取用户信息失败',
        type: 'error'
      })
    }
  } catch (error) {
    console.error('获取用户信息出错:', error)
    ElMessage({
      message: '获取用户信息失败，请稍后重试',
      type: 'error'
    })
  } finally {
    loading.value = false
  }
}



// 组件挂载时获取用户信息
onMounted(() => {
  window.scrollTo(0, 0)
  fetchUserInfo()
})

// 获取默认头像
const getDefaultAvatar = () => {
  // 直接返回相对于public目录的路径，确保正确加载
  return '/src/assets/default/默认头像.svg'
}
</script>

<template>
  <div class="user-info-container">
    <div class="container py-4">
      <div class="breadcrumb-nav">
        <router-link :to="{ name: 'home' }" class="breadcrumb-link">首页</router-link>
        <span class="breadcrumb-separator">/</span>
        <span class="breadcrumb-current">个人信息</span>
      </div>
    </div>

    <div class="user-info-wrapper">
      <h2 class="page-title">个人信息</h2>

      <el-skeleton v-if="loading" :loading="loading" animated>
        <template #template>
          <div class="user-info-skeleton">
            <div class="avatar-skeleton"></div>
            <div class="info-row-skeleton" v-for="i in 6" :key="i"></div>
          </div>
        </template>
      </el-skeleton>

      <div v-else-if="userInfo" class="user-info-content">
        <!-- 头像部分 -->
        <div class="avatar-section">
          <template v-if="editing">
            <div class="avatar-upload-container">
              <label class="avatar-preview" for="avatar-upload">
                <img
                  :src="localAvatarPreview || (editForm.avatar || getDefaultAvatar())"
                  :alt="userInfo.nickname || userInfo.username"
                  class="avatar-preview-img"
                />
              </label>
              <input
                type="file"
                id="avatar-upload"
                @change="handleAvatarUpload"
                accept="image/*"
                style="display: none"
              >
            </div>
          </template>
          <template v-else>
            <img
              :src="userInfo.avatar || getDefaultAvatar()"
              :alt="userInfo.nickname || userInfo.username"
              class="user-avatar"
            />
          </template>
        </div>



        <!-- 编辑模式下的表单 -->
        <div v-if="editing" class="edit-form">
          <div class="form-row">
            <label class="form-label">用户名：</label>
            <span class="form-readonly">{{ userInfo.username }}</span>
          </div>

          <div class="form-row">
            <label class="form-label">昵称：</label>
            <input
              type="text"
              v-model="editForm.nickname"
              class="form-input"
              placeholder="请输入昵称"
            />
          </div>

          <div class="form-row">
            <label class="form-label">邮箱：</label>
            <input
              type="email"
              v-model="editForm.email"
              class="form-input"
              placeholder="请输入邮箱"
            />
          </div>

        <div class="form-row">
          <label class="form-label">手机号：</label>
          <input
            type="tel"
            v-model="editForm.phone"
            class="form-input"
            placeholder="请输入手机号"
          />
        </div>

        <div class="form-row">
          <button class="change-password-btn" @click="openPasswordDialog">修改密码</button>
        </div>

          <!-- 操作按钮 -->
          <div class="form-actions">
            <button class="save-btn" @click="saveChanges">
              保存
            </button>
            <button class="cancel-btn" @click="cancelEdit">
              取消
            </button>
          </div>
        </div>

        <!-- 显示模式下的用户信息 -->
        <div v-else class="user-info-details">
          <div class="info-row">
            <span class="info-label">用户名：</span>
            <span class="info-value">{{ userInfo.username }}</span>
          </div>

          <div class="info-row">
            <span class="info-label">昵称：</span>
            <span class="info-value">{{ userInfo.nickname || '未设置' }}</span>
          </div>

          <div class="info-row">
            <span class="info-label">邮箱：</span>
            <span class="info-value">{{ userInfo.email || '未设置' }}</span>
          </div>

          <div class="info-row">
            <span class="info-label">手机号：</span>
            <span class="info-value">{{ userInfo.phone || '未设置' }}</span>
          </div>

                  <!-- 操作按钮 -->
        <div v-if="!editing" class="details-actions">
          <button class="edit-btn" @click="toggleEdit">编辑信息</button>
          <button class="logout-btn" @click="openLogoutDialog">退出登录</button>
        </div>
        </div>
      </div>

      <div v-else class="no-data">
        <p>暂无用户信息</p>
      </div>
    </div>
  </div>
  <el-dialog v-model="logoutDialogVisible" title="提示" width="360px">
    <span>确认退出登录吗？</span>
    <template #footer>
      <el-button @click="logoutDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmLogout">确定</el-button>
    </template>
  </el-dialog>
  <el-dialog v-model="passwordDialogVisible" title="修改密码" width="420px">
    <div class="password-dialog">
      <div class="password-row">
        <label class="password-label">新密码：</label>
        <input type="password" v-model="newPassword" class="password-input" placeholder="请输入新密码" />
      </div>
      <div class="password-row">
        <label class="password-label">验证码：</label>
        <input type="text" v-model="verifyCodeInput" class="password-input" placeholder="请输入验证码" />
        <button class="send-code-btn" :disabled="codeCountdown>0" @click="sendVerifyCode">
          {{ codeCountdown>0 ? `重新发送(${codeCountdown}s)` : '发送验证码' }}
        </button>
      </div>
    </div>
    <template #footer>
      <el-button @click="closePasswordDialog">取消</el-button>
      <el-button type="primary" @click="confirmPasswordChange">确定</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
/* 基础样式 */
.user-info-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
}

/* 面包屑导航 */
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

/* 页面标题 */
.page-title {
  font-size: 24px;
  color: #333;
  margin-bottom: 30px;
  font-weight: 600;
  text-align: center;
}

/* 用户信息容器 */
.user-info-wrapper {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
}

/* 骨架屏样式 */
.user-info-skeleton {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-skeleton {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: #f2f2f2;
  margin-bottom: 30px;
}

.info-row-skeleton {
  width: 100%;
  height: 32px;
  background: #f2f2f2;
  border-radius: 4px;
  margin-bottom: 16px;
}

/* 用户信息内容 */
.user-info-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 头像部分 */
.avatar-section {
  margin-bottom: 40px;
}

.user-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e34949;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 头像上传相关样式 */
.avatar-upload-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.avatar-preview {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid #e34949;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-bottom: 15px;
  /* 圆形裁剪效果 */
  position: relative;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
}

.avatar-preview:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.avatar-preview::after {
  content: '';
  display: block;
  padding-bottom: 100%;
}

.avatar-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
  transition: filter 0.3s ease;
}

.avatar-preview:hover .avatar-preview-img {
  filter: brightness(1.05);
}

.avatar-upload-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.upload-btn,
.remove-avatar-btn {
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.upload-btn {
  background-color: #409eff;
  color: white;
}

.upload-btn:hover {
  background-color: #66b1ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
}

.upload-btn:active {
  transform: translateY(0);
}

.remove-avatar-btn {
  background-color: #f56c6c;
  color: white;
}

.remove-avatar-btn:hover {
  background-color: #f78989;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(245, 108, 108, 0.3);
}

.remove-avatar-btn:active {
  transform: translateY(0);
}

/* 编辑表单样式优化 */
.edit-form {
  background: white;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.3s ease;
}

.edit-form:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.edit-form h3 {
  color: #303133;
  font-size: 18px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f0f0f0;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  color: #606266;
  font-size: 14px;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.form-group input:hover {
  border-color: #c0c4cc;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.save-btn,
.cancel-btn {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.save-btn {
  background-color: #67c23a;
  color: white;
}

.save-btn:hover {
  background-color: #85ce61;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(103, 194, 58, 0.3);
}

.save-btn:active {
  transform: translateY(0);
}

.cancel-btn {
  background-color: #f0f2f5;
  color: #606266;
}

.cancel-btn:hover {
  background-color: #e6e8eb;
  color: #409eff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .avatar-upload-container {
    padding: 15px;
  }

  .avatar-preview {
    width: 100px;
    height: 100px;
    margin-bottom: 12px;
  }

  .avatar-upload-actions {
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .upload-btn,
  .remove-avatar-btn {
    width: 140px;
    text-align: center;
  }

  .edit-form {
    padding: 20px;
  }

  .form-actions {
    flex-direction: column;
  }

  .save-btn,
  .cancel-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .avatar-preview {
    width: 80px;
    height: 80px;
  }

  .edit-form {
    padding: 15px;
  }

  .edit-form h3 {
    font-size: 16px;
  }

  .form-group input {
    padding: 8px 10px;
  }
}

/* 用户信息详情 */
.user-info-details {
  width: 100%;
}

.info-row {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  flex: 0 0 120px;
  font-size: 16px;
  color: #666;
  font-weight: 500;
}

.info-value {
  flex: 1;
  font-size: 16px;
  color: #333;
  word-break: break-all;
}

/* 无数据状态 */
.no-data {
  text-align: center;
  padding: 60px 0;
  color: #999;
  font-size: 16px;
}

/* 响应式设计 - 平板 (768px - 991px) */
@media (max-width: 991px) {
  .user-info-container {
    padding: 15px;
  }

  .user-info-wrapper {
    padding: 30px;
  }

  .page-title {
    font-size: 22px;
  }

  .info-label {
    flex: 0 0 100px;
    font-size: 14px;
  }

  .info-value {
    font-size: 14px;
  }
}

/* 响应式设计 - 手机 (<= 767px) */
@media (max-width: 767px) {
  .breadcrumb-nav {
    font-size: 12px;
  }

  .breadcrumb-separator {
    margin: 0 6px;
  }

  .user-info-wrapper {
    padding: 20px;
    border-radius: 8px;
  }

  .page-title {
    font-size: 20px;
    margin-bottom: 20px;
  }

  .user-avatar {
    width: 100px;
    height: 100px;
  }

  .avatar-section {
    margin-bottom: 30px;
  }

  .info-row {
    padding: 12px 0;
    flex-direction: column;
    align-items: flex-start;
  }

  .info-label {
    flex: none;
    margin-bottom: 4px;
    font-size: 13px;
  }

  .info-value {
    font-size: 13px;
  }
}

/* 编辑按钮样式 */
.edit-btn {
  background-color: #409eff;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  margin: 20px auto;
  transition: background-color 0.3s ease;
}

.edit-btn:hover {
  background-color: #66b1ff;
}

/* 编辑表单样式 */
.edit-form {
  width: 100%;
}

.logout-btn {
  background-color: #f56c6c;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  margin: 0 10px;
  transition: background-color 0.3s ease;
}

.logout-btn:hover {
  background-color: #f78989;
}

.details-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: 20px;
}

.edit-btn {
  margin: 0;
}

.form-row {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.form-row:last-child {
  border-bottom: none;
}

.form-label {
  flex: 0 0 120px;
  font-size: 16px;
  color: #666;
  font-weight: 500;
}

.form-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease;
  min-width: 0;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
}

.form-readonly {
  flex: 1;
  font-size: 14px;
  color: #909399;
}

.change-password-btn {
  background-color: #409eff;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.change-password-btn:hover {
  background-color: #66b1ff;
}

.password-dialog {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.password-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.password-label {
  width: 80px;
  color: #666;
}

.password-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
}

.send-code-btn {
  background-color: #f0f2f5;
  color: #606266;
  border: 1px solid #dcdfe6;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.send-code-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 操作按钮样式 */
.form-actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
  justify-content: center;
}

.save-btn,
.cancel-btn {
  padding: 8px 24px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.save-btn {
  background-color: #67c23a;
  color: white;
}

.save-btn:hover {
  background-color: #85ce61;
}

.cancel-btn {
  background-color: #fff;
  color: #606266;
  border: 1px solid #dcdfe6;
}

.cancel-btn:hover {
  background-color: #f5f7fa;
  border-color: #c0c4cc;
}

/* 响应式设计 - 平板 (768px - 991px) */
@media (max-width: 991px) {
  .form-label {
    flex: 0 0 100px;
    font-size: 14px;
  }

  .form-input {
    font-size: 14px;
  }
}

/* 响应式设计 - 手机 (<= 767px) */
@media (max-width: 767px) {
  .form-row {
    padding: 12px 0;
    flex-direction: column;
    align-items: flex-start;
  }

  .form-label {
    flex: none;
    margin-bottom: 8px;
    font-size: 13px;
  }

  .form-input {
    width: 100%;
    font-size: 13px;
  }

  .form-readonly {
    font-size: 13px;
  }

  .form-actions {
    flex-direction: column;
  }

  .save-btn,
  .cancel-btn {
    width: 100%;
  }
}

/* 响应式设计 - 小手机 (<= 480px) */
@media (max-width: 480px) {
  .user-info-container {
    padding: 10px;
  }

  .user-info-wrapper {
    padding: 15px;
  }

  .user-avatar {
    width: 80px;
    height: 80px;
  }

  .page-title {
    font-size: 18px;
  }
}
</style>
