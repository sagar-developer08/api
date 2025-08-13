import React, { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { 
  Plus,
  Trash2,
  FileJson,
  Filter,
  Edit,
  Check,
  Settings,
  RefreshCw
} from 'lucide-react'

/**
 * Component for configuring UPDATE operations
 */
export const UpdateOperationBuilder = ({ initialConfig = {}, onConfigChange, availableFields = [] }) => {
  const [config, setConfig] = useState({
    filter: initialConfig.filter || {},
    update: initialConfig.update || { $set: {} },
    operation: initialConfig.operation || 'updateOne',
    options: initialConfig.options || { upsert: false },
    requestBodySchema: initialConfig.requestBodySchema || {}
  });
  
  const [filterConditions, setFilterConditions] = useState([]);
  const [updateFields, setUpdateFields] = useState([]);
  const [mode, setMode] = useState('visual'); // visual or json
  const [jsonError, setJsonError] = useState(null);
  const [jsonValue, setJsonValue] = useState(JSON.stringify(initialConfig, null, 2));
  
  // Memoize the onConfigChange callback to prevent infinite loops
  const memoizedOnConfigChange = React.useCallback((newConfig) => {
    onConfigChange(newConfig);
  }, [onConfigChange]);
  
  // Initialize from initial config
  useEffect(() => {
    if (initialConfig && Object.keys(initialConfig).length > 0) {
      // Convert filter to conditions
      if (initialConfig.filter && Object.keys(initialConfig.filter).length > 0) {
        const conditions = [];
        Object.entries(initialConfig.filter).forEach(([field, value], index) => {
          if (typeof value === 'object' && value !== null) {
            // Handle operators like $gt, $lt, etc.
            Object.entries(value).forEach(([operator, operatorValue]) => {
              conditions.push({
                id: Date.now() + index + Math.random(),
                field,
                operator,
                value: String(operatorValue)
              });
            });
          } else {
            // Simple equality
            conditions.push({
              id: Date.now() + index + Math.random(),
              field,
              operator: '$eq',
              value: String(value)
            });
          }
        });
        setFilterConditions(conditions);
      }
      
      // Convert update to fields
      if (initialConfig.update) {
        const fields = [];
        
        // Handle $set operator
        if (initialConfig.update.$set) {
          Object.entries(initialConfig.update.$set).forEach(([field, value], index) => {
            fields.push({
              id: Date.now() + index + Math.random(),
              field,
              operator: '$set',
              value: String(value)
            });
          });
        }
        
        // Handle $inc operator
        if (initialConfig.update.$inc) {
          Object.entries(initialConfig.update.$inc).forEach(([field, value], index) => {
            fields.push({
              id: Date.now() + index + Math.random(),
              field,
              operator: '$inc',
              value: String(value)
            });
          });
        }
        
        // Handle other operators as needed
        setUpdateFields(fields);
      }
    }
  }, [initialConfig]);
  
  // Update config when filter conditions change
  useEffect(() => {
    const filter = {};
    
    filterConditions.forEach(condition => {
      if (condition.field && condition.value !== undefined && condition.value !== '') {
        let value = condition.value;
        
        // Convert value based on operator
        if (condition.operator === '$exists') {
          value = condition.value === 'true';
        } else if (condition.operator === '$in') {
          value = condition.value.split(',').map(v => v.trim()).filter(v => v);
        } else if (['$gt', '$gte', '$lt', '$lte'].includes(condition.operator)) {
          const numValue = Number(condition.value);
          if (!isNaN(numValue)) {
            value = numValue;
          }
        }
        
        if (condition.operator === '$eq') {
          filter[condition.field] = value;
        } else {
          filter[condition.field] = filter[condition.field] || {};
          filter[condition.field][condition.operator] = value;
        }
      }
    });
    
    const newConfig = { ...config, filter };
    setConfig(newConfig);
    
    // Only call the parent callback if filter actually changed
    const filterString = JSON.stringify(filter);
    const currentFilterString = JSON.stringify(config.filter);
    
    if (filterString !== currentFilterString) {
      memoizedOnConfigChange(newConfig);
    }
  }, [filterConditions, config.operation, config.options, memoizedOnConfigChange]);
  
  // Update config when update fields change
  useEffect(() => {
    const update = { $set: {}, $inc: {} };
    let hasSet = false;
    let hasInc = false;
    
    updateFields.forEach(field => {
      if (field.field && field.value !== undefined && field.value !== '') {
        let value = field.value;
        
        // Convert value based on field type
        if (field.operator === '$inc') {
          const numValue = Number(field.value);
          if (!isNaN(numValue)) {
            value = numValue;
            update.$inc[field.field] = value;
            hasInc = true;
          }
        } else {
          // Default to $set
          update.$set[field.field] = value;
          hasSet = true;
        }
      }
    });
    
    // Remove empty operators
    if (!hasSet) delete update.$set;
    if (!hasInc) delete update.$inc;
    
    const newConfig = { ...config, update };
    setConfig(newConfig);
    
    // Only call the parent callback if update actually changed
    const updateString = JSON.stringify(update);
    const currentUpdateString = JSON.stringify(config.update);
    
    if (updateString !== currentUpdateString) {
      memoizedOnConfigChange(newConfig);
    }
  }, [updateFields, config.filter, config.operation, config.options, memoizedOnConfigChange]);
  
  // Add filter condition
  const addFilterCondition = () => {
    if (availableFields.length === 0) return;
    const newCondition = {
      id: Date.now(),
      field: availableFields[0].name,
      operator: '$eq',
      value: ''
    };
    setFilterConditions([...filterConditions, newCondition]);
  };
  
  // Update filter condition
  const updateFilterCondition = (id, field, value) => {
    setFilterConditions(conditions =>
      conditions.map(condition =>
        condition.id === id ? { ...condition, [field]: value } : condition
      )
    );
  };
  
  // Remove filter condition
  const removeFilterCondition = (id) => {
    setFilterConditions(conditions => conditions.filter(c => c.id !== id));
  };
  
  // Add update field
  const addUpdateField = () => {
    if (availableFields.length === 0) return;
    const newField = {
      id: Date.now(),
      field: availableFields[0].name,
      operator: '$set',
      value: ''
    };
    setUpdateFields([...updateFields, newField]);
  };
  
  // Update field
  const updateField = (id, field, value) => {
    setUpdateFields(fields =>
      fields.map(f =>
        f.id === id ? { ...f, [field]: value } : f
      )
    );
  };
  
  // Remove update field
  const removeUpdateField = (id) => {
    setUpdateFields(fields => fields.filter(f => f.id !== id));
  };
  
  // Handle operation change
  const handleOperationChange = (operation) => {
    setConfig({ ...config, operation });
    memoizedOnConfigChange({ ...config, operation });
  };
  
  // Handle options change
  const handleOptionsChange = (key, value) => {
    const options = { ...config.options, [key]: value };
    setConfig({ ...config, options });
    memoizedOnConfigChange({ ...config, options });
  };
  
  // Handle JSON mode changes
  const handleJsonChange = (value) => {
    setJsonValue(value);
    try {
      const parsed = JSON.parse(value);
      setJsonError(null);
      setConfig(parsed);
      memoizedOnConfigChange(parsed);
    } catch (err) {
      setJsonError(err.message);
    }
  };
  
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
  ];
  
  const updateOperators = [
    { value: '$set', label: 'Set Value' },
    { value: '$inc', label: 'Increment Value' },
    { value: '$push', label: 'Push to Array' },
    { value: '$pull', label: 'Remove from Array' }
  ];
  
  const updateOperations = [
    { value: 'updateOne', label: 'Update One Document', description: 'Updates a single document that matches the filter' },
    { value: 'updateMany', label: 'Update Many Documents', description: 'Updates all documents that match the filter' },
    { value: 'replaceOne', label: 'Replace One Document', description: 'Replaces a single document with a new one' },
    { value: 'findOneAndUpdate', label: 'Find and Update', description: 'Updates a document and returns it' }
  ];
  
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
          <Edit className="h-4 w-4 mr-2" />
          Visual Editor
        </Button>
        <Button
          type="button"
          variant={mode === 'json' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('json')}
        >
          <FileJson className="h-4 w-4 mr-2" />
          JSON Configuration
        </Button>
      </div>
      
      {mode === 'visual' ? (
        <>
          {/* Operation Type */}
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center">
              <Settings className="h-4 w-4 mr-2" />
              Update Operation Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {updateOperations.map((op) => (
                <button
                  key={op.value}
                  className={`p-3 text-left border rounded-lg transition-colors ${
                    config.operation === op.value 
                      ? 'bg-blue-100 text-blue-800 border-blue-300' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleOperationChange(op.value)}
                >
                  <div className="font-medium">{op.label}</div>
                  <div className="text-xs text-gray-600 mt-1">{op.description}</div>
                </button>
              ))}
            </div>
          </div>
          
          {/* Options */}
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center">
              <Settings className="h-4 w-4 mr-2" />
              Update Options
            </label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="upsert"
                  checked={config.options?.upsert || false}
                  onChange={(e) => handleOptionsChange('upsert', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="upsert" className="text-sm">
                  Upsert (Insert if not found)
                </label>
              </div>
              
              {config.operation === 'findOneAndUpdate' && (
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="returnDocument"
                    checked={config.options?.returnDocument === 'after'}
                    onChange={(e) => handleOptionsChange('returnDocument', e.target.checked ? 'after' : 'before')}
                    className="rounded"
                  />
                  <label htmlFor="returnDocument" className="text-sm">
                    Return Updated Document (instead of original)
                  </label>
                </div>
              )}
            </div>
          </div>
          
          {/* Filter Conditions */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium flex items-center">
                <Filter className="h-4 w-4 mr-2" />
                Filter Conditions
              </label>
              <Button size="sm" onClick={addFilterCondition} disabled={availableFields.length === 0}>
                <Plus className="h-3 w-3 mr-1" />
                Add Filter
              </Button>
            </div>
            
            {filterConditions.length === 0 ? (
              <div className="text-center py-4 text-gray-500 border rounded-lg bg-gray-50">
                No filters - will match all documents
              </div>
            ) : (
              <div className="space-y-2">
                {filterConditions.map((condition) => (
                  <div key={condition.id} className="flex items-center space-x-2 p-3 border rounded-lg bg-gray-50">
                    <select
                      value={condition.field}
                      onChange={(e) => updateFilterCondition(condition.id, 'field', e.target.value)}
                      className="flex-1 p-2 border rounded text-sm"
                    >
                      {availableFields.map(field => (
                        <option key={field.name} value={field.name}>
                          {field.name} ({field.type})
                        </option>
                      ))}
                    </select>
                    
                    <select
                      value={condition.operator}
                      onChange={(e) => updateFilterCondition(condition.id, 'operator', e.target.value)}
                      className="p-2 border rounded text-sm"
                    >
                      {mongoOperators.map(op => (
                        <option key={op.value} value={op.value}>
                          {op.label}
                        </option>
                      ))}
                    </select>
                    
                    {condition.operator === '$exists' ? (
                      <select
                        value={condition.value}
                        onChange={(e) => updateFilterCondition(condition.id, 'value', e.target.value)}
                        className="flex-1 p-2 border rounded text-sm"
                      >
                        <option value="true">Field Exists</option>
                        <option value="false">Field Not Exists</option>
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={condition.value}
                        onChange={(e) => updateFilterCondition(condition.id, 'value', e.target.value)}
                        placeholder={condition.operator === '$in' ? 'value1, value2, value3' : 'Enter value'}
                        className="flex-1 p-2 border rounded text-sm"
                      />
                    )}
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => removeFilterCondition(condition.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Preview of generated filter */}
            {filterConditions.length > 0 && (
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded">
                <label className="text-xs font-medium text-blue-800">Generated Filter:</label>
                <pre className="text-xs text-blue-700 mt-1 bg-white p-2 rounded border">
                  {JSON.stringify(config.filter, null, 2)}
                </pre>
              </div>
            )}
          </div>
          
          {/* Update Fields */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium flex items-center">
                <Edit className="h-4 w-4 mr-2" />
                Update Fields
              </label>
              <Button size="sm" onClick={addUpdateField} disabled={availableFields.length === 0}>
                <Plus className="h-3 w-3 mr-1" />
                Add Field
              </Button>
            </div>
            
            {updateFields.length === 0 ? (
              <div className="text-center py-4 text-gray-500 border rounded-lg bg-gray-50">
                No update fields defined - add fields to update
              </div>
            ) : (
              <div className="space-y-2">
                {updateFields.map((field) => (
                  <div key={field.id} className="flex items-center space-x-2 p-3 border rounded-lg bg-gray-50">
                    <select
                      value={field.field}
                      onChange={(e) => updateField(field.id, 'field', e.target.value)}
                      className="flex-1 p-2 border rounded text-sm"
                    >
                      {availableFields.map(f => (
                        <option key={f.name} value={f.name}>
                          {f.name} ({f.type})
                        </option>
                      ))}
                    </select>
                    
                    <select
                      value={field.operator}
                      onChange={(e) => updateField(field.id, 'operator', e.target.value)}
                      className="p-2 border rounded text-sm"
                    >
                      {updateOperators.map(op => (
                        <option key={op.value} value={op.value}>
                          {op.label}
                        </option>
                      ))}
                    </select>
                    
                    <input
                      type="text"
                      value={field.value}
                      onChange={(e) => updateField(field.id, 'value', e.target.value)}
                      placeholder="New value"
                      className="flex-1 p-2 border rounded text-sm"
                    />
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => removeUpdateField(field.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Preview of generated update */}
            {updateFields.length > 0 && (
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded">
                <label className="text-xs font-medium text-blue-800">Generated Update:</label>
                <pre className="text-xs text-blue-700 mt-1 bg-white p-2 rounded border">
                  {JSON.stringify(config.update, null, 2)}
                </pre>
              </div>
            )}
          </div>
          
          {/* Example Request */}
          <div className="border rounded-lg p-4 bg-green-50">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-green-800">Example Request</h3>
            </div>
            <pre className="bg-white p-3 rounded border text-xs overflow-auto max-h-60">
{`// ${config.operation} example
fetch('/api/runtime/collection', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    filter: ${JSON.stringify(config.filter, null, 2)},
    update: ${JSON.stringify(config.update, null, 2)},
    operation: "${config.operation}",
    options: ${JSON.stringify(config.options, null, 2)}
  })
})`}
            </pre>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium">JSON Configuration</label>
            <p className="text-xs text-gray-500 mb-2">Edit the configuration directly</p>
            <Textarea
              value={jsonValue}
              onChange={(e) => handleJsonChange(e.target.value)}
              className="font-mono h-80"
            />
            {jsonError && (
              <p className="text-red-500 text-xs mt-1">{jsonError}</p>
            )}
          </div>
        </div>
      )}
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-yellow-800">Update Operation Configuration</h3>
        <p className="text-xs text-yellow-700 mt-1">
          This configuration defines how documents will be updated. The filter determines which documents 
          to update, and the update operations specify what changes to make.
        </p>
      </div>
    </div>
  );
};

export default UpdateOperationBuilder;
