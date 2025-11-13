import axios from 'axios'

// 当后端自动将token设置到cookie时，前端需要的关键配置：
// 1. withCredentials: true - 允许浏览器接收并在后续请求中发送后端设置的cookie
// 2. 从cookie中提取token的功能 - 用于添加到Authorization头
// 3. 跨域情况下后端需配置CORS允许credentials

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
  timeout: 10000, // 请求超时时间
  withCredentials: true // 启用跨域请求时携带凭证(cookies) - 重要：允许接收和发送后端设置的cookie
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
    
    // 添加注释说明当前的token处理策略
    // 1. 系统会自动从cookie中获取token并添加到请求头
    // 2. 如果cookie中没有token，则尝试从localStorage获取
    // 3. 确保所有需要认证的请求都携带正确的Authorization头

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
    // 当后端自动设置token到cookie时：
    // 1. withCredentials: true配置确保浏览器自动保存这些cookie
    // 2. 不需要手动处理Set-Cookie响应头，浏览器会自动处理
    // 3. 后续请求会自动携带这些cookie（由于withCredentials设置）
    const res = response.data
    console.log('响应数据:', response)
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
