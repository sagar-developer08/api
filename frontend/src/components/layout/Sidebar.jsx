import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { 
  Home, 
  Database, 
  Code, 
  Key, 
  Webhook, 
  BarChart3, 
  Settings, 
  Users,
  Building,
  LogOut,
  Zap,
  ChevronRight,
  BookOpen
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

const navigationSections = [
  {
    title: 'Main',
    items: [
      {
        title: 'Dashboard',
        href: '/',
        icon: Home,
        description: 'Overview & metrics'
      },
      {
        title: 'APIs',
        href: '/apis',
        icon: Code,
        description: 'Manage your APIs'
      },
      {
        title: 'Connections',
        href: '/connections',
        icon: Database,
        description: 'Database connections'
      }
    ]
  },
  {
    title: 'Integration',
    items: [
      {
        title: 'API Keys',
        href: '/api-keys',
        icon: Key,
        description: 'Authentication keys'
      },
      {
        title: 'Webhooks',
        href: '/webhooks',
        icon: Webhook,
        description: 'Event notifications'
      },
      {
        title: 'Analytics',
        href: '/analytics',
        icon: BarChart3,
        description: 'Usage insights'
      },
      {
        title: 'MongoDB Demo',
        href: '/mongo-demo',
        icon: BookOpen,
        description: 'Query features demo'
      }
    ]
  },
  {
    title: 'Management',
    items: [
      {
        title: 'Team',
        href: '/team',
        icon: Users,
        description: 'Team members'
      },
      {
        title: 'Tenants',
        href: '/tenants',
        icon: Building,
        description: 'Organizations'
      },
      {
        title: 'Settings',
        href: '/settings',
        icon: Settings,
        description: 'Configuration'
      }
    ]
  }
]

export const Sidebar = ({ className }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout, user, tenant, project } = useAuth()

  return (
    <div className={cn("h-full flex flex-col bg-sidebar border-r border-sidebar-border shadow-strong", className)}>
      <div className="flex-1 flex flex-col min-h-0">
        {/* Logo & Brand */}
        <div className="px-6 py-6 border-b border-sidebar-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-sidebar-primary to-accent rounded-lg flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-sidebar-foreground">
                API Builder
              </h2>
              <p className="text-xs text-sidebar-foreground/60">
                Professional Platform
              </p>
            </div>
          </div>
          
          {/* Current Context */}
          {tenant && (
            <div className="mt-4 p-3 bg-sidebar-accent rounded-lg border border-sidebar-border/50">
              <div className="text-xs text-sidebar-foreground/60 uppercase tracking-wide font-medium">
                Active Workspace
              </div>
              <div className="font-semibold text-sidebar-foreground mt-1 flex items-center justify-between">
                <span className="truncate">{tenant.name}</span>
                <Badge variant="outline" className="text-xs border-sidebar-border">
                  {project ? 'Project' : 'All'}
                </Badge>
              </div>
              {project && (
                <div className="mt-2 pt-2 border-t border-sidebar-border/30">
                  <div className="text-xs text-sidebar-foreground/60">Project</div>
                  <div className="font-medium text-sidebar-foreground/90 truncate">{project.name}</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 px-3 py-4 overflow-y-auto">
          {navigationSections.map((section, sectionIndex) => (
            <div key={section.title} className={cn("space-y-1", sectionIndex > 0 && "mt-6")}>
              <div className="px-3 py-2">
                <h3 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
                  {section.title}
                </h3>
              </div>
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.href
                
                return (
                  <button
                    key={item.href}
                    onClick={() => navigate(item.href)}
                    className={cn(
                      "w-full group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200",
                      "hover:bg-sidebar-accent focus:outline-none focus:ring-2 focus:ring-sidebar-ring focus:ring-offset-1 focus:ring-offset-sidebar",
                      isActive 
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm" 
                        : "text-sidebar-foreground/80 hover:text-sidebar-foreground"
                    )}
                  >
                    <Icon className={cn(
                      "mr-3 h-4 w-4 flex-shrink-0 transition-colors",
                      isActive ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground"
                    )} />
                    <div className="flex-1 text-left">
                      <div className="font-medium">{item.title}</div>
                      <div className={cn(
                        "text-xs transition-colors",
                        isActive 
                          ? "text-sidebar-primary-foreground/80" 
                          : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/70"
                      )}>
                        {item.description}
                      </div>
                    </div>
                    {isActive && (
                      <ChevronRight className="h-3 w-3 text-sidebar-primary-foreground/60" />
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {/* User Profile & Logout */}
        <div className="px-3 py-4 border-t border-sidebar-border/50 bg-sidebar-accent/30">
          <div className="px-3 py-3 bg-sidebar-accent rounded-lg border border-sidebar-border/50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-sidebar-primary to-accent rounded-full flex items-center justify-center text-white text-sm font-bold">
                {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-sidebar-foreground truncate">
                  {user?.name || 'User'}
                </div>
                <div className="text-xs text-sidebar-foreground/60 truncate">
                  {user?.email}
                </div>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-3 text-destructive hover:text-destructive hover:bg-destructive/10 justify-start h-8"
              onClick={logout}
            >
              <LogOut className="mr-2 h-3 w-3" />
              <span className="text-xs">Sign out</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
