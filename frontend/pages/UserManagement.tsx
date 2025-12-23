/**
 * User Management Page
 * 
 * CRITICAL: This page handles user CRUD operations with RBAC.
 * Access is strictly controlled:
 * - Only admins can view this page
 * - Only admins can create, edit, delete users
 * - Last admin protection is enforced
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  KeyRound, 
  UserCheck, 
  UserX, 
  Shield, 
  Users,
  Eye,
  EyeOff,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { usersApi } from '@/lib/api';

interface User {
  id: string;
  employeeCode: string;
  username: string;
  fullName: string;
  role: 'admin' | 'manager' | 'staff';
  phone: string;
  landline?: string;
  email?: string;
  city?: string;
  address?: string;
  joiningDate: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

interface FormData {
  username: string;
  password: string;
  fullName: string;
  role: 'admin' | 'manager' | 'staff';
  phone: string;
  landline: string;
  email: string;
  city: string;
  address: string;
  joiningDate: string;
  status: 'active' | 'inactive';
}

const initialFormData: FormData = {
  username: '',
  password: '',
  fullName: '',
  role: 'staff',
  phone: '',
  landline: '',
  email: '',
  city: '',
  address: '',
  joiningDate: new Date().toISOString().split('T')[0],
  status: 'active',
};

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // State
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'admin' | 'manager' | 'staff'>('all');
  
  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  
  // Check if current user is admin
  const isAdmin = currentUser?.role === 'admin';
  
  // Redirect non-admins
  useEffect(() => {
    if (!isAdmin) {
      toast({
        title: 'Access Denied',
        description: 'Only administrators can access user management',
        variant: 'destructive',
      });
      navigate('/');
    }
  }, [isAdmin, navigate, toast]);
  
  // Load users
  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await usersApi.getAll();
      if (response.data?.success) {
        setUsers(response.data.data);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error?.message || 'Failed to load users',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    }
  }, [isAdmin]);
  
  // Filter users
  const filteredUsers = users
    .filter(u => {
      if (activeTab === 'all') return true;
      return u.role === activeTab;
    })
    .filter(u => {
      if (!search) return true;
      const searchLower = search.toLowerCase();
      return (
        u.fullName.toLowerCase().includes(searchLower) ||
        u.username.toLowerCase().includes(searchLower) ||
        u.employeeCode.toLowerCase().includes(searchLower) ||
        u.phone.includes(search) ||
        (u.email && u.email.toLowerCase().includes(searchLower))
      );
    });
  
  // Count by role
  const adminCount = users.filter(u => u.role === 'admin').length;
  const managerCount = users.filter(u => u.role === 'manager').length;
  const staffCount = users.filter(u => u.role === 'staff').length;
  
  // Form validation
  const validateForm = async (): Promise<boolean> => {
    const errors: string[] = [];
    
    if (!formData.fullName || formData.fullName.trim().length < 2) {
      errors.push('Full name is required (minimum 2 characters)');
    }
    
    if (!formData.username || formData.username.length < 3) {
      errors.push('Username must be at least 3 characters');
    } else if (!/^[a-z0-9_]+$/.test(formData.username)) {
      errors.push('Username must contain only lowercase letters, numbers, and underscores');
    }
    
    // Password required only for new users
    if (!selectedUser && (!formData.password || formData.password.length < 6)) {
      errors.push('Password must be at least 6 characters');
    }
    
    if (!formData.phone || !/^\d{10}$/.test(formData.phone)) {
      errors.push('Phone number must be exactly 10 digits');
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.push('Invalid email format');
    }
    
    if (!formData.joiningDate) {
      errors.push('Joining date is required');
    }
    
    setFormErrors(errors);
    return errors.length === 0;
  };
  
  // Create user
  const handleCreate = async () => {
    if (!(await validateForm())) return;
    
    try {
      const response = await usersApi.create({
        username: formData.username.toLowerCase(),
        password: formData.password,
        fullName: formData.fullName.trim(),
        role: formData.role,
        phone: formData.phone,
        landline: formData.landline || undefined,
        email: formData.email || undefined,
        city: formData.city || undefined,
        address: formData.address || undefined,
        joiningDate: formData.joiningDate,
      });
      
      if (response.data?.success) {
        toast({
          title: 'Success',
          description: 'User created successfully',
        });
        setIsCreateDialogOpen(false);
        setFormData(initialFormData);
        loadUsers();
      }
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Failed to create user';
      const details = error.response?.data?.error?.details;
      toast({
        title: 'Error',
        description: details ? `${message}: ${details.join(', ')}` : message,
        variant: 'destructive',
      });
    }
  };
  
  // Update user
  const handleUpdate = async () => {
    if (!selectedUser) return;
    if (!(await validateForm())) return;
    
    try {
      const updateData: any = {
        fullName: formData.fullName.trim(),
        phone: formData.phone,
        landline: formData.landline || undefined,
        email: formData.email || undefined,
        city: formData.city || undefined,
        address: formData.address || undefined,
      };
      
      // Admin-only fields
      if (currentUser?.role === 'admin') {
        updateData.username = formData.username.toLowerCase();
        updateData.role = formData.role;
        updateData.status = formData.status;
        updateData.joiningDate = formData.joiningDate;
      }
      
      const response = await usersApi.update(selectedUser.id, updateData);
      
      if (response.data?.success) {
        toast({
          title: 'Success',
          description: 'User updated successfully',
        });
        setIsEditDialogOpen(false);
        setSelectedUser(null);
        setFormData(initialFormData);
        loadUsers();
      }
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Failed to update user';
      const details = error.response?.data?.error?.details;
      toast({
        title: 'Error',
        description: details ? `${message}: ${details.join(', ')}` : message,
        variant: 'destructive',
      });
    }
  };
  
  // Delete user
  const handleDelete = async () => {
    if (!selectedUser) return;
    
    try {
      const response = await usersApi.delete(selectedUser.id);
      
      if (response.data?.success) {
        toast({
          title: 'Success',
          description: 'User deleted successfully',
        });
        setIsDeleteDialogOpen(false);
        setSelectedUser(null);
        loadUsers();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error?.message || 'Failed to delete user',
        variant: 'destructive',
      });
    }
  };
  
  // Reset password
  const handleResetPassword = async () => {
    if (!selectedUser || !newPassword) return;
    
    if (newPassword.length < 6) {
      toast({
        title: 'Error',
        description: 'Password must be at least 6 characters',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      const response = await usersApi.resetPassword(selectedUser.id, newPassword);
      
      if (response.data?.success) {
        toast({
          title: 'Success',
          description: 'Password reset successfully',
        });
        setIsResetPasswordDialogOpen(false);
        setSelectedUser(null);
        setNewPassword('');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error?.message || 'Failed to reset password',
        variant: 'destructive',
      });
    }
  };
  
  // Toggle status
  const handleToggleStatus = async (user: User) => {
    try {
      const response = await usersApi.toggleStatus(user.id);
      
      if (response.data?.success) {
        toast({
          title: 'Success',
          description: `User ${response.data.data.status === 'active' ? 'activated' : 'deactivated'} successfully`,
        });
        loadUsers();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error?.message || 'Failed to toggle user status',
        variant: 'destructive',
      });
    }
  };
  
  // Open edit dialog
  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      password: '',
      fullName: user.fullName,
      role: user.role,
      phone: user.phone,
      landline: user.landline || '',
      email: user.email || '',
      city: user.city || '',
      address: user.address || '',
      joiningDate: user.joiningDate ? new Date(user.joiningDate).toISOString().split('T')[0] : '',
      status: user.status,
    });
    setFormErrors([]);
    setIsEditDialogOpen(true);
  };
  
  // Open delete dialog
  const openDeleteDialog = (user: User) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };
  
  // Open reset password dialog
  const openResetPasswordDialog = (user: User) => {
    setSelectedUser(user);
    setNewPassword('');
    setIsResetPasswordDialogOpen(true);
  };
  
  // Open view dialog
  const openViewDialog = (user: User) => {
    setSelectedUser(user);
    setIsViewDialogOpen(true);
  };
  
  // Open create dialog
  const openCreateDialog = () => {
    setFormData({
      ...initialFormData,
      role: activeTab === 'all' ? 'staff' : activeTab as 'admin' | 'manager' | 'staff',
    });
    setFormErrors([]);
    setIsCreateDialogOpen(true);
  };
  
  // Role badge color
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'manager': return 'default';
      default: return 'secondary';
    }
  };
  
  // Status badge
  const getStatusBadge = (status: string) => {
    return status === 'active' 
      ? <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>
      : <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Inactive</Badge>;
  };
  
  // Table columns
  const columns = [
    { 
      key: 'employeeCode', 
      label: 'Employee Code',
      render: (value: string) => <span className="font-mono">{value}</span>
    },
    { key: 'fullName', label: 'Full Name' },
    { key: 'username', label: 'Username' },
    { 
      key: 'role', 
      label: 'Role',
      render: (value: string) => (
        <Badge variant={getRoleBadgeVariant(value)}>
          {value.charAt(0).toUpperCase() + value.slice(1)}
        </Badge>
      )
    },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (value: string) => value || '-' },
    { 
      key: 'status', 
      label: 'Status',
      render: (value: string) => getStatusBadge(value)
    },
    {
      key: 'joiningDate',
      label: 'Joining Date',
      render: (value: string) => value ? format(new Date(value), 'dd/MM/yyyy') : '-'
    },
  ];
  
  // Table actions
  const actions = (user: User) => {
    const isSelf = user.id === currentUser?.id;
    const isOnlyAdmin = user.role === 'admin' && adminCount <= 1;
    
    return (
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openViewDialog(user)}
          title="View details"
        >
          <Eye className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openEditDialog(user)}
          title="Edit user"
        >
          <Edit className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openResetPasswordDialog(user)}
          title="Reset password"
        >
          <KeyRound className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleToggleStatus(user)}
          disabled={isSelf || (isOnlyAdmin && user.status === 'active')}
          title={user.status === 'active' ? 'Deactivate user' : 'Activate user'}
        >
          {user.status === 'active' ? (
            <UserX className="h-4 w-4 text-amber-600" />
          ) : (
            <UserCheck className="h-4 w-4 text-green-600" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openDeleteDialog(user)}
          disabled={isSelf || isOnlyAdmin}
          title="Delete user"
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    );
  };
  
  if (!isAdmin) {
    return null;
  }
  
  return (
    <div className="space-y-4">
      <PageHeader
        title="User Management"
        description="Manage users and access control"
      />
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold">{users.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Shield className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Admins</p>
              <p className="text-2xl font-bold">{adminCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <UserCheck className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Managers</p>
              <p className="text-2xl font-bold">{managerCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Staff</p>
              <p className="text-2xl font-bold">{staffCount}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabs and Actions */}
      <div className="bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
            <TabsList>
              <TabsTrigger value="all">All ({users.length})</TabsTrigger>
              <TabsTrigger value="admin">Admins ({adminCount})</TabsTrigger>
              <TabsTrigger value="manager">Managers ({managerCount})</TabsTrigger>
              <TabsTrigger value="staff">Staff ({staffCount})</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="flex gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="icon" onClick={loadUsers} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              New User
            </Button>
          </div>
        </div>
        
        {/* Table */}
        <DataTable
          columns={columns}
          data={filteredUsers}
          actions={actions}
          loading={loading}
        />
      </div>
      
      {/* Create/Edit User Dialog */}
      <Dialog 
        open={isCreateDialogOpen || isEditDialogOpen} 
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setIsEditDialogOpen(false);
            setSelectedUser(null);
            setFormData(initialFormData);
            setFormErrors([]);
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? 'Edit User' : 'Create New User'}
            </DialogTitle>
            <DialogDescription>
              {selectedUser 
                ? `Update details for ${selectedUser.fullName}`
                : 'Fill in the details to create a new user'
              }
            </DialogDescription>
          </DialogHeader>
          
          {formErrors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <ul className="list-disc list-inside text-sm text-red-600">
                {formErrors.map((error, i) => (
                  <li key={i}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          
          <form onSubmit={(e) => { e.preventDefault(); selectedUser ? handleUpdate() : handleCreate(); }}>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase() })}
                  placeholder="Enter username"
                />
              </div>
              
              {!selectedUser && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Enter password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select 
                  value={formData.role} 
                  onValueChange={(v) => setFormData({ ...formData, role: v as FormData['role'] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  placeholder="10 digit phone number"
                  maxLength={10}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="landline">Landline</Label>
                <Input
                  id="landline"
                  value={formData.landline}
                  onChange={(e) => setFormData({ ...formData, landline: e.target.value.replace(/\D/g, '') })}
                  placeholder="Landline number"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Email address"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="joiningDate">Joining Date *</Label>
                <Input
                  id="joiningDate"
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="City"
                />
              </div>
              
              <div className="col-span-2 space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full address"
                />
              </div>
              
              {selectedUser && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(v) => setFormData({ ...formData, status: v as FormData['status'] })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            
            <DialogFooter className="mt-6">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setIsCreateDialogOpen(false);
                  setIsEditDialogOpen(false);
                  setSelectedUser(null);
                  setFormData(initialFormData);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {selectedUser ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* View User Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Employee Code</Label>
                  <p className="font-mono font-medium">{selectedUser.employeeCode}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p>{getStatusBadge(selectedUser.status)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Full Name</Label>
                  <p className="font-medium">{selectedUser.fullName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Username</Label>
                  <p>{selectedUser.username}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Role</Label>
                  <p><Badge variant={getRoleBadgeVariant(selectedUser.role)}>
                    {selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)}
                  </Badge></p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Phone</Label>
                  <p>{selectedUser.phone}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p>{selectedUser.email || '-'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Landline</Label>
                  <p>{selectedUser.landline || '-'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">City</Label>
                  <p>{selectedUser.city || '-'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Joining Date</Label>
                  <p>{selectedUser.joiningDate ? format(new Date(selectedUser.joiningDate), 'dd/MM/yyyy') : '-'}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Address</Label>
                  <p>{selectedUser.address || '-'}</p>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setIsViewDialogOpen(false);
              if (selectedUser) openEditDialog(selectedUser);
            }}>
              Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Reset Password Dialog */}
      <Dialog open={isResetPasswordDialogOpen} onOpenChange={setIsResetPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              Reset password for {selectedUser?.fullName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Password must be at least 6 characters
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResetPasswordDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleResetPassword}>
              Reset Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{selectedUser?.fullName}</strong>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
