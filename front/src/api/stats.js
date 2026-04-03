import request from './request'

export const getDashboardStats = () => {
  return request.get('/stats/dashboard')
}

export const getRecordStats = (params) => {
  return request.get('/stats/records', { params })
}

export const getTaskStats = (params) => {
  return request.get('/stats/tasks', { params })
}
