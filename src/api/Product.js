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

// 添加产品
export const addProduct = (params) => {
  return request.post('/product/add', params);
}

// 删除产品
export const deleteProduct = (id) => {
  return request.delete(`/product/delete/${id}`);
}

// 更新产品
export const updateProduct = (params) => {
  return request.put('/product/update', params);
}


// 添加产品详情
export const addProductDetail = (params) => {
  return request.post('/productDetail/add', params);
}
// 


// 添加产品属性
export const addProductAttribute = ({ productId, name, value }) => {
  return request.post('/productAttribute/add', { productId, name, value });
}
// 删除产品属性
export const deleteProductAttribute = (id) => {
  return request.delete(`/productAttribute/delete/${id}`);
}
// 更新产品属性
export const updateProductAttribute = (params) => {
  return request.post('/productAttribute/update', params);
}



// 通过产品id获取产品详情
export const getProductDetailById = (id) => {
  return request({
    url: `/productDetail/selectById/${id}`,
    method: 'get'
  })
}

// 更新产品详情
export const updateProductDetail = (params) => {
  return request.put('/productDetail/update', params);
}

// 根据产品id更新产品详情
export const updateProductDetailByProductId = (params) => {
  return request.put('/productDetail/updateByProductId', params);
}










// 通过id获取产品属性的内容
export const getProductAttributesById = (id) => {
  return request({
    url: `/product/selectById/${id}`,
    method: 'get'
  })
}

// 通过产品id获取产品全部信息
export const getProductDetailAllById = (id) => {
  return request({
    url: `/product/selectById/${id}`,
    method: 'get'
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
