import React, { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { 
  Plus,
  Trash2,
  FileJson,
  Filter,
  AlertTriangle,
  Settings,
  RefreshCw
} from 'lucide-react'

/**
 * Component for configuring DELETE operations
 */
export const DeleteOperationBuilder = ({ initialConfig = {}, onConfigChange, availableFields = [] }) => {
  const [config, setConfig] = useState({
    filter: initialConfig.filter || {},
    operation: initialConfig.operation || 'deleteOne',
    options: initialConfig.options || {}
  });
  
  const [filterConditions, setFilterConditions] = useState([]);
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
  
  const deleteOperations = [
    { value: 'deleteOne', label: 'Delete One Document', description: 'Deletes a single document that matches the filter' },
    { value: 'deleteMany', label: 'Delete Many Documents', description: 'Deletes all documents that match the filter' },
    { value: 'findOneAndDelete', label: 'Find and Delete', description: 'Deletes a document and returns it' }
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
          <Trash2 className="h-4 w-4 mr-2" />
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
          {/* Warning */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-3 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-red-800">Caution: Delete Operations</h4>
                <p className="text-xs text-red-700 mt-1">
                  Delete operations permanently remove data from the database. Make sure to define precise filter conditions to avoid unintended data loss.
                </p>
              </div>
            </div>
          </div>
          
          {/* Operation Type */}
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center">
              <Settings className="h-4 w-4 mr-2" />
              Delete Operation Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {deleteOperations.map((op) => (
                <button
                  key={op.value}
                  className={`p-3 text-left border rounded-lg transition-colors ${
                    config.operation === op.value 
                      ? 'bg-red-100 text-red-800 border-red-300' 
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
                <AlertTriangle className="h-5 w-5 text-yellow-500 mx-auto mb-2" />
                <p className="text-yellow-700 font-medium">No filters defined</p>
                <p className="text-xs text-gray-500 mt-1">
                  Warning: Without filters, this operation may affect all documents in the collection.
                </p>
                <Button size="sm" variant="outline" className="mt-3" onClick={addFilterCondition}>
                  <Plus className="h-3 w-3 mr-1" />
                  Add Filter Condition
                </Button>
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
          
          {/* Options */}
          {config.operation === 'findOneAndDelete' && (
            <div className="space-y-3">
              <label className="text-sm font-medium flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                Additional Options
              </label>
              <div className="p-3 border rounded-lg bg-gray-50">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="sort"
                    checked={!!config.options?.sort}
                    onChange={(e) => handleOptionsChange('sort', e.target.checked ? { _id: -1 } : undefined)}
                    className="rounded"
                  />
                  <label htmlFor="sort" className="text-sm">
                    Sort documents before deletion (by _id descending)
                  </label>
                </div>
              </div>
            </div>
          )}
          
          {/* Example Request */}
          <div className="border rounded-lg p-4 bg-green-50">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-green-800">Example Request</h3>
            </div>
            <pre className="bg-white p-3 rounded border text-xs overflow-auto max-h-60">
{`// ${config.operation} example
fetch('/api/runtime/collection', {
  method: 'DELETE',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    filter: ${JSON.stringify(config.filter, null, 2)},
    operation: "${config.operation}"${Object.keys(config.options).length > 0 ? `,
    options: ${JSON.stringify(config.options, null, 2)}` : ''}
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
        <h3 className="text-sm font-medium text-yellow-800">Delete Operation Configuration</h3>
        <p className="text-xs text-yellow-700 mt-1">
          This configuration defines how documents will be deleted. The filter determines which documents 
          to remove from the database. Always double-check your filter conditions before executing delete operations.
        </p>
      </div>
    </div>
  );
};

export default DeleteOperationBuilder;
