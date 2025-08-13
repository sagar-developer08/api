import axios from 'axios'
import { API_BASE_URLS, STORAGE_KEYS, storage } from './utils'

// Create axios instances for each service
const authAPI = axios.create({
  baseURL: API_BASE_URLS.auth,
  headers: {
    'Content-Type': 'application/json'
  }
})

const apiServiceAPI = axios.create({
  baseURL: API_BASE_URLS.api,
  headers: {
    'Content-Type': 'application/json'
  }
})

const analyticsAPI = axios.create({
  baseURL: API_BASE_URLS.analytics,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptors to add auth token
const addAuthInterceptor = (axiosInstance) => {
  axiosInstance.interceptors.request.use(
    (config) => {
      const token = storage.get(STORAGE_KEYS.TOKEN)
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      
      // Add tenant and project headers if available
      const tenant = storage.get(STORAGE_KEYS.TENANT)
      const project = storage.get(STORAGE_KEYS.PROJECT)
      
      if (tenant) {
        config.headers['x-tenant-id'] = tenant._id || tenant.id
      }
      if (project) {
        config.headers['x-project-id'] = project._id || project.id
      }
      
      return config
    },
    (error) => Promise.reject(error)
  )

  // Response interceptor for token expiration
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        storage.clear()
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }
  )
}

// Add interceptors to all instances
addAuthInterceptor(apiServiceAPI)
addAuthInterceptor(analyticsAPI)

// Auth API calls
export const authService = {
  signup: (data) => authAPI.post('/auth/signup', data),
  login: (data) => authAPI.post('/auth/login', data),
  me: () => {
    const token = storage.get(STORAGE_KEYS.TOKEN)
    return authAPI.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
  }
}

// Tenant & Project API calls
export const tenantService = {
  create: (data) => apiServiceAPI.post('/tenants', data),
  list: () => apiServiceAPI.get('/tenants'),
  createProject: (tenantId, data) => apiServiceAPI.post(`/tenants/${tenantId}/projects`, data),
  listProjects: (tenantId) => apiServiceAPI.get(`/tenants/${tenantId}/projects`),
  assignRole: (tenantId, data) => apiServiceAPI.post(`/tenants/${tenantId}/roles`, data),
  listRoles: (tenantId) => apiServiceAPI.get(`/tenants/${tenantId}/roles`),
  removeRole: (tenantId, userId) => apiServiceAPI.delete(`/tenants/${tenantId}/roles/${userId}`)
}

// API Management
export const apiManagementService = {
  create: (data) => apiServiceAPI.post('/apis', data),
  list: () => apiServiceAPI.get('/apis'),
  get: (id) => apiServiceAPI.get(`/apis/${id}`),
  update: (id, data) => apiServiceAPI.put(`/apis/${id}`, data),
  delete: (id) => apiServiceAPI.delete(`/apis/${id}`),
  publish: (id) => apiServiceAPI.post(`/apis/${id}/publish`),
  unpublish: (id) => apiServiceAPI.post(`/apis/${id}/unpublish`)
}

// Database Connections
export const connectionService = {
  create: (data) => apiServiceAPI.post('/connections', data),
  list: () => apiServiceAPI.get('/connections'),
  test: (id) => apiServiceAPI.post(`/connections/${id}/test`),
  listCollections: (id) => apiServiceAPI.get(`/connections/${id}/collections`),
  createCollection: (id, data) => apiServiceAPI.post(`/connections/${id}/collections`, data),
  sampleDocuments: (id, name, params = {}) => apiServiceAPI.get(`/connections/${id}/collections/${name}/sample`, { params }),
  setSchema: (id, name, data) => apiServiceAPI.post(`/connections/${id}/collections/${name}/schema`, data),
  insertDocuments: (id, name, data) => apiServiceAPI.post(`/connections/${id}/collections/${name}/documents`, data),
  createIndex: (id, name, data) => apiServiceAPI.post(`/connections/${id}/collections/${name}/indexes`, data),
  listIndexes: (id, name) => apiServiceAPI.get(`/connections/${id}/collections/${name}/indexes`),
  dropIndex: (id, name, indexName) => apiServiceAPI.delete(`/connections/${id}/collections/${name}/indexes/${indexName}`)
}

// API Keys
export const apiKeyService = {
  create: (data) => apiServiceAPI.post('/apikeys', data),
  list: () => apiServiceAPI.get('/apikeys'),
  delete: (id) => apiServiceAPI.delete(`/apikeys/${id}`)
}

// Webhooks
export const webhookService = {
  create: (data) => apiServiceAPI.post('/webhooks', data),
  list: () => apiServiceAPI.get('/webhooks'),
  test: (id) => apiServiceAPI.post(`/webhooks/test/${id}`),
  delete: (id) => apiServiceAPI.delete(`/webhooks/${id}`)
}

// Analytics
export const analyticsService = {
  getMetrics: () => analyticsAPI.get('/metrics'),
  getLogs: () => analyticsAPI.get('/metrics/logs')
}

// Runtime API execution
export const runtimeService = {
  execute: (apiSlug, method = 'GET', data = null, params = {}) => {
    const config = {
      method: method.toLowerCase(),
      url: `${API_BASE_URLS.api}/r/${apiSlug}`,
      params
    }
    
    if (data && ['post', 'put', 'patch'].includes(method.toLowerCase())) {
      config.data = data
    }
    
    return axios(config)
  }
}
