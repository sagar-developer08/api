import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { 
  Plus, 
  Database, 
  TestTube,
  Settings,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  Folder,
  FileText
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { connectionService } from '../lib/api'
import { formatDateTime } from '../lib/utils'

export const Connections = () => {
  const [connections, setConnections] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [testingConnection, setTestingConnection] = useState(null)
  const [showConnectionString, setShowConnectionString] = useState({})
  const [selectedConnection, setSelectedConnection] = useState(null)
  const [collections, setCollections] = useState([])
  const [newConnection, setNewConnection] = useState({
    name: '',
    connectionString: '',
    description: ''
  })
  
  const { tenant } = useAuth()

  useEffect(() => {
    if (tenant) {
      loadConnections()
    }
  }, [tenant])

  const loadConnections = async () => {
    setLoading(true)
    try {
      const response = await connectionService.list()
      setConnections(response.data)
    } catch (error) {
      console.error('Failed to load connections:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateConnection = async (e) => {
    e.preventDefault()
    try {
      await connectionService.create(newConnection)
      setNewConnection({ name: '', connectionString: '', description: '' })
      setShowCreateForm(false)
      await loadConnections()
    } catch (error) {
      console.error('Failed to create connection:', error)
    }
  }

  const handleTestConnection = async (connectionId) => {
    setTestingConnection(connectionId)
    try {
      await connectionService.test(connectionId)
      // Update connection status in state
      setConnections(connections.map(conn => 
        conn._id === connectionId 
          ? { ...conn, lastTested: new Date().toISOString(), isHealthy: true }
          : conn
      ))
    } catch (error) {
      console.error('Connection test failed:', error)
      setConnections(connections.map(conn => 
        conn._id === connectionId 
          ? { ...conn, lastTested: new Date().toISOString(), isHealthy: false }
          : conn
      ))
    } finally {
      setTestingConnection(null)
    }
  }

  const handleDeleteConnection = async (connectionId) => {
    if (window.confirm('Are you sure you want to delete this connection?')) {
      try {
        // Note: This would need to be implemented in the backend
        // await connectionService.delete(connectionId)
        await loadConnections()
      } catch (error) {
        console.error('Failed to delete connection:', error)
      }
    }
  }

  const loadCollections = async (connectionId) => {
    try {
      const response = await connectionService.listCollections(connectionId)
      setCollections(response.data)
      setSelectedConnection(connectionId)
    } catch (error) {
      console.error('Failed to load collections:', error)
    }
  }

  const toggleConnectionString = (connectionId) => {
    setShowConnectionString(prev => ({
      ...prev,
      [connectionId]: !prev[connectionId]
    }))
  }

  const maskConnectionString = (connectionString) => {
    if (!connectionString) return ''
    const parts = connectionString.split('@')
    if (parts.length > 1) {
      return parts[0].replace(/\/\/.*:.*@/, '//***:***@') + '@' + parts[1]
    }
    return '***'
  }

  if (!tenant) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Database className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Please select a tenant to manage database connections.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Database Connections</h1>
          <p className="text-muted-foreground">
            Manage your MongoDB database connections
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Connection
        </Button>
      </div>

      {/* Create Connection Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Connection</CardTitle>
            <CardDescription>
              Add a new MongoDB database connection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateConnection} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Connection Name</label>
                  <Input
                    value={newConnection.name}
                    onChange={(e) => setNewConnection({ ...newConnection, name: e.target.value })}
                    placeholder="Production Database"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Input
                    value={newConnection.description}
                    onChange={(e) => setNewConnection({ ...newConnection, description: e.target.value })}
                    placeholder="Main production database"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Connection String</label>
                <Input
                  type="password"
                  value={newConnection.connectionString}
                  onChange={(e) => setNewConnection({ ...newConnection, connectionString: e.target.value })}
                  placeholder="mongodb://username:password@host:port/database"
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Connection</Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Connections List */}
      <div className="grid gap-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3" />
              </CardHeader>
            </Card>
          ))
        ) : connections.length > 0 ? (
          connections.map((connection) => (
            <Card key={connection._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Database className="h-6 w-6 text-blue-600" />
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {connection.name}
                        {connection.isHealthy !== undefined && (
                          connection.isHealthy ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )
                        )}
                      </CardTitle>
                      <CardDescription>
                        {connection.description || 'No description'}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestConnection(connection._id)}
                      disabled={testingConnection === connection._id}
                    >
                      <TestTube className="mr-2 h-4 w-4" />
                      {testingConnection === connection._id ? 'Testing...' : 'Test'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => loadCollections(connection._id)}
                    >
                      <Folder className="mr-2 h-4 w-4" />
                      Browse
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDeleteConnection(connection._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Connection String */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Connection String</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleConnectionString(connection._id)}
                      >
                        {showConnectionString[connection._id] ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <code className="block p-2 bg-gray-100 rounded text-sm">
                      {showConnectionString[connection._id] 
                        ? connection.connectionString 
                        : maskConnectionString(connection.connectionString)
                      }
                    </code>
                  </div>

                  {/* Status and Metadata */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div>
                      Created {formatDateTime(connection.createdAt)}
                    </div>
                    {connection.lastTested && (
                      <div>
                        Last tested {formatDateTime(connection.lastTested)}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <Database className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No connections yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Add your first database connection to get started
            </p>
            <Button 
              className="mt-4"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Connection
            </Button>
          </div>
        )}
      </div>

      {/* Collections Browser */}
      {selectedConnection && collections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Collections</CardTitle>
            <CardDescription>
              Browse collections in this database
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {collections.map((collection, index) => (
                <div 
                  key={index}
                  className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50"
                >
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">{collection}</div>
                    <div className="text-sm text-gray-500">Collection</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
