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

// 用户修改密码接口
export const updatePassword = (data) => {
  return request({
    url: '/user/updatePassword',
    method: 'put',
    data: data
  })
}



// 通过id获取用户信息
export const getUserById = (id) => {
  return request({
    url: `/user/selectById/${id}`,
    method: 'get'
  })
}
// 通过id更新用户信息
export const updateUserById = (data) => {
  return request({
    url: `/user/update`,
    method: 'put',
    data: data
  })
}

// 通过id删除用户
export const deleteUserById = (id) => {
  return request({
    url: `/user/delete/${id}`,
    method: 'delete'
  })
}


// 发送验证码到邮箱请求
export const sendCodeToEmail = (params) => {
  return request({
    url: '/email/sendCode',
    method: 'post',
    params: params
  })
}

// 验证邮箱验证码
export const verifyCode = (params) => {
  return request({
    url: '/email/verifyCode',
    method: 'post',
    params: params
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

// 用户收藏接口
export const addUserFavorite = (data) => {
  return request({
    url: '/userFavorite/add',
    method: 'post',
    data: data
  })
}

// 判断用户是否收藏了该产品
export const checkUserFavorite = (params) => {
  return request({
    url: '/userFavorite/hasFavorited',
    method: 'get',
    params: params
  })
}

// 用户增加收藏产品
export const addUserFavoriteProduct = (data) => {
  return request({
    url: '/userFavorite/add',
    method: 'post',
    data: data
  })
}

// 用户删除收藏产品
export const cancelUserFavoriteProduct = (params) => {
  return request({
    url: '/userFavorite/cancel',
    method: 'delete',
    params: params
  })
}



// 添加管理员
export const createAdmin = (data) => {
  return request({
    url: '/user/createAdmin',
    method: 'post',
    data: data
  })
}

//删除管理员
export const deleteAdminById = (id) => {
  return request({
    url: `/user/delete/${id}`,
    method: 'delete'
  })
}
