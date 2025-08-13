import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { 
  BarChart3, 
  Activity, 
  Clock,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Calendar,
  Filter,
  Download,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Zap
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { analyticsService } from '../lib/api'
import { formatNumber, formatDateTime } from '../lib/utils'

export const Analytics = () => {
  const [metrics, setMetrics] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('24h')
  const [refreshing, setRefreshing] = useState(false)
  
  const { tenant } = useAuth()

  useEffect(() => {
    if (tenant) {
      loadAnalyticsData()
    }
  }, [tenant, timeRange])

  const loadAnalyticsData = async () => {
    setLoading(true)
    try {
      const [metricsRes, logsRes] = await Promise.all([
        analyticsService.getMetrics(),
        analyticsService.getLogs()
      ])

      setMetrics(metricsRes.data)
      setLogs(logsRes.data)
    } catch (error) {
      console.error('Failed to load analytics data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadAnalyticsData()
    setRefreshing(false)
  }

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return 'text-green-600'
    if (status >= 400 && status < 500) return 'text-yellow-600'
    if (status >= 500) return 'text-red-600'
    return 'text-gray-600'
  }

  const getStatusIcon = (status) => {
    if (status >= 200 && status < 300) return <CheckCircle className="h-4 w-4 text-green-600" />
    if (status >= 400 && status < 500) return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    if (status >= 500) return <XCircle className="h-4 w-4 text-red-600" />
    return <Activity className="h-4 w-4 text-gray-600" />
  }

  if (!tenant) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Please select a tenant to view analytics.
          </p>
        </div>
      </div>
    )
  }

  const statsCards = [
    {
      title: 'Total Requests',
      value: metrics?.totalRequests || 0,
      change: '+12%',
      trend: 'up',
      icon: Activity,
      color: 'text-blue-600'
    },
    {
      title: 'Success Rate',
      value: `${metrics?.successRate || 0}%`,
      change: '+2.1%',
      trend: 'up',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      title: 'Avg Response Time',
      value: `${metrics?.avgResponseTime || 0}ms`,
      change: '-15ms',
      trend: 'down',
      icon: Clock,
      color: 'text-purple-600'
    },
    {
      title: 'Error Rate',
      value: `${metrics?.errorRate || 0}%`,
      change: '-0.5%',
      trend: 'down',
      icon: AlertTriangle,
      color: 'text-orange-600'
    }
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Monitor API performance and usage metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 border rounded-md">
            {['1h', '24h', '7d', '30d'].map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setTimeRange(range)}
              >
                {range}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon
          const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown
          const trendColor = stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
          
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className={`flex items-center text-xs ${trendColor}`}>
                  <TrendIcon className="mr-1 h-3 w-3" />
                  {stat.change}
                  <span className="text-muted-foreground ml-1">vs last period</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts and Detailed Metrics */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Request Volume Chart */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Request Volume</CardTitle>
            <CardDescription>
              API requests over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border border-dashed rounded-lg">
              <div className="text-center">
                <BarChart3 className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">Chart visualization coming soon</p>
                <p className="text-xs text-gray-400">Will integrate with Chart.js or Recharts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Response Time Chart */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Response Times</CardTitle>
            <CardDescription>
              Average response time trends
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border border-dashed rounded-lg">
              <div className="text-center">
                <Clock className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">Response time chart</p>
                <p className="text-xs text-gray-400">P50, P95, P99 percentiles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Code Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Status Code Distribution</CardTitle>
          <CardDescription>
            HTTP status codes breakdown
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { code: '2xx', label: 'Success', count: metrics?.status2xx || 0, color: 'bg-green-500' },
              { code: '3xx', label: 'Redirect', count: metrics?.status3xx || 0, color: 'bg-blue-500' },
              { code: '4xx', label: 'Client Error', count: metrics?.status4xx || 0, color: 'bg-yellow-500' },
              { code: '5xx', label: 'Server Error', count: metrics?.status5xx || 0, color: 'bg-red-500' },
              { code: 'Total', label: 'All Requests', count: metrics?.totalRequests || 0, color: 'bg-gray-500' }
            ].map((status) => (
              <div key={status.code} className="text-center">
                <div className={`w-full h-2 ${status.color} rounded mb-2`}></div>
                <div className="text-2xl font-bold">{formatNumber(status.count)}</div>
                <div className="text-sm text-gray-500">{status.label}</div>
                <div className="text-xs text-gray-400">{status.code}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Request Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Requests</CardTitle>
          <CardDescription>
            Latest API request logs
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : logs.length > 0 ? (
            <div className="space-y-3">
              {logs.slice(0, 10).map((log, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(log.status)}
                    <div>
                      <div className="font-medium">/{log.apiSlug}</div>
                      <div className="text-sm text-gray-500">
                        {log.ip} • {log.durationMs}ms
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge 
                      variant={log.status >= 200 && log.status < 300 ? "success" : "destructive"}
                      className="font-mono"
                    >
                      {log.status}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {formatDateTime(log.at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Activity className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">No request logs yet</p>
              <p className="text-xs text-gray-400">Logs will appear as APIs are called</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top APIs */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top APIs</CardTitle>
            <CardDescription>
              Most frequently called APIs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { name: 'User Management API', requests: 1234, change: '+15%' },
                { name: 'Orders API', requests: 987, change: '+8%' },
                { name: 'Products API', requests: 654, change: '-2%' },
                { name: 'Analytics API', requests: 321, change: '+25%' }
              ].map((api, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-primary" />
                    <span className="font-medium">{api.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{formatNumber(api.requests)}</span>
                    <span className={`text-xs ${api.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                      {api.change}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>
              Key performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">P50 Response Time</span>
                <span className="font-medium">{metrics?.p50ResponseTime || 0}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">P95 Response Time</span>
                <span className="font-medium">{metrics?.p95ResponseTime || 0}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">P99 Response Time</span>
                <span className="font-medium">{metrics?.p99ResponseTime || 0}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Requests/Minute</span>
                <span className="font-medium">{metrics?.requestsPerMinute || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Active API Keys</span>
                <span className="font-medium">{metrics?.activeApiKeys || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Webhook Deliveries</span>
                <span className="font-medium">{metrics?.webhookDeliveries || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
