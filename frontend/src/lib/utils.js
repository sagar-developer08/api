import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// API Configuration
export const API_BASE_URLS = {
  auth: 'http://localhost:8080',
  api: 'http://localhost:4002', 
  analytics: 'http://localhost:4003'
}

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'api_builder_token',
  USER: 'api_builder_user',
  TENANT: 'api_builder_tenant',
  PROJECT: 'api_builder_project'
}

// Helper functions for local storage
export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch {
      return null
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Storage error:', error)
    }
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Storage error:', error)
    }
  },
  clear: () => {
    try {
      Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key))
    } catch (error) {
      console.error('Storage error:', error)
    }
  }
}

// Format date utilities
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Number formatting
export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US').format(num)
}

// API response status helpers
export const isSuccess = (status) => status >= 200 && status < 300
export const isError = (status) => status >= 400
