import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';
import { Input } from '../ui/Input';
import {
  Play,
  Save,
  Copy,
  CheckCircle,
  XCircle,
  Code,
  RefreshCw,
  FileJson
} from 'lucide-react';

/**
 * API Tester component for testing API configurations directly in the visual builder
 */
export const ApiTester = ({ 
  apiConfig, 
  operationType, 
  apiUrl,
  onSaveExample = () => {}
}) => {
  // Generate HTTP method based on operation type
  const getHttpMethod = () => {
    switch (operationType) {
      case 'create': return 'POST';
      case 'update': return 'PUT';
      case 'delete': return 'DELETE';
      case 'find':
      default: return 'GET';
    }
  };
  
  // Generate request body for CREATE operations
  const generateCreateRequest = (config) => {
    if (!config) return {};
    
    // If there's a sample request body, use it
    if (config.sampleRequestBody && Object.keys(config.sampleRequestBody).length > 0) {
      return config.sampleRequestBody;
    }
    
    // Otherwise generate from schema
    if (config.requestBodySchema && config.requestBodySchema.properties) {
      const example = {};
      Object.entries(config.requestBodySchema.properties).forEach(([key, prop]) => {
        // Generate sample value based on type
        switch (prop.type) {
          case 'string':
            example[key] = prop.example || prop.default || `Sample ${key}`;
            break;
          case 'number':
          case 'integer':
            example[key] = prop.example || prop.default || 0;
            break;
          case 'boolean':
            example[key] = prop.example || prop.default || false;
            break;
          case 'array':
            example[key] = prop.example || prop.default || [];
            break;
          case 'object':
            example[key] = prop.example || prop.default || {};
            break;
          default:
            example[key] = null;
        }
      });
      return example;
    }
    
    // Fallback to empty object
    return {};
  };
  
  // Generate request body for UPDATE operations
  const generateUpdateRequest = (config) => {
    if (!config) return { filter: {}, update: { $set: {} }, operation: 'updateOne', options: {} };
    
    return {
      filter: config.filter || {},
      update: config.update || { $set: {} },
      operation: config.operation || 'updateOne',
      options: config.options || { upsert: false }
    };
  };
  
  // Generate request body for DELETE operations
  const generateDeleteRequest = (config) => {
    if (!config) return { filter: {}, operation: 'deleteOne', options: {} };
    
    return {
      filter: config.filter || {},
      operation: config.operation || 'deleteOne',
      options: config.options || {}
    };
  };
  
  // Generate request body for FIND operations
  const generateFindRequest = (config) => {
    // For GET requests, we'll return query parameters
    // These will be shown in the URL preview
    return {};
  };
  
  // Initialize state
  const [requestBody, setRequestBody] = useState(() => {
    try {
      // Generate initial request body based on operation type
      switch (operationType) {
        case 'create':
          return JSON.stringify(generateCreateRequest(apiConfig), null, 2);
        case 'update':
          return JSON.stringify(generateUpdateRequest(apiConfig), null, 2);
        case 'delete':
          return JSON.stringify(generateDeleteRequest(apiConfig), null, 2);
        case 'find':
        default:
          return JSON.stringify(generateFindRequest(apiConfig), null, 2);
      }
    } catch (error) {
      console.error("Error generating initial request body:", error);
      return "{}";
    }
  });
  
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statusCode, setStatusCode] = useState(null);
  const [responseTime, setResponseTime] = useState(null);
  
  // Generate URL with query parameters for GET requests
  const getRequestUrl = () => {
    if (getHttpMethod() === 'GET' && apiConfig) {
      const params = new URLSearchParams();
      
      if (apiConfig.filter && Object.keys(apiConfig.filter).length > 0) {
        params.append('filter', JSON.stringify(apiConfig.filter));
      }
      
      if (apiConfig.projection && Object.keys(apiConfig.projection).length > 0) {
        params.append('projection', JSON.stringify(apiConfig.projection));
      }
      
      if (apiConfig.sort && Object.keys(apiConfig.sort).length > 0) {
        params.append('sort', JSON.stringify(apiConfig.sort));
      }
      
      if (apiConfig.limit && apiConfig.limit !== 1000) {
        params.append('limit', apiConfig.limit.toString());
      }
      
      if (apiConfig.skip && apiConfig.skip > 0) {
        params.append('skip', apiConfig.skip.toString());
      }
      
      if (apiConfig.distinct) {
        params.append('distinct', apiConfig.distinct);
      }
      
      if (apiConfig.count) {
        params.append('count', 'true');
      }
      
      if (apiConfig.estimatedCount) {
        params.append('estimatedCount', 'true');
      }
      
      const queryString = params.toString();
      return `${apiUrl}${queryString ? `?${queryString}` : ''}`;
    }
    
    return apiUrl;
  };
  
  // Execute the API request
  const executeRequest = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    setStatusCode(null);
    
    try {
      const startTime = Date.now();
      
      const method = getHttpMethod();
      const url = getRequestUrl();
      
      const options = {
        method,
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      // Add request body for non-GET requests
      if (method !== 'GET') {
        try {
          options.body = requestBody;
        } catch (err) {
          setError(`Invalid JSON: ${err.message}`);
          setLoading(false);
          return;
        }
      }
      
      const response = await fetch(url, options);
      const endTime = Date.now();
      setResponseTime(endTime - startTime);
      
      setStatusCode(response.status);
      
      // Parse response
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        setResponse(data);
      } else {
        const text = await response.text();
        setResponse(text);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  // Format JSON for display
  const formatJson = (json) => {
    if (typeof json === 'string') {
      try {
        return JSON.stringify(JSON.parse(json), null, 2);
      } catch {
        return json;
      }
    }
    return JSON.stringify(json, null, 2);
  };
  
  // Copy response to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };
  
  // Save as example
  const saveAsExample = () => {
    try {
      const parsedBody = JSON.parse(requestBody);
      onSaveExample(parsedBody);
    } catch (err) {
      setError(`Invalid JSON: ${err.message}`);
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="bg-gray-50 border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <span className={`px-2 py-1 text-xs font-medium rounded ${
              getHttpMethod() === 'GET' ? 'bg-blue-100 text-blue-800' :
              getHttpMethod() === 'POST' ? 'bg-green-100 text-green-800' :
              getHttpMethod() === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {getHttpMethod()}
            </span>
            <span className="ml-2 text-sm font-mono truncate max-w-md">
              {getRequestUrl()}
            </span>
          </div>
          <Button 
            size="sm" 
            onClick={executeRequest}
            disabled={loading}
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Play className="h-4 w-4 mr-1" />
            )}
            Test API
          </Button>
        </div>
        
        {getHttpMethod() !== 'GET' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Request Body</label>
              <div className="flex space-x-1">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={saveAsExample}
                >
                  <Save className="h-3 w-3 mr-1" />
                  Save as Example
                </Button>
              </div>
            </div>
            <Textarea
              value={requestBody}
              onChange={(e) => setRequestBody(e.target.value)}
              className="font-mono text-sm h-32"
            />
          </div>
        )}
      </div>
      
      {(response || error) && (
        <div className="border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between p-3 bg-gray-50 border-b">
            <div className="flex items-center">
              {statusCode && (
                <span className={`px-2 py-1 text-xs font-medium rounded mr-2 ${
                  statusCode >= 200 && statusCode < 300 ? 'bg-green-100 text-green-800' :
                  statusCode >= 400 ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {statusCode}
                </span>
              )}
              <span className="text-sm font-medium">
                {error ? 'Error' : 'Response'}
                {responseTime !== null && ` (${responseTime}ms)`}
              </span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copyToClipboard(formatJson(error || response))}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <div className="p-3 bg-gray-900 text-gray-100 overflow-auto max-h-80">
            <pre className="text-xs">
              {error ? error : formatJson(response)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiTester;