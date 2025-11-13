import request from '@/utils/request'

// 用户注册接口
export const register = (data) => {
  return request({
    url: '/register',
    method: 'post',
    data: data
  })
}

// 用户登录接口
export const login = (data, options = {}) => {
  return request({
    url: '/login',
    method: 'post',
    data: data,
    params: options.params
  })
}



// 获取用户分页列表
export const getUserList = (params) => {
  return request({
    url: '/user/selectPage',
    method: 'get',
    params: params
  })
}



// 通过用户id获取用户收藏分页列表
export const getUserFavoriteList = (params) => {
  return request({
    url: '/userFavorite/selectPage',
    method: 'get',
    params: params
  })
}
