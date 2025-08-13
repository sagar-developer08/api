import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'

import { 
  BarChart3, 
  Activity, 
  Database, 
  Key, 
  Plus,
  TrendingUp,
  Clock,
  Users,
  Zap,
  Code,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  AlertTriangle,
  Globe,
  Shield,
  Rocket,
  Star
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { analyticsService, apiManagementService, connectionService, apiKeyService } from '../lib/api'
import { formatNumber } from '../lib/utils'

export const Dashboard = () => {
  const { tenant, project } = useAuth()
  const navigate = useNavigate()
  const [metrics, setMetrics] = useState(null)
  const [apis, setApis] = useState([])
  const [connections, setConnections] = useState([])
  const [apiKeys, setApiKeys] = useState([])
  const [loading, setLoading] = useState(true)


  useEffect(() => {
    if (tenant) {
      loadDashboardData()
    }
  }, [tenant, project])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const [metricsRes, apisRes, connectionsRes, apiKeysRes] = await Promise.all([
        analyticsService.getMetrics().catch(() => ({ data: null })),
        apiManagementService.list().catch(() => ({ data: [] })),
        connectionService.list().catch(() => ({ data: [] })),
        apiKeyService.list().catch(() => ({ data: [] }))
      ])

      setMetrics(metricsRes.data)
      setApis(apisRes.data)
      setConnections(connectionsRes.data)
      setApiKeys(apiKeysRes.data)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!tenant) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <Database className="mx-auto h-16 w-16 text-gray-400" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-2 text-sm text-gray-500 max-w-sm">
            Please select a tenant from the header to view your dashboard.
          </p>
        </div>
      </div>
    )
  }

  const statsCards = [
    {
      title: 'Total APIs',
      value: apis.length,
      icon: Code,
      description: 'Published and draft APIs',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      trend: '+12%',
      trendUp: true
    },
    {
      title: 'Connections',
      value: connections.length,
      icon: Database,
      description: 'Database connections',
      color: 'text-success',
      bgColor: 'bg-success/10',
      trend: '+5%',
      trendUp: true
    },
    {
      title: 'API Keys',
      value: apiKeys.length,
      icon: Key,
      description: 'Active API keys',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      trend: '+8%',
      trendUp: true
    },
    {
      title: 'Requests Today',
      value: metrics?.requestsToday || 0,
      icon: Activity,
      description: 'API requests in last 24h',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      trend: '-2%',
      trendUp: false
    }
  ]

  return (
    <div className="flex-1 space-y-8 p-6 pb-16 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-8 bg-gradient-to-b from-primary to-accent rounded-full"></div>
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              Dashboard
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Welcome back! Here's an overview of your API ecosystem and recent activity.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button size="lg" onClick={() => navigate('/api-builder')} className="shadow-md">
            <Code className="mr-2 h-4 w-4" />
            Visual API Builder
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon
          const TrendIcon = stat.trendUp ? ArrowUpRight : ArrowDownRight
          return (
            <Card key={stat.title} variant="interactive" className="group cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <div className="flex items-baseline space-x-2">
                      <p className="text-3xl font-bold">{formatNumber(stat.value)}</p>
                      <div className={`flex items-center text-xs font-medium ${stat.trendUp ? 'text-success' : 'text-destructive'}`}>
                        <TrendIcon className="mr-1 h-3 w-3" />
                        {stat.trend}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {stat.description}
                    </p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-xl group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent APIs */}
        <Card variant="gradient" className="lg:col-span-2 overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle size="lg" className="flex items-center">
                  <Code className="mr-2 h-5 w-5 text-primary" />
                  Recent APIs
                </CardTitle>
                <CardDescription>
                  Your latest API definitions and their status
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/apis')}>
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-muted rounded-xl animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded animate-pulse" />
                      <div className="h-3 bg-muted/60 rounded animate-pulse w-3/4" />
                    </div>
                    <div className="w-16 h-6 bg-muted rounded-full animate-pulse" />
                  </div>
                ))}
              </div>
            ) : apis.length > 0 ? (
              <div className="space-y-4">
                {apis.slice(0, 5).map((api) => (
                  <div key={api._id} className="group flex items-center justify-between p-4 border border-border/50 rounded-xl hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 cursor-pointer">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                        <Zap className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{api.name}</p>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <span className="font-medium">{api.type}</span>
                          <span>•</span>
                          <Badge variant="outline" size="sm">{api.method}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge variant={api.published ? "success" : "muted"} size="sm">
                        {api.published ? (
                          <>
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Live
                          </>
                        ) : (
                          <>
                            <Clock className="mr-1 h-3 w-3" />
                            Draft
                          </>
                        )}
                      </Badge>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Rocket className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Ready to build your first API?</h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  Create powerful APIs visually with drag-and-drop interface and custom headers.
                </p>
                <div className="flex justify-center">
                  <Button onClick={() => navigate('/api-builder')} size="lg">
                    <Code className="mr-2 h-4 w-4" />
                    Start Visual API Builder
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions & System Status */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card variant="highlighted">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="mr-2 h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Common tasks and shortcuts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start h-11 hover:bg-primary/5 hover:border-primary/30"
                onClick={() => navigate('/api-builder')}
              >
                <Code className="mr-3 h-4 w-4" />
                <div className="text-left">
                  <div className="font-medium">Visual API Builder</div>
                  <div className="text-xs text-muted-foreground">Build APIs visually with custom headers</div>
                </div>
              </Button>
              <Button variant="outline" className="w-full justify-start h-11 hover:bg-success/5 hover:border-success/30" onClick={() => navigate('/connections')}>
                <Database className="mr-3 h-4 w-4" />
                <div className="text-left">
                  <div className="font-medium">Add Connection</div>
                  <div className="text-xs text-muted-foreground">Connect a database</div>
                </div>
              </Button>
              <Button variant="outline" className="w-full justify-start h-11 hover:bg-warning/5 hover:border-warning/30" onClick={() => navigate('/api-keys')}>
                <Key className="mr-3 h-4 w-4" />
                <div className="text-left">
                  <div className="font-medium">Generate API Key</div>
                  <div className="text-xs text-muted-foreground">Create access token</div>
                </div>
              </Button>
              <Button variant="outline" className="w-full justify-start h-11 hover:bg-accent/5 hover:border-accent/30" onClick={() => navigate('/team')}>
                <Users className="mr-3 h-4 w-4" />
                <div className="text-left">
                  <div className="font-medium">Invite Team Member</div>
                  <div className="text-xs text-muted-foreground">Collaborate together</div>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* System Health */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5 text-success" />
                System Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                  <span className="text-sm font-medium">API Gateway</span>
                </div>
                <Badge variant="success" size="sm">Operational</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                  <span className="text-sm font-medium">Database</span>
                </div>
                <Badge variant="success" size="sm">Healthy</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-warning rounded-full animate-pulse" />
                  <span className="text-sm font-medium">Cache Layer</span>
                </div>
                <Badge variant="warning" size="sm">Degraded</Badge>
              </div>
              <div className="pt-2 border-t border-border/50">
                <Button variant="ghost" size="sm" className="w-full text-xs">
                  <Globe className="mr-2 h-3 w-3" />
                  View Status Page
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Performance Metrics & Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="interactive">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-success" />
              Performance Overview
            </CardTitle>
            <CardDescription>
              API performance metrics for the last 24 hours
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-success/10 rounded-xl">
                  <div className="text-2xl font-bold text-success">{metrics?.avgResponseTime || 145}ms</div>
                  <div className="text-xs text-muted-foreground">Avg Response</div>
                </div>
                <div className="text-center p-4 bg-primary/10 rounded-xl">
                  <div className="text-2xl font-bold text-primary">{metrics?.successRate || 99.8}%</div>
                  <div className="text-xs text-muted-foreground">Success Rate</div>
                </div>
                <div className="text-center p-4 bg-accent/10 rounded-xl">
                  <div className="text-2xl font-bold text-accent">{formatNumber(metrics?.totalRequests || 12430)}</div>
                  <div className="text-xs text-muted-foreground">Total Requests</div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">P95 Response Time</span>
                  <span className="font-medium">280ms</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-success h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Error Rate</span>
                  <span className="font-medium text-success">0.2%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-destructive h-2 rounded-full" style={{ width: '2%' }}></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="interactive">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5 text-accent" />
              Recent Activity
            </CardTitle>
            <CardDescription>
              Latest events and system changes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { 
                  action: 'API created', 
                  item: 'User Management API', 
                  time: '2 minutes ago', 
                  icon: Plus, 
                  color: 'text-success',
                  bgColor: 'bg-success/10'
                },
                { 
                  action: 'Connection tested', 
                  item: 'Production DB', 
                  time: '5 minutes ago', 
                  icon: Database, 
                  color: 'text-primary',
                  bgColor: 'bg-primary/10'
                },
                { 
                  action: 'API published', 
                  item: 'Orders API', 
                  time: '1 hour ago', 
                  icon: Globe, 
                  color: 'text-warning',
                  bgColor: 'bg-warning/10'
                },
                { 
                  action: 'Team member invited', 
                  item: 'john.doe@example.com', 
                  time: '3 hours ago', 
                  icon: Users, 
                  color: 'text-accent',
                  bgColor: 'bg-accent/10'
                }
              ].map((activity, index) => {
                const ActivityIcon = activity.icon
                return (
                  <div key={index} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                    <div className={`w-10 h-10 ${activity.bgColor} rounded-xl flex items-center justify-center`}>
                      <ActivityIcon className={`h-4 w-4 ${activity.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        {activity.action}: <span className="text-primary">{activity.item}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
                  </div>
                )
              })}
            </div>
            <div className="pt-4 border-t border-border/50">
              <Button variant="ghost" size="sm" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                View All Activity
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>


    </div>
  )
}
