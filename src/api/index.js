import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  res => res,
  err => { console.error('API Error:', err.response?.data || err.message); return Promise.reject(err) }
)

export const getCategories     = ()      => api.get('/categories')
export const createCategory    = (data)  => api.post('/categories', data)
export const updateCategory    = (id, d) => api.put(`/categories/${id}`, d)
export const deleteCategory    = (id)    => api.delete(`/categories/${id}`)

export const getUsers          = ()      => api.get('/users')
export const createUser        = (data)  => api.post('/users', data)
export const updateUser        = (id, d) => api.put(`/users/${id}`, d)
export const deleteUser        = (id)    => api.delete(`/users/${id}`)

export const getProducts       = ()      => api.get('/products')
export const createProduct     = (data)  => api.post('/products', data)
export const updateProduct     = (id, d) => api.put(`/products/${id}`, d)
export const deleteProduct     = (id)    => api.delete(`/products/${id}`)

export const getOrders         = ()      => api.get('/orders')
export const getOrderById      = (id)    => api.get(`/orders/${id}`)
export const createOrder       = (data)  => api.post('/orders', data)
export const updateOrderStatus = (id, s) => api.patch(`/orders/${id}/status`, { status: s })
export const deleteOrder       = (id)    => api.delete(`/orders/${id}`)

export const getPosts          = ()      => api.get('/posts')
export const createPost        = (data)  => api.post('/posts', data)
export const updatePost        = (id, d) => api.put(`/posts/${id}`, d)
export const deletePost        = (id)    => api.delete(`/posts/${id}`)

export default api
