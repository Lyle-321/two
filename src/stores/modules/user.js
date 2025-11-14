import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const user = ref([])

  // 设置用户信息
  const setUser = (row) => {
    user.value = row
  }

  // 获取用户信息
  const getUser = () => {
    return user.value
  }

  // 移除用户信息
  const removeUser = () => {
    user.value = []
  }

  const token = ref('')
  // 设置token
  const setToken = (row) => {
    token.value = row.token
    // 同步到localStorage
    localStorage.setItem('token', row.token)
  }
  // 获取token
  const getToken = () => {
    return token.value
  }
  // 移除token
  const removeToken = () => {
    token.value = ''
    // 从localStorage中移除
    localStorage.removeItem('token')
  }
  
  // 初始化时从localStorage读取token到store
  const initToken = () => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      token.value = storedToken
    }
  }
  
  // 组件挂载时初始化
  initToken()
  return {
    user,
    setUser,
    getUser,
    removeUser,
    token,
    setToken,
    getToken,
    removeToken,
    initToken
  }
}, { 
  persist: true 
})