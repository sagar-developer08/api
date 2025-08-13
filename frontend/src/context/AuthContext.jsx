import React, { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../lib/api'
import { storage, STORAGE_KEYS } from '../lib/utils'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tenant, setTenant] = useState(null)
  const [project, setProject] = useState(null)

  useEffect(() => {
    // Check for existing token on app start
    const savedToken = storage.get(STORAGE_KEYS.TOKEN)
    const savedUser = storage.get(STORAGE_KEYS.USER)
    const savedTenant = storage.get(STORAGE_KEYS.TENANT)
    const savedProject = storage.get(STORAGE_KEYS.PROJECT)

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(savedUser)
      setTenant(savedTenant)
      setProject(savedProject)
      
      // Verify token is still valid
      authService.me()
        .then(response => {
          setUser(response.data)
          storage.set(STORAGE_KEYS.USER, response.data)
        })
        .catch(() => {
          // Token is invalid, clear everything
          logout()
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    try {
      const response = await authService.login({ email, password })
      const { token, user } = response.data

      setToken(token)
      setUser(user)
      
      storage.set(STORAGE_KEYS.TOKEN, token)
      storage.set(STORAGE_KEYS.USER, user)

      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed' 
      }
    }
  }

  const signup = async (userData) => {
    try {
      const response = await authService.signup(userData)
      const { token, user } = response.data

      setToken(token)
      setUser(user)
      
      storage.set(STORAGE_KEYS.TOKEN, token)
      storage.set(STORAGE_KEYS.USER, user)

      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Signup failed' 
      }
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setTenant(null)
    setProject(null)
    storage.clear()
  }

  const switchTenant = (newTenant) => {
    setTenant(newTenant)
    setProject(null) // Clear project when switching tenant
    storage.set(STORAGE_KEYS.TENANT, newTenant)
    storage.remove(STORAGE_KEYS.PROJECT)
  }

  const switchProject = (newProject) => {
    setProject(newProject)
    storage.set(STORAGE_KEYS.PROJECT, newProject)
  }

  const value = {
    user,
    token,
    tenant,
    project,
    loading,
    login,
    signup,
    logout,
    switchTenant,
    switchProject,
    isAuthenticated: !!token && !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
