import request from '@/utils/request'

//获取产品列表
export const getProductList = (params = {}) => {
  return request({
    url: '/product/selectAll',
    method: 'get',
    params
  })
}

//通过品牌id获取产品列表页
export const getProductListByBrandId = (data) => {
  return request({
    url: '/product/selectByBrandId',
    method: 'get',
    params: {
      ...data
    }
  })
}

// 通过品牌获取分页
export const getProductListByBrandIdPage = (data) => {
  return request({
    url: '/product/selectPage',
    method: 'get',
    params: {
      ...data
    }
  })
}


// 获取产品全部分类
export const getProductClassification = () => {
  return request({
    url: '/productCategory/selectAll',
    method: 'get'
  })
}

// 根据页面获取产品类别列表
export const getProductListByPage = (params) => {
  return request({
    url: '/productCategory/selectPage',
    method: 'get',
    params: {
      ...params
    }
  })
}


// 更新产品分类
export const updateProductClassification = (params) => {
  return request.put('/productCategory/update', params);
}

// 添加产品分类
export const addProductClassification = (params) => {
  return request.post('/productCategory/add', params);
}

// 删除产品分类
export const deleteProductClassification = (id) => {
  return request.delete(`/productCategory/delete/${id}`);
}

//产品分类分页
export const getProductClassificationPage = (params) => {
  return request({
    url: '/productCategory/selectPage',
    method: 'get',
    params: {
      ...params
    }
  })
}
