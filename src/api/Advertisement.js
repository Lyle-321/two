// 导入请求
import request from '@/utils/request'

// 获取全部广告信息
export const getAllAdvertisements = () => {
  return request({
    url: '/advertisement/selectAll',
    method: 'get'
  })
}

// 更新广告信息 - 支持multipart/form-data格式，file参数可选
export const updateAdvertisement = (params) => {
  return request({
    url: '/advertisement/update',
    method: 'put',
    data: params
  })
}

// 删除广告信息
export const deleteAdvertisement = id => request.delete(`/advertisement/delete/${id}`)












// 文件上传 - 支持multipart/form-data格式
export const uploadFile = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  
  return request({
    url: '/files/upload',
    method: 'post',
    data: formData,
    headers: {
      'X-File-Upload': 'true'
    }
  })
}

// 文件图片删除 - 使用Query参数flag
export const deleteFile = (flag) => {
  return request({
    url: '/files/delete',
    method: 'delete',
    params: {
      flag
    }
  })
}