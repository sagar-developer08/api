import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { Layout } from './components/layout/Layout'

// Pages
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'
import { Dashboard } from './pages/Dashboard'
import { APIs } from './pages/APIs'
import { TenantManagement } from './pages/TenantManagement'
import { Connections } from './pages/Connections'
import { APIKeys } from './pages/APIKeys'
import { Webhooks } from './pages/Webhooks'
import { Analytics } from './pages/Analytics'
import { TeamManagement } from './pages/TeamManagement'
import { APIBuilder } from './pages/APIBuilder'
import { MongoFeatureDemo } from './pages/MongoFeatureDemo'

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />
}

// Public Route Component (redirect if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
  
  return !isAuthenticated ? children : <Navigate to="/" />
}

// App Routes Component
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      <Route 
        path="/signup" 
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        } 
      />

      {/* Protected Routes */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/apis" 
        element={
          <ProtectedRoute>
            <Layout>
              <APIs />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/api-builder/:id?" 
        element={
          <ProtectedRoute>
            <Layout>
              <APIBuilder />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/connections" 
        element={
          <ProtectedRoute>
            <Layout>
              <Connections />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/api-keys" 
        element={
          <ProtectedRoute>
            <Layout>
              <APIKeys />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/webhooks" 
        element={
          <ProtectedRoute>
            <Layout>
              <Webhooks />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/analytics" 
        element={
          <ProtectedRoute>
            <Layout>
              <Analytics />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/team" 
        element={
          <ProtectedRoute>
            <Layout>
              <TeamManagement />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/tenants" 
        element={
          <ProtectedRoute>
            <Layout>
              <TenantManagement />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/mongo-demo" 
        element={
          <ProtectedRoute>
            <Layout>
              <MongoFeatureDemo />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/settings" 
        element={
          <ProtectedRoute>
            <Layout>
              <div className="p-6">
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-muted-foreground mt-2">Configure your account and preferences</p>
                <div className="mt-8 text-center py-12 border border-dashed rounded-lg">
                  <p className="text-gray-500">Settings page coming soon...</p>
                </div>
              </div>
            </Layout>
          </ProtectedRoute>
        } 
      />

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <ThemeProvider>
          <AuthProvider>
            <div className="min-h-screen bg-background font-sans antialiased page-transition">
              <AppRoutes />
            </div>
          </AuthProvider>
        </ThemeProvider>
      </Router>
    </QueryClientProvider>
  )
}

export default App