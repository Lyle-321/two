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

  return {
    user,
    setUser,
    getUser,
    removeUser
  }
}, { 
  persist: true 
})