import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { Select } from '../ui/Select'
import { Badge } from '../ui/Badge'
import { 
  Plus, 
  Trash2, 
  Eye, 
  Filter,
  Hash,
  Target,
  Settings,
  Play,
  Copy,
  Check
} from 'lucide-react'

// Filter Condition Component
const FilterCondition = ({ condition, onUpdate, onRemove, availableFields }) => {
  const operators = [
    { value: '$eq', label: 'Equals (=)', example: 'status = "active"' },
    { value: '$ne', label: 'Not Equals (≠)', example: 'status ≠ "inactive"' },
    { value: '$gt', label: 'Greater Than (>)', example: 'age > 18' },
    { value: '$gte', label: 'Greater Than or Equal (≥)', example: 'age ≥ 18' },
    { value: '$lt', label: 'Less Than (<)', example: 'price < 100' },
    { value: '$lte', label: 'Less Than or Equal (≤)', example: 'price ≤ 100' },
    { value: '$in', label: 'In Array', example: 'category in ["tech", "science"]' },
    { value: '$nin', label: 'Not In Array', example: 'status not in ["deleted", "archived"]' },
    { value: '$regex', label: 'Regex Match', example: 'name matches /john/i' },
    { value: '$exists', label: 'Field Exists', example: 'email exists' }
  ]

  const fieldTypes = [
    { value: 'string', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'boolean', label: 'Boolean' },
    { value: 'date', label: 'Date' },
    { value: 'array', label: 'Array' }
  ]

  const parseValue = (value, operator, fieldType) => {
    if (operator === '$exists') return value === 'true'
    if (operator === '$in' || operator === '$nin') {
      try {
        return JSON.parse(value)
      } catch {
        return value.split(',').map(v => v.trim())
      }
    }
    if (fieldType === 'number') return Number(value) || 0
    if (fieldType === 'boolean') return value === 'true'
    if (fieldType === 'date') return new Date(value)
    return value
  }

  const getValuePlaceholder = (operator, fieldType) => {
    if (operator === '$exists') return 'true or false'
    if (operator === '$in' || operator === '$nin') return '["value1", "value2"] or value1, value2'
    if (operator === '$regex') return '/pattern/flags or pattern'
    if (fieldType === 'number') return 'Enter number...'
    if (fieldType === 'boolean') return 'true or false'
    if (fieldType === 'date') return 'YYYY-MM-DD or 2024-01-01'
    return 'Enter value...'
  }

  return (
    <Card className="border-l-4 border-l-blue-500">
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Field */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Field</label>
            <Select
              value={condition.field || ''}
              onChange={(e) => onUpdate({ ...condition, field: e.target.value })}
            >
              <option value="">Select field...</option>
              {availableFields.map(field => (
                <option key={field.name} value={field.name}>
                  {field.name} ({field.type})
                </option>
              ))}
            </Select>
          </div>

          {/* Operator */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Operator</label>
            <Select
              value={condition.operator || '$eq'}
              onChange={(e) => onUpdate({ ...condition, operator: e.target.value })}
            >
              {operators.map(op => (
                <option key={op.value} value={op.value} title={op.example}>
                  {op.label}
                </option>
              ))}
            </Select>
          </div>

          {/* Value */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Value</label>
            <Input
              value={condition.value || ''}
              onChange={(e) => onUpdate({ ...condition, value: e.target.value })}
              placeholder={getValuePlaceholder(condition.operator, condition.fieldType)}
            />
          </div>

          {/* Actions */}
          <div className="flex items-end">
            <Button
              variant="outline"
              size="sm"
              onClick={onRemove}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Generated MongoDB Filter Preview */}
        {condition.field && condition.operator && condition.value && (
          <div className="mt-3 p-2 bg-gray-50 rounded text-xs font-mono">
            <span className="text-gray-600">MongoDB:</span> {" "}
            <code>
              {JSON.stringify({
                [condition.field]: condition.operator === '$eq' 
                  ? parseValue(condition.value, condition.operator, condition.fieldType)
                  : { [condition.operator]: parseValue(condition.value, condition.operator, condition.fieldType) }
              })}
            </code>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Field Selection Component
const FieldSelection = ({ fields, selectedFields, onUpdate, availableFields }) => {
  const [includeMode, setIncludeMode] = useState(true) // true = include, false = exclude

  const toggleField = (fieldName) => {
    const newFields = { ...selectedFields }
    if (newFields[fieldName]) {
      delete newFields[fieldName]
    } else {
      newFields[fieldName] = includeMode ? 1 : 0
    }
    onUpdate(newFields)
  }

  const selectAll = () => {
    const newFields = {}
    availableFields.forEach(field => {
      newFields[field.name] = includeMode ? 1 : 0
    })
    onUpdate(newFields)
  }

  const clearAll = () => {
    onUpdate({})
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Field Selection (Projection)</CardTitle>
          <div className="flex items-center space-x-2">
            <Button 
              variant={includeMode ? "default" : "outline"} 
              size="sm"
              onClick={() => setIncludeMode(true)}
            >
              Include Only
            </Button>
            <Button 
              variant={!includeMode ? "default" : "outline"} 
              size="sm"
              onClick={() => setIncludeMode(false)}
            >
              Exclude
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={selectAll}>
              Select All
            </Button>
            <Button variant="outline" size="sm" onClick={clearAll}>
              Clear All
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
            {availableFields.map(field => (
              <label key={field.name} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedFields[field.name] !== undefined}
                  onChange={() => toggleField(field.name)}
                  className="rounded"
                />
                <span className="text-sm">{field.name}</span>
                <Badge variant="outline" className="text-xs">
                  {field.type}
                </Badge>
              </label>
            ))}
          </div>

          {/* Preview */}
          {Object.keys(selectedFields).length > 0 && (
            <div className="mt-3 p-2 bg-gray-50 rounded text-xs font-mono">
              <span className="text-gray-600">Projection:</span> {" "}
              <code>{JSON.stringify(selectedFields)}</code>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Distinct Field Component
const DistinctField = ({ distinctField, onUpdate, availableFields }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Distinct Field</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              Get unique values for field:
            </label>
            <Select
              value={distinctField || ''}
              onChange={(e) => onUpdate(e.target.value)}
            >
              <option value="">Select field for distinct values...</option>
              {availableFields.map(field => (
                <option key={field.name} value={field.name}>
                  {field.name} ({field.type})
                </option>
              ))}
            </Select>
          </div>

          {distinctField && (
            <div className="p-2 bg-blue-50 rounded text-xs">
              <div className="font-medium text-blue-800 mb-1">What this does:</div>
              <div className="text-blue-700">
                Returns only unique values from the <code>{distinctField}</code> field across all documents.
                For example, if you have users in different cities, this will return ["New York", "London", "Tokyo"] instead of full user documents.
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Count Options Component
const CountOptions = ({ countType, onUpdate }) => {
  const countTypes = [
    {
      value: 'none',
      label: 'Return Documents',
      description: 'Return the actual documents (default behavior)',
      icon: <Eye className="h-4 w-4" />
    },
    {
      value: 'exact',
      label: 'Exact Document Count',
      description: 'Count documents precisely (slower but accurate)',
      icon: <Hash className="h-4 w-4 text-blue-600" />
    },
    {
      value: 'estimated',
      label: 'Estimated Count',
      description: 'Fast approximate count (uses collection metadata)',
      icon: <Target className="h-4 w-4 text-green-600" />
    }
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Count Options</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {countTypes.map(type => (
            <label key={type.value} className="flex items-start space-x-3 cursor-pointer p-2 rounded hover:bg-gray-50">
              <input
                type="radio"
                name="countType"
                value={type.value}
                checked={countType === type.value}
                onChange={(e) => onUpdate(e.target.value)}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  {type.icon}
                  <span className="font-medium text-sm">{type.label}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">{type.description}</p>
              </div>
            </label>
          ))}
        </div>

        {/* Performance Comparison */}
        <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
          <div className="text-xs font-medium text-yellow-800 mb-2">Performance Guide:</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <div className="font-medium text-yellow-700">Exact Count</div>
              <div className="text-yellow-600">• Slower execution</div>
              <div className="text-yellow-600">• 100% accurate</div>
              <div className="text-yellow-600">• Use for billing, compliance</div>
            </div>
            <div>
              <div className="font-medium text-yellow-700">Estimated Count</div>
              <div className="text-yellow-600">• Very fast</div>
              <div className="text-yellow-600">• ~95% accurate</div>
              <div className="text-yellow-600">• Use for dashboards, pagination</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Main MongoDB Query Builder Component
export const MongoQueryBuilder = ({ 
  availableFields = [], 
  initialQuery = {}, 
  onQueryChange,
  onTest,
  onCopy,
  testing = false 
}) => {
  const [filterConditions, setFilterConditions] = useState([])
  const [selectedFields, setSelectedFields] = useState({})
  const [distinctField, setDistinctField] = useState('')
  const [countType, setCountType] = useState('none')
  const [copied, setCopied] = useState(false)

  // Initialize from initial query
  useEffect(() => {
    if (initialQuery.filter && Object.keys(initialQuery.filter).length > 0) {
      // Convert MongoDB filter to filter conditions
      const conditions = Object.entries(initialQuery.filter).map(([field, value], index) => ({
        id: Date.now() + index,
        field,
        operator: typeof value === 'object' && value !== null ? Object.keys(value)[0] : '$eq',
        value: typeof value === 'object' && value !== null ? Object.values(value)[0] : value,
        fieldType: 'string'
      }))
      setFilterConditions(conditions)
    }

    if (initialQuery.projection) {
      setSelectedFields(initialQuery.projection)
    }

    if (initialQuery.distinct) {
      setDistinctField(initialQuery.distinct)
    }

    if (initialQuery.count) {
      setCountType('exact')
    } else if (initialQuery.estimatedCount) {
      setCountType('estimated')
    }
  }, [initialQuery])

  // Generate MongoDB query from current state
  const generateQuery = () => {
    const query = {}

    // Build filter
    if (filterConditions.length > 0) {
      const filter = {}
      filterConditions.forEach(condition => {
        if (condition.field && condition.operator && condition.value !== undefined) {
          const value = parseValue(condition.value, condition.operator, condition.fieldType)
          if (condition.operator === '$eq') {
            filter[condition.field] = value
          } else {
            filter[condition.field] = { [condition.operator]: value }
          }
        }
      })
      if (Object.keys(filter).length > 0) {
        query.filter = filter
      }
    }

    // Add projection
    if (Object.keys(selectedFields).length > 0) {
      query.projection = selectedFields
    }

    // Add distinct
    if (distinctField) {
      query.distinct = distinctField
    }

    // Add count options
    if (countType === 'exact') {
      query.count = true
    } else if (countType === 'estimated') {
      query.estimatedCount = true
    }

    return query
  }

  const parseValue = (value, operator, fieldType) => {
    if (operator === '$exists') return value === 'true'
    if (operator === '$in' || operator === '$nin') {
      try {
        return JSON.parse(value)
      } catch {
        return value.split(',').map(v => v.trim())
      }
    }
    if (fieldType === 'number') return Number(value) || 0
    if (fieldType === 'boolean') return value === 'true'
    if (fieldType === 'date') return new Date(value)
    return value
  }

  // Update parent component when query changes
  useEffect(() => {
    const query = generateQuery()
    onQueryChange?.(query)
  }, [filterConditions, selectedFields, distinctField, countType])

  const addFilterCondition = () => {
    setFilterConditions([
      ...filterConditions,
      {
        id: Date.now(),
        field: '',
        operator: '$eq',
        value: '',
        fieldType: 'string'
      }
    ])
  }

  const updateFilterCondition = (id, updatedCondition) => {
    setFilterConditions(filterConditions.map(condition => 
      condition.id === id ? updatedCondition : condition
    ))
  }

  const removeFilterCondition = (id) => {
    setFilterConditions(filterConditions.filter(condition => condition.id !== id))
  }

  const handleCopy = async () => {
    const query = generateQuery()
    const queryString = JSON.stringify(query, null, 2)
    
    try {
      await navigator.clipboard.writeText(queryString)
      setCopied(true)
      onCopy?.(query)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const currentQuery = generateQuery()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">MongoDB Query Builder</h2>
          <p className="text-sm text-gray-600">
            Build complex MongoDB queries visually with filters, projections, and count options
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleCopy} size="sm">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Query'}
          </Button>
          <Button onClick={() => onTest?.(currentQuery)} disabled={testing} size="sm">
            <Play className="h-4 w-4 mr-2" />
            {testing ? 'Testing...' : 'Test Query'}
          </Button>
        </div>
      </div>

      {/* Filter Conditions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filter Conditions
          </h3>
          <Button onClick={addFilterCondition} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Filter
          </Button>
        </div>

        <div className="space-y-3">
          {filterConditions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center text-gray-500">
                <Filter className="mx-auto h-8 w-8 mb-2" />
                <p>No filters added yet</p>
                <p className="text-xs">Click "Add Filter" to start building your query</p>
              </CardContent>
            </Card>
          ) : (
            filterConditions.map((condition) => (
              <FilterCondition
                key={condition.id}
                condition={condition}
                onUpdate={(updated) => updateFilterCondition(condition.id, updated)}
                onRemove={() => removeFilterCondition(condition.id)}
                availableFields={availableFields}
              />
            ))
          )}
        </div>
      </div>

      {/* Grid Layout for other options */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Field Selection */}
        <FieldSelection
          selectedFields={selectedFields}
          onUpdate={setSelectedFields}
          availableFields={availableFields}
        />

        {/* Count Options */}
        <CountOptions
          countType={countType}
          onUpdate={setCountType}
        />

        {/* Distinct Field */}
        <div className="lg:col-span-2">
          <DistinctField
            distinctField={distinctField}
            onUpdate={setDistinctField}
            availableFields={availableFields}
          />
        </div>
      </div>

      {/* Generated Query Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Generated MongoDB Query</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs overflow-auto font-mono">
              {JSON.stringify(currentQuery, null, 2)}
            </pre>

            {/* URL Parameters Preview */}
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="font-medium text-blue-800 mb-2 text-sm">API URL Parameters:</div>
              <div className="text-xs font-mono text-blue-700 break-all">
                {Object.entries(currentQuery).map(([key, value]) => {
                  if (typeof value === 'object') {
                    return `${key}=${encodeURIComponent(JSON.stringify(value))}`
                  }
                  return `${key}=${encodeURIComponent(value)}`
                }).join('&') || 'No parameters'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
