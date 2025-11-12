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

  return {
    article,
    setArticle,
    removeArticle,
    getArticleData
  }
})