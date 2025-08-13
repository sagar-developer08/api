import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { 
  Plus, 
  Key, 
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Activity,
  Clock,
  Zap
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiKeyService } from '../lib/api'
import { formatDateTime, formatNumber } from '../lib/utils'

export const APIKeys = () => {
  const [apiKeys, setApiKeys] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showKeys, setShowKeys] = useState({})
  const [newApiKey, setNewApiKey] = useState({
    name: '',
    scopes: [],
    limitPerMin: 120,
    limitPerDay: 10000
  })
  const [createdKey, setCreatedKey] = useState(null)
  
  const { tenant } = useAuth()

  useEffect(() => {
    if (tenant) {
      loadApiKeys()
    }
  }, [tenant])

  const loadApiKeys = async () => {
    setLoading(true)
    try {
      const response = await apiKeyService.list()
      setApiKeys(response.data)
    } catch (error) {
      console.error('Failed to load API keys:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateApiKey = async (e) => {
    e.preventDefault()
    try {
      const response = await apiKeyService.create(newApiKey)
      setCreatedKey(response.data)
      setNewApiKey({ name: '', scopes: [], limitPerMin: 120, limitPerDay: 10000 })
      setShowCreateForm(false)
      await loadApiKeys()
    } catch (error) {
      console.error('Failed to create API key:', error)
    }
  }

  const handleDeleteApiKey = async (keyId) => {
    if (window.confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      try {
        await apiKeyService.delete(keyId)
        await loadApiKeys()
      } catch (error) {
        console.error('Failed to delete API key:', error)
      }
    }
  }

  const toggleKeyVisibility = (keyId) => {
    setShowKeys(prev => ({
      ...prev,
      [keyId]: !prev[keyId]
    }))
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      // You could add a toast notification here
      console.log('Copied to clipboard')
    })
  }

  const maskApiKey = (key) => {
    if (!key) return ''
    return `${key.substring(0, 8)}${'*'.repeat(16)}${key.substring(key.length - 8)}`
  }

  if (!tenant) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Key className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Please select a tenant to manage API keys.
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
          <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
          <p className="text-muted-foreground">
            Manage API access keys for external integrations
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Generate API Key
        </Button>
      </div>

      {/* New API Key Display */}
      {createdKey && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">API Key Created Successfully!</CardTitle>
            <CardDescription className="text-green-700">
              Please copy your API key now. You won't be able to see it again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <code className="flex-1 p-3 bg-white border rounded font-mono text-sm">
                  {createdKey.key || createdKey.apiKey}
                </code>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => copyToClipboard(createdKey.key || createdKey.apiKey)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setCreatedKey(null)}
              >
                I've saved the key
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create API Key Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Generate New API Key</CardTitle>
            <CardDescription>
              Create a new API key for external access
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateApiKey} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Key Name</label>
                  <Input
                    value={newApiKey.name}
                    onChange={(e) => setNewApiKey({ ...newApiKey, name: e.target.value })}
                    placeholder="Production API Key"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Scopes (Optional)</label>
                  <Input
                    value={newApiKey.scopes.join(', ')}
                    onChange={(e) => setNewApiKey({ 
                      ...newApiKey, 
                      scopes: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                    })}
                    placeholder="api:read, api:write"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Requests per Minute</label>
                  <Input
                    type="number"
                    value={newApiKey.limitPerMin}
                    onChange={(e) => setNewApiKey({ ...newApiKey, limitPerMin: parseInt(e.target.value) })}
                    min="1"
                    max="10000"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Requests per Day</label>
                  <Input
                    type="number"
                    value={newApiKey.limitPerDay}
                    onChange={(e) => setNewApiKey({ ...newApiKey, limitPerDay: parseInt(e.target.value) })}
                    min="1"
                    max="1000000"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Generate API Key</Button>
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

      {/* API Keys List */}
      <div className="space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3" />
              </CardHeader>
            </Card>
          ))
        ) : apiKeys.length > 0 ? (
          apiKeys.map((apiKey) => (
            <Card key={apiKey._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Key className="h-6 w-6 text-purple-600" />
                    <div>
                      <CardTitle>{apiKey.name}</CardTitle>
                      <CardDescription>
                        Created {formatDateTime(apiKey.createdAt)}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      Active
                    </Badge>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDeleteApiKey(apiKey._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* API Key */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">API Key</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(showKeys[apiKey._id] ? apiKey.key : maskApiKey(apiKey.key))}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleKeyVisibility(apiKey._id)}
                        >
                          {showKeys[apiKey._id] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <code className="block p-2 bg-gray-100 rounded text-sm font-mono">
                      {showKeys[apiKey._id] ? apiKey.key : maskApiKey(apiKey.key)}
                    </code>
                  </div>

                  {/* Rate Limits */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">{formatNumber(apiKey.limitPerMin || 120)}/min</div>
                        <div className="text-xs text-gray-500">Rate limit</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Activity className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">{formatNumber(apiKey.limitPerDay || 10000)}/day</div>
                        <div className="text-xs text-gray-500">Daily quota</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Zap className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">{apiKey.usage || 0}</div>
                        <div className="text-xs text-gray-500">Requests today</div>
                      </div>
                    </div>
                  </div>

                  {/* Scopes */}
                  {apiKey.scopes && apiKey.scopes.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Scopes</span>
                      <div className="flex flex-wrap gap-1">
                        {apiKey.scopes.map((scope, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {scope}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <Key className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No API keys yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Generate your first API key to enable external access
            </p>
            <Button 
              className="mt-4"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Generate API Key
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
