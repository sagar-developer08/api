import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { 
  Plus, 
  Building, 
  Users,
  Settings,
  Trash2,
  FolderPlus
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { tenantService } from '../lib/api'
import { formatDateTime } from '../lib/utils'

export const TenantManagement = () => {
  const [tenants, setTenants] = useState([])
  const [projects, setProjects] = useState({})
  const [loading, setLoading] = useState(true)
  const [showCreateTenant, setShowCreateTenant] = useState(false)
  const [showCreateProject, setShowCreateProject] = useState(null)
  const [newTenant, setNewTenant] = useState({ name: '', slug: '' })
  const [newProject, setNewProject] = useState({ name: '', slug: '' })
  
  const { user, tenant: currentTenant, switchTenant } = useAuth()

  useEffect(() => {
    loadTenants()
  }, [])

  const loadTenants = async () => {
    setLoading(true)
    try {
      const response = await tenantService.list()
      setTenants(response.data)
      
      // Load projects for each tenant
      const projectsData = {}
      for (const tenant of response.data) {
        try {
          const projectsResponse = await tenantService.listProjects(tenant._id)
          projectsData[tenant._id] = projectsResponse.data
        } catch (error) {
          projectsData[tenant._id] = []
        }
      }
      setProjects(projectsData)
    } catch (error) {
      console.error('Failed to load tenants:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTenant = async (e) => {
    e.preventDefault()
    try {
      await tenantService.create(newTenant)
      setNewTenant({ name: '', slug: '' })
      setShowCreateTenant(false)
      await loadTenants()
    } catch (error) {
      console.error('Failed to create tenant:', error)
    }
  }

  const handleCreateProject = async (e, tenantId) => {
    e.preventDefault()
    try {
      await tenantService.createProject(tenantId, newProject)
      setNewProject({ name: '', slug: '' })
      setShowCreateProject(null)
      await loadTenants()
    } catch (error) {
      console.error('Failed to create project:', error)
    }
  }

  const generateSlug = (name) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenants & Projects</h1>
          <p className="text-muted-foreground">
            Manage your organizations and projects
          </p>
        </div>
        <Button onClick={() => setShowCreateTenant(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Tenant
        </Button>
      </div>

      {/* Create Tenant Form */}
      {showCreateTenant && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Tenant</CardTitle>
            <CardDescription>
              Set up a new organization or workspace
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTenant} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tenant Name</label>
                  <Input
                    value={newTenant.name}
                    onChange={(e) => {
                      const name = e.target.value
                      setNewTenant({
                        name,
                        slug: generateSlug(name)
                      })
                    }}
                    placeholder="My Organization"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Slug</label>
                  <Input
                    value={newTenant.slug}
                    onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value })}
                    placeholder="my-organization"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Tenant</Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateTenant(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tenants List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {tenants.map((tenant) => (
            <Card key={tenant._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Building className="h-6 w-6 text-primary" />
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {tenant.name}
                        {currentTenant?._id === tenant._id && (
                          <Badge variant="success">Current</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>
                        /{tenant.slug} • Created {formatDateTime(tenant.createdAt)}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowCreateProject(tenant._id)}
                    >
                      <FolderPlus className="mr-2 h-4 w-4" />
                      Add Project
                    </Button>
                    {currentTenant?._id !== tenant._id && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => switchTenant(tenant)}
                      >
                        Switch
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              {/* Create Project Form */}
              {showCreateProject === tenant._id && (
                <CardContent className="border-t">
                  <form onSubmit={(e) => handleCreateProject(e, tenant._id)} className="space-y-4">
                    <h4 className="font-medium">Create New Project</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Project Name</label>
                        <Input
                          value={newProject.name}
                          onChange={(e) => {
                            const name = e.target.value
                            setNewProject({
                              name,
                              slug: generateSlug(name)
                            })
                          }}
                          placeholder="My Project"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Slug</label>
                        <Input
                          value={newProject.slug}
                          onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })}
                          placeholder="my-project"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" size="sm">Create Project</Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowCreateProject(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              )}

              {/* Projects List */}
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Projects</h4>
                    <span className="text-sm text-muted-foreground">
                      {projects[tenant._id]?.length || 0} projects
                    </span>
                  </div>
                  {projects[tenant._id]?.length > 0 ? (
                    <div className="grid gap-2">
                      {projects[tenant._id].map((project) => (
                        <div 
                          key={project._id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                            <span className="font-medium">{project.name}</span>
                            <span className="text-sm text-muted-foreground">/{project.slug}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {formatDateTime(project.createdAt)}
                            </span>
                            <Button variant="ghost" size="sm">
                              <Settings className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border border-dashed rounded-lg">
                      <FolderPlus className="mx-auto h-8 w-8 text-gray-400" />
                      <p className="mt-2 text-sm text-gray-500">No projects yet</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-2"
                        onClick={() => setShowCreateProject(tenant._id)}
                      >
                        Create first project
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tenants.length === 0 && !loading && (
        <div className="text-center py-12">
          <Building className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No tenants yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Create your first tenant to get started
          </p>
          <Button 
            className="mt-4"
            onClick={() => setShowCreateTenant(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Tenant
          </Button>
        </div>
      )}
    </div>
  )
}
