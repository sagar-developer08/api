import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { 
  Plus, 
  Users, 
  UserPlus,
  Settings,
  Trash2,
  Mail,
  Shield,
  Crown,
  Eye
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { tenantService } from '../lib/api'
import { formatDateTime } from '../lib/utils'

export const TeamManagement = () => {
  const [teamMembers, setTeamMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [newInvite, setNewInvite] = useState({
    userId: '',
    email: '',
    role: 'developer'
  })
  
  const { tenant, user } = useAuth()

  const roles = [
    { 
      value: 'admin', 
      label: 'Admin', 
      description: 'Full access to all features',
      icon: Crown,
      color: 'text-red-600'
    },
    { 
      value: 'developer', 
      label: 'Developer', 
      description: 'Can create and manage APIs',
      icon: Shield,
      color: 'text-blue-600'
    },
    { 
      value: 'readonly', 
      label: 'Read Only', 
      description: 'Can view but not modify',
      icon: Eye,
      color: 'text-gray-600'
    }
  ]

  useEffect(() => {
    if (tenant) {
      loadTeamMembers()
    }
  }, [tenant])

  const loadTeamMembers = async () => {
    setLoading(true)
    try {
      const response = await tenantService.listRoles(tenant._id)
      setTeamMembers(response.data)
    } catch (error) {
      console.error('Failed to load team members:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInviteMember = async (e) => {
    e.preventDefault()
    try {
      await tenantService.assignRole(tenant._id, {
        userId: newInvite.userId,
        role: newInvite.role
      })
      setNewInvite({ userId: '', email: '', role: 'developer' })
      setShowInviteForm(false)
      await loadTeamMembers()
    } catch (error) {
      console.error('Failed to invite member:', error)
    }
  }

  const handleRoleChange = async (userId, newRole) => {
    try {
      await tenantService.assignRole(tenant._id, {
        userId,
        role: newRole
      })
      await loadTeamMembers()
    } catch (error) {
      console.error('Failed to update role:', error)
    }
  }

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Are you sure you want to remove this team member?')) {
      try {
        await tenantService.removeRole(tenant._id, userId)
        await loadTeamMembers()
      } catch (error) {
        console.error('Failed to remove member:', error)
      }
    }
  }

  const getRoleInfo = (roleValue) => {
    return roles.find(role => role.value === roleValue) || roles[1]
  }

  const getRoleBadgeVariant = (roleValue) => {
    switch (roleValue) {
      case 'admin': return 'destructive'
      case 'developer': return 'default'
      case 'readonly': return 'secondary'
      default: return 'outline'
    }
  }

  if (!tenant) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No tenant selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Please select a tenant to manage team members.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Management</h1>
          <p className="text-muted-foreground">
            Manage team members and their permissions for {tenant.name}
          </p>
        </div>
        <Button onClick={() => setShowInviteForm(true)}>
          <UserPlus className="mr-2 h-4 w-4" />
          Invite Member
        </Button>
      </div>

      {/* Role Information */}
      <div className="grid gap-4 md:grid-cols-3">
        {roles.map((role) => {
          const Icon = role.icon
          const memberCount = teamMembers.filter(member => member.role === role.value).length
          
          return (
            <Card key={role.value}>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Icon className={`h-5 w-5 ${role.color}`} />
                  <CardTitle className="text-lg">{role.label}</CardTitle>
                  <Badge variant="outline">{memberCount}</Badge>
                </div>
                <CardDescription>
                  {role.description}
                </CardDescription>
              </CardHeader>
            </Card>
          )
        })}
      </div>

      {/* Invite Member Form */}
      {showInviteForm && (
        <Card>
          <CardHeader>
            <CardTitle>Invite Team Member</CardTitle>
            <CardDescription>
              Add a new member to your team
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInviteMember} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">User ID</label>
                  <Input
                    value={newInvite.userId}
                    onChange={(e) => setNewInvite({ ...newInvite, userId: e.target.value })}
                    placeholder="User ID from user management"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email (Reference)</label>
                  <Input
                    type="email"
                    value={newInvite.email}
                    onChange={(e) => setNewInvite({ ...newInvite, email: e.target.value })}
                    placeholder="user@example.com"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {roles.map((role) => {
                    const Icon = role.icon
                    return (
                      <label 
                        key={role.value} 
                        className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                          newInvite.role === role.value 
                            ? 'border-primary bg-primary/5' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role.value}
                          checked={newInvite.role === role.value}
                          onChange={(e) => setNewInvite({ ...newInvite, role: e.target.value })}
                          className="sr-only"
                        />
                        <Icon className={`h-4 w-4 ${role.color}`} />
                        <div>
                          <div className="font-medium">{role.label}</div>
                          <div className="text-xs text-gray-500">{role.description}</div>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit">Send Invitation</Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowInviteForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Team Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            Current members and their roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : teamMembers.length > 0 ? (
            <div className="space-y-3">
              {teamMembers.map((member) => {
                const roleInfo = getRoleInfo(member.role)
                const Icon = roleInfo.icon
                const isCurrentUser = member.userId === user?.id
                
                return (
                  <div key={member._id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-gray-500" />
                      </div>
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {member.userId}
                          {isCurrentUser && <Badge variant="outline">You</Badge>}
                        </div>
                        <div className="text-sm text-gray-500">
                          Joined {formatDateTime(member.createdAt)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      {/* Role Badge */}
                      <div className="flex items-center space-x-2">
                        <Icon className={`h-4 w-4 ${roleInfo.color}`} />
                        <Badge variant={getRoleBadgeVariant(member.role)}>
                          {roleInfo.label}
                        </Badge>
                      </div>

                      {/* Role Change Dropdown */}
                      {!isCurrentUser && (
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.userId, e.target.value)}
                          className="text-sm border rounded px-2 py-1"
                        >
                          {roles.map((role) => (
                            <option key={role.value} value={role.value}>
                              {role.label}
                            </option>
                          ))}
                        </select>
                      )}

                      {/* Actions */}
                      {!isCurrentUser && (
                        <div className="flex items-center gap-1">
                          <Button variant="outline" size="sm">
                            <Mail className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleRemoveMember(member.userId)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="mx-auto h-8 w-8 text-gray-400" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900">No team members yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Invite your first team member to get started
              </p>
              <Button 
                className="mt-4"
                onClick={() => setShowInviteForm(true)}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Invite Member
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Permissions Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Role Permissions</CardTitle>
          <CardDescription>
            What each role can do in this tenant
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Permission</th>
                  <th className="text-center p-2">Admin</th>
                  <th className="text-center p-2">Developer</th>
                  <th className="text-center p-2">Read Only</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { permission: 'View APIs', admin: true, developer: true, readonly: true },
                  { permission: 'Create APIs', admin: true, developer: true, readonly: false },
                  { permission: 'Publish APIs', admin: true, developer: true, readonly: false },
                  { permission: 'Delete APIs', admin: true, developer: false, readonly: false },
                  { permission: 'Manage Connections', admin: true, developer: true, readonly: false },
                  { permission: 'Generate API Keys', admin: true, developer: true, readonly: false },
                  { permission: 'Manage Webhooks', admin: true, developer: true, readonly: false },
                  { permission: 'View Analytics', admin: true, developer: true, readonly: true },
                  { permission: 'Invite Team Members', admin: true, developer: false, readonly: false },
                  { permission: 'Manage Tenant Settings', admin: true, developer: false, readonly: false }
                ].map((perm, index) => (
                  <tr key={index} className="border-b">
                    <td className="p-2 font-medium">{perm.permission}</td>
                    <td className="text-center p-2">
                      {perm.admin ? (
                        <Badge variant="success" className="w-16">✓</Badge>
                      ) : (
                        <Badge variant="secondary" className="w-16">✗</Badge>
                      )}
                    </td>
                    <td className="text-center p-2">
                      {perm.developer ? (
                        <Badge variant="success" className="w-16">✓</Badge>
                      ) : (
                        <Badge variant="secondary" className="w-16">✗</Badge>
                      )}
                    </td>
                    <td className="text-center p-2">
                      {perm.readonly ? (
                        <Badge variant="success" className="w-16">✓</Badge>
                      ) : (
                        <Badge variant="secondary" className="w-16">✗</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
