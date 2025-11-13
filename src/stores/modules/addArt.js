import { defineStore } from 'pinia'
import {ref} from 'vue'

export const useAddArtStore = defineStore('addArt', () => {
  const article = ref([])

// 设置文章前的数据 
  const setArticle = (row) => {
    article.value = row
  }

  // 移除文章前的数据
  const removeArticle = () => {
    article.value = []
  }

  // 获取文章前的数据
  const getArticleData = () => {
    return article.value
  }

  // 筛选数据
  const chooseData = ref([])

  // 重置筛选数据
  const resetChooseData = () => {
    chooseData.value = []
  }

  // 获取筛选数据
  const getChooseData = () => {
    return chooseData.value
  }

  // 设置筛选数据
  const setChooseData = (row) => {
    chooseData.value = row
  }

  return {
    article,
    setArticle,
    removeArticle,
    getArticleData,
    chooseData,
    resetChooseData,
    getChooseData,
    setChooseData
  }
} )