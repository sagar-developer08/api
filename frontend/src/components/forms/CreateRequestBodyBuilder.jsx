import React, { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { 
  Plus,
  Trash2,
  FileJson,
  Code,
  Save,
  CopyCheck
} from 'lucide-react'

/**
 * Component for building request body schemas for CREATE operations
 */
export const CreateRequestBodyBuilder = ({ initialSchema = {}, onSchemaChange, availableFields = [], onResponseJoinChange, onResponsePipelineChange, availableCollections = [] }) => {
  const [bodySchema, setBodySchema] = useState(initialSchema)
  const [mode, setMode] = useState('visual') // visual or json
  const [jsonError, setJsonError] = useState(null)
  const [jsonValue, setJsonValue] = useState(JSON.stringify(initialSchema, null, 2))
  const [fields, setFields] = useState([])
  const [validationRules, setValidationRules] = useState({})
  
  /**
   * Memoize the onSchemaChange callback to prevent infinite loops.
   * This is critical because:
   * 1. The component was previously calling onSchemaChange inside useEffect
   * 2. onSchemaChange is a prop that could change on each render
   * 3. This created a circular dependency where:
   *    - useEffect runs -> calls onSchemaChange -> parent component re-renders
   *    - parent passes new onSchemaChange function -> this component re-renders
   *    - useEffect runs again -> infinite loop
   * 
   * By memoizing the callback, we break this cycle and only update when
   * the actual onSchemaChange function reference changes.
   */
  const memoizedOnSchemaChange = React.useCallback((schema) => {
    onSchemaChange(schema);
  }, [onSchemaChange]);

  // Initialize fields from schema
  useEffect(() => {
    // Only initialize if we have properties and fields is empty
    // This prevents overwriting user-added fields when the component re-renders
    if (initialSchema && initialSchema.properties && fields.length === 0) {
      console.log("Initializing fields from schema:", initialSchema.properties);
      const schemaFields = Object.entries(initialSchema.properties).map(([name, config]) => {
        return {
          id: Date.now() + Math.random(),
          name,
          type: config.type || 'string',
          required: (initialSchema.required || []).includes(name),
          default: config.default,
          description: config.description || '',
          enum: config.enum || [],
          format: config.format || '',
          pattern: config.pattern || '',
          minimum: config.minimum,
          maximum: config.maximum,
          minLength: config.minLength,
          maxLength: config.maxLength
        }
      })
      setFields(schemaFields)

      // Extract validation rules
      const rules = {}
      Object.entries(initialSchema.properties || {}).forEach(([name, config]) => {
        rules[name] = {
          pattern: config.pattern,
          minimum: config.minimum,
          maximum: config.maximum,
          minLength: config.minLength,
          maxLength: config.maxLength,
          enum: config.enum
        }
      })
      setValidationRules(rules)
    }
    // If no fields initialized yet but availableFields are provided, create schema from them
    else if (fields.length === 0 && availableFields && availableFields.length > 0) {
      const schemaFields = availableFields.map(field => ({
        id: Date.now() + Math.random(),
        name: field.name,
        type: field.type || 'string',
        required: false,
        default: '',
        description: '',
      }));
      setFields(schemaFields);
    }
  }, [initialSchema, fields.length, availableFields])

  // Update JSON when fields change
  useEffect(() => {
    const properties = {}
    const required = []

    fields.forEach(field => {
      // Skip fields with empty names to avoid schema issues
      if (!field.name) return;
      
      const fieldSchema = {
        type: field.type
      }

      if (field.description) fieldSchema.description = field.description
      if (field.default !== undefined && field.default !== '') fieldSchema.default = formatValue(field.default, field.type)
      if (field.enum && field.enum.length > 0) fieldSchema.enum = field.enum.map(v => formatValue(v, field.type))
      if (field.format) fieldSchema.format = field.format
      if (field.pattern) fieldSchema.pattern = field.pattern
      
      // Number validations
      if (field.type === 'number' || field.type === 'integer') {
        if (field.minimum !== undefined && field.minimum !== '') fieldSchema.minimum = Number(field.minimum)
        if (field.maximum !== undefined && field.maximum !== '') fieldSchema.maximum = Number(field.maximum)
      }
      
      // String validations
      if (field.type === 'string') {
        if (field.minLength !== undefined && field.minLength !== '') fieldSchema.minLength = Number(field.minLength)
        if (field.maxLength !== undefined && field.maxLength !== '') fieldSchema.maxLength = Number(field.maxLength)
      }

      properties[field.name] = fieldSchema
      
      if (field.required) {
        required.push(field.name)
      }
    })

    const schema = {
      type: 'object',
      properties
    }

    if (required.length > 0) {
      schema.required = required
    }

    /**
     * Prevent infinite update loop by:
     * 1. Checking if schema has actually changed before updating state
     * 2. Using deep comparison via JSON.stringify since schema is a complex object
     * 3. Only calling state updates and parent callbacks when necessary
     */
    const schemaString = JSON.stringify(schema);
    const currentSchemaString = JSON.stringify(bodySchema);
    
    if (schemaString !== currentSchemaString) {
      setBodySchema(schema)
      setJsonValue(JSON.stringify(schema, null, 2))
      memoizedOnSchemaChange(schema)
    }
  }, [fields, bodySchema, memoizedOnSchemaChange])

  // Format value based on type
  const formatValue = (value, type) => {
    if (value === undefined || value === null || value === '') return undefined
    
    switch (type) {
      case 'number':
      case 'integer':
        return Number(value)
      case 'boolean':
        return value === 'true' || value === true
      case 'array':
        try {
          return Array.isArray(value) ? value : JSON.parse(value)
        } catch {
          return []
        }
      case 'object':
        try {
          return typeof value === 'object' ? value : JSON.parse(value)
        } catch {
          return {}
        }
      default:
        return String(value)
    }
  }

  // Add a new field
  const addField = () => {
    // If we have available fields, suggest one that's not already in the schema
    let name = '';
    let type = 'string';
    if (availableFields && availableFields.length > 0) {
      // Find first field not already in the schema
      const existingNames = fields.map(f => f.name);
      const unusedField = availableFields.find(f => !existingNames.includes(f.name));
      if (unusedField) {
        name = unusedField.name;
        type = unusedField.type || 'string';
      }
    }
    
    const newField = {
      id: Date.now(),
      name,
      type,
      required: false,
      default: '',
      description: '',
      enum: [],
      format: '',
      pattern: '',
      minimum: '',
      maximum: '',
      minLength: '',
      maxLength: ''
    }
    setFields([...fields, newField])
    
    // Scroll to the bottom to show the new field
    setTimeout(() => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth'
      });
    }, 100);
  }

  // Update a field
  const updateField = (id, key, value) => {
    setFields(fields.map(field => 
      field.id === id ? { ...field, [key]: value } : field
    ))
  }

  // Remove a field
  const removeField = (id) => {
    setFields(fields.filter(field => field.id !== id))
  }

  // Add enum value
  const addEnumValue = (fieldId) => {
    const field = fields.find(f => f.id === fieldId)
    if (!field) return
    
    const updatedEnum = [...(field.enum || []), '']
    updateField(fieldId, 'enum', updatedEnum)
  }

  // Update enum value
  const updateEnumValue = (fieldId, index, value) => {
    const field = fields.find(f => f.id === fieldId)
    if (!field) return
    
    const updatedEnum = [...field.enum]
    updatedEnum[index] = formatValue(value, field.type)
    updateField(fieldId, 'enum', updatedEnum)
  }

  // Remove enum value
  const removeEnumValue = (fieldId, index) => {
    const field = fields.find(f => f.id === fieldId)
    if (!field) return
    
    const updatedEnum = [...field.enum]
    updatedEnum.splice(index, 1)
    updateField(fieldId, 'enum', updatedEnum)
  }

  // Handle JSON mode changes
  const handleJsonChange = (value) => {
    setJsonValue(value)
    try {
      const parsed = JSON.parse(value)
      setJsonError(null)
      setBodySchema(parsed)
      memoizedOnSchemaChange(parsed)
    } catch (err) {
      setJsonError(err.message)
    }
  }

  // Generate example document based on schema
  const generateExample = () => {
    const example = {}
    
    fields.forEach(field => {
      if (field.default !== undefined && field.default !== '') {
        example[field.name] = formatValue(field.default, field.type)
      } else {
        switch (field.type) {
          case 'string':
            if (field.enum && field.enum.length > 0) {
              example[field.name] = field.enum[0]
            } else if (field.format === 'email') {
              example[field.name] = 'user@example.com'
            } else if (field.format === 'date-time') {
              example[field.name] = new Date().toISOString()
            } else if (field.format === 'date') {
              example[field.name] = new Date().toISOString().split('T')[0]
            } else {
              example[field.name] = `Example ${field.name}`
            }
            break
          case 'number':
            example[field.name] = 0
            break
          case 'integer':
            example[field.name] = 0
            break
          case 'boolean':
            example[field.name] = false
            break
          case 'array':
            example[field.name] = []
            break
          case 'object':
            example[field.name] = {}
            break
          default:
            example[field.name] = null
        }
      }
    })
    
    return example
  }

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <div className="flex items-center space-x-2">
        <Button
          type="button"
          variant={mode === 'visual' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('visual')}
        >
          <CopyCheck className="h-4 w-4 mr-2" />
          Visual Editor
        </Button>
        <Button
          type="button"
          variant={mode === 'json' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('json')}
        >
          <Code className="h-4 w-4 mr-2" />
          JSON Schema
        </Button>
      </div>

      {mode === 'visual' ? (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium">Request Body Fields</h3>
              <p className="text-xs text-gray-500">Define the fields for the request body</p>
              {fields.length > 0 && (
                <p className="text-xs text-blue-600 mt-1">{fields.length} field(s) defined</p>
              )}
            </div>
            <Button size="sm" onClick={addField}>
              <Plus className="h-3 w-3 mr-1" />
              Add Field
            </Button>
          </div>

          {fields.length === 0 ? (
            <div className="text-center py-8 border rounded-lg bg-gray-50">
              <p className="text-gray-500">No fields defined yet. Add fields to define the request body structure.</p>
              <Button className="mt-4" size="sm" onClick={addField}>
                <Plus className="h-3 w-3 mr-1" />
                Add First Field
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {fields.map((field) => (
                <div key={field.id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        field.type === 'string' ? 'bg-green-500' :
                        field.type === 'number' || field.type === 'integer' ? 'bg-blue-500' :
                        field.type === 'boolean' ? 'bg-purple-500' :
                        field.type === 'array' ? 'bg-orange-500' :
                        field.type === 'object' ? 'bg-red-500' :
                        'bg-gray-500'
                      }`} />
                      <span className="font-medium text-sm">{field.name || 'New Field'}</span>
                      {field.required && (
                        <span className="ml-2 text-xs bg-red-100 text-red-800 px-1 rounded">Required</span>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeField(field.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-medium">Field Name</label>
                      <Input
                        value={field.name}
                        onChange={(e) => updateField(field.id, 'name', e.target.value)}
                        placeholder="e.g., firstName"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">Data Type</label>
                      <select
                        value={field.type}
                        onChange={(e) => updateField(field.id, 'type', e.target.value)}
                        className="w-full p-2 border rounded mt-1 text-sm"
                      >
                        <option value="string">String</option>
                        <option value="number">Number</option>
                        <option value="integer">Integer</option>
                        <option value="boolean">Boolean</option>
                        <option value="array">Array</option>
                        <option value="object">Object</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-medium">Default Value</label>
                      {field.type === 'boolean' ? (
                        <select
                          value={field.default}
                          onChange={(e) => updateField(field.id, 'default', e.target.value)}
                          className="w-full p-2 border rounded mt-1 text-sm"
                        >
                          <option value="">No default</option>
                          <option value="true">True</option>
                          <option value="false">False</option>
                        </select>
                      ) : (
                        <Input
                          value={field.default || ''}
                          onChange={(e) => updateField(field.id, 'default', e.target.value)}
                          placeholder="Default value"
                          className="mt-1"
                        />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center mt-4">
                        <input
                          type="checkbox"
                          id={`required-${field.id}`}
                          checked={field.required}
                          onChange={(e) => updateField(field.id, 'required', e.target.checked)}
                          className="mr-2"
                        />
                        <label htmlFor={`required-${field.id}`} className="text-sm">Required Field</label>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs font-medium">Description</label>
                    <Input
                      value={field.description || ''}
                      onChange={(e) => updateField(field.id, 'description', e.target.value)}
                      placeholder="Field description"
                      className="mt-1"
                    />
                  </div>

                  {/* Type-specific validations */}
                  {field.type === 'string' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-medium">Format</label>
                          <select
                            value={field.format || ''}
                            onChange={(e) => updateField(field.id, 'format', e.target.value)}
                            className="w-full p-2 border rounded mt-1 text-sm"
                          >
                            <option value="">None</option>
                            <option value="email">Email</option>
                            <option value="date">Date</option>
                            <option value="date-time">Date-Time</option>
                            <option value="uri">URI</option>
                            <option value="hostname">Hostname</option>
                            <option value="ipv4">IPv4</option>
                            <option value="ipv6">IPv6</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-medium">Pattern (Regex)</label>
                          <Input
                            value={field.pattern || ''}
                            onChange={(e) => updateField(field.id, 'pattern', e.target.value)}
                            placeholder="e.g., ^[a-z0-9]+$"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-medium">Min Length</label>
                          <Input
                            type="number"
                            value={field.minLength || ''}
                            onChange={(e) => updateField(field.id, 'minLength', e.target.value)}
                            placeholder="Minimum length"
                            className="mt-1"
                            min="0"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium">Max Length</label>
                          <Input
                            type="number"
                            value={field.maxLength || ''}
                            onChange={(e) => updateField(field.id, 'maxLength', e.target.value)}
                            placeholder="Maximum length"
                            className="mt-1"
                            min="0"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {(field.type === 'number' || field.type === 'integer') && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium">Minimum Value</label>
                        <Input
                          type="number"
                          value={field.minimum || ''}
                          onChange={(e) => updateField(field.id, 'minimum', e.target.value)}
                          placeholder="Minimum value"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium">Maximum Value</label>
                        <Input
                          type="number"
                          value={field.maximum || ''}
                          onChange={(e) => updateField(field.id, 'maximum', e.target.value)}
                          placeholder="Maximum value"
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}

                  {/* Enum Values */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium">Allowed Values (Enum)</label>
                      <Button size="sm" variant="outline" onClick={() => addEnumValue(field.id)}>
                        <Plus className="h-3 w-3 mr-1" />
                        Add Value
                      </Button>
                    </div>
                    
                    {field.enum && field.enum.length > 0 ? (
                      <div className="space-y-2 mt-2">
                        {field.enum.map((value, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <Input
                              value={value}
                              onChange={(e) => updateEnumValue(field.id, index, e.target.value)}
                              placeholder={`Value ${index + 1}`}
                              className="flex-1"
                            />
                            <Button variant="ghost" size="sm" onClick={() => removeEnumValue(field.id, index)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 mt-1">No restrictions - any value allowed</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Example Document */}
          {fields.length > 0 && (
            <div className="border rounded-lg p-4 bg-blue-50">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-blue-800">Example Request Body</h3>
                <Button size="sm" variant="outline" onClick={addField}>
                  <Plus className="h-3 w-3 mr-1" />
                  Add Another Field
                </Button>
              </div>
              <pre className="bg-white p-3 rounded border text-xs overflow-auto max-h-60">
                {JSON.stringify(generateExample(), null, 2)}
              </pre>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium">JSON Schema</label>
            <p className="text-xs text-gray-500 mb-2">Edit the JSON Schema directly</p>
            <Textarea
              value={jsonValue}
              onChange={(e) => handleJsonChange(e.target.value)}
              className="font-mono h-80"
            />
            {jsonError && (
              <p className="text-red-500 text-xs mt-1">{jsonError}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button 
              size="sm" 
              onClick={() => setJsonValue(JSON.stringify(bodySchema, null, 2))}
              disabled={!jsonError}
            >
              <Save className="h-3 w-3 mr-1" />
              Reset
            </Button>
          </div>
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-yellow-800">Request Body Configuration</h3>
        <p className="text-xs text-yellow-700 mt-1">
          This schema defines the structure of the request body for CREATE operations. 
          The API will validate incoming requests against this schema.
        </p>
      </div>

      {/* Post-insert response options */}
      <div className="border rounded-lg p-4 bg-gray-50">
        <h3 className="text-sm font-medium mb-2">Post-insert Response</h3>
        <p className="text-xs text-gray-600 mb-3">Optionally join or aggregate the newly inserted document(s) before returning the response. This will automatically populate related data after insert.</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium">Join: From Collection</label>
            <select
              className="w-full p-2 border rounded mt-1 text-sm"
              onChange={(e) => onResponseJoinChange?.(prev => ({ ...(prev||{}), from: e.target.value }))}
            >
              <option value="">Select collection to join</option>
              {availableCollections.map(col => (
                <option key={col.name} value={col.name}>{col.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium">Hide Fields in Response</label>
            <select
              className="w-full p-2 border rounded mt-1 text-sm"
              onChange={(e) => {
                const field = e.target.value;
                if (field) {
                  onResponsePipelineChange?.(prev => {
                    const pipeline = Array.isArray(prev) ? [...prev] : [];
                    // Add a $project stage to exclude the field if it doesn't exist yet
                    const projectStage = pipeline.find(stage => stage.$project);
                    if (projectStage) {
                      projectStage.$project[field] = 0;
                    } else {
                      pipeline.push({ $project: { [field]: 0 } });
                    }
                    return pipeline;
                  });
                }
              }}
            >
              <option value="">Select field to hide</option>
              {availableFields.map(field => (
                <option key={field.name} value={field.name}>{field.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label className="text-xs font-medium">Local Field (in this collection)</label>
            <select
              className="w-full p-2 border rounded mt-1 text-sm"
              onChange={(e) => onResponseJoinChange?.(prev => ({ ...(prev||{}), localField: e.target.value }))}
            >
              <option value="">Select field to join on</option>
              {availableFields.map(field => (
                <option key={field.name} value={field.name}>{field.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium">Foreign Field (in target collection)</label>
            <select
              className="w-full p-2 border rounded mt-1 text-sm"
              defaultValue="_id"
              onChange={(e) => onResponseJoinChange?.(prev => ({ ...(prev||{}), foreignField: e.target.value }))}
            >
              <option value="_id">_id (default)</option>
              <option value="id">id</option>
              <option value="userId">userId</option>
              <option value="email">email</option>
              <option value="username">username</option>
              <option value="code">code</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateRequestBodyBuilder
