import React, { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { 
  Bell, 
  Menu,
  ChevronDown,
  Plus,
  Zap,
  Search,
  HelpCircle,
  Settings,
  User,
  LogOut,
  Command,
  Moon,
  Sun,
  Building,
  Layers3
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { tenantService } from '../../lib/api'
import { cn } from '../../lib/utils'

export const Header = ({ onMenuClick }) => {
  const { user, tenant, project, switchTenant, switchProject, logout } = useAuth()
  const { theme, toggleTheme, isDark } = useTheme()
  const [tenants, setTenants] = useState([])
  const [projects, setProjects] = useState([])
  const [showTenantDropdown, setShowTenantDropdown] = useState(false)
  const [showProjectDropdown, setShowProjectDropdown] = useState(false)
  const [showUserDropdown, setShowUserDropdown] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    loadTenants()
  }, [])

  useEffect(() => {
    if (tenant) {
      loadProjects()
    }
  }, [tenant])

  useEffect(() => {
    // Close dropdowns when clicking outside
    const handleClickOutside = () => {
      setShowTenantDropdown(false)
      setShowProjectDropdown(false)
      setShowUserDropdown(false)
      setShowNotifications(false)
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const loadTenants = async () => {
    try {
      const response = await tenantService.list()
      setTenants(response.data)
    } catch (error) {
      console.error('Failed to load tenants:', error)
    }
  }

  const loadProjects = async () => {
    if (!tenant) return
    try {
      const response = await tenantService.listProjects(tenant._id || tenant.id)
      setProjects(response.data)
    } catch (error) {
      console.error('Failed to load projects:', error)
    }
  }

  const notifications = [
    { id: 1, title: 'API Deployment Complete', message: 'Your User Management API is now live', time: '2m ago', unread: true },
    { id: 2, title: 'High API Usage Alert', message: 'Orders API exceeded 80% of rate limit', time: '1h ago', unread: true },
    { id: 3, title: 'Team Member Invited', message: 'john@example.com has been added to your team', time: '3h ago', unread: false },
  ]

  const unreadCount = notifications.filter(n => n.unread).length

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-soft">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search APIs, docs, and more..."
              className="w-96 pl-10 pr-4 py-2 text-sm bg-muted/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              <Command className="h-2 w-2" />
              K
            </kbd>
          </div>
        </div>

        {/* Center Section - Context Selectors */}
        <div className="flex items-center space-x-3">
          {/* Tenant Selector */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="outline"
              onClick={() => setShowTenantDropdown(!showTenantDropdown)}
              className="min-w-[160px] justify-between bg-background hover:bg-muted/50"
            >
              <div className="flex items-center space-x-2">
                <Building className="h-4 w-4 text-muted-foreground" />
                <span className="truncate font-medium">
                  {tenant ? tenant.name : 'Select Workspace'}
                </span>
              </div>
              <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
            </Button>
            
            {showTenantDropdown && (
              <div className="absolute top-full mt-2 w-72 bg-popover border border-border rounded-lg shadow-strong z-50 animate-scale-in">
                <div className="p-3">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                    Workspaces
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start mb-2 h-8"
                    onClick={() => {
                      setShowTenantDropdown(false)
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Workspace
                  </Button>
                  <div className="space-y-1">
                    {tenants.map((t) => (
                      <Button
                        key={t._id}
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "w-full justify-start h-9",
                          tenant?._id === t._id && "bg-primary/10 text-primary"
                        )}
                        onClick={() => {
                          switchTenant(t)
                          setShowTenantDropdown(false)
                        }}
                      >
                        <Building className="mr-2 h-4 w-4" />
                        <span className="flex-1 text-left truncate">{t.name}</span>
                        {tenant?._id === t._id && (
                          <Badge variant="secondary" className="text-xs">Active</Badge>
                        )}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Project Selector */}
          {tenant && (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <Button
                variant="outline"
                onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                className="min-w-[140px] justify-between bg-background hover:bg-muted/50"
              >
                <div className="flex items-center space-x-2">
                  <Layers3 className="h-4 w-4 text-muted-foreground" />
                  <span className="truncate font-medium">
                    {project ? project.name : 'All Projects'}
                  </span>
                </div>
                <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
              </Button>
              
              {showProjectDropdown && (
                <div className="absolute top-full mt-2 w-64 bg-popover border border-border rounded-lg shadow-strong z-50 animate-scale-in">
                  <div className="p-3">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                      Projects
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start mb-2 h-8"
                      onClick={() => {
                        setShowProjectDropdown(false)
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create Project
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "w-full justify-start mb-2 h-9",
                        !project && "bg-primary/10 text-primary"
                      )}
                      onClick={() => {
                        switchProject(null)
                        setShowProjectDropdown(false)
                      }}
                    >
                      <Layers3 className="mr-2 h-4 w-4" />
                      <span className="flex-1 text-left">All Projects</span>
                      {!project && (
                        <Badge variant="secondary" className="text-xs">Active</Badge>
                      )}
                    </Button>
                    <div className="space-y-1">
                      {projects.map((p) => (
                        <Button
                          key={p._id}
                          variant="ghost"
                          size="sm"
                          className={cn(
                            "w-full justify-start h-9",
                            project?._id === p._id && "bg-primary/10 text-primary"
                          )}
                          onClick={() => {
                            switchProject(p)
                            setShowProjectDropdown(false)
                          }}
                        >
                          <Layers3 className="mr-2 h-4 w-4" />
                          <span className="flex-1 text-left truncate">{p.name}</span>
                          {project?._id === p._id && (
                            <Badge variant="secondary" className="text-xs">Active</Badge>
                          )}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-2">
          {/* Quick Actions - Removed New API button, use Visual Builder instead */}
          
          {/* Help */}
          <Button variant="ghost" size="icon" className="hidden md:flex">
            <HelpCircle className="h-4 w-4" />
          </Button>

          {/* Theme Toggle */}
          <Button 
            variant="ghost" 
            size="icon"
            onClick={toggleTheme}
            className="hidden md:flex"
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {/* Notifications */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>

            {showNotifications && (
              <div className="absolute top-full right-0 mt-2 w-96 bg-popover border border-border rounded-lg shadow-strong z-50 animate-scale-in">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">Notifications</h3>
                    <Button variant="ghost" size="sm" className="text-xs">
                      Mark all read
                    </Button>
                  </div>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={cn(
                          "p-3 rounded-lg border transition-colors cursor-pointer",
                          notification.unread 
                            ? "bg-primary/5 border-primary/20" 
                            : "bg-muted/30 border-border/50"
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{notification.title}</p>
                            <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                          </div>
                          <span className="text-xs text-muted-foreground ml-2">{notification.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 px-3"
            >
              <div className="w-7 h-7 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white text-sm font-semibold">
                {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </div>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </Button>

            {showUserDropdown && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-popover border border-border rounded-lg shadow-strong z-50 animate-scale-in">
                <div className="p-3">
                  <div className="flex items-center space-x-3 pb-3 border-b border-border">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white font-semibold">
                      {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{user?.name || 'User'}</p>
                      <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-1 pt-3">
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Button>
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Button>
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <HelpCircle className="mr-2 h-4 w-4" />
                      Help & Support
                    </Button>
                    <div className="border-t border-border my-2"></div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        logout()
                        setShowUserDropdown(false)
                      }}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
