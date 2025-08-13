import React, { useState, useCallback } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { 
  Plus, 
  X, 
  RefreshCw, 
  MapPin, 
  Type, 
  Eye, 
  EyeOff,
  Settings,
  Copy,
  Trash2,
  ArrowRight,
  Database
} from 'lucide-react';

const TRANSFORMATION_TYPES = {
  fieldMapping: {
    name: 'Field Mapping',
    description: 'Rename and restructure fields',
    icon: MapPin,
    color: 'bg-blue-100 text-blue-700 border-blue-200'
  },
  typeConversion: {
    name: 'Type Conversion',
    description: 'Convert data types',
    icon: Type,
    color: 'bg-green-100 text-green-700 border-green-200'
  },
  conditionalInclusion: {
    name: 'Conditional Inclusion',
    description: 'Include/exclude fields conditionally',
    icon: Eye,
    color: 'bg-purple-100 text-purple-700 border-purple-200'
  }
};

const TYPE_CONVERSIONS = {
  string: 'String',
  number: 'Number',
  boolean: 'Boolean',
  date: 'Date',
  objectId: 'ObjectId'
};

const DataTransformationBuilder = ({ 
  value = [], 
  onChange,
  availableFields = [],
  className = ''
}) => {
  const [transformations, setTransformations] = useState(() => {
    if (Array.isArray(value) && value.length > 0) {
      return value.map((transform, index) => ({
        id: Date.now() + Math.random() + index,
        ...transform,
        order: index
      }));
    }
    return [];
  });

  const addTransformation = useCallback((type) => {
    const newTransform = {
      id: Date.now() + Math.random(),
      type,
      order: transformations.length
    };

    // Initialize with default values based on type
    switch (type) {
      case 'fieldMapping':
        newTransform.mapping = {};
        break;
      case 'typeConversion':
        newTransform.conversions = {};
        break;
      case 'conditionalInclusion':
        newTransform.conditions = {};
        break;
    }

    const newTransformations = [...transformations, newTransform];
    setTransformations(newTransformations);
    updateParentValue(newTransformations);
  }, [transformations]);

  const removeTransformation = useCallback((id) => {
    const newTransformations = transformations.filter(t => t.id !== id);
    const reordered = newTransformations.map((transform, index) => ({
      ...transform,
      order: index
    }));
    setTransformations(reordered);
    updateParentValue(reordered);
  }, [transformations]);

  const updateTransformation = useCallback((id, updates) => {
    const newTransformations = transformations.map(t => 
      t.id === id ? { ...t, ...updates } : t
    );
    setTransformations(newTransformations);
    updateParentValue(newTransformations);
  }, [transformations]);

  const moveTransformation = useCallback((id, direction) => {
    const currentIndex = transformations.findIndex(t => t.id === id);
    if (currentIndex === -1) return;
    
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= transformations.length) return;
    
    const newTransformations = [...transformations];
    [newTransformations[currentIndex], newTransformations[newIndex]] = [newTransformations[newIndex], newTransformations[currentIndex]];
    
    const reordered = newTransformations.map((transform, index) => ({
      ...transform,
      order: index
    }));
    
    setTransformations(reordered);
    updateParentValue(reordered);
  }, [transformations]);

  const updateParentValue = useCallback((newTransformations) => {
    onChange?.(newTransformations);
  }, [onChange]);

  const addFieldMapping = useCallback((transformId) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newMapping = { ...transform.mapping, '': '' };
    updateTransformation(transformId, { mapping: newMapping });
  }, [transformations, updateTransformation]);

  const updateFieldMapping = useCallback((transformId, oldKey, newKey, value) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newMapping = { ...transform.mapping };
    if (oldKey !== newKey) {
      delete newMapping[oldKey];
    }
    newMapping[newKey] = value;

    updateTransformation(transformId, { mapping: newMapping });
  }, [transformations, updateTransformation]);

  const removeFieldMapping = useCallback((transformId, key) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newMapping = { ...transform.mapping };
    delete newMapping[key];
    updateTransformation(transformId, { mapping: newMapping });
  }, [transformations, updateTransformation]);

  const addTypeConversion = useCallback((transformId) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newConversions = { ...transform.conversions, '': 'string' };
    updateTransformation(transformId, { conversions: newConversions });
  }, [transformations, updateTransformation]);

  const updateTypeConversion = useCallback((transformId, field, conversion) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newConversions = { ...transform.conversions };
    if (field) {
      newConversions[field] = conversion;
    }
    updateTransformation(transformId, { conversions: newConversions });
  }, [transformations, updateTransformation]);

  const removeTypeConversion = useCallback((transformId, field) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newConversions = { ...transform.conversions };
    delete newConversions[field];
    updateTransformation(transformId, { conversions: newConversions });
  }, [transformations, updateTransformation]);

  const addConditionalInclusion = useCallback((transformId) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newConditions = { ...transform.conditions, '': { include: true, exclude: false, default: undefined } };
    updateTransformation(transformId, { conditions: newConditions });
  }, [transformations, updateTransformation]);

  const updateConditionalInclusion = useCallback((transformId, field, updates) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newConditions = { ...transform.conditions };
    if (field) {
      newConditions[field] = { ...newConditions[field], ...updates };
    }
    updateTransformation(transformId, { conditions: newConditions });
  }, [transformations, updateTransformation]);

  const removeConditionalInclusion = useCallback((transformId, field) => {
    const transform = transformations.find(t => t.id === transformId);
    if (!transform) return;

    const newConditions = { ...transform.conditions };
    delete newConditions[field];
    updateTransformation(transformId, { conditions: newConditions });
  }, [transformations, updateTransformation]);

  const renderTransformationConfig = (transform) => {
    switch (transform.type) {
      case 'fieldMapping':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Field Mappings:</label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addFieldMapping(transform.id)}
                className="h-6 px-2 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Mapping
              </Button>
            </div>
            <div className="space-y-2">
              {Object.entries(transform.mapping || {}).map(([oldKey, newKey]) => (
                <div key={oldKey} className="flex items-center gap-2">
                  <Input
                    value={oldKey}
                    onChange={(e) => updateFieldMapping(transform.id, oldKey, e.target.value, newKey)}
                    placeholder="Source field"
                    className="flex-1 text-xs"
                  />
                  <ArrowRight className="h-3 w-3 text-gray-400" />
                  <Input
                    value={newKey}
                    onChange={(e) => updateFieldMapping(transform.id, oldKey, oldKey, e.target.value)}
                    placeholder="Target field"
                    className="flex-1 text-xs"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFieldMapping(transform.id, oldKey)}
                    className="h-6 w-6 p-0 text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'typeConversion':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Type Conversions:</label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addTypeConversion(transform.id)}
                className="h-6 px-2 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Conversion
              </Button>
            </div>
            <div className="space-y-2">
              {Object.entries(transform.conversions || {}).map(([field, conversion]) => (
                <div key={field} className="flex items-center gap-2">
                  <Select
                    value={field}
                    onChange={(e) => updateTypeConversion(transform.id, field, conversion)}
                    className="flex-1 text-xs"
                  >
                    <option value="">Select field</option>
                    {availableFields.map(f => (
                      <option key={f.name} value={f.name}>{f.name}</option>
                    ))}
                  </Select>
                  <Select
                    value={conversion}
                    onChange={(e) => updateTypeConversion(transform.id, field, e.target.value)}
                    className="w-24 text-xs"
                  >
                    {Object.entries(TYPE_CONVERSIONS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </Select>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTypeConversion(transform.id, field)}
                    className="h-6 w-6 p-0 text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'conditionalInclusion':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Field Conditions:</label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addConditionalInclusion(transform.id)}
                className="h-6 px-2 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Condition
              </Button>
            </div>
            <div className="space-y-2">
              {Object.entries(transform.conditions || {}).map(([field, condition]) => (
                <div key={field} className="space-y-2 p-2 border rounded bg-gray-50">
                  <div className="flex items-center gap-2">
                    <Select
                      value={field}
                      onChange={(e) => updateConditionalInclusion(transform.id, field, { field: e.target.value })}
                      className="flex-1 text-xs"
                    >
                      <option value="">Select field</option>
                      {availableFields.map(f => (
                        <option key={f.name} value={f.name}>{f.name}</option>
                      ))}
                    </Select>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeConditionalInclusion(transform.id, field)}
                      className="h-6 w-6 p-0 text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-xs text-gray-600">Include:</label>
                      <Select
                        value={condition.include ? 'true' : 'false'}
                        onChange={(e) => updateConditionalInclusion(transform.id, field, { include: e.target.value === 'true' })}
                        className="w-full text-xs"
                      >
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Exclude:</label>
                      <Select
                        value={condition.exclude ? 'true' : 'false'}
                        onChange={(e) => updateConditionalInclusion(transform.id, field, { exclude: e.target.value === 'true' })}
                        className="w-full text-xs"
                      >
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Default:</label>
                      <Input
                        value={condition.default || ''}
                        onChange={(e) => updateConditionalInclusion(transform.id, field, { default: e.target.value })}
                        placeholder="Default value"
                        className="w-full text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <RefreshCw className="h-4 w-4" />
          Data Transformation Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Transformation Type Templates */}
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(TRANSFORMATION_TYPES).map(([key, transform]) => (
            <Button
              key={key}
              variant="outline"
              size="sm"
              onClick={() => addTransformation(key)}
              className="h-auto p-2 flex flex-col items-center gap-1 text-xs"
            >
              <transform.icon className="h-4 w-4" />
              <span>{transform.name}</span>
            </Button>
          ))}
        </div>

        {/* Transformations */}
        <div className="space-y-3">
          {transformations.map((transform, index) => (
            <div key={transform.id} className="border rounded-lg p-3 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`px-2 py-1 rounded text-xs font-medium border ${TRANSFORMATION_TYPES[transform.type]?.color}`}>
                    {TRANSFORMATION_TYPES[transform.type]?.name}
                  </div>
                  <span className="text-xs text-gray-500">
                    {TRANSFORMATION_TYPES[transform.type]?.description}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => moveTransformation(transform.id, 'up')}
                    disabled={index === 0}
                    className="h-6 w-6 p-0"
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => moveTransformation(transform.id, 'down')}
                    disabled={index === transformations.length - 1}
                    className="h-6 w-6 p-0"
                  >
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTransformation(transform.id)}
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              {renderTransformationConfig(transform)}
            </div>
          ))}
        </div>

        {transformations.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <RefreshCw className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No transformations added yet. Click on a transformation type above to start building.</p>
          </div>
        )}

        {transformations.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm font-medium text-blue-800 mb-2">Generated Transformations:</div>
            <pre className="text-xs text-blue-700 bg-blue-100 p-2 rounded overflow-x-auto">
              {JSON.stringify(transformations, null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DataTransformationBuilder;
