import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { 
  Plus, 
  Webhook, 
  Play,
  Pause,
  Trash2,
  TestTube,
  Settings,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { webhookService } from '../lib/api'
import { formatDateTime } from '../lib/utils'

export const Webhooks = () => {
  const [webhooks, setWebhooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [testingWebhook, setTestingWebhook] = useState(null)
  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    events: ['request_completed'],
    headers: {},
    active: true,
    retryCount: 3
  })
  
  const { tenant } = useAuth()

  const availableEvents = [
    { value: 'request_completed', label: 'Request Completed' },
    { value: 'request_failed', label: 'Request Failed' },
    { value: 'api_published', label: 'API Published' },
    { value: 'api_unpublished', label: 'API Unpublished' }
  ]

  useEffect(() => {
    if (tenant) {
      loadWebhooks()
    }
  }, [tenant])

  const loadWebhooks = async () => {
    setLoading(true)
    try {
      const response = await webhookService.list()
      setWebhooks(response.data)
    } catch (error) {
      console.error('Failed to load webhooks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateWebhook = async (e) => {
    e.preventDefault()
    try {
      await webhookService.create(newWebhook)
      setNewWebhook({
        name: '',
        url: '',
        events: ['request_completed'],
        headers: {},
        active: true,
        retryCount: 3
      })
      setShowCreateForm(false)
      await loadWebhooks()
    } catch (error) {
      console.error('Failed to create webhook:', error)
    }
  }

  const handleTestWebhook = async (webhookId) => {
    setTestingWebhook(webhookId)
    try {
      await webhookService.test(webhookId)
      // Update webhook status or show success message
    } catch (error) {
      console.error('Webhook test failed:', error)
    } finally {
      setTestingWebhook(null)
    }
  }

  const handleDeleteWebhook = async (webhookId) => {
    if (window.confirm('Are you sure you want to delete this webhook?')) {
      try {
        await webhookService.delete(webhookId)
        await loadWebhooks()
      } catch (error) {
        console.error('Failed to delete webhook:', error)
      }
    }
  }

  const toggleWebhookEvent = (event) => {
    const events = newWebhook.events.includes(event)
      ? newWebhook.events.filter(e => e !== event)
      : [...newWebhook.events, event]
    
    setNewWebhook({ ...newWebhook, events })
  }

  const addHeader = () => {
    const key = prompt('Header name:')
    const value = prompt('Header value:')
    if (key && value) {
      setNewWebhook({
        ...newWebhook,
        headers: { ...newWebhook.headers, [key]: value }
      })
    }
  }

  const removeHeader = (key) => {
    const { [key]: removed, ...headers } = newWebhook.headers
    setNewWebhook({ ...newWebhook, headers })
  }

  if (!tenant) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Webhook className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Please select a tenant to manage webhooks.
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
          <h1 className="text-3xl font-bold tracking-tight">Webhooks</h1>
          <p className="text-muted-foreground">
            Configure webhook endpoints for real-time notifications
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Webhook
        </Button>
      </div>

      {/* Create Webhook Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Webhook</CardTitle>
            <CardDescription>
              Set up a webhook endpoint to receive real-time notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateWebhook} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Webhook Name</label>
                  <Input
                    value={newWebhook.name}
                    onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                    placeholder="Production Notifications"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Retry Count</label>
                  <Input
                    type="number"
                    value={newWebhook.retryCount}
                    onChange={(e) => setNewWebhook({ ...newWebhook, retryCount: parseInt(e.target.value) })}
                    min="0"
                    max="10"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Endpoint URL</label>
                <Input
                  type="url"
                  value={newWebhook.url}
                  onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                  placeholder="https://your-app.com/webhooks/api-builder"
                  required
                />
              </div>

              {/* Events */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Events to Listen</label>
                <div className="grid grid-cols-2 gap-2">
                  {availableEvents.map((event) => (
                    <label key={event.value} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newWebhook.events.includes(event.value)}
                        onChange={() => toggleWebhookEvent(event.value)}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm">{event.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Headers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Custom Headers</label>
                  <Button type="button" variant="outline" size="sm" onClick={addHeader}>
                    Add Header
                  </Button>
                </div>
                {Object.entries(newWebhook.headers).length > 0 && (
                  <div className="space-y-2">
                    {Object.entries(newWebhook.headers).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2 p-2 border rounded">
                        <code className="text-sm">{key}: {value}</code>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeHeader(key)}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button type="submit">Create Webhook</Button>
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

      {/* Webhooks List */}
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
        ) : webhooks.length > 0 ? (
          webhooks.map((webhook) => (
            <Card key={webhook._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Webhook className="h-6 w-6 text-indigo-600" />
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {webhook.name}
                        <Badge variant={webhook.active ? "success" : "secondary"}>
                          {webhook.active ? "Active" : "Inactive"}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        {webhook.url}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestWebhook(webhook._id)}
                      disabled={testingWebhook === webhook._id}
                    >
                      <TestTube className="mr-2 h-4 w-4" />
                      {testingWebhook === webhook._id ? 'Testing...' : 'Test'}
                    </Button>
                    <Button variant="outline" size="sm">
                      {webhook.active ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDeleteWebhook(webhook._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Events */}
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Listening Events</span>
                    <div className="flex flex-wrap gap-1">
                      {(webhook.events || []).map((event, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {event.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Headers */}
                  {webhook.headers && Object.keys(webhook.headers).length > 0 && (
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Custom Headers</span>
                      <div className="space-y-1">
                        {Object.entries(webhook.headers).map(([key, value]) => (
                          <code key={key} className="block text-xs p-2 bg-gray-100 rounded">
                            {key}: {value}
                          </code>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <div>
                        <div className="text-sm font-medium">{webhook.successCount || 0}</div>
                        <div className="text-xs text-gray-500">Successful deliveries</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <XCircle className="h-4 w-4 text-red-500" />
                      <div>
                        <div className="text-sm font-medium">{webhook.errorCount || 0}</div>
                        <div className="text-xs text-gray-500">Failed deliveries</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">
                          {webhook.lastTriggered ? formatDateTime(webhook.lastTriggered) : 'Never'}
                        </div>
                        <div className="text-xs text-gray-500">Last triggered</div>
                      </div>
                    </div>
                  </div>

                  {/* Retry Configuration */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div>
                      Retry up to {webhook.retryCount || 3} times on failure
                    </div>
                    <div>
                      Created {formatDateTime(webhook.createdAt)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <Webhook className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No webhooks yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Create your first webhook to receive real-time notifications
            </p>
            <Button 
              className="mt-4"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Webhook
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
