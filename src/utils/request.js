import axios from 'axios'

// 从cookie中获取token的函数
function getTokenFromCookie() {
  try {
    const cookies = document.cookie.split(';')
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim()
      // 检查cookie是否以'token='开头
      if (cookie.indexOf('token=') === 0) {
        return decodeURIComponent(cookie.substring('token='.length))
      }
    }
    return null
  } catch (error) {
    console.error('从cookie获取token失败:', error)
    return null
  }
}

// 从localStorage中获取token的函数
function getTokenFromStorage() {
  try {
    return localStorage.getItem('token')
  } catch (error) {
    console.error('从localStorage获取token失败:', error)
    return null
  }
}

// 保存token到localStorage
function saveTokenToStorage(token) {
  try {
    if (token) {
      localStorage.setItem('token', token)
    }
  } catch (error) {
    console.error('保存token到localStorage失败:', error)
  }
}

// 创建axios实例
const request = axios.create({
  baseURL: 'http://116.198.205.248:8081/', // 配置baseURL指向指定地址
  timeout: 10000 // 请求超时时间
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // config.headers['Content-Type'] = 'application/json'
    // config.headers['Accept'] = 'application/json'
    // 配置默认请求头
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
    // 合并默认请求头和用户自定义请求头
    // 用户自定义的请求头会覆盖默认值
    config.headers = {
      ...defaultHeaders,
      ...config.headers
    }

    // 优先从cookie获取token，如果失败则尝试从localStorage获取
    let token = getTokenFromCookie()
    if (!token) {
      token = getTokenFromStorage()
    }
    
    if (token) {
      // 检查token是否已经包含Bearer前缀
      if (!token.startsWith('Bearer ')) {
        config.headers['Authorization'] = `Bearer ${token}`
      } else {
        config.headers['Authorization'] = token
      }
    }

    return config
  },
  (error) => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  },
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data
    
    // 如果响应中包含token，则保存到localStorage作为备份
    if (res && (res.token || res.data?.token)) {
      const token = res.token || res.data.token
      saveTokenToStorage(token)
    }
    
    // 处理401错误 - 无效token
    if (res && res.code === '401') {
      console.warn('Token无效或已过期')
      // 可以在这里添加清除token的逻辑
      try {
        localStorage.removeItem('token')
      } catch (e) {
        console.error('清除token失败:', e)
      }
    }
    
    return res
  },
  (error) => {
    console.error('响应错误:', error)
    
    // 处理网络错误或其他错误
    if (error.response && error.response.status === 401) {
      console.warn('请求被拒绝: 无效的token')
      try {
        localStorage.removeItem('token')
      } catch (e) {
        console.error('清除token失败:', e)
      }
    }
    
    return Promise.reject(error)
  },
)

export default request
