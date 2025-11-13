import request from '@/utils/request'

// 获取留言板页面信息
export const getMessageBoardPage = (params = {}) => {
  return request({
    url: '/messageBoard/selectPage',
    method: 'get',
    params
  })
}
// 删除留言接口
export const deleteMessage = (id) => {
  return request({
    url: `/messageBoard/delete/${id}`,
    method: 'delete'
  })
}
