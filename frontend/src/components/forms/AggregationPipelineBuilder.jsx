import React, { useState, useCallback } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { 
  Plus, 
  X, 
  GitBranch, 
  Database, 
  Filter, 
  SortAsc, 
  Group, 
  Eye,
  Calculator,
  ArrowRight,
  Trash2,
  Copy,
  Move
} from 'lucide-react';

const AGGREGATION_STAGES = {
  match: {
    name: '$match',
    description: 'Filter documents',
    icon: Filter,
    color: 'bg-red-100 text-red-700 border-red-200',
    fields: ['filter']
  },
  project: {
    name: '$project',
    description: 'Reshape documents',
    icon: Eye,
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    fields: ['projection']
  },
  sort: {
    name: '$sort',
    description: 'Sort documents',
    icon: SortAsc,
    color: 'bg-green-100 text-green-700 border-green-200',
    fields: ['sort']
  },
  limit: {
    name: '$limit',
    description: 'Limit results',
    icon: Calculator,
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    fields: ['limit']
  },
  skip: {
    name: '$skip',
    description: 'Skip documents',
    icon: Calculator,
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    fields: ['skip']
  },
  group: {
    name: '$group',
    description: 'Group documents',
    icon: Group,
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    fields: ['_id', 'accumulator']
  },
  lookup: {
    name: '$lookup',
    description: 'Join collections',
    icon: Database,
    color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    fields: ['from', 'localField', 'foreignField', 'as']
  },
  unwind: {
    name: '$unwind',
    description: 'Deconstruct arrays',
    icon: GitBranch,
    color: 'bg-pink-100 text-pink-700 border-pink-200',
    fields: ['path', 'preserveNullAndEmptyArrays']
  },
  addFields: {
    name: '$addFields',
    description: 'Add new fields',
    icon: Plus,
    color: 'bg-teal-100 text-teal-700 border-teal-200',
    fields: ['newFields']
  },
  replaceRoot: {
    name: '$replaceRoot',
    description: 'Replace document root',
    icon: Database,
    color: 'bg-orange-100 text-orange-700 border-orange-200',
    fields: ['newRoot']
  },
  facet: {
    name: '$facet',
    description: 'Multiple pipelines',
    icon: GitBranch,
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    fields: ['outputFields']
  }
};

const AggregationPipelineBuilder = ({ 
  value = [], 
  onChange,
  availableCollections = [],
  className = ''
}) => {
  const [stages, setStages] = useState(() => {
    if (Array.isArray(value) && value.length > 0) {
      return value.map((stage, index) => ({
        id: Date.now() + Math.random() + index,
        type: Object.keys(stage)[0],
        config: stage[Object.keys(stage)[0]] || {},
        order: index
      }));
    }
    return [];
  });

  const addStage = useCallback((stageType) => {
    const newStage = {
      id: Date.now() + Math.random(),
      type: stageType,
      config: {},
      order: stages.length
    };
    const newStages = [...stages, newStage];
    setStages(newStages);
    updateParentValue(newStages);
  }, [stages]);

  const removeStage = useCallback((id) => {
    const newStages = stages.filter(s => s.id !== id);
    const reorderedStages = newStages.map((stage, index) => ({
      ...stage,
      order: index
    }));
    setStages(reorderedStages);
    updateParentValue(reorderedStages);
  }, [stages]);

  const updateStage = useCallback((id, updates) => {
    const newStages = stages.map(s => 
      s.id === id ? { ...s, ...updates } : s
    );
    setStages(newStages);
    updateParentValue(newStages);
  }, [stages]);

  const moveStage = useCallback((id, direction) => {
    const currentIndex = stages.findIndex(s => s.id === id);
    if (currentIndex === -1) return;
    
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= stages.length) return;
    
    const newStages = [...stages];
    [newStages[currentIndex], newStages[newIndex]] = [newStages[newIndex], newStages[currentIndex]];
    
    const reorderedStages = newStages.map((stage, index) => ({
      ...stage,
      order: index
    }));
    
    setStages(reorderedStages);
    updateParentValue(reorderedStages);
  }, [stages]);

  const updateParentValue = useCallback((newStages) => {
    const pipeline = newStages.map(stage => ({
      [stage.type]: stage.config
    }));
    onChange?.(pipeline);
  }, [onChange]);

  const renderStageConfig = (stage) => {
    const stageInfo = AGGREGATION_STAGES[stage.type];
    if (!stageInfo) return null;

    switch (stage.type) {
      case 'match':
        return (
          <div className="space-y-2">
            <label className="text-xs font-medium">Filter:</label>
            <Input
              value={JSON.stringify(stage.config.filter || {})}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  updateStage(stage.id, { config: { ...stage.config, filter: parsed } });
                } catch {}
              }}
              placeholder='{"field": "value"}'
              className="font-mono text-xs"
            />
          </div>
        );

      case 'project':
        return (
          <div className="space-y-2">
            <label className="text-xs font-medium">Projection:</label>
            <Input
              value={JSON.stringify(stage.config.projection || {})}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  updateStage(stage.id, { config: { ...stage.config, projection: parsed } });
                } catch {}
              }}
              placeholder='{"field": 1, "otherField": 0}'
              className="font-mono text-xs"
            />
          </div>
        );

      case 'sort':
        return (
          <div className="space-y-2">
            <label className="text-xs font-medium">Sort:</label>
            <Input
              value={JSON.stringify(stage.config.sort || {})}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  updateStage(stage.id, { config: { ...stage.config, sort: parsed } });
                } catch {}
              }}
              placeholder='{"field": 1, "otherField": -1}'
              className="font-mono text-xs"
            />
          </div>
        );

      case 'limit':
        return (
          <div className="space-y-2">
            <label className="text-xs font-medium">Limit:</label>
            <Input
              type="number"
              value={stage.config.limit || ''}
              onChange={(e) => updateStage(stage.id, { 
                config: { ...stage.config, limit: parseInt(e.target.value) || 0 }
              })}
              placeholder="10"
              className="w-20"
            />
          </div>
        );

      case 'skip':
        return (
          <div className="space-y-2">
            <label className="text-xs font-medium">Skip:</label>
            <Input
              type="number"
              value={stage.config.skip || ''}
              onChange={(e) => updateStage(stage.id, { 
                config: { ...stage.config, skip: parseInt(e.target.value) || 0 }
              })}
              placeholder="0"
              className="w-20"
            />
          </div>
        );

      case 'group':
        return (
          <div className="space-y-2">
            <div>
              <label className="text-xs font-medium">Group By:</label>
              <Input
                value={stage.config._id || ''}
                onChange={(e) => updateStage(stage.id, { 
                  config: { ...stage.config, _id: e.target.value }
                })}
                placeholder="fieldName or null"
                className="font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-medium">Accumulators:</label>
              <Input
                value={JSON.stringify(stage.config.accumulator || {})}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    updateStage(stage.id, { config: { ...stage.config, accumulator: parsed } });
                  } catch {}
                }}
                placeholder='{"total": {"$sum": "$amount"}}'
                className="font-mono text-xs"
              />
            </div>
          </div>
        );

      case 'lookup':
        return (
          <div className="space-y-2">
            <div>
              <label className="text-xs font-medium">From Collection:</label>
              <Select
                value={stage.config.from || ''}
                onChange={(e) => updateStage(stage.id, { 
                  config: { ...stage.config, from: e.target.value }
                })}
                className="w-full"
              >
                <option value="">Select collection</option>
                {availableCollections.map(col => (
                  <option key={col.name} value={col.name}>{col.name}</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium">Local Field:</label>
                <Input
                  value={stage.config.localField || ''}
                  onChange={(e) => updateStage(stage.id, { 
                    config: { ...stage.config, localField: e.target.value }
                  })}
                  placeholder="fieldName"
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Foreign Field:</label>
                <Input
                  value={stage.config.foreignField || ''}
                  onChange={(e) => updateStage(stage.id, { 
                    config: { ...stage.config, foreignField: e.target.value }
                  })}
                  placeholder="fieldName"
                  className="font-mono text-xs"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium">As:</label>
              <Input
                value={stage.config.as || ''}
                onChange={(e) => updateStage(stage.id, { 
                  config: { ...stage.config, as: e.target.value }
                })}
                placeholder="joinedField"
                className="font-mono text-xs"
              />
            </div>
          </div>
        );

      case 'unwind':
        return (
          <div className="space-y-2">
            <div>
              <label className="text-xs font-medium">Path:</label>
              <Input
                value={stage.config.path || ''}
                onChange={(e) => updateStage(stage.id, { 
                  config: { ...stage.config, path: e.target.value }
                })}
                placeholder="arrayField"
                className="font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-medium">Preserve Null:</label>
              <Select
                value={stage.config.preserveNullAndEmptyArrays || false}
                onChange={(e) => updateStage(stage.id, { 
                  config: { ...stage.config, preserveNullAndEmptyArrays: e.target.value === 'true' }
                })}
                className="w-full"
              >
                <option value="false">False</option>
                <option value="true">True</option>
              </Select>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            <label className="text-xs font-medium">Configuration:</label>
            <Input
              value={JSON.stringify(stage.config || {})}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  updateStage(stage.id, { config: parsed });
                } catch {}
              }}
              placeholder="{}"
              className="font-mono text-xs"
            />
          </div>
        );
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <GitBranch className="h-4 w-4" />
          Aggregation Pipeline Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stage Templates */}
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(AGGREGATION_STAGES).map(([key, stage]) => (
            <Button
              key={key}
              variant="outline"
              size="sm"
              onClick={() => addStage(key)}
              className="h-auto p-2 flex flex-col items-center gap-1 text-xs"
            >
              <stage.icon className="h-4 w-4" />
              <span>{stage.name}</span>
            </Button>
          ))}
        </div>

        {/* Pipeline Stages */}
        <div className="space-y-3">
          {stages.map((stage, index) => (
            <div key={stage.id} className="border rounded-lg p-3 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`px-2 py-1 rounded text-xs font-medium border ${AGGREGATION_STAGES[stage.type]?.color}`}>
                    {AGGREGATION_STAGES[stage.type]?.name}
                  </div>
                  <span className="text-xs text-gray-500">
                    {AGGREGATION_STAGES[stage.type]?.description}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => moveStage(stage.id, 'up')}
                    disabled={index === 0}
                    className="h-6 w-6 p-0"
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => moveStage(stage.id, 'down')}
                    disabled={index === stages.length - 1}
                    className="h-6 w-6 p-0"
                  >
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeStage(stage.id)}
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              {renderStageConfig(stage)}
            </div>
          ))}
        </div>

        {stages.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <GitBranch className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No stages added yet. Click on a stage template above to start building your pipeline.</p>
          </div>
        )}

        {stages.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm font-medium text-blue-800 mb-2">Generated Pipeline:</div>
            <pre className="text-xs text-blue-700 bg-blue-100 p-2 rounded overflow-x-auto">
              {JSON.stringify(stages.map(stage => ({ [stage.type]: stage.config })), null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AggregationPipelineBuilder;
