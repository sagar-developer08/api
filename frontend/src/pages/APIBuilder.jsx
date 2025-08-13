import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  DndContext, 
  DragOverlay, 
  useSensor, 
  useSensors, 
  PointerSensor,
  KeyboardSensor,
  closestCenter
} from '@dnd-kit/core'
import { 
  SortableContext, 
  verticalListSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { OperationConfigModal } from '../components/forms/OperationConfigModal'
import { 
  Save, 
  Play, 
  Database, 
  Search,
  ChevronRight,
  ChevronDown,
  Table,
  Filter,
  Plus,
  ArrowLeft,
  Settings,
  X
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { connectionService, apiManagementService, runtimeService } from '../lib/api'

// Schema Tree Component
const SchemaTreeItem = ({ item, level = 0, onDrop, defaultExpanded = false }) => {
  const [expanded, setExpanded] = useState(defaultExpanded)
  
  const handleDragStart = (e) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: 'collection',
      name: item.name,
      fields: item.fields || []
    }))
  }

  return (
    <div className="select-none">
      <div 
        className={`flex items-center py-1 px-2 hover:bg-gray-50 cursor-pointer rounded-sm ${
          level > 0 ? 'ml-' + (level * 4) : ''
        }`}
        onClick={() => setExpanded(!expanded)}
        draggable={item.type === 'collection'}
        onDragStart={handleDragStart}
      >
        {item.children && (
          expanded ? 
            <ChevronDown className="h-3 w-3 mr-1" /> : 
            <ChevronRight className="h-3 w-3 mr-1" />
        )}
        
        {item.type === 'collection' ? (
          <Table className="h-4 w-4 mr-2 text-blue-600" />
        ) : (
          <div className="w-4 h-4 mr-2 flex items-center justify-center">
            <div className={`w-2 h-2 rounded-full ${
              item.type === 'string' ? 'bg-green-500' :
              item.type === 'number' ? 'bg-blue-500' :
              item.type === 'boolean' ? 'bg-purple-500' :
              item.type === 'date' ? 'bg-orange-500' :
              'bg-gray-500'
            }`} />
          </div>
        )}
        
        <span className="text-sm">{item.name}</span>
        {item.type !== 'collection' && (
          <Badge variant="outline" className="ml-auto text-xs">
            {item.type}
          </Badge>
        )}
      </div>
      
      {expanded && item.children && (
        <div>
          {item.children.map((child, index) => (
            <SchemaTreeItem 
              key={index} 
              item={child} 
              level={level + 1}
              onDrop={onDrop}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Map operation type to HTTP method
const mapOperationTypeToMethod = (type) => {
  switch (type) {
    case 'find':
    case 'Find/Read':
      return 'GET'
    case 'create':
    case 'Create/Insert':
      return 'POST'
    case 'update':
    case 'Update':
      return 'PUT'
    case 'delete':
    case 'Delete':
      return 'DELETE'
    default:
      return ''
  }
}

// Draggable Operation Node
const OperationNode = ({ operation, onRemove, onConfigure, onSelect, isSelected }) => {
  const httpMethod = mapOperationTypeToMethod(operation.type)
  return (
    <div className={`bg-white border-2 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow min-w-[200px] ${isSelected ? 'border-blue-400' : 'border-gray-200'}`} onClick={() => onSelect?.(operation)}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <Table className="h-4 w-4 text-blue-600" />
          <span className="font-medium text-sm">{operation.collection}</span>
        </div>
        <div className="flex space-x-1">
          <Button variant="ghost" size="sm" onClick={() => onConfigure(operation)}>
            <Settings className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onRemove(operation.id)}>
            ×
          </Button>
        </div>
      </div>
      
      <div className="space-y-2">
        {httpMethod ? (
          <Badge variant={
            httpMethod === 'GET' ? 'default' :
            httpMethod === 'POST' ? 'success' :
            httpMethod === 'PUT' || httpMethod === 'PATCH' ? 'warning' :
            httpMethod === 'DELETE' ? 'destructive' : 'secondary'
          }>
            {httpMethod}
          </Badge>
        ) : (
          <Badge variant="secondary">Not configured</Badge>
        )}
        
        {operation.filter && Object.keys(operation.filter).length > 0 && (
          <div className="text-xs text-gray-600 truncate">
            Filter: {JSON.stringify(operation.filter)}
          </div>
        )}
        
        {operation.projection && Object.keys(operation.projection).length > 0 && (
          <div className="text-xs text-gray-600 truncate">
            Fields: {Object.keys(operation.projection).join(', ')}
          </div>
        )}
        
        {operation.limit !== 1000 && (
          <div className="text-xs text-gray-600">
            Limit: {operation.limit}
          </div>
        )}
        
        {operation.distinct && (
          <div className="text-xs text-gray-600">
            Distinct: {operation.distinct}
          </div>
        )}
        
        {operation.count && (
          <div className="text-xs text-gray-600">
            Count only
          </div>
        )}
      </div>
    </div>
  )
}

// API Builder Canvas
const BuilderCanvas = ({ operations, setOperations, onConfigureOperation, onOperationAdded, selectedOperationId, onSelectOperation }) => {
  const handleDrop = (e) => {
    e.preventDefault()
    const data = JSON.parse(e.dataTransfer.getData('application/json'))
    
    if (data.type === 'collection') {
      const newOperation = {
        id: Date.now(),
        collection: data.name,
        type: '', // Start with no type - user must configure
        filter: {},
        projection: {},
        sort: {},
        limit: 1000,
        skip: 0,
        distinct: '',
        count: false,
        position: { x: e.clientX - 100, y: e.clientY - 50 }
      }
      
      setOperations([...operations, newOperation])
      onOperationAdded?.(newOperation)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const removeOperation = (id) => {
    setOperations(operations.filter(op => op.id !== id))
  }

  return (
    <div 
      className="flex-1 bg-gray-50 relative p-4 min-h-[600px]"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {operations.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <Table className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">Start Building Your API</h3>
            <p className="mt-1 text-sm text-gray-500">
              Drag collections from the left panel to start building your API
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {operations.map((operation) => (
            <OperationNode
              key={operation.id}
              operation={operation}
              onRemove={removeOperation}
              onConfigure={onConfigureOperation}
              onSelect={onSelectOperation}
              isSelected={selectedOperationId === operation.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Headers Tab Component
const HeadersTab = ({ customHeaders, onHeadersChange }) => {
  const [headers, setHeaders] = useState(() => {
    // Convert customHeaders object to array format for UI
    return Object.entries(customHeaders).map(([key, value], index) => ({
      id: Date.now() + index,
      key,
      value
    }))
  })

  const addHeader = () => {
    const newHeader = {
      id: Date.now(),
      key: '',
      value: ''
    }
    const updatedHeaders = [...headers, newHeader]
    setHeaders(updatedHeaders)
  }

  const updateHeader = (id, field, value) => {
    const updatedHeaders = headers.map(header =>
      header.id === id ? { ...header, [field]: value } : header
    )
    setHeaders(updatedHeaders)
    
    // Convert back to object format and call parent handler
    const headersObj = updatedHeaders.reduce((acc, header) => {
      if (header.key && header.value) {
        acc[header.key] = header.value
      }
      return acc
    }, {})
    onHeadersChange(headersObj)
  }

  const removeHeader = (id) => {
    const updatedHeaders = headers.filter(header => header.id !== id)
    setHeaders(updatedHeaders)
    
    // Convert back to object format and call parent handler
    const headersObj = updatedHeaders.reduce((acc, header) => {
      if (header.key && header.value) {
        acc[header.key] = header.value
      }
      return acc
    }, {})
    onHeadersChange(headersObj)
  }

  const commonHeaders = [
    { key: 'Content-Type', value: 'application/json' },
    { key: 'Cache-Control', value: 'no-cache' },
    { key: 'Access-Control-Allow-Origin', value: '*' },
    { key: 'X-API-Version', value: '1.0' },
    { key: 'X-Rate-Limit', value: '1000' }
  ]

  const addCommonHeader = (header) => {
    const newHeader = {
      id: Date.now(),
      key: header.key,
      value: header.value
    }
    const updatedHeaders = [...headers, newHeader]
    setHeaders(updatedHeaders)
    
    const headersObj = updatedHeaders.reduce((acc, h) => {
      if (h.key && h.value) {
        acc[h.key] = h.value
      }
      return acc
    }, {})
    onHeadersChange(headersObj)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Custom Headers</h4>
        <Button size="sm" variant="outline" onClick={addHeader}>
          <Plus className="h-3 w-3 mr-1" />
          Add Header
        </Button>
      </div>

      {headers.length === 0 ? (
        <div className="text-center py-6 text-gray-500 border border-dashed rounded-lg">
          <Settings className="mx-auto h-8 w-8 mb-2" />
          <p className="text-sm">No custom headers</p>
          <p className="text-xs">Add headers to customize your API response</p>
        </div>
      ) : (
        <div className="space-y-2">
          {headers.map((header) => (
            <div key={header.id} className="flex items-center space-x-2 p-2 border rounded">
              <Input
                placeholder="Header name"
                value={header.key}
                onChange={(e) => updateHeader(header.id, 'key', e.target.value)}
                className="flex-1 text-xs"
              />
              <span className="text-gray-400">:</span>
              <Input
                placeholder="Header value"
                value={header.value}
                onChange={(e) => updateHeader(header.id, 'value', e.target.value)}
                className="flex-1 text-xs"
              />
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeHeader(header.id)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Common Headers */}
      <div className="space-y-2">
        <h5 className="font-medium text-xs text-gray-700">Quick Add Common Headers</h5>
        <div className="grid grid-cols-1 gap-1">
          {commonHeaders.map((header, index) => (
            <Button
              key={index}
              size="sm"
              variant="outline"
              className="justify-start text-xs h-8"
              onClick={() => addCommonHeader(header)}
            >
              <Plus className="h-3 w-3 mr-1" />
              {header.key}: {header.value}
            </Button>
          ))}
        </div>
      </div>

      {/* Preview */}
      {Object.keys(customHeaders).length > 0 && (
        <div className="space-y-2">
          <h5 className="font-medium text-xs text-gray-700">Headers Preview</h5>
          <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto">
            {JSON.stringify(customHeaders, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

// Request/Response Panel
const RequestResponsePanel = ({ operations, apiName, onApiNameChange, onSave, onTest, testResponse, testing, activeTab, setActiveTab, customHeaders, onHeadersChange, method, setMethod, requestBody, setRequestBody }) => {
  const generatedAPI = {
    name: apiName || 'My API',
    type: 'CRUD',
    method: method || 'Not configured',
    targetCollection: operations[0]?.collection,
    queryParams: operations[0] ? {
      filter: Object.keys(operations[0].filter || {}).length > 0 ? operations[0].filter : undefined,
      projection: Object.keys(operations[0].projection || {}).length > 0 ? operations[0].projection : undefined,
      sort: Object.keys(operations[0].sort || {}).length > 0 ? operations[0].sort : undefined,
      limit: operations[0].limit !== 1000 ? operations[0].limit : undefined,
      skip: operations[0].skip > 0 ? operations[0].skip : undefined,
      distinct: operations[0].distinct || undefined,
      count: operations[0].count || undefined
    } : {}
  }

  return (
    <div className="w-96 bg-white border-l flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">API Configuration</h3>
          <div className="flex space-x-2 items-center">
            <Button size="sm" variant="outline" onClick={onTest} disabled={testing || operations.length === 0 || !method}>
              <Play className="h-3 w-3 mr-1" />
              {testing ? 'Testing...' : 'Test'}
            </Button>
            <Button size="sm" onClick={onSave} disabled={operations.length === 0 || !method}>
              <Save className="h-3 w-3 mr-1" />
              Save
            </Button>
            <Select
              className="w-28 h-8 text-xs"
              value={method || 'Not configured'}
              onChange={(e) => { setMethod(e.target.value); setActiveTab('request'); setRequestBody(''); }}
              disabled={operations.length === 0 || !method}
              aria-label="HTTP Method"
            >
              <option value="Not configured" disabled>Not configured</option>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </Select>
          </div>
        </div>
        
        <div className="space-y-2">
          <Input 
            placeholder="API Name" 
            value={apiName || ''} 
            onChange={(e) => onApiNameChange(e.target.value)}
          />
          <div className="flex space-x-2 text-xs items-center">
            <Badge>{generatedAPI.method || 'Not configured'}</Badge>
            <Badge variant="outline">{generatedAPI.type}</Badge>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b">
        <button
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'request' 
              ? 'text-blue-600 border-b-2 border-blue-600' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('request')}
        >
          Request
        </button>
        <button
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'headers' 
              ? 'text-blue-600 border-b-2 border-blue-600' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('headers')}
        >
          Headers
        </button>
        <button
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'response' 
              ? 'text-blue-600 border-b-2 border-blue-600' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('response')}
        >
          Response
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-auto">
        {activeTab === 'request' ? (
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-sm mb-2">Query Parameters</h4>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(generatedAPI.queryParams, null, 2)}
              </pre>
            </div>
            {(method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') && (
              <div>
                <h4 className="font-medium text-sm mb-2">Request Body</h4>
                <Textarea
                  className="min-h-[160px] font-mono"
                  placeholder={`{\n  "name": "John"\n}`}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                />
              </div>
            )}
            
            <div>
              <h4 className="font-medium text-sm mb-2">Operations ({operations.length})</h4>
              <div className="space-y-2">
                {operations.map((op, index) => (
                  <div key={op.id} className="text-sm bg-gray-50 p-2 rounded">
                    <div className="font-medium">{index + 1}. {op.collection}</div>
                    <div className="text-gray-600">{op.type || 'Not configured'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === 'headers' ? (
          <HeadersTab 
            customHeaders={customHeaders || {}}
            onHeadersChange={onHeadersChange}
          />
        ) : (
          <div className="space-y-4">
            {testResponse ? (
              <>
                <div className="flex items-center space-x-2">
                  <Badge variant={testResponse.status === 200 ? "success" : "destructive"}>
                    {testResponse.status}
                  </Badge>
                  {testResponse.meta && (
                    <span className="text-xs text-gray-500">{testResponse.meta.executionTime}</span>
                  )}
                </div>
                
                <div>
                  <h4 className="font-medium text-sm mb-2">Response Data</h4>
                  <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-64">
                    {JSON.stringify(testResponse.data || testResponse.error, null, 2)}
                  </pre>
                </div>
                
                {testResponse.meta && (
                  <div className="text-xs text-gray-500">
                    Found {testResponse.meta.count} records
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Play className="mx-auto h-8 w-8 mb-2" />
                <p className="text-sm">Click "Test" to see the API response</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export const APIBuilder = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tenant } = useAuth()
  
  const [connections, setConnections] = useState([])
  const [selectedConnection, setSelectedConnection] = useState(null)
  const [collections, setCollections] = useState([])
  const [collectionsLoading, setCollectionsLoading] = useState(false)
  const [operations, setOperations] = useState([])
  const [apiName, setApiName] = useState('')
  const [loading, setLoading] = useState(true)
  const [configModal, setConfigModal] = useState({ isOpen: false, operation: null })
  const [testResponse, setTestResponse] = useState(null)
  const [testing, setTesting] = useState(false)
  const [activeTab, setActiveTab] = useState('request')
  const [customHeaders, setCustomHeaders] = useState({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache'
  })
  const [requestMethod, setRequestMethod] = useState('')
  const [requestBody, setRequestBody] = useState('')
  const [selectedOperationId, setSelectedOperationId] = useState(null)

  useEffect(() => {
    if (tenant) {
      loadConnections()
    }
  }, [tenant])

  const loadConnections = async () => {
    try {
      const response = await connectionService.list()
      setConnections(response.data)
      if (response.data.length > 0) {
        setSelectedConnection(response.data[0])
        await loadCollections(response.data[0]._id)
      }
    } catch (error) {
      console.error('Failed to load connections:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCollections = async (connectionId) => {
    try {
      setCollectionsLoading(true)
      const response = await connectionService.listCollections(connectionId)
      const collectionsWithSchema = await Promise.all(
        response.data.map(async (collectionName) => {
          try {
            const sampleRes = await connectionService.sampleDocuments(connectionId, collectionName)
            const fields = sampleRes.data.length > 0 ? 
              Object.keys(sampleRes.data[0]).map(key => ({
                name: key,
                type: typeof sampleRes.data[0][key]
              })) : []
            
            return {
              name: collectionName,
              type: 'collection',
              children: fields.map(field => ({
                name: field.name,
                type: field.type
              }))
            }
          } catch {
            return {
              name: collectionName,
              type: 'collection',
              children: []
            }
          }
        })
      )
      setCollections(collectionsWithSchema)
    } catch (error) {
      console.error('Failed to load collections:', error)
    } finally {
      setCollectionsLoading(false)
    }
  }

  const handleSaveAPI = async () => {
    if (!apiName || operations.length === 0) {
      alert('Please provide an API name and add at least one operation')
      return
    }

    try {
      const firstOperation = operations[0]
      const apiData = {
        name: apiName,
        slug: apiName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        type: firstOperation.type === 'aggregation' ? 'Aggregation' : 
              firstOperation.type === 'lookup' ? 'Lookup' : 'CRUD',
        method: firstOperation.type === 'find' ? 'GET' : 
                firstOperation.type === 'create' ? 'POST' :
                firstOperation.type === 'update' ? 'PUT' : 'DELETE',
        targetCollection: firstOperation.collection,
        connectionId: selectedConnection._id,
        pipeline: firstOperation.pipeline || [],
        // Store operation configuration for future reference
        inputSchema: {
          type: 'object',
          properties: {
            filter: { type: 'object', default: firstOperation.filter },
            projection: { type: 'object', default: firstOperation.projection },
            sort: { type: 'object', default: firstOperation.sort },
            limit: { type: 'number', default: firstOperation.limit },
            skip: { type: 'number', default: firstOperation.skip },
            distinct: { type: 'string', default: firstOperation.distinct },
            count: { type: 'boolean', default: firstOperation.count }
          }
        },
        customHeaders: {
          ...customHeaders,
          'X-API-Type': firstOperation.type,
          'X-Collection': firstOperation.collection
        }
      }

      await apiManagementService.create(apiData)
      
      // Show success notification
      const event = new CustomEvent('showToast', {
        detail: {
          type: 'success',
          title: 'API Saved Successfully!',
          message: `${apiName} has been saved to your APIs.`
        }
      })
      window.dispatchEvent(event)
      
      navigate('/apis')
    } catch (error) {
      console.error('Failed to save API:', error)
      
      // Show error notification
      const event = new CustomEvent('showToast', {
        detail: {
          type: 'error',
          title: 'Failed to Save API',
          message: error.response?.data?.error || 'Please try again.'
        }
      })
      window.dispatchEvent(event)
    }
  }

  const handleConfigureOperation = (operation) => {
    // Find available fields for this collection
    const collection = collections.find(c => c.name === operation.collection)
    const availableFields = collection?.children || []
    setConfigModal({ isOpen: true, operation, availableFields })
  }

  const handleSaveOperationConfig = (updatedOperation) => {
    setOperations(operations.map(op => 
      op.id === updatedOperation.id ? updatedOperation : op
    ))
    setConfigModal({ isOpen: false, operation: null })
    // Sync right panel method with operation type
    const method = mapOperationTypeToMethod(updatedOperation.type)
    setRequestMethod(method)
    setSelectedOperationId(updatedOperation.id)
  }

  const handleTest = async () => {
    if (operations.length === 0 || !selectedConnection) return
    
    setTesting(true)
    const startTime = Date.now()
    
    try {
      const operation = operations[0]
      
      const params = {}
      if (operation.filter && Object.keys(operation.filter).length > 0) {
        params.filter = JSON.stringify(operation.filter)
      }
      if (operation.projection && Object.keys(operation.projection).length > 0) {
        params.projection = JSON.stringify(operation.projection)
      }
      if (operation.sort && Object.keys(operation.sort).length > 0) {
        params.sort = JSON.stringify(operation.sort)
      }
      if (operation.limit && operation.limit !== 1000) {
        params.limit = operation.limit
      }
      if (operation.skip && operation.skip > 0) {
        params.skip = operation.skip
      }
      if (operation.distinct) {
        params.distinct = operation.distinct
      }
      if (operation.count) {
        params.count = 'true'
      }
      if (operation.estimatedCount) {
        params.estimatedCount = 'true'
      }

      let response
      if (requestMethod === 'GET') {
        response = await connectionService.sampleDocuments(selectedConnection._id, operation.collection, params)
      } else {
        // For non-GET, simulate runtime execution
        const body = requestBody ? JSON.parse(requestBody) : {}
        const slug = apiName ? apiName.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'temp-api'
        response = await runtimeService.execute(slug, requestMethod, body, params)
      }

      const executionTime = Date.now() - startTime
      
      setTestResponse({
        status: 200,
        data: response.data,
        meta: { 
          count: Array.isArray(response.data) ? response.data.length : (typeof response.data === 'object' && response.data.count !== undefined) ? response.data.count : 1, 
          executionTime: `${executionTime}ms`
        }
      })
      setActiveTab('response')
    } catch (error) {
      const executionTime = Date.now() - startTime
      console.error('Test failed:', error)
      setTestResponse({
        status: error.response?.status || 500,
        error: error.response?.data?.error || error.message,
        meta: { executionTime: `${executionTime}ms` }
      })
      setActiveTab('response')
    } finally {
      setTesting(false)
    }
  }

  if (!tenant) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <Database className="mx-auto h-16 w-16 text-gray-400" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-2 text-sm text-gray-500">
            Please select a tenant to access the API builder.
          </p>
        </div>
      </div>
    )
  }

  return (
    <DndContext
      sensors={useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor)
      )}
      collisionDetection={closestCenter}
    >
      <div className="flex-1 h-full flex flex-col">
        {/* Header */}
        <div className="border-b bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/apis')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to APIs
              </Button>
              <div>
                <h1 className="text-xl font-semibold">API Builder</h1>
                <p className="text-sm text-gray-600">
                  Drag collections to build your API visually
                </p>
              </div>
            </div>
            
            {selectedConnection && (
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">{selectedConnection.name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex">
          {/* Left Panel - Schema Tree */}
          <div className="w-80 bg-white border-r flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-semibold mb-3">Database Schema</h3>
              {connections.length > 0 && (
                <select
                  value={selectedConnection?._id || ''}
                  onChange={(e) => {
                    const conn = connections.find(c => c._id === e.target.value)
                    setSelectedConnection(conn)
                    setCollections([])
                    loadCollections(e.target.value)
                  }}
                  disabled={connections.length === 1}
                  className="w-full p-2 border rounded text-sm"
                >
                  {connections.map(conn => (
                    <option key={conn._id} value={conn._id}>{conn.name}</option>
                  ))}
                </select>
              )}
            </div>
            
            <div className="flex-1 p-4 overflow-auto max-h-[calc(100vh-200px)]">
              {loading || collectionsLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-6 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : collections.length > 0 ? (
                <div className="space-y-1 overflow-y-auto">
                  {collections.map((collection, index) => (
                    <SchemaTreeItem 
                      key={index} 
                      item={collection}
                      defaultExpanded={index === 0}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Table className="mx-auto h-8 w-8 mb-2" />
                  <p className="text-sm">No collections found</p>
                </div>
              )}
            </div>
          </div>

          {/* Middle Panel - Canvas */}
          <BuilderCanvas 
            operations={operations}
            setOperations={setOperations}
            onConfigureOperation={handleConfigureOperation}
            onOperationAdded={(op) => { 
              setSelectedOperationId(op.id); 
              setRequestMethod(op.type ? mapOperationTypeToMethod(op.type) : ''); 
            }}
            selectedOperationId={selectedOperationId}
            onSelectOperation={(op) => { 
              setSelectedOperationId(op.id); 
              setRequestMethod(op.type ? mapOperationTypeToMethod(op.type) : ''); 
            }}
          />

          {/* Right Panel - Request/Response */}
          <RequestResponsePanel
            operations={operations}
            apiName={apiName}
            onApiNameChange={setApiName}
            onSave={handleSaveAPI}
            onTest={handleTest}
            testResponse={testResponse}
            testing={testing}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
             customHeaders={customHeaders}
            onHeadersChange={setCustomHeaders}
            method={requestMethod}
            setMethod={(m) => setRequestMethod(m)}
            requestBody={requestBody}
            setRequestBody={setRequestBody}
          />
        </div>

        {/* Operation Configuration Modal */}
        <OperationConfigModal
          isOpen={configModal.isOpen}
          operation={configModal.operation}
          availableFields={configModal.availableFields || []}
          availableCollections={collections || []}
          onClose={() => setConfigModal({ isOpen: false, operation: null, availableFields: [] })}
          onSave={handleSaveOperationConfig}
        />
      </div>
    </DndContext>
  )
}
