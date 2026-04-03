import request from './request'

export const getRecordList = (params) => {
  return request.get('/records', { params })
}

export const getRecord = (id) => {
  return request.get(`/records/${id}`)
}

export const createRecord = (data) => {
  return request.post('/records', data)
}

export const updateRecord = (id, data) => {
  return request.put(`/records/${id}`, data)
}

export const deleteRecord = (id) => {
  return request.delete(`/records/${id}`)
}
