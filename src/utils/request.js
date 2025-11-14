import axios from 'axios'

// 创建axios实例
const request = axios.create({
  baseURL: 'http://116.198.205.248:8081/', // 配置baseURL指向指定地址
  timeout: 10000, // 请求超时时间// 启用跨域请求时携带凭证(cookies)
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 配置默认请求头
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
    
    // 从本地存储获取token
    const token = localStorage.getItem('token')
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`
    }
    
    // 合并默认请求头和用户自定义请求头
    // 用户自定义的请求头会覆盖默认值
    config.headers = {
      ...defaultHeaders,
      ...config.headers
    }

    return config
  },
  (error) => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data
    console.log('响应数据:', response)
    
    return res
  },
  (error) => {
    console.error('响应错误:', error)
    
    // 处理网络错误或其他错误
    if (error.response && error.response.status === 401) {
      console.warn('请求被拒绝: 未授权')
    }
    
    return Promise.reject(error)
  }
)

export default request
