import React, { useState, useCallback } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { 
  Plus, 
  X, 
  Link, 
  Database, 
  GitBranch, 
  Filter,
  Settings,
  ArrowRight,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';

const JOIN_TYPES = {
  left: {
    name: 'Left Join',
    description: 'Include all documents from left collection',
    icon: Eye,
    color: 'bg-blue-100 text-blue-700 border-blue-200'
  },
  inner: {
    name: 'Inner Join',
    description: 'Only documents with matches in both collections',
    icon: Filter,
    color: 'bg-green-100 text-green-700 border-green-200'
  },
  outer: {
    name: 'Outer Join',
    description: 'Include all documents from both collections',
    icon: EyeOff,
    color: 'bg-purple-100 text-purple-700 border-purple-200'
  }
};

const AdvancedJoinBuilder = ({ 
  value = [], 
  onChange,
  availableCollections = [],
  availableFields = [],
  className = ''
}) => {
  const [joins, setJoins] = useState(() => {
    if (Array.isArray(value) && value.length > 0) {
      return value.map((join, index) => ({
        id: Date.now() + Math.random() + index,
        ...join,
        order: index
      }));
    }
    return [];
  });

  const addJoin = useCallback(() => {
    const newJoin = {
      id: Date.now() + Math.random(),
      from: '',
      localField: '',
      foreignField: '_id',
      as: 'related',
      joinType: 'left',
      conditions: [],
      postJoinPipeline: [],
      order: joins.length
    };
    const newJoins = [...joins, newJoin];
    setJoins(newJoins);
    updateParentValue(newJoins);
  }, [joins]);

  const removeJoin = useCallback((id) => {
    const newJoins = joins.filter(j => j.id !== id);
    const reordered = newJoins.map((join, index) => ({
      ...join,
      order: index
    }));
    setJoins(reordered);
    updateParentValue(reordered);
  }, [joins]);

  const updateJoin = useCallback((id, updates) => {
    const newJoins = joins.map(j => 
      j.id === id ? { ...j, ...updates } : j
    );
    setJoins(newJoins);
    updateParentValue(newJoins);
  }, [joins]);

  const moveJoin = useCallback((id, direction) => {
    const currentIndex = joins.findIndex(j => j.id === id);
    if (currentIndex === -1) return;
    
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= joins.length) return;
    
    const newJoins = [...joins];
    [newJoins[currentIndex], newJoins[newIndex]] = [newJoins[newIndex], newJoins[currentIndex]];
    
    const reordered = newJoins.map((join, index) => ({
      ...join,
      order: index
    }));
    
    setJoins(reordered);
    updateParentValue(reordered);
  }, [joins]);

  const addJoinCondition = useCallback((joinId) => {
    const join = joins.find(j => j.id === joinId);
    if (!join) return;

    const newCondition = {
      id: Date.now() + Math.random(),
      field: '',
      operator: 'eq',
      value: '',
      type: 'pre' // pre-join or post-join condition
    };

    const newConditions = [...(join.conditions || []), newCondition];
    updateJoin(joinId, { conditions: newConditions });
  }, [joins, updateJoin]);

  const updateJoinCondition = useCallback((joinId, conditionId, updates) => {
    const join = joins.find(j => j.id === joinId);
    if (!join) return;

    const newConditions = join.conditions.map(c => 
      c.id === conditionId ? { ...c, ...updates } : c
    );
    updateJoin(joinId, { conditions: newConditions });
  }, [joins, updateJoin]);

  const removeJoinCondition = useCallback((joinId, conditionId) => {
    const join = joins.find(j => j.id === joinId);
    if (!join) return;

    const newConditions = join.conditions.filter(c => c.id !== conditionId);
    updateJoin(joinId, { conditions: newConditions });
  }, [joins, updateJoin]);

  const addPostJoinStage = useCallback((joinId) => {
    const join = joins.find(j => j.id === joinId);
    if (!join) return;

    const newStage = {
      id: Date.now() + Math.random(),
      type: 'match',
      config: {}
    };

    const newPipeline = [...(join.postJoinPipeline || []), newStage];
    updateJoin(joinId, { postJoinPipeline: newPipeline });
  }, [joins, updateJoin]);

  const updatePostJoinStage = useCallback((joinId, stageId, updates) => {
    const join = joins.find(j => j.id === joinId);
    if (!join) return;

    const newPipeline = join.postJoinPipeline.map(s => 
      s.id === stageId ? { ...s, ...updates } : s
    );
    updateJoin(joinId, { postJoinPipeline: newPipeline });
  }, [joins, updateJoin]);

  const removePostJoinStage = useCallback((joinId, stageId) => {
    const join = joins.find(j => j.id === joinId);
    if (!join) return;

    const newPipeline = join.postJoinPipeline.filter(s => s.id !== stageId);
    updateJoin(joinId, { postJoinPipeline: newPipeline });
  }, [joins, updateJoin]);

  const updateParentValue = useCallback((newJoins) => {
    onChange?.(newJoins);
  }, [onChange]);

  const renderJoinCondition = (join, condition) => {
    return (
      <div key={condition.id} className="flex items-center gap-2 p-2 border rounded bg-gray-50">
        <Select
          value={condition.type}
          onChange={(e) => updateJoinCondition(join.id, condition.id, { type: e.target.value })}
          className="w-24 text-xs"
        >
          <option value="pre">Pre-Join</option>
          <option value="post">Post-Join</option>
        </Select>
        
        <Select
          value={condition.field}
          onChange={(e) => updateJoinCondition(join.id, condition.id, { field: e.target.value })}
          className="flex-1 text-xs"
        >
          <option value="">Select field</option>
          {availableFields.map(f => (
            <option key={f.name} value={f.name}>{f.name}</option>
          ))}
        </Select>
        
        <Select
          value={condition.operator}
          onChange={(e) => updateJoinCondition(join.id, condition.id, { operator: e.target.value })}
          className="w-20 text-xs"
        >
          <option value="eq">=</option>
          <option value="ne">≠</option>
          <option value="gt">&gt;</option>
          <option value="gte">≥</option>
          <option value="lt">&lt;</option>
          <option value="lte">≤</option>
          <option value="in">∈</option>
          <option value="nin">∉</option>
        </Select>
        
        <Input
          value={condition.value}
          onChange={(e) => updateJoinCondition(join.id, condition.id, { value: e.target.value })}
          placeholder="Value"
          className="flex-1 text-xs"
        />
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => removeJoinCondition(join.id, condition.id)}
          className="h-6 w-6 p-0 text-red-600"
        >
          <X className="h-3 w-3" />
        </Button>
      </div>
    );
  };

  const renderPostJoinStage = (join, stage) => {
    return (
      <div key={stage.id} className="flex items-center gap-2 p-2 border rounded bg-gray-50">
        <Select
          value={stage.type}
          onChange={(e) => updatePostJoinStage(join.id, stage.id, { type: e.target.value })}
          className="w-24 text-xs"
        >
          <option value="match">$match</option>
          <option value="project">$project</option>
          <option value="sort">$sort</option>
          <option value="limit">$limit</option>
          <option value="skip">$skip</option>
        </Select>
        
        <Input
          value={JSON.stringify(stage.config || {})}
          onChange={(e) => {
            try {
              const parsed = JSON.parse(e.target.value);
              updatePostJoinStage(join.id, stage.id, { config: parsed });
            } catch {}
          }}
          placeholder="{}"
          className="flex-1 font-mono text-xs"
        />
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => removePostJoinStage(join.id, stage.id)}
          className="h-6 w-6 p-0 text-red-600"
        >
          <X className="h-3 w-3" />
        </Button>
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Link className="h-4 w-4" />
          Advanced Join Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          variant="outline"
          size="sm"
          onClick={addJoin}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Join
        </Button>

        {/* Joins */}
        <div className="space-y-4">
          {joins.map((join, index) => (
            <div key={join.id} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className={`px-2 py-1 rounded text-xs font-medium border ${JOIN_TYPES[join.joinType]?.color}`}>
                    {JOIN_TYPES[join.joinType]?.name}
                  </div>
                  <span className="text-xs text-gray-500">
                    {JOIN_TYPES[join.joinType]?.description}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => moveJoin(join.id, 'up')}
                    disabled={index === 0}
                    className="h-6 w-6 p-0"
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => moveJoin(join.id, 'down')}
                    disabled={index === joins.length - 1}
                    className="h-6 w-6 p-0"
                  >
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeJoin(join.id)}
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Basic Join Configuration */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium">From Collection:</label>
                  <Select
                    value={join.from}
                    onChange={(e) => updateJoin(join.id, { from: e.target.value })}
                    className="w-full"
                  >
                    <option value="">Select collection</option>
                    {availableCollections.map(col => (
                      <option key={col.name} value={col.name}>{col.name}</option>
                    ))}
                  </Select>
                </div>
                
                <div>
                  <label className="text-xs font-medium">Join Type:</label>
                  <Select
                    value={join.joinType}
                    onChange={(e) => updateJoin(join.id, { joinType: e.target.value })}
                    className="w-full"
                  >
                    {Object.entries(JOIN_TYPES).map(([key, type]) => (
                      <option key={key} value={key}>{type.name}</option>
                    ))}
                  </Select>
                </div>
                
                <div>
                  <label className="text-xs font-medium">Local Field:</label>
                  <Select
                    value={join.localField}
                    onChange={(e) => updateJoin(join.id, { localField: e.target.value })}
                    className="w-full"
                  >
                    <option value="">Select field</option>
                    {availableFields.map(f => (
                      <option key={f.name} value={f.name}>{f.name}</option>
                    ))}
                  </Select>
                </div>
                
                <div>
                  <label className="text-xs font-medium">Foreign Field:</label>
                  <Input
                    value={join.foreignField}
                    onChange={(e) => updateJoin(join.id, { foreignField: e.target.value })}
                    placeholder="Field in target collection"
                    className="w-full"
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="text-xs font-medium">As (Alias):</label>
                  <Input
                    value={join.as}
                    onChange={(e) => updateJoin(join.id, { as: e.target.value })}
                    placeholder="Field name for joined data"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Join Conditions */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium">Join Conditions:</label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addJoinCondition(join.id)}
                    className="h-6 px-2 text-xs"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Condition
                  </Button>
                </div>
                <div className="space-y-2">
                  {(join.conditions || []).map(condition => renderJoinCondition(join, condition))}
                </div>
              </div>

              {/* Post-Join Pipeline */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium">Post-Join Pipeline:</label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addPostJoinStage(join.id)}
                    className="h-6 px-2 text-xs"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Stage
                  </Button>
                </div>
                <div className="space-y-2">
                  {(join.postJoinPipeline || []).map(stage => renderPostJoinStage(join, stage))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {joins.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Link className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No joins configured yet. Click "Add Join" to start building your join configuration.</p>
          </div>
        )}

        {joins.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm font-medium text-blue-800 mb-2">Generated Join Configuration:</div>
            <pre className="text-xs text-blue-700 bg-blue-100 p-2 rounded overflow-x-auto">
              {JSON.stringify(joins, null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdvancedJoinBuilder;
