import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { 
  X,
  Database,
  Code,
  Zap,
  Settings,
  Plus
} from 'lucide-react'
import { apiManagementService, connectionService } from '../../lib/api'

export const CreateAPIModal = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [connections, setConnections] = useState([])
  const [apiData, setApiData] = useState({
    name: '',
    slug: '',
    type: 'CRUD',
    method: 'GET',
    path: '/',
    targetCollection: '',
    connectionId: '',
    description: '',
    customHeaders: {}
  })

  const [headers, setHeaders] = useState([{ id: Date.now(), key: '', value: '' }])

  const apiTypes = [
    {
      value: 'CRUD',
      label: 'CRUD API',
      description: 'Create, Read, Update, Delete operations',
      icon: Database,
      color: 'bg-blue-50 border-blue-200 text-blue-700'
    },
    {
      value: 'Aggregation',
      label: 'Aggregation API',
      description: 'MongoDB aggregation pipeline operations',
      icon: Code,
      color: 'bg-purple-50 border-purple-200 text-purple-700'
    },
    {
      value: 'Lookup',
      label: 'Lookup API',
      description: 'Join data across multiple collections',
      icon: Zap,
      color: 'bg-green-50 border-green-200 text-green-700'
    },
    {
      value: 'Custom',
      label: 'Custom API',
      description: 'Custom MongoDB operations and logic',
      icon: Settings,
      color: 'bg-orange-50 border-orange-200 text-orange-700'
    }
  ]

  const httpMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

  useEffect(() => {
    if (isOpen) {
      loadConnections()
    }
  }, [isOpen])

  const loadConnections = async () => {
    try {
      const response = await connectionService.list()
      setConnections(response.data)
    } catch (error) {
      console.error('Failed to load connections:', error)
    }
  }

  const generateSlug = (name) => {
    return name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  const handleNameChange = (name) => {
    setApiData({
      ...apiData,
      name,
      slug: generateSlug(name)
    })
  }

  const handleCreateAPI = async () => {
    setLoading(true)
    try {
      const customHeaders = buildHeadersObject()
      const response = await apiManagementService.create({
        ...apiData,
        customHeaders
      })
      
      // Show success message
      const event = new CustomEvent('showToast', {
        detail: {
          type: 'success',
          title: 'API Created Successfully!',
          message: `${apiData.name} has been created and is ready to configure.`
        }
      })
      window.dispatchEvent(event)
      
      onSuccess(response.data)
      onClose()
      resetForm()
    } catch (error) {
      console.error('Failed to create API:', error)
      
      // Show error message
      const event = new CustomEvent('showToast', {
        detail: {
          type: 'error',
          title: 'Failed to Create API',
          message: error.response?.data?.error || 'Please try again.'
        }
      })
      window.dispatchEvent(event)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setStep(1)
    setApiData({
      name: '',
      slug: '',
      type: 'CRUD',
      method: 'GET',
      path: '/',
      targetCollection: '',
      connectionId: '',
      description: '',
      customHeaders: {}
    })
    setHeaders([{ id: Date.now(), key: '', value: '' }])
  }

  const addHeader = () => {
    setHeaders([...headers, { id: Date.now(), key: '', value: '' }])
  }

  const updateHeader = (id, field, value) => {
    setHeaders(headers.map(header => 
      header.id === id ? { ...header, [field]: value } : header
    ))
  }

  const removeHeader = (id) => {
    if (headers.length > 1) {
      setHeaders(headers.filter(header => header.id !== id))
    }
  }

  const buildHeadersObject = () => {
    return headers.reduce((acc, header) => {
      if (header.key && header.value) {
        acc[header.key] = header.value
      }
      return acc
    }, {})
  }

  const handleClose = () => {
    onClose()
    resetForm()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Create New API</h2>
            <p className="text-sm text-gray-500 mt-1">
              Step {step} of 3 - {step === 1 ? 'Basic Information' : step === 2 ? 'API Type & Method' : 'Connection & Collection'}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6">
          {/* Step 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">API Name</label>
                <Input
                  value={apiData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="User Management API"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Slug</label>
                <Input
                  value={apiData.slug}
                  onChange={(e) => setApiData({ ...apiData, slug: e.target.value })}
                  placeholder="user-management"
                  className="w-full"
                />
                <p className="text-xs text-gray-500">
                  This will be used in the API URL: /r/{apiData.slug || 'your-slug'}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description (Optional)</label>
                <Input
                  value={apiData.description}
                  onChange={(e) => setApiData({ ...apiData, description: e.target.value })}
                  placeholder="Brief description of what this API does"
                  className="w-full"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => setStep(2)}
                  disabled={!apiData.name || !apiData.slug}
                >
                  Next: Choose Type
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: API Type & Method */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-3">
                <label className="text-sm font-medium">Choose API Type</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {apiTypes.map((type) => {
                    const Icon = type.icon
                    const isSelected = apiData.type === type.value
                    return (
                      <div
                        key={type.value}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          isSelected 
                            ? type.color + ' border-current' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setApiData({ ...apiData, type: type.value })}
                      >
                        <div className="flex items-start space-x-3">
                          <Icon className="h-6 w-6 mt-1" />
                          <div>
                            <h3 className="font-medium">{type.label}</h3>
                            <p className="text-sm text-gray-600 mt-1">{type.description}</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">HTTP Method</label>
                <div className="flex space-x-2">
                  {httpMethods.map((method) => (
                    <Button
                      key={method}
                      variant={apiData.method === method ? "default" : "outline"}
                      size="sm"
                      onClick={() => setApiData({ ...apiData, method })}
                    >
                      {method}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">API Path</label>
                <Input
                  value={apiData.path}
                  onChange={(e) => setApiData({ ...apiData, path: e.target.value })}
                  placeholder="/"
                  className="w-full"
                />
                <p className="text-xs text-gray-500">
                  Full path will be: /r/{apiData.slug}{apiData.path}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Custom Headers</label>
                  <Button size="sm" variant="outline" onClick={addHeader}>
                    <Plus className="h-3 w-3 mr-1" />
                    Add Header
                  </Button>
                </div>
                
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {headers.map((header) => (
                    <div key={header.id} className="flex items-center space-x-2">
                      <Input
                        placeholder="Header name (e.g., Cache-Control)"
                        value={header.key}
                        onChange={(e) => updateHeader(header.id, 'key', e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        placeholder="Header value (e.g., no-cache)"
                        value={header.value}
                        onChange={(e) => updateHeader(header.id, 'value', e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeHeader(header.id)}
                        disabled={headers.length === 1}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">Common Headers:</h4>
                  <div className="grid grid-cols-1 gap-1 text-xs text-blue-700">
                    <div><code>Cache-Control: no-cache</code> - Disable caching</div>
                    <div><code>X-API-Version: v1</code> - API version</div>
                    <div><code>Access-Control-Allow-Origin: *</code> - CORS</div>
                    <div><code>X-Rate-Limit: 1000</code> - Rate limiting info</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between space-x-2 pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <div className="space-x-2">
                  <Button variant="outline" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button onClick={() => setStep(3)}>
                    Next: Connection
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Connection & Collection */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Database Connection</label>
                {connections.length > 0 ? (
                  <select
                    value={apiData.connectionId}
                    onChange={(e) => setApiData({ ...apiData, connectionId: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select a connection</option>
                    {connections.map((connection) => (
                      <option key={connection._id} value={connection._id}>
                        {connection.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-center py-4 border border-dashed border-gray-300 rounded-lg">
                    <Database className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="text-sm text-gray-500 mt-2">No connections found</p>
                    <p className="text-xs text-gray-400">Create a database connection first</p>
                  </div>
                )}
              </div>

              {apiData.type !== 'Custom' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target Collection</label>
                  <Input
                    value={apiData.targetCollection}
                    onChange={(e) => setApiData({ ...apiData, targetCollection: e.target.value })}
                    placeholder="users"
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500">
                    The MongoDB collection this API will operate on
                  </p>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900">API Summary</h4>
                <div className="mt-2 space-y-1 text-sm text-blue-800">
                  <p><strong>Name:</strong> {apiData.name}</p>
                  <p><strong>Type:</strong> {apiData.type}</p>
                  <p><strong>Method:</strong> {apiData.method}</p>
                  <p><strong>Endpoint:</strong> /r/{apiData.slug}{apiData.path}</p>
                  {apiData.targetCollection && (
                    <p><strong>Collection:</strong> {apiData.targetCollection}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-between space-x-2 pt-4">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Back
                </Button>
                <div className="space-x-2">
                  <Button variant="outline" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateAPI}
                    disabled={loading || !apiData.connectionId || (!apiData.targetCollection && apiData.type !== 'Custom')}
                  >
                    {loading ? 'Creating...' : 'Create API'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
