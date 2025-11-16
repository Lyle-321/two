import request from '@/utils/request'

// 用户留言提交
export const addMessage = (data) => {
  return request({
    url: '/messageBoard/add',
    method: 'post',
    data: data
  })
}
