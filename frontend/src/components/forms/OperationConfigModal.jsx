import React, { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import CreateRequestBodyBuilder from './CreateRequestBodyBuilder'
import UpdateOperationBuilder from './UpdateOperationBuilder'
import DeleteOperationBuilder from './DeleteOperationBuilder'
import AdvancedFilterBuilder from './AdvancedFilterBuilder'
import AggregationPipelineBuilder from './AggregationPipelineBuilder'
import DataTransformationBuilder from './DataTransformationBuilder'
import AdvancedJoinBuilder from './AdvancedJoinBuilder'
import { 
  X,
  Filter,
  Eye,
  ArrowUpDown,
  Hash,
  Search,
  Plus,
  Trash2,
  GitBranch,
  Link,
  Database,
  FileJson,
  Upload,
  Save,
  Edit,
  AlertTriangle,
  Play,
  Settings,
  RefreshCw
} from 'lucide-react'

// Lookup Builder Component (Simplified populate)
const LookupBuilder = ({ lookup, onLookupChange, availableCollections, currentCollection }) => {
  const [localField, setLocalField] = useState(lookup.localField || '')
  const [foreignCollection, setForeignCollection] = useState(lookup.from || '')
  const [foreignField, setForeignField] = useState(lookup.foreignField || '_id')
  const [asField, setAsField] = useState(lookup.as || 'related')

  const handleUpdate = () => {
    onLookupChange({
      from: foreignCollection,
      localField,
      foreignField,
      as: asField
    })
  }

  useEffect(() => {
    handleUpdate()
  }, [localField, foreignCollection, foreignField, asField])

  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <Link className="h-4 w-4 mr-2" />
        <label className="text-sm font-medium">Populate/Join Configuration</label>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-800 mb-2">
          <strong>Join {currentCollection}</strong> with another collection to populate related data
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Local Field</label>
          <input
            type="text"
            value={localField}
            onChange={(e) => setLocalField(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="e.g., userId, categoryId"
          />
          <p className="text-xs text-gray-500 mt-1">Field in {currentCollection}</p>
        </div>

        <div>
          <label className="text-sm font-medium">Target Collection</label>
          <select
            value={foreignCollection}
            onChange={(e) => setForeignCollection(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="">Select collection</option>
            {availableCollections.filter(col => col.name !== currentCollection).map(col => (
              <option key={col.name} value={col.name}>{col.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium">Foreign Field</label>
          <input
            type="text"
            value={foreignField}
            onChange={(e) => setForeignField(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="_id"
          />
          <p className="text-xs text-gray-500 mt-1">Field in {foreignCollection}</p>
        </div>

        <div>
          <label className="text-sm font-medium">Result Field Name</label>
          <input
            type="text"
            value={asField}
            onChange={(e) => setAsField(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="related"
          />
          <p className="text-xs text-gray-500 mt-1">Name for joined data</p>
        </div>
      </div>

      <div className="bg-gray-50 border rounded p-3">
        <h4 className="text-sm font-medium mb-2">Example Result:</h4>
        <pre className="text-xs bg-white p-2 rounded border">
{`{
  "_id": "...",
  "${localField}": "...",
  "...": "...",
  "${asField}": {
    "_id": "...",
    "...": "..."
  }
}`}
        </pre>
      </div>
    </div>
  )
}

export const OperationConfigModal = ({ isOpen, operation, onClose, onSave, availableFields = [], availableCollections = [] }) => {
  const [config, setConfig] = useState({
    type: 'find',
    filter: {},
    projection: {},
    sort: {},
    limit: 1000,
    skip: 0,
    distinct: '',
    count: false,
    estimatedCount: false,
    pipeline: [],
    lookup: {},
    requestBodySchema: {},
    sampleRequestBody: {},
    update: { $set: {} },
    operation: 'updateOne',
    options: { upsert: false }
  })

  const [filterConditions, setFilterConditions] = useState([])
  const [projectionFields, setProjectionFields] = useState({})
  const [sortFields, setSortFields] = useState([])

  useEffect(() => {
    if (operation) {
      setConfig({
        type: operation.type || 'find',
        filter: operation.filter || {},
        projection: operation.projection || {},
        sort: operation.sort || {},
        limit: operation.limit || 1000,
        skip: operation.skip || 0,
        distinct: operation.distinct || '',
        count: operation.count || false,
        estimatedCount: operation.estimatedCount || false,
        requestBodySchema: operation.requestBodySchema || {},
        sampleRequestBody: operation.sampleRequestBody || {},
        update: operation.update || { $set: {} },
        operation: operation.operation || 'updateOne',
        options: operation.options || { upsert: false }
      })

      // Convert existing config to UI format
      if (operation.filter && Object.keys(operation.filter).length > 0) {
        const conditions = Object.entries(operation.filter).map(([field, value], index) => ({
          id: index,
          field,
          operator: '$eq',
          value: String(value)
        }))
        setFilterConditions(conditions)
      }

      if (operation.projection && Object.keys(operation.projection).length > 0) {
        setProjectionFields(operation.projection)
      }

      if (operation.sort && Object.keys(operation.sort).length > 0) {
        const sorts = Object.entries(operation.sort).map(([field, direction], index) => ({
          id: index,
          field,
          direction: direction === 1 ? 'asc' : 'desc'
        }))
        setSortFields(sorts)
      }
    }
  }, [operation])

  const operationTypes = [
    { value: 'find', label: 'Find/Read', description: 'Query documents from collection', color: 'bg-blue-100 text-blue-800' },
    { value: 'create', label: 'Create/Insert', description: 'Insert new documents', color: 'bg-green-100 text-green-800' },
    { value: 'update', label: 'Update', description: 'Update existing documents', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'delete', label: 'Delete', description: 'Remove documents', color: 'bg-red-100 text-red-800' },
    { value: 'aggregation', label: 'Aggregation Pipeline', description: 'Advanced operations with $lookup, $group, etc.', color: 'bg-purple-100 text-purple-800' },
    { value: 'lookup', label: 'Populate/Join', description: 'Join data from multiple collections', color: 'bg-indigo-100 text-indigo-800' }
  ]

  const mongoOperators = [
    { value: '$eq', label: 'Equals (=)' },
    { value: '$ne', label: 'Not Equals (≠)' },
    { value: '$gt', label: 'Greater Than (>)' },
    { value: '$gte', label: 'Greater Than Equal (≥)' },
    { value: '$lt', label: 'Less Than (<)' },
    { value: '$lte', label: 'Less Than Equal (≤)' },
    { value: '$regex', label: 'Text Contains' },
    { value: '$in', label: 'In Array' },
    { value: '$exists', label: 'Field Exists' }
  ]

  // Filter Management
  const addFilterCondition = () => {
    if (availableFields.length === 0) return
    const newCondition = {
      id: Date.now(),
      field: availableFields[0].name,
      operator: '$eq',
      value: ''
    }
    setFilterConditions([...filterConditions, newCondition])
  }

  const updateFilterCondition = (id, field, value) => {
    setFilterConditions(conditions =>
      conditions.map(condition =>
        condition.id === id ? { ...condition, [field]: value } : condition
      )
    )
  }

  const removeFilterCondition = (id) => {
    setFilterConditions(conditions => conditions.filter(c => c.id !== id))
  }

  // Projection Management
  const toggleField = (fieldName, include) => {
    setProjectionFields(prev => {
      const newProjection = { ...prev }
      if (include === null) {
        delete newProjection[fieldName]
      } else {
        newProjection[fieldName] = include ? 1 : 0
      }
      return newProjection
    })
  }

  const setAllFields = () => {
    setProjectionFields({})
  }

  const setEssentialFields = () => {
    const essential = availableFields.slice(0, 3).reduce((acc, field) => {
      acc[field.name] = 1
      return acc
    }, { _id: 0 })
    setProjectionFields(essential)
  }

  // Sort Management
  const addSortField = () => {
    if (availableFields.length === 0) return
    const newSort = {
      id: Date.now(),
      field: availableFields[0].name,
      direction: 'asc'
    }
    setSortFields([...sortFields, newSort])
  }

  const updateSortField = (id, field, value) => {
    setSortFields(sorts =>
      sorts.map(sort =>
        sort.id === id ? { ...sort, [field]: value } : sort
      )
    )
  }

  const removeSortField = (id) => {
    setSortFields(sorts => sorts.filter(s => s.id !== id))
  }

  const handleSave = () => {
    // Build filter from conditions
    const filter = filterConditions.reduce((acc, condition) => {
      if (condition.field && condition.value) {
        let value = condition.value
        
        // Convert value based on operator
        if (condition.operator === '$exists') {
          value = condition.value === 'true'
        } else if (condition.operator === '$in') {
          value = condition.value.split(',').map(v => v.trim())
        } else if (['$gt', '$gte', '$lt', '$lte'].includes(condition.operator)) {
          const numValue = Number(condition.value)
          if (!isNaN(numValue)) {
            value = numValue
          }
        }

        if (condition.operator === '$eq') {
          acc[condition.field] = value
        } else {
          acc[condition.field] = { [condition.operator]: value }
        }
      }
      return acc
    }, {})

    // Build sort from fields
    const sort = sortFields.reduce((acc, sortField) => {
      if (sortField.field) {
        acc[sortField.field] = sortField.direction === 'asc' ? 1 : -1
      }
      return acc
    }, {})

    const updatedOperation = {
      ...operation,
      type: config.type,
      filter,
      projection: projectionFields,
      sort,
      limit: config.limit,
      skip: config.skip,
      distinct: config.distinct,
      count: config.count,
      estimatedCount: config.estimatedCount,
      pipeline: config.pipeline,
      lookup: config.lookup,
      requestBodySchema: config.requestBodySchema,
      sampleRequestBody: config.sampleRequestBody,
      update: config.update,
      operation: config.operation,
      options: config.options
    }

    onSave(updatedOperation)
    onClose()
  }

  const generateQueryPreview = () => {
    try {
      const queryParams = new URLSearchParams()
      
      // Build filter from current conditions
      const filter = filterConditions.reduce((acc, condition) => {
        if (condition.field && condition.value) {
          let value = condition.value
          if (condition.operator === '$exists') {
            value = condition.value === 'true'
          } else if (condition.operator === '$in') {
            value = condition.value.split(',').map(v => v.trim())
          }
          
          if (condition.operator === '$eq') {
            acc[condition.field] = value
          } else {
            acc[condition.field] = { [condition.operator]: value }
          }
        }
        return acc
      }, {})

      if (Object.keys(filter).length > 0) {
        queryParams.append('filter', JSON.stringify(filter))
      }
      if (Object.keys(projectionFields).length > 0) {
        queryParams.append('projection', JSON.stringify(projectionFields))
      }
      
      const sort = sortFields.reduce((acc, sortField) => {
        if (sortField.field) {
          acc[sortField.field] = sortField.direction === 'asc' ? 1 : -1
        }
        return acc
      }, {})
      
      if (Object.keys(sort).length > 0) {
        queryParams.append('sort', JSON.stringify(sort))
      }
      if (config.limit !== 1000) {
        queryParams.append('limit', config.limit.toString())
      }
      if (config.skip > 0) {
        queryParams.append('skip', config.skip.toString())
      }
      if (config.distinct) {
        queryParams.append('distinct', config.distinct)
      }
      if (config.count) {
        queryParams.append('count', 'true')
      }
      if (config.estimatedCount) {
        queryParams.append('estimatedCount', 'true')
      }

      return `/api/runtime/${operation?.collection}${queryParams.toString() ? '?' + queryParams.toString() : ''}`
    } catch {
      return 'Invalid configuration'
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-5xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Configure API Operation</h2>
            <p className="text-sm text-gray-500 mt-1">
              Collection: <code className="bg-gray-100 px-1 rounded">{operation?.collection}</code>
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Operation Type */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Operation Type</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {operationTypes.map((type) => (
                <button
                  key={type.value}
                  className={`p-4 text-left border rounded-lg transition-colors ${
                    config.type === type.value 
                      ? type.color + ' border-current' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setConfig({ ...config, type: type.value })}
                >
                  <div className="font-medium">{type.label}</div>
                  <div className="text-xs text-gray-600 mt-1">{type.description}</div>
                </button>
              ))}
            </div>
          </div>

          {config.type === 'find' && (
            <>
              {/* Advanced Filter Builder */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <Filter className="h-4 w-4 mr-2" />
                      Advanced Filter Builder
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Build complex filters with MongoDB operators, logical conditions, and advanced queries
                    </p>
                  </div>
                </div>
                
                <AdvancedFilterBuilder
                  value={config.filter || {}}
                  onChange={(filter) => setConfig({ ...config, filter })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Data Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Data Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data after query execution (field mapping, type conversion, conditional inclusion)
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.postQueryTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, postQueryTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Response Formatting */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center">
                    <Settings className="h-4 w-4 mr-2" />
                    Response Formatting
                  </label>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium">Response Format:</label>
                    <select
                      value={config.responseFormat || 'pretty'}
                      onChange={(e) => setConfig({ ...config, responseFormat: e.target.value })}
                      className="w-full p-2 border rounded mt-1 text-sm"
                    >
                      <option value="pretty">Pretty (with _id)</option>
                      <option value="compact">Compact (id instead of _id)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-xs font-medium">Custom Headers:</label>
                    <input
                      type="text"
                      value={JSON.stringify(config.customHeaders || {})}
                      onChange={(e) => {
                        try {
                          const parsed = JSON.parse(e.target.value);
                          setConfig({ ...config, customHeaders: parsed });
                        } catch {}
                      }}
                      placeholder='{"X-Custom": "value"}'
                      className="w-full p-2 border rounded mt-1 text-sm font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Visual Field Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center">
                    <Eye className="h-4 w-4 mr-2" />
                    Field Selection (Projection)
                  </label>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={setAllFields}>
                      All Fields
                    </Button>
                    <Button size="sm" variant="outline" onClick={setEssentialFields}>
                      Essential Only
                    </Button>
                  </div>
                </div>

                {availableFields.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded p-3">
                    {availableFields.map(field => {
                      const isIncluded = projectionFields[field.name] === 1
                      const isExcluded = projectionFields[field.name] === 0
                      const isDefault = projectionFields[field.name] === undefined
                      
                      return (
                        <div key={field.name} className="flex items-center justify-between text-sm">
                          <span className="flex items-center">
                            <div className={`w-2 h-2 rounded-full mr-2 ${
                              field.type === 'string' ? 'bg-green-500' :
                              field.type === 'number' ? 'bg-blue-500' :
                              field.type === 'boolean' ? 'bg-purple-500' :
                              field.type === 'date' ? 'bg-orange-500' :
                              'bg-gray-500'
                            }`} />
                            {field.name}
                          </span>
                          <div className="flex space-x-1">
                            <button
                              className={`px-2 py-1 text-xs rounded ${
                                isDefault ? 'bg-gray-200 text-gray-700' : 'bg-gray-100 text-gray-500'
                              }`}
                              onClick={() => toggleField(field.name, null)}
                            >
                              Auto
                            </button>
                            <button
                              className={`px-2 py-1 text-xs rounded ${
                                isIncluded ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                              }`}
                              onClick={() => toggleField(field.name, true)}
                            >
                              ✓
                            </button>
                            <button
                              className={`px-2 py-1 text-xs rounded ${
                                isExcluded ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-600'
                              }`}
                              onClick={() => toggleField(field.name, false)}
                            >
                              ✗
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500 border rounded-lg">
                    No fields available
                  </div>
                )}
              </div>

              {/* Visual Sort Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center">
                    <ArrowUpDown className="h-4 w-4 mr-2" />
                    Sort Order
                  </label>
                  <Button size="sm" onClick={addSortField} disabled={availableFields.length === 0}>
                    <Plus className="h-3 w-3 mr-1" />
                    Add Sort
                  </Button>
                </div>

                {sortFields.length === 0 ? (
                  <div className="text-center py-4 text-gray-500 border rounded-lg bg-gray-50">
                    No sorting - natural order
                  </div>
                ) : (
                  <div className="space-y-2">
                    {sortFields.map((sortField) => (
                      <div key={sortField.id} className="flex items-center space-x-2 p-3 border rounded-lg bg-gray-50">
                        <select
                          value={sortField.field}
                          onChange={(e) => updateSortField(sortField.id, 'field', e.target.value)}
                          className="flex-1 p-2 border rounded text-sm"
                        >
                          {availableFields.map(field => (
                            <option key={field.name} value={field.name}>
                              {field.name} ({field.type})
                            </option>
                          ))}
                        </select>

                        <select
                          value={sortField.direction}
                          onChange={(e) => updateSortField(sortField.id, 'direction', e.target.value)}
                          className="p-2 border rounded text-sm"
                        >
                          <option value="asc">Ascending (A→Z, 1→9)</option>
                          <option value="desc">Descending (Z→A, 9→1)</option>
                        </select>

                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => removeSortField(sortField.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pagination */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Limit (max: 1000)</label>
                  <Input
                    type="number"
                    value={config.limit}
                    onChange={(e) => setConfig({ ...config, limit: Math.min(parseInt(e.target.value) || 1000, 1000) })}
                    min="1"
                    max="1000"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Skip</label>
                  <Input
                    type="number"
                    value={config.skip}
                    onChange={(e) => setConfig({ ...config, skip: Math.max(parseInt(e.target.value) || 0, 0) })}
                    min="0"
                  />
                </div>
              </div>

              {/* Advanced Options */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="font-medium text-sm">Advanced Query Options</h4>
                
                {/* Distinct Field */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center">
                    <Search className="h-4 w-4 mr-2" />
                    Distinct Field
                  </label>
                  <select
                    value={config.distinct}
                    onChange={(e) => setConfig({ ...config, distinct: e.target.value })}
                    className="w-full p-2 border rounded-lg text-sm"
                  >
                    <option value="">No distinct field</option>
                    {availableFields.map(field => (
                      <option key={field.name} value={field.name}>
                        {field.name} ({field.type})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">
                    Get unique values for a specific field instead of documents.
                  </p>
                </div>

                {/* Count Options */}
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="count"
                      checked={config.count}
                      onChange={(e) => setConfig({ ...config, count: e.target.checked, estimatedCount: false })}
                      className="rounded"
                    />
                    <label htmlFor="count" className="text-sm font-medium flex items-center">
                      <Hash className="h-4 w-4 mr-2" />
                      Exact Document Count
                    </label>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="estimatedCount"
                      checked={config.estimatedCount}
                      onChange={(e) => setConfig({ ...config, estimatedCount: e.target.checked, count: false })}
                      className="rounded"
                    />
                    <label htmlFor="estimatedCount" className="text-sm font-medium flex items-center">
                      <Hash className="h-4 w-4 mr-2" />
                      Estimated Count (Faster)
                    </label>
                  </div>
                </div>
                
                <p className="text-xs text-gray-500">
                  Count options return numbers instead of documents. Estimated count is faster for large collections.
                </p>
              </div>
            </>
          )}

          {config.type === 'aggregation' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium flex items-center">
                    <GitBranch className="h-4 w-4 mr-2" />
                    Aggregation Pipeline Builder
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Build complex aggregation pipelines with visual stage builder
                  </p>
                </div>
              </div>
              
              <AggregationPipelineBuilder 
                pipeline={config.pipeline || []}
                onPipelineChange={(pipeline) => setConfig({ ...config, pipeline })}
                availableCollections={availableCollections || []}
                availableFields={availableFields || []}
              />

              {/* Pre-Aggregation Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Pre-Aggregation Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data before aggregation pipeline execution
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.preAggregationTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, preAggregationTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Post-Aggregation Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Post-Aggregation Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data after aggregation pipeline execution
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.postAggregationTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, postAggregationTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>
            </div>
          )}

          {config.type === 'lookup' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium flex items-center">
                    <Link className="h-4 w-4 mr-2" />
                    Lookup Operation Configuration
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Configure collection joins and data enrichment
                  </p>
                </div>
              </div>
              
              <LookupBuilder
                lookup={config.lookup || {}}
                onLookupChange={(lookup) => setConfig({ ...config, lookup })}
                availableCollections={availableCollections || []}
                currentCollection={operation?.collection}
              />

              {/* Advanced Join Configuration */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <Link className="h-4 w-4 mr-2" />
                      Advanced Join Configuration
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Configure complex joins with conditions and post-processing
                    </p>
                  </div>
                </div>
                
                <AdvancedJoinBuilder
                  value={config.lookup || []}
                  onChange={(lookup) => setConfig({ ...config, lookup })}
                  availableCollections={availableCollections}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Pre-Join Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Pre-Join Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data before join operations
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.preJoinTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, preJoinTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Post-Join Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Post-Join Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data after join operations
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.postJoinTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, postJoinTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>
            </div>
          )}

          {config.type === 'create' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium flex items-center">
                    <FileJson className="h-4 w-4 mr-2" />
                    Request Body Configuration
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Define the structure and validation rules for the request body
                  </p>
                </div>
              </div>
              
              <CreateRequestBodyBuilder
                initialSchema={config.requestBodySchema}
                onSchemaChange={(schema) => setConfig({ ...config, requestBodySchema: schema })}
                availableFields={availableFields}
                availableCollections={availableCollections}
                onResponseJoinChange={(updater) => setConfig(prev => ({ ...prev, responseLookup: typeof updater === 'function' ? updater(prev?.responseLookup) : updater }))}
                onResponsePipelineChange={(pipeline) => setConfig(prev => ({ ...prev, responsePipeline: pipeline }))}
              />

              {/* Pre-Insert Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Pre-Insert Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data before inserting into the database
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.preInsertTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, preInsertTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Advanced Join Configuration */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <Link className="h-4 w-4 mr-2" />
                      Advanced Join Configuration
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Configure complex joins and post-insert data enrichment
                    </p>
                  </div>
                </div>
                
                <AdvancedJoinBuilder
                  value={config.responseLookup || []}
                  onChange={(lookup) => setConfig({ ...config, responseLookup: lookup })}
                  availableCollections={availableCollections}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Post-Join Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Post-Join Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data after joins and aggregation
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.postJoinTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, postJoinTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>
            </div>
          )}
          
          {config.type === 'update' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium flex items-center">
                    <Edit className="h-4 w-4 mr-2" />
                    Update Operation Configuration
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Configure how documents should be updated
                  </p>
                </div>
              </div>
              
              <UpdateOperationBuilder
                initialConfig={{
                  filter: config.filter,
                  update: config.update,
                  operation: config.operation,
                  options: config.options
                }}
                onConfigChange={(updateConfig) => {
                  setConfig({
                    ...config,
                    filter: updateConfig.filter,
                    update: updateConfig.update,
                    operation: updateConfig.operation,
                    options: updateConfig.options
                  });
                }}
                availableFields={availableFields}
              />

              {/* Advanced Filter Builder for Updates */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <Filter className="h-4 w-4 mr-2" />
                      Advanced Filter Builder
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Build complex filters to target specific documents for update
                    </p>
                  </div>
                </div>
                
                <AdvancedFilterBuilder
                  value={config.filter || {}}
                  onChange={(filter) => setConfig({ ...config, filter })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>

              {/* Pre-Update Transformations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Pre-Update Transformations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Transform data before applying updates
                    </p>
                  </div>
                </div>
                
                <DataTransformationBuilder
                  value={config.preUpdateTransformations || []}
                  onChange={(transformations) => setConfig({ ...config, preUpdateTransformations: transformations })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>
            </div>
          )}
          
          {config.type === 'delete' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
                    Delete Operation Configuration
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Configure how documents should be deleted
                  </p>
                </div>
              </div>
              
              <DeleteOperationBuilder
                initialConfig={{
                  filter: config.filter,
                  operation: config.operation,
                  options: config.options
                }}
                onConfigChange={(deleteConfig) => {
                  setConfig({
                    ...config,
                    filter: deleteConfig.filter,
                    operation: deleteConfig.operation,
                    options: deleteConfig.options
                  });
                }}
                availableFields={availableFields}
              />

              {/* Advanced Filter Builder for Deletes */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium flex items-center">
                      <Filter className="h-4 w-4 mr-2" />
                      Advanced Filter Builder
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Build complex filters to target specific documents for deletion
                    </p>
                  </div>
                </div>
                
                <AdvancedFilterBuilder
                  value={config.filter || {}}
                  onChange={(filter) => setConfig({ ...config, filter })}
                  availableFields={availableFields}
                  className="border rounded-lg"
                />
              </div>
            </div>
          )}

          
        </div>

        <div className="flex justify-end space-x-2 p-6 border-t bg-gray-50">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Configuration
          </Button>
        </div>
      </div>
    </div>
  )
}