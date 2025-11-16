import request from '@/utils/request'

//获取全部文章
export const getAllArticle = () => {
  return request({
    url: '/article/selectAll',
    method: 'get',
  })
}



// 获取文章分页列表
export const getArticleList = (params) => {
  return request({
    url: '/article/selectPage',
    method: 'get',
    params: params
  })
}

// 通过id获取文章详情
export const getArticleDetail = (id) => {
  return request({
    url: `/article/selectById/${id}`,
    method: 'get',
  })
}

// 更新文章
export const updateArticle = (data) => {
  return request({
    url: '/article/update',
    method: 'post',
    data: data
  })
}

// 添加文章
export const addArticle = (data) => {
  return request({
    url: '/article/add',
    method: 'post',
    data: data
  })
}

//文章子分类获取
export const getArticleCategoryList = () => {
  return request({
    url: '/articleCategory/selectAll',
    method: 'get',
  })
}

