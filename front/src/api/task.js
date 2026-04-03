import request from './request'

export const getTaskList = (params) => {
  return request.get('/tasks', { params })
}

export const getTask = (id) => {
  return request.get(`/tasks/${id}`)
}

export const createTask = (data) => {
  return request.post('/tasks', data)
}

export const updateTask = (id, data) => {
  return request.put(`/tasks/${id}`, data)
}

export const submitFeedback = (id, feedback) => {
  return request.put(`/tasks/${id}/feedback`, { feedback })
}
