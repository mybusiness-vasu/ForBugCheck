import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { Staff } from '@/types';

export default function StaffPage() {
  const { staff, addStaff, updateStaff, deleteStaff } = useData();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('staff');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [viewingStaff, setViewingStaff] = useState<Staff | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    role: 'staff' as 'staff' | 'agent',
    phone: '',
    email: '',
    address: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'active' as 'active' | 'inactive',
  });

  const staffMembers = staff.filter((s) => s.role === 'staff');
  const agents = staff.filter((s) => s.role === 'agent');

  const filteredStaff = (activeTab === 'staff' ? staffMembers : agents).filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search) ||
      s.employeeCode.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      fullName: '',
      role: activeTab === 'staff' ? 'staff' : 'agent',
      phone: '',
      email: '',
      address: '',
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'active',
    });
    setEditingStaff(null);
  };

  const openNewDialog = () => {
    resetForm();
    setFormData({ ...formData, role: activeTab === 'staff' ? 'staff' : 'agent' });
    setIsDialogOpen(true);
  };

  const openEditDialog = (staffMember: Staff) => {
    setEditingStaff(staffMember);
    setFormData({
      fullName: staffMember.fullName,
      role: staffMember.role,
      phone: staffMember.phone,
      email: staffMember.email,
      address: staffMember.address,
      joiningDate: new Date(staffMember.joiningDate).toISOString().split('T')[0],
      status: staffMember.status,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.email) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    const staffData = {
      ...formData,
      joiningDate: new Date(formData.joiningDate),
    };

    if (editingStaff) {
      updateStaff(editingStaff.id, staffData);
      toast({ title: 'Success', description: `${formData.role === 'staff' ? 'Staff' : 'Agent'} updated successfully` });
    } else {
      addStaff(staffData);
      toast({ title: 'Success', description: `${formData.role === 'staff' ? 'Staff' : 'Agent'} added successfully` });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (staffMember: Staff) => {
    if (confirm(`Are you sure you want to delete ${staffMember.fullName}?`)) {
      deleteStaff(staffMember.id);
      toast({ title: 'Deleted', description: `${staffMember.role === 'staff' ? 'Staff' : 'Agent'} removed successfully` });
    }
  };

  return (
    <div className="p-6">
      <PageHeader title="Staff & Agents" description="Manage your team members">
        <Button onClick={openNewDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add {activeTab === 'staff' ? 'Staff' : 'Agent'}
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
          <TabsTrigger value="agents">Collection Agents ({agents.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="staff">
          <DataTable
            data={filteredStaff}
            keyExtractor={(item) => item.id}
            columns={[
              { key: 'employeeCode', header: 'Code' },
              { key: 'fullName', header: 'Name' },
              { key: 'phone', header: 'Phone' },
              { key: 'email', header: 'Email' },
              { key: 'address', header: 'Location' },
              { key: 'joiningDate', header: 'Joined', render: (item) => format(new Date(item.joiningDate), 'dd/MM/yyyy') },
              { key: 'status', header: 'Status', render: (item) => <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>{item.status}</Badge> },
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

        <TabsContent value="agents">
          <DataTable
            data={filteredStaff}
            keyExtractor={(item) => item.id}
            columns={[
              { key: 'employeeCode', header: 'Code' },
              { key: 'fullName', header: 'Name' },
              { key: 'phone', header: 'Phone' },
              { key: 'email', header: 'Email' },
              { key: 'address', header: 'Location' },
              { key: 'assignedLoansCount', header: 'Assigned Loans', render: (item) => item.assignedLoansCount || 0 },
              { key: 'totalCollected', header: 'Total Collected', render: (item) => `₹${(item.totalCollected || 0).toLocaleString()}` },
              { key: 'status', header: 'Status', render: (item) => <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>{item.status}</Badge> },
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
              {editingStaff ? 'Edit' : 'Add New'} {formData.role === 'staff' ? 'Staff' : 'Collection Agent'}
            </DialogTitle>
            <DialogDescription>
              {editingStaff ? 'Update' : 'Enter the'} {formData.role === 'staff' ? 'staff member' : 'collection agent'} details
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
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                />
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
                <Label htmlFor="address">Location/Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="City or full address"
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
            <DialogTitle>{viewingStaff?.role === 'staff' ? 'Staff' : 'Agent'} Details</DialogTitle>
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
                  <Badge variant={viewingStaff.status === 'active' ? 'default' : 'secondary'}>
                    {viewingStaff.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{viewingStaff.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{viewingStaff.email}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Location</p>
                  <p className="font-medium">{viewingStaff.address}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Joining Date</p>
                  <p className="font-medium">{format(new Date(viewingStaff.joiningDate), 'dd MMM yyyy')}</p>
                </div>
                {viewingStaff.role === 'agent' && (
                  <>
                    <div>
                      <p className="text-muted-foreground">Assigned Loans</p>
                      <p className="font-medium">{viewingStaff.assignedLoansCount || 0}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Total Collected</p>
                      <p className="font-medium text-lg">₹{(viewingStaff.totalCollected || 0).toLocaleString()}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
