import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'

import { 
  Plus, 
  Search, 
  Code, 
  Play,
  Settings,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiManagementService } from '../lib/api'
import { formatDateTime } from '../lib/utils'

export const APIs = () => {
  const [apis, setApis] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all') // all, published, draft

  
  const { tenant } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (tenant) {
      loadApis()
    }
  }, [tenant])

  const loadApis = async () => {
    setLoading(true)
    try {
      const response = await apiManagementService.list()
      setApis(response.data)
    } catch (error) {
      console.error('Failed to load APIs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePublishToggle = async (api) => {
    try {
      if (api.published) {
        await apiManagementService.unpublish(api._id)
      } else {
        await apiManagementService.publish(api._id)
      }
      await loadApis() // Reload to get updated status
    } catch (error) {
      console.error('Failed to toggle publish status:', error)
    }
  }

  const handleDelete = async (apiId) => {
    if (window.confirm('Are you sure you want to delete this API?')) {
      try {
        await apiManagementService.delete(apiId)
        await loadApis()
      } catch (error) {
        console.error('Failed to delete API:', error)
      }
    }
  }

  const filteredApis = apis.filter(api => {
    const matchesSearch = api.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         api.slug.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filter === 'all' || 
                         (filter === 'published' && api.published) ||
                         (filter === 'draft' && !api.published)
    
    return matchesSearch && matchesFilter
  })

  const getMethodColor = (method) => {
    const colors = {
      GET: 'bg-green-100 text-green-800',
      POST: 'bg-blue-100 text-blue-800',
      PUT: 'bg-yellow-100 text-yellow-800',
      PATCH: 'bg-orange-100 text-orange-800',
      DELETE: 'bg-red-100 text-red-800'
    }
    return colors[method] || 'bg-gray-100 text-gray-800'
  }

  const getTypeColor = (type) => {
    const colors = {
      CRUD: 'bg-purple-100 text-purple-800',
      Aggregation: 'bg-indigo-100 text-indigo-800',
      Lookup: 'bg-cyan-100 text-cyan-800',
      Custom: 'bg-pink-100 text-pink-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  if (!tenant) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Code className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Please select a tenant to view APIs.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-6 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">APIs</h1>
          <p className="text-muted-foreground">
            Manage your API definitions and endpoints
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={() => navigate('/api-builder')}>
            <Code className="mr-2 h-4 w-4" />
            Visual API Builder
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search APIs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button 
            variant={filter === 'all' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('all')}
          >
            All ({apis.length})
          </Button>
          <Button 
            variant={filter === 'published' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('published')}
          >
            Published ({apis.filter(a => a.published).length})
          </Button>
          <Button 
            variant={filter === 'draft' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('draft')}
          >
            Draft ({apis.filter(a => !a.published).length})
          </Button>
        </div>
      </div>

      {/* APIs Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded animate-pulse" />
                <div className="h-3 bg-gray-100 rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded animate-pulse" />
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredApis.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredApis.map((api) => (
            <Card key={api._id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{api.name}</CardTitle>
                    <CardDescription>/{api.slug}</CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handlePublishToggle(api)}
                    title={api.published ? 'Unpublish API' : 'Publish API'}
                  >
                    {api.published ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Method and Type badges */}
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getMethodColor(api.method)}`}>
                      {api.method}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(api.type)}`}>
                      {api.type}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <Badge variant={api.published ? "success" : "secondary"}>
                      {api.published ? "Published" : "Draft"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      v{api.version}
                    </span>
                  </div>

                  {/* Created date */}
                  <p className="text-xs text-muted-foreground">
                    Created {formatDateTime(api.createdAt)}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => navigate(`/apis/${api._id}`)}
                    >
                      <Settings className="mr-1 h-3 w-3" />
                      Edit
                    </Button>
                    {api.published && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/apis/${api._id}/test`)}
                      >
                        <Play className="h-3 w-3" />
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDelete(api._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Code className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">
            {searchTerm ? 'No APIs found' : 'No APIs yet'}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm 
              ? 'Try adjusting your search terms'
              : 'Get started by creating your first API'
            }
          </p>
          {!searchTerm && (
            <Button 
              className="mt-4"
              onClick={() => navigate('/api-builder')}
            >
              <Code className="mr-2 h-4 w-4" />
              Start Building APIs
            </Button>
          )}
        </div>
      )}


    </div>
  )
}
