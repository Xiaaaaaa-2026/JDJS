import request from './request'

export const getWikiList = (params) => {
  return request.get('/wiki', { params })
}

export const getWiki = (id) => {
  return request.get(`/wiki/${id}`)
}

export const createWiki = (data) => {
  return request.post('/wiki', data)
}

export const updateWiki = (id, data) => {
  return request.put(`/wiki/${id}`, data)
}

export const deleteWiki = (id) => {
  return request.delete(`/wiki/${id}`)
}

export const getWikiCategories = () => {
  return request.get('/wiki/categories')
}
