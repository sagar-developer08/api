import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { connectionService } from '../lib/api'
import { MongoQueryBuilder } from '../components/forms/MongoQueryBuilder'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Select'
import { 
  Database, 
  Filter, 
  Eye, 
  Hash, 
  Target, 
  Copy, 
  Play, 
  BookOpen,
  Code,
  Zap,
  Clock,
  Users,
  ShoppingCart
} from 'lucide-react'

// Sample Data Examples
const sampleDataExamples = [
  {
    name: "E-commerce Store",
    collections: {
      products: [
        { _id: "1", name: "Laptop", category: "electronics", price: 999, stock: 50, tags: ["tech", "computer"] },
        { _id: "2", name: "Phone", category: "electronics", price: 599, stock: 100, tags: ["tech", "mobile"] },
        { _id: "3", name: "Book", category: "books", price: 15, stock: 200, tags: ["education", "fiction"] }
      ],
      customers: [
        { _id: "1", name: "John Doe", email: "john@example.com", region: "US", totalSpent: 1500 },
        { _id: "2", name: "Jane Smith", email: "jane@example.com", region: "EU", totalSpent: 800 }
      ]
    }
  },
  {
    name: "User Management",
    collections: {
      users: [
        { _id: "1", username: "admin", role: "admin", active: true, lastLogin: "2024-01-15", age: 30 },
        { _id: "2", username: "user1", role: "user", active: true, lastLogin: "2024-01-14", age: 25 },
        { _id: "3", username: "user2", role: "user", active: false, lastLogin: "2023-12-01", age: 35 }
      ],
      sessions: [
        { _id: "1", userId: "1", duration: 3600, createdAt: "2024-01-15" },
        { _id: "2", userId: "2", duration: 1800, createdAt: "2024-01-14" }
      ]
    }
  }
]

// Feature Examples Component
const FeatureExamples = ({ onLoadExample }) => {
  const examples = [
    {
      title: "🔍 Basic Filtering",
      description: "Find products with price less than $100",
      icon: <Filter className="h-5 w-5" />,
      query: {
        filter: { price: { $lt: 100 } }
      },
      explanation: "Uses the $lt operator to find documents where price field is less than 100"
    },
    {
      title: "📋 Field Selection",
      description: "Get only product names and prices",
      icon: <Eye className="h-5 w-5" />,
      query: {
        projection: { name: 1, price: 1, _id: 0 }
      },
      explanation: "Projection includes only specified fields (1) and excludes others (0)"
    },
    {
      title: "🎯 Distinct Values",
      description: "Get all unique categories",
      icon: <Target className="h-5 w-5" />,
      query: {
        distinct: "category"
      },
      explanation: "Returns unique values from the category field across all documents"
    },
    {
      title: "📊 Exact Count",
      description: "Count active users precisely",
      icon: <Hash className="h-5 w-5" />,
      query: {
        filter: { active: true },
        count: true
      },
      explanation: "Returns exact count of documents matching the filter (slower but accurate)"
    },
    {
      title: "⚡ Estimated Count",
      description: "Fast approximate total count",
      icon: <Zap className="h-5 w-5" />,
      query: {
        estimatedCount: true
      },
      explanation: "Returns approximate count using collection metadata (very fast)"
    },
    {
      title: "🔄 Complex Filter",
      description: "Electronics under $800 with stock",
      icon: <Code className="h-5 w-5" />,
      query: {
        filter: {
          category: "electronics",
          price: { $lt: 800 },
          stock: { $gt: 0 }
        },
        projection: { name: 1, price: 1, stock: 1 }
      },
      explanation: "Combines multiple filter conditions with field selection"
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {examples.map((example, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onLoadExample(example.query)}>
          <CardHeader>
            <CardTitle className="text-sm flex items-center">
              {example.icon}
              <span className="ml-2">{example.title}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">{example.description}</p>
            <div className="bg-gray-50 p-2 rounded text-xs font-mono mb-2">
              {JSON.stringify(example.query, null, 2)}
            </div>
            <p className="text-xs text-gray-500">{example.explanation}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// Performance Comparison Component
const PerformanceComparison = () => {
  const [demoRunning, setDemoRunning] = useState(false)
  const [results, setResults] = useState(null)

  const runPerformanceDemo = async () => {
    setDemoRunning(true)
    
    // Simulate performance differences
    const exactStart = Date.now()
    await new Promise(resolve => setTimeout(resolve, 150)) // Simulate slower query
    const exactTime = Date.now() - exactStart

    const estimatedStart = Date.now()
    await new Promise(resolve => setTimeout(resolve, 10)) // Simulate faster query
    const estimatedTime = Date.now() - estimatedStart

    setResults({
      exact: { time: exactTime, count: 1247, accuracy: "100%" },
      estimated: { time: estimatedTime, count: 1250, accuracy: "~99.8%" }
    })
    setDemoRunning(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="h-5 w-5 mr-2" />
          Performance Comparison: Count Methods
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Compare the performance difference between exact count and estimated count operations.
          </p>

          <Button onClick={runPerformanceDemo} disabled={demoRunning}>
            {demoRunning ? 'Running Demo...' : 'Run Performance Test'}
          </Button>

          {results && (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Exact Count</h4>
                <div className="space-y-1 text-sm">
                  <div>Time: <Badge variant="outline">{results.exact.time}ms</Badge></div>
                  <div>Count: <Badge>{results.exact.count}</Badge></div>
                  <div>Accuracy: <Badge variant="success">{results.exact.accuracy}</Badge></div>
                </div>
                <p className="text-xs text-blue-600 mt-2">Best for: Billing, compliance, critical counts</p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">Estimated Count</h4>
                <div className="space-y-1 text-sm">
                  <div>Time: <Badge variant="outline">{results.estimated.time}ms</Badge></div>
                  <div>Count: <Badge>{results.estimated.count}</Badge></div>
                  <div>Accuracy: <Badge variant="outline">{results.estimated.accuracy}</Badge></div>
                </div>
                <p className="text-xs text-green-600 mt-2">Best for: Dashboards, pagination, quick metrics</p>
              </div>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
            <p className="text-xs text-yellow-800">
              <strong>Note:</strong> In real scenarios with millions of documents, the performance difference can be 
              100x or more. Estimated count uses collection metadata and doesn't scan documents.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Real-world Use Cases Component
const UseCasesShowcase = ({ onLoadUseCase }) => {
  const useCases = [
    {
      title: "🛒 E-commerce Product Search",
      scenario: "Customer searches for electronics under $500",
      query: {
        filter: {
          category: "electronics",
          price: { $lte: 500 },
          stock: { $gt: 0 }
        },
        projection: { name: 1, price: 1, stock: 1, rating: 1 },
        sort: { rating: -1, price: 1 }
      },
      apiUrl: "/api/products?filter={category:'electronics',price:{$lte:500},stock:{$gt:0}}&projection={name:1,price:1,stock:1,rating:1}&sort={rating:-1,price:1}"
    },
    {
      title: "👥 User Analytics Dashboard",
      scenario: "Admin wants to see active users by region",
      query: {
        filter: { 
          active: true,
          lastLogin: { $gte: "2024-01-01" }
        },
        distinct: "region"
      },
      apiUrl: "/api/users?filter={active:true,lastLogin:{$gte:'2024-01-01'}}&distinct=region"
    },
    {
      title: "📊 Quick Stats for Dashboard",
      scenario: "Show total user count for homepage",
      query: {
        estimatedCount: true
      },
      apiUrl: "/api/users?estimatedCount=true"
    },
    {
      title: "🔍 Advanced Product Filter",
      scenario: "Multi-criteria product search",
      query: {
        filter: {
          category: { $in: ["electronics", "books"] },
          price: { $gte: 10, $lte: 1000 },
          tags: { $in: ["tech"] }
        },
        projection: { name: 1, category: 1, price: 1, tags: 1, _id: 0 },
        limit: 20
      },
      apiUrl: "/api/products?filter={category:{$in:['electronics','books']},price:{$gte:10,$lte:1000},tags:{$in:['tech']}}&projection={name:1,category:1,price:1,tags:1,_id:0}&limit=20"
    }
  ]

  return (
    <div className="space-y-4">
      {useCases.map((useCase, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-sm">{useCase.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-gray-600">{useCase.scenario}</p>
              
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-xs font-medium text-gray-700 mb-2">MongoDB Query:</div>
                <pre className="text-xs bg-white p-2 rounded border overflow-auto">
                  {JSON.stringify(useCase.query, null, 2)}
                </pre>
              </div>

              <div className="bg-blue-50 p-3 rounded">
                <div className="text-xs font-medium text-blue-700 mb-2">API URL:</div>
                <code className="text-xs text-blue-600 break-all">{useCase.apiUrl}</code>
              </div>

              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => onLoadUseCase(useCase.query)}
                className="w-full"
              >
                Try This Query
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export const MongoFeatureDemo = () => {
  const { tenant } = useAuth()
  const [connections, setConnections] = useState([])
  const [selectedConnection, setSelectedConnection] = useState(null)
  const [collections, setCollections] = useState([])
  const [selectedCollection, setSelectedCollection] = useState('')
  const [availableFields, setAvailableFields] = useState([])
  const [currentQuery, setCurrentQuery] = useState({})
  const [testResult, setTestResult] = useState(null)
  const [testing, setTesting] = useState(false)
  const [activeTab, setActiveTab] = useState('builder')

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
        loadCollections(response.data[0]._id)
      }
    } catch (error) {
      console.error('Failed to load connections:', error)
    }
  }

  const loadCollections = async (connectionId) => {
    try {
      const response = await connectionService.listCollections(connectionId)
      const collectionsWithSchema = await Promise.all(
        response.data.map(async (collectionName) => {
          try {
            const sampleRes = await connectionService.sampleDocuments(connectionId, collectionName, { limit: 5 })
            const fields = sampleRes.data.length > 0 ? 
              Object.keys(sampleRes.data[0]).map(key => ({
                name: key,
                type: typeof sampleRes.data[0][key]
              })) : []
            
            return {
              name: collectionName,
              fields
            }
          } catch {
            return {
              name: collectionName,
              fields: []
            }
          }
        })
      )
      setCollections(collectionsWithSchema)
      if (collectionsWithSchema.length > 0) {
        setSelectedCollection(collectionsWithSchema[0].name)
        setAvailableFields(collectionsWithSchema[0].fields)
      }
    } catch (error) {
      console.error('Failed to load collections:', error)
    }
  }

  const handleCollectionChange = (collectionName) => {
    setSelectedCollection(collectionName)
    const collection = collections.find(c => c.name === collectionName)
    setAvailableFields(collection?.fields || [])
    setCurrentQuery({})
    setTestResult(null)
  }

  const handleTestQuery = async (query) => {
    if (!selectedConnection || !selectedCollection) return

    setTesting(true)
    const startTime = Date.now()

    try {
      const params = {}
      
      // Convert query to API parameters
      if (query.filter && Object.keys(query.filter).length > 0) {
        params.filter = JSON.stringify(query.filter)
      }
      if (query.projection && Object.keys(query.projection).length > 0) {
        params.projection = JSON.stringify(query.projection)
      }
      if (query.sort && Object.keys(query.sort).length > 0) {
        params.sort = JSON.stringify(query.sort)
      }
      if (query.limit) {
        params.limit = query.limit
      }
      if (query.skip) {
        params.skip = query.skip
      }
      if (query.distinct) {
        params.distinct = query.distinct
      }
      if (query.count) {
        params.count = 'true'
      }
      if (query.estimatedCount) {
        params.estimatedCount = 'true'
      }

      const response = await connectionService.sampleDocuments(selectedConnection._id, selectedCollection, params)
      const executionTime = Date.now() - startTime

      setTestResult({
        success: true,
        data: response.data,
        executionTime,
        query,
        params
      })
    } catch (error) {
      const executionTime = Date.now() - startTime
      setTestResult({
        success: false,
        error: error.response?.data?.error || error.message,
        executionTime,
        query,
        params: {}
      })
    } finally {
      setTesting(false)
    }
  }

  const handleCopyQuery = async (query) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(query, null, 2))
      // Show toast notification
      const event = new CustomEvent('showToast', {
        detail: {
          type: 'success',
          title: 'Query Copied!',
          message: 'MongoDB query copied to clipboard'
        }
      })
      window.dispatchEvent(event)
    } catch (err) {
      console.error('Failed to copy query:', err)
    }
  }

  if (!tenant) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <Database className="mx-auto h-16 w-16 text-gray-400" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-2 text-sm text-gray-500">
            Please select a tenant to access MongoDB features.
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
          <h1 className="text-3xl font-bold tracking-tight">MongoDB Features Demo</h1>
          <p className="text-muted-foreground">
            Learn and test MongoDB query features: Filters, Projections, Distinct, and Count operations
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Database className="h-5 w-5 text-gray-500" />
          <span className="text-sm text-gray-600">
            {selectedConnection?.name || 'No connection'}
          </span>
        </div>
      </div>

      {/* Connection and Collection Selection */}
      {connections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Database Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Connection</label>
                <Select
                  value={selectedConnection?._id || ''}
                  onChange={(e) => {
                    const conn = connections.find(c => c._id === e.target.value)
                    setSelectedConnection(conn)
                    loadCollections(e.target.value)
                  }}
                >
                  {connections.map(conn => (
                    <option key={conn._id} value={conn._id}>{conn.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Collection</label>
                <Select
                  value={selectedCollection}
                  onChange={(e) => handleCollectionChange(e.target.value)}
                >
                  {collections.map(col => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))}
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation Tabs */}
      <div className="flex space-x-4 border-b">
        {[
          { id: 'builder', label: 'Query Builder', icon: <Code className="h-4 w-4" /> },
          { id: 'examples', label: 'Examples', icon: <BookOpen className="h-4 w-4" /> },
          { id: 'performance', label: 'Performance', icon: <Zap className="h-4 w-4" /> },
          { id: 'usecases', label: 'Use Cases', icon: <Users className="h-4 w-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            className={`flex items-center space-x-2 px-4 py-2 border-b-2 transition-colors ${
              activeTab === tab.id 
                ? 'border-blue-500 text-blue-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'builder' && selectedCollection && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MongoQueryBuilder
              availableFields={availableFields}
              initialQuery={currentQuery}
              onQueryChange={setCurrentQuery}
              onTest={handleTestQuery}
              onCopy={handleCopyQuery}
              testing={testing}
            />
          </div>
          
          <div className="space-y-4">
            {/* Test Result */}
            {testResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center">
                    <Play className="h-4 w-4 mr-2" />
                    Test Result
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant={testResult.success ? "success" : "destructive"}>
                        {testResult.success ? 'Success' : 'Error'}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {testResult.executionTime}ms
                      </span>
                    </div>

                    {testResult.success ? (
                      <div>
                        <div className="text-sm font-medium mb-2">Result:</div>
                        <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto max-h-40">
                          {JSON.stringify(testResult.data, null, 2)}
                        </pre>
                        {Array.isArray(testResult.data) && (
                          <p className="text-xs text-gray-500 mt-1">
                            Found {testResult.data.length} results
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm text-red-600">
                        {testResult.error}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Field Reference */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Available Fields</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {availableFields.map(field => (
                    <div key={field.name} className="flex items-center justify-between text-sm">
                      <span>{field.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {field.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'examples' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">MongoDB Query Examples</h2>
            <p className="text-gray-600 mb-6">
              Click on any example to load it into the query builder and see how it works.
            </p>
          </div>
          <FeatureExamples onLoadExample={setCurrentQuery} />
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Performance Analysis</h2>
            <p className="text-gray-600 mb-6">
              Understand the performance implications of different MongoDB operations.
            </p>
          </div>
          <PerformanceComparison />
        </div>
      )}

      {activeTab === 'usecases' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Real-World Use Cases</h2>
            <p className="text-gray-600 mb-6">
              See how these MongoDB features are used in real applications.
            </p>
          </div>
          <UseCasesShowcase onLoadUseCase={setCurrentQuery} />
        </div>
      )}
    </div>
  )
}
