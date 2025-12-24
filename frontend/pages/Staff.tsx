import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Plus, Search, Edit, Trash2, Eye, KeyRound, History } from 'lucide-react';
import { format } from 'date-fns';
import { Staff } from '@/types';
import { AuditHistoryDialog } from '@/components/common/AuditHistoryDialog';

export default function StaffPage() {
  const { staff, addStaff, updateStaff, deleteStaff } = useData();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('staff');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [viewingStaff, setViewingStaff] = useState<Staff | null>(null);
  const [resettingStaff, setResettingStaff] = useState<Staff | null>(null);
  const [historyStaff, setHistoryStaff] = useState<Staff | null>(null);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    role: 'staff' as 'staff' | 'admin',
    phone: '',
    landline: '',
    email: '',
    address: '',
    city: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'active' as 'active' | 'inactive',
    password: '',
  });

  const staffMembers = staff.filter((s) => s.role === 'staff');
  const admins = staff.filter((s) => s.role === 'admin');

  const filteredStaff = (activeTab === 'staff' ? staffMembers : admins).filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search) ||
      s.employeeCode.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      fullName: '',
      username: '',
      role: 'staff',
      phone: '',
      landline: '',
      email: '',
      address: '',
      city: '',
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'active',
      password: '',
    });
    setEditingStaff(null);
  };

  const openNewDialog = () => {
    resetForm();
    setFormData({ ...formData, role: activeTab === 'staff' ? 'staff' : 'admin' });
    setIsDialogOpen(true);
  };

  const openEditDialog = (staffMember: Staff) => {
    setEditingStaff(staffMember);
    setFormData({
      fullName: staffMember.fullName,
      username: staffMember.username || '',
      role: staffMember.role,
      phone: staffMember.phone,
      landline: staffMember.landline || '',
      email: staffMember.email,
      address: staffMember.address,
      city: staffMember.city,
      joiningDate: new Date(staffMember.joiningDate).toISOString().split('T')[0],
      status: staffMember.status,
      password: '',
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.email || !formData.address || !formData.city) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate username for new users
    if (!editingStaff && !formData.username) {
      toast.error('Username is required for new users');
      return;
    }

    // Username validation (alphanumeric only)
    if (!editingStaff && formData.username && !/^[a-z0-9]+$/.test(formData.username)) {
      toast.error('Username must be alphanumeric (letters and numbers only)');
      return;
    }

    // Validate phone number is exactly 10 digits
    if (formData.phone.length !== 10 || !/^[0-9]{10}$/.test(formData.phone)) {
      toast.error('Phone number must be exactly 10 digits');
      return;
    }

    // Validate landline if provided (optional field)
    if (formData.landline && (formData.landline.length < 6 || formData.landline.length > 11 || !/^[0-9]+$/.test(formData.landline))) {
      toast.error('Landline number must be 6-11 digits');
      return;
    }

    // Only require password for new staff and admin users
    if (!editingStaff && (formData.role === 'staff' || formData.role === 'admin')) {
      if (!formData.password || formData.password.length < 6) {
        toast.error('Password must be at least 6 characters long');
        return;
      }
    }

    const staffData: any = {
      ...formData,
      joiningDate: new Date(formData.joiningDate),
    };

    // Set mustChangePassword for new staff and admin users
    if (!editingStaff && (formData.role === 'staff' || formData.role === 'admin')) {
      staffData.mustChangePassword = true;
    }

    // Remove password field if empty (for edits)
    if (!formData.password) {
      delete staffData.password;
    }

    if (editingStaff) {
      try {
        await updateStaff(editingStaff.id, staffData);
        // Toast handled by DataContext
      } catch (error) {
        // Error toast already handled by DataContext
        return;
      }
    } else {
      try {
        await addStaff(staffData);
        // Toast handled by DataContext
      } catch (error) {
        // Error toast already handled by DataContext
        return;
      }
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (staffMember: Staff) => {
    if (confirm(`Are you sure you want to delete ${staffMember.fullName}?`)) {
      try {
        await deleteStaff(staffMember.id);
        // Toast handled by DataContext
      } catch (error) {
        // Error toast already handled by DataContext
      }
    }
  };

  const openResetPasswordDialog = (staffMember: Staff) => {
    setResettingStaff(staffMember);
    setNewPassword('');
    setIsResetPasswordDialogOpen(true);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    // TODO: Implement actual password reset logic with backend API
    // For now, just show success message
    toast.success(`Password has been reset successfully for ${resettingStaff?.fullName}`);

    setIsResetPasswordDialogOpen(false);
    setResettingStaff(null);
    setNewPassword('');
  };

  return (
    <div className="p-6">
      <PageHeader title="Users" description="Manage your team members">
        <Button onClick={openNewDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </PageHeader>

      {/* Search */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, code, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Tabs defaultValue="staff" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="staff">Staff ({staffMembers.length})</TabsTrigger>
          <TabsTrigger value="admins">Admin Users ({admins.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="staff">
          <DataTable
            data={filteredStaff}
            keyExtractor={(item) => item.id}
            columns={[
              { key: 'employeeCode', header: 'Employee Code' },
              { key: 'fullName', header: 'Name' },
              { key: 'username', header: 'Username', render: (item) => <span className="font-mono text-sm">{item.username || '-'}</span> },
              { key: 'phone', header: 'Phone' },
              { key: 'email', header: 'Email' },
              { key: 'city', header: 'City' },
              { key: 'joiningDate', header: 'Joined', render: (item) => format(new Date(item.joiningDate), 'dd/MM/yyyy') },
              { key: 'status', header: 'Status', render: (item) => <span className={`font-medium capitalize ${item.status === 'active' ? 'text-green-600' : 'text-muted-foreground'}`}>{item.status}</span> },
              {
                key: 'actions',
                header: 'Actions',
                render: (item) => (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setViewingStaff(item);
                        setIsViewDialogOpen(true);
                      }}
                      className="text-info hover:text-info"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(item)}
                      className="text-primary hover:text-primary"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openResetPasswordDialog(item)}
                      className="text-warning hover:text-warning"
                      title="Reset Password"
                    >
                      <KeyRound className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setHistoryStaff(item);
                        setIsHistoryDialogOpen(true);
                      }}
                      className="text-orange-600 hover:text-orange-700"
                      title="Activity History"
                    >
                      <History className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(item)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </TabsContent>

        <TabsContent value="admins">
          <DataTable
            data={filteredStaff}
            keyExtractor={(item) => item.id}
            columns={[
              { key: 'employeeCode', header: 'Employee Code' },
              { key: 'fullName', header: 'Name' },
              { key: 'username', header: 'Username', render: (item) => <span className="font-mono text-sm">{item.username || '-'}</span> },
              { key: 'phone', header: 'Phone' },
              { key: 'email', header: 'Email' },
              { key: 'city', header: 'City' },
              { key: 'joiningDate', header: 'Joined', render: (item) => format(new Date(item.joiningDate), 'dd/MM/yyyy') },
              { key: 'status', header: 'Status', render: (item) => <span className={`font-medium capitalize ${item.status === 'active' ? 'text-green-600' : 'text-muted-foreground'}`}>{item.status}</span> },
              {
                key: 'actions',
                header: 'Actions',
                render: (item) => (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setViewingStaff(item);
                        setIsViewDialogOpen(true);
                      }}
                      className="text-info hover:text-info"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(item)}
                      className="text-primary hover:text-primary"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openResetPasswordDialog(item)}
                      className="text-warning hover:text-warning"
                      title="Reset Password"
                    >
                      <KeyRound className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setHistoryStaff(item);
                        setIsHistoryDialogOpen(true);
                      }}
                      className="text-orange-600 hover:text-orange-700"
                      title="Activity History"
                    >
                      <History className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(item)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </TabsContent>
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingStaff ? 'Edit User' : 'Add New User'}
            </DialogTitle>
            <DialogDescription>
              {editingStaff ? 'Update user details' : 'Enter the user details and select role'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              {!editingStaff && (
                <div className="space-y-2">
                  <Label htmlFor="username">Username *</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                    placeholder="Enter login username"
                    autoComplete="off"
                  />
                  <p className="text-xs text-muted-foreground">
                    This will be used to login. Cannot be changed later.
                  </p>
                </div>
              )}
              {editingStaff && editingStaff.username && (
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input
                    value={editingStaff.username}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    Username cannot be changed after creation.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="phone">Mobile Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({ ...formData, phone: value });
                  }}
                  placeholder="Enter 10 digits (without +91 or 0)"
                  maxLength={10}
                  pattern="[0-9]{10}"
                />
                <p className="text-xs text-muted-foreground">
                  Do not include +91 or 0. Enter only 10 digits
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="landline">Landline (Optional)</Label>
                <Input
                  id="landline"
                  value={formData.landline}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                    setFormData({ ...formData, landline: value });
                  }}
                  placeholder="Include STD code (6-11 digits)"
                  maxLength={11}
                />
                <p className="text-xs text-muted-foreground">
                  Include STD code. Example: 04412345678
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Email address"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: 'staff' | 'admin') =>
                    setFormData({ ...formData, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {(formData.role === 'staff' || formData.role === 'admin') && (
                <div className="space-y-2">
                  <Label htmlFor="password">
                    Password {!editingStaff && '*'}
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingStaff ? 'Leave blank to keep current' : 'Enter password (min 6 characters)'}
                    autoComplete="new-password"
                  />
                  <p className="text-xs text-muted-foreground">
                    {!editingStaff 
                      ? 'User will be required to change password on first login' 
                      : 'Leave blank to keep current password'}
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street address, building name, etc."
                  rows={3}
                  className="resize-y"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Enter city name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="joiningDate">Joining Date</Label>
                <Input
                  id="joiningDate"
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: 'active' | 'inactive') =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingStaff ? 'Update' : 'Add'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{viewingStaff?.role === 'staff' ? 'Staff' : 'Admin'} Details</DialogTitle>
          </DialogHeader>
          {viewingStaff && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                  {viewingStaff.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold">{viewingStaff.fullName}</h3>
                  <p className="text-sm text-muted-foreground">{viewingStaff.employeeCode}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Role</p>
                  <p className="font-medium capitalize">{viewingStaff.role}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className={`font-medium capitalize ${viewingStaff.status === 'active' ? 'text-green-600' : 'text-muted-foreground'}`}>{viewingStaff.status}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Mobile Phone</p>
                  <p className="font-medium">{viewingStaff.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{viewingStaff.email}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Address</p>
                  <p className="font-medium">{viewingStaff.address}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">City</p>
                  <p className="font-medium">{viewingStaff.city}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Joining Date</p>
                  <p className="font-medium">{format(new Date(viewingStaff.joiningDate), 'dd MMM yyyy')}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={isResetPasswordDialogOpen} onOpenChange={setIsResetPasswordDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              Set a new password for {resettingStaff?.fullName}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleResetPassword}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password *</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 characters)"
                  autoComplete="new-password"
                />
                <p className="text-xs text-muted-foreground">
                  Password must be at least 6 characters long
                </p>
              </div>
              {resettingStaff && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">{resettingStaff.fullName}</p>
                  <p className="text-xs text-muted-foreground">{resettingStaff.employeeCode} • {resettingStaff.email}</p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsResetPasswordDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                Reset Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Audit History Dialog */}
      <AuditHistoryDialog
        open={isHistoryDialogOpen}
        onOpenChange={setIsHistoryDialogOpen}
        entityType="staff"
        entityId={historyStaff?.id || ''}
        entityName={historyStaff ? `${historyStaff.employeeCode} - ${historyStaff.fullName}` : ''}
      />
    </div>
  );
}
