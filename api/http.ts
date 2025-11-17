import axios from 'axios'

export const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    // 这里可以根据后台约定统一处理错误，例如弹出通知、记录日志等
    return Promise.reject(error)
  },
)
