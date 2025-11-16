<template>
  <div class="user-profile-container">
    <div class="profile-header">
      <h1>我的信息</h1>
      <p>管理您的个人信息和账户设置</p>
    </div>

    <div class="profile-content">
      <div class="profile-card">
        <div class="profile-avatar">
          <img src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20business%20user%20avatar%20icon%20minimalist%20blue%20corporate%20design&image_size=square" alt="用户头像" />
        </div>
        <div class="profile-info">
          <h3>用户名</h3>
          <p>user@example.com</p>
        </div>
      </div>

      <div class="profile-sections">
        <div class="section-card">
          <h4>基本信息</h4>
          <div class="info-item">
            <span class="label">姓名：</span>
            <span class="value">张三</span>
          </div>
          <div class="info-item">
            <span class="label">电话：</span>
            <span class="value">138****8888</span>
          </div>
          <div class="info-item">
            <span class="label">邮箱：</span>
            <span class="value">user@example.com</span>
          </div>
        </div>

        <div class="section-card">
          <h4>账户设置</h4>
          <button class="settings-btn">修改密码</button>
          <button class="settings-btn">隐私设置</button>
          <button class="settings-btn">通知设置</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 用户信息页面
</script>

<style scoped>
.user-profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.profile-header {
  text-align: center;
  margin-bottom: 3rem;
}

.profile-header h1 {
  font-size: 2.5rem;
  color: #1e40af;
  margin-bottom: 0.5rem;
}

.profile-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.profile-content {
  display: grid;
  gap: 2rem;
}

.profile-card {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 2rem;
}

.profile-avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-info h3 {
  margin: 0 0 0.5rem 0;
  color: #1e293b;
}

.profile-info p {
  margin: 0;
  color: #64748b;
}

.profile-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.section-card {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.section-card h4 {
  margin: 0 0 1.5rem 0;
  color: #1e40af;
  font-size: 1.25rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e2e8f0;
}

.info-item:last-child {
  border-bottom: none;
}

.label {
  color: #64748b;
  font-weight: 500;
}

.value {
  color: #1e293b;
  font-weight: 600;
}

.settings-btn {
  display: block;
  width: 100%;
  padding: 0.75rem;
  margin-bottom: 0.75rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  color: #1e293b;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.settings-btn:hover {
  background: #1e40af;
  color: white;
  border-color: #1e40af;
}

.settings-btn:last-child {
  margin-bottom: 0;
}

@media (max-width: 768px) {
  .user-profile-container {
    padding: 1rem;
  }

  .profile-card {
    flex-direction: column;
    text-align: center;
  }

  .profile-sections {
    grid-template-columns: 1fr;
  }
}
</style>
