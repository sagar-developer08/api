import React, { useState, useCallback } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Badge } from '../ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { 
  Plus, 
  X, 
  Filter, 
  Calendar, 
  MapPin, 
  Hash, 
  Text, 
  ToggleLeft,
  Database,
  Trash2
} from 'lucide-react';

const OPERATORS = {
  comparison: [
    { value: 'eq', label: 'Equals (=)', icon: '=' },
    { value: 'ne', label: 'Not Equals (≠)', icon: '≠' },
    { value: 'gt', label: 'Greater Than (>)', icon: '>' },
    { value: 'gte', label: 'Greater Than or Equal (≥)', icon: '≥' },
    { value: 'lt', label: 'Less Than (<)', icon: '<' },
    { value: 'lte', label: 'Less Than or Equal (≤)', icon: '≤' }
  ],
  array: [
    { value: 'in', label: 'In Array', icon: '∈' },
    { value: 'nin', label: 'Not In Array', icon: '∉' },
    { value: 'all', label: 'All Elements', icon: '⊇' },
    { value: 'elemMatch', label: 'Element Match', icon: '⊂' },
    { value: 'size', label: 'Array Size', icon: '#' }
  ],
  text: [
    { value: 'regex', label: 'Regex Pattern', icon: '.*' },
    { value: 'text', label: 'Text Search', icon: '🔍' }
  ],
  existence: [
    { value: 'exists', label: 'Field Exists', icon: '✓' }
  ],
  geospatial: [
    { value: 'near', label: 'Near Point', icon: '📍' },
    { value: 'geoWithin', label: 'Within Geometry', icon: '🔲' }
  ]
};

const FIELD_TYPES = {
  string: { icon: Text, color: 'text-green-600' },
  number: { icon: Hash, color: 'text-blue-600' },
  boolean: { icon: ToggleLeft, color: 'text-purple-600' },
  date: { icon: Calendar, color: 'text-orange-600' },
  objectId: { icon: Database, color: 'text-red-600' },
  array: { icon: Database, color: 'text-indigo-600' },
  object: { icon: Database, color: 'text-gray-600' }
};

const AdvancedFilterBuilder = ({ 
  availableFields = [], 
  value = {}, 
  onChange,
  className = ''
}) => {
  const [filters, setFilters] = useState(() => {
    if (value && Object.keys(value).length > 0) {
      return Object.entries(value).map(([field, config]) => ({
        id: Date.now() + Math.random(),
        field,
        ...(typeof config === 'object' ? config : { operator: 'eq', value: config })
      }));
    }
    return [];
  });

  const [logicOperator, setLogicOperator] = useState('and');

  const addFilter = useCallback(() => {
    const newFilter = {
      id: Date.now() + Math.random(),
      field: '',
      operator: 'eq',
      value: '',
      options: {}
    };
    const newFilters = [...filters, newFilter];
    setFilters(newFilters);
    updateParentValue(newFilters);
  }, [filters]);

  const removeFilter = useCallback((id) => {
    const newFilters = filters.filter(f => f.id !== id);
    setFilters(newFilters);
    updateParentValue(newFilters);
  }, [filters]);

  const updateFilter = useCallback((id, updates) => {
    const newFilters = filters.map(f => 
      f.id === id ? { ...f, ...updates } : f
    );
    setFilters(newFilters);
    updateParentValue(newFilters);
  }, [filters]);

  const updateParentValue = useCallback((newFilters) => {
    if (newFilters.length === 0) {
      onChange?.({});
      return;
    }

    if (newFilters.length === 1) {
      const filter = newFilters[0];
      onChange?.({ [filter.field]: filter.operator === 'eq' ? filter.value : filter });
      return;
    }

    // Multiple filters with logic operator
    const conditions = newFilters.map(filter => ({
      [filter.field]: filter.operator === 'eq' ? filter.value : filter
    }));

    onChange?.({ [`$${logicOperator}`]: conditions });
  }, [onChange, logicOperator]);

  const getFieldType = (fieldName) => {
    const field = availableFields.find(f => f.name === fieldName);
    return field?.type || 'string';
  };

  const renderValueInput = (filter) => {
    const fieldType = getFieldType(filter.field);
    const operator = filter.operator;

    if (operator === 'exists') {
      return (
        <Select
          value={filter.value}
          onChange={(e) => updateFilter(filter.id, { value: e.target.value === 'true' })}
          className="w-24"
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </Select>
      );
    }

    if (operator === 'regex') {
      return (
        <div className="flex gap-2">
          <Input
            value={filter.value}
            onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
            placeholder="Pattern"
            className="flex-1"
          />
          <Input
            value={filter.options?.options || 'i'}
            onChange={(e) => updateFilter(filter.id, { 
              options: { ...filter.options, options: e.target.value }
            })}
            placeholder="Options"
            className="w-20"
          />
        </div>
      );
    }

    if (operator === 'in' || operator === 'nin' || operator === 'all') {
      return (
        <Input
          value={filter.value}
          onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
          placeholder="value1,value2,value3"
          className="flex-1"
        />
      );
    }

    if (operator === 'size') {
      return (
        <Input
          type="number"
          value={filter.value}
          onChange={(e) => updateFilter(filter.id, { value: parseInt(e.target.value) || 0 })}
          placeholder="Size"
          className="flex-1"
        />
      );
    }

    if (fieldType === 'date') {
      return (
        <Input
          type="datetime-local"
          value={filter.value}
          onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
          className="flex-1"
        />
      );
    }

    if (fieldType === 'boolean') {
      return (
        <Select
          value={filter.value}
          onChange={(e) => updateFilter(filter.id, { value: e.target.value === 'true' })}
          className="flex-1"
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </Select>
      );
    }

    if (fieldType === 'number') {
      return (
        <Input
          type="number"
          value={filter.value}
          onChange={(e) => updateFilter(filter.id, { value: parseFloat(e.target.value) || 0 })}
          placeholder="Value"
          className="flex-1"
        />
      );
    }

    return (
      <Input
        value={filter.value}
        onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
        placeholder="Value"
        className="flex-1"
      />
    );
  };

  const renderOperatorSelect = (filter) => {
    const fieldType = getFieldType(filter.field);
    
    let availableOperators = [...OPERATORS.comparison, ...OPERATORS.existence];
    
    if (fieldType === 'array' || fieldType === 'object') {
      availableOperators = [...availableOperators, ...OPERATORS.array];
    }
    
    if (fieldType === 'string') {
      availableOperators = [...availableOperators, ...OPERATORS.text];
    }
    
    if (fieldType === 'number' || fieldType === 'date') {
      availableOperators = [...availableOperators, ...OPERATORS.geospatial];
    }

    return (
      <Select
        value={filter.operator}
        onChange={(e) => updateFilter(filter.id, { 
          operator: e.target.value,
          value: '',
          options: {}
        })}
        className="w-32"
      >
        {availableOperators.map(op => (
          <option key={op.value} value={op.value}>
            {op.icon} {op.label}
          </option>
        ))}
      </Select>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Filter className="h-4 w-4" />
          Advanced Filter Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {filters.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Logic:</span>
            <Select
              value={logicOperator}
              onChange={(e) => {
                setLogicOperator(e.target.value);
                updateParentValue(filters);
              }}
              className="w-20"
            >
              <option value="and">AND</option>
              <option value="or">OR</option>
              <option value="nor">NOR</option>
            </Select>
          </div>
        )}

        <div className="space-y-3">
          {filters.map((filter) => (
            <div key={filter.id} className="flex items-center gap-2 p-3 border rounded-lg bg-gray-50">
              <Select
                value={filter.field}
                onChange={(e) => updateFilter(filter.id, { field: e.target.value })}
                className="w-40"
              >
                <option value="">Select Field</option>
                {availableFields.map(field => {
                  const Icon = FIELD_TYPES[field.type]?.icon || Database;
                  return (
                    <option key={field.name} value={field.name}>
                      {field.name} ({field.type})
                    </option>
                  );
                })}
              </Select>

              {filter.field && renderOperatorSelect(filter)}
              
              {filter.operator && renderValueInput(filter)}

              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeFilter(filter.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={addFilter}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Filter
        </Button>

        {filters.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm font-medium text-blue-800 mb-2">Generated Filter:</div>
            <pre className="text-xs text-blue-700 bg-blue-100 p-2 rounded overflow-x-auto">
              {JSON.stringify(
                filters.length === 1 
                  ? { [filters[0].field]: filters[0].operator === 'eq' ? filters[0].value : filters[0] }
                  : { [`$${logicOperator}`]: filters.map(f => ({ [f.field]: f.operator === 'eq' ? f.value : f })) },
                null, 
                2
              )}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdvancedFilterBuilder;
