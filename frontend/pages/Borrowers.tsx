import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Plus, Search, Edit, Trash2, Eye, AlertTriangle, FileText, History, CreditCard } from 'lucide-react';
import { format } from 'date-fns';
import { Borrower } from '@/types';
import { AuditHistoryDialog } from '@/components/common/AuditHistoryDialog';
import { formatIndianCurrency } from '@/lib/utils';

export default function Borrowers() {
  const { borrowers, addBorrower, updateBorrower, deleteBorrower, loans, closeLoan, updateLoan } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isLoansDialogOpen, setIsLoansDialogOpen] = useState(false);
  const [editingBorrower, setEditingBorrower] = useState<Borrower | null>(null);
  const [viewingBorrower, setViewingBorrower] = useState<Borrower | null>(null);
  const [viewingBorrowerLoans, setViewingBorrowerLoans] = useState<Borrower | null>(null);
  const [historyBorrower, setHistoryBorrower] = useState<Borrower | null>(null);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    displayName: '',
    fatherName: '',
    borrowerType: 'individual' as 'individual' | 'company',
    gender: 'male' as 'male' | 'female' | 'other',
    phone: '',
    landline: '',
    email: '',
    govtId: '',
    pan: '',
    gstNumber: '',
    primaryContactName: '',
    primaryContactGovtId: '',
    primaryContactPan: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    foreClosureStatus: 'active' as 'active' | 'death' | 'missing' | 'other' | 'absconded' | 'defaulted',
    foreClosureRemarks: '',
  });

  const filteredBorrowers = borrowers.filter(
    (b) =>
      b.fullName.toLowerCase().includes(search.toLowerCase()) ||
      b.phone.includes(search) ||
      b.code.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      fullName: '',
      displayName: '',
      fatherName: '',
      borrowerType: 'individual',
      gender: 'male',
      phone: '',
      landline: '',
      email: '',
      govtId: '',
      pan: '',
      gstNumber: '',
      primaryContactName: '',
      primaryContactGovtId: '',
      primaryContactPan: '',
      address: '',
      city: '',
      state: '',
      pinCode: '',
      foreClosureStatus: 'active',
      foreClosureRemarks: '',
    });
    setEditingBorrower(null);
  };

  const openNewDialog = (type: 'individual' | 'company' = 'individual') => {
    resetForm();
    setFormData(prev => ({ ...prev, borrowerType: type }));
    setIsDialogOpen(true);
  };

  const openEditDialog = (borrower: Borrower) => {
    setEditingBorrower(borrower);
    setFormData({
      fullName: borrower.fullName,
      displayName: borrower.displayName,
      fatherName: borrower.fatherName || '',
      borrowerType: borrower.borrowerType || 'individual',
      gender: borrower.gender,
      phone: borrower.phone,
      landline: borrower.landline || '',
      email: borrower.email || '',
      govtId: borrower.govtId,
      pan: borrower.pan,
      gstNumber: borrower.gstNumber || '',
      primaryContactName: borrower.primaryContactName || '',
      primaryContactGovtId: borrower.primaryContactGovtId || '',
      primaryContactPan: borrower.primaryContactPan || '',
      address: borrower.address,
      city: borrower.city,
      state: borrower.state,
      pinCode: borrower.pinCode,
      foreClosureStatus: borrower.foreClosureStatus || 'active',
      foreClosureRemarks: borrower.foreClosureRemarks || '',
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent, redirectToNewLoan: boolean = false) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.govtId) {
      toast.error('Please fill in all required fields');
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

    if (editingBorrower) {
      // Check if borrower status is being changed to a foreclosure status
      const previousStatus = editingBorrower.foreClosureStatus || 'active';
      const newStatus = formData.foreClosureStatus;
      
      // Statuses that mark loans as unrecoverable
      const unrecoverableStatuses = ['death', 'missing', 'absconded', 'defaulted'];
      const isBeingMarkedUnrecoverable = unrecoverableStatuses.includes(newStatus) && !unrecoverableStatuses.includes(previousStatus);
      const isBeingReactivated = previousStatus !== 'active' && newStatus === 'active';
      
      // Update borrower first
      await updateBorrower(editingBorrower.id, formData);
      
      // If marked as deceased, missing, absconded, or defaulted - foreclose all active loans
      if (isBeingMarkedUnrecoverable) {
        const activeLoans = loans.filter(
          (loan) => loan.borrowerId === editingBorrower.id && loan.status === 'active'
        );
        
        if (activeLoans.length > 0) {
          const statusTextMap: Record<string, string> = {
            'death': 'Deceased',
            'missing': 'Missing',
            'absconded': 'Absconded',
            'defaulted': 'Defaulted'
          };
          const statusText = statusTextMap[newStatus] || newStatus;
          const remarksText = formData.foreClosureRemarks || `Borrower marked as ${statusText}`;
          
          // Update each active loan with foreclosure information and close it
          for (const loan of activeLoans) {
            await updateLoan(loan.id, {
              foreclosureType: newStatus as 'death' | 'missing',
              foreclosureRemarks: remarksText,
              foreclosureDate: new Date(),
              status: 'unrecoverable',
            });
          }
          
          toast.info(`${activeLoans.length} active loan(s) marked as unrecoverable`);
        }
      } else if (isBeingReactivated) {
        // If borrower is being reactivated, reopen their unrecoverable loans
        const unrecoverableLoans = loans.filter(
          (loan) => loan.borrowerId === editingBorrower.id && loan.status === 'unrecoverable'
        );
        
        if (unrecoverableLoans.length > 0) {
          // Update each unrecoverable loan back to active
          for (const loan of unrecoverableLoans) {
            await updateLoan(loan.id, {
              foreclosureType: undefined,
              foreclosureRemarks: `Borrower reactivated from ${previousStatus} status`,
              foreclosureDate: undefined,
              status: 'active',
            });
          }
          
          toast.info(`${unrecoverableLoans.length} loan(s) restored to active status`);
        }
      }
      // Toast handled by DataContext updateBorrower
    } else {
      const newBorrower = await addBorrower({ ...formData, createdBy: '1' });
      // Toast handled by DataContext addBorrower
      
      // If redirect flag is set and we have a new borrower, navigate to new loan page
      if (redirectToNewLoan && newBorrower && newBorrower.id) {
        setIsDialogOpen(false);
        resetForm();
        navigate(`/loans/new?borrowerId=${newBorrower.id}`);
        return;
      }
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (borrower: Borrower) => {
    if (confirm(`Are you sure you want to delete ${borrower.fullName}?`)) {
      try {
        await deleteBorrower(borrower.id);
        // Toast handled by DataContext deleteBorrower
      } catch (error) {
        // Error toast already handled by DataContext
      }
    }
  };

  return (
    <div className="p-6">
      <PageHeader title="Borrowers" description="Manage your borrower database">
        <div className="flex gap-2">
          <Button onClick={() => openNewDialog('individual')}>
            <Plus className="h-4 w-4 mr-2" />
            Add Individual Borrower
          </Button>
          <Button onClick={() => openNewDialog('company')} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Company Borrower
          </Button>
        </div>
      </PageHeader>

      {/* Search */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or Borrower ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredBorrowers}
        keyExtractor={(item) => item.id}
        columns={[
          { key: 'code', header: 'Borrower ID' },
          { 
            key: 'fullName', 
            header: 'Full Name',
            render: (item) => (
              <span className={item.foreClosureStatus && item.foreClosureStatus !== 'active' ? 'text-destructive font-semibold' : ''}>
                {item.fullName}
                {item.foreClosureStatus && item.foreClosureStatus !== 'active' && (
                  <Badge variant="destructive" className="ml-2 text-xs">
                    {item.foreClosureStatus === 'death' && 'Deceased'}
                    {item.foreClosureStatus === 'missing' && 'Missing'}
                    {item.foreClosureStatus === 'absconded' && 'Absconded'}
                    {item.foreClosureStatus === 'defaulted' && 'Defaulted'}
                    {item.foreClosureStatus === 'other' && 'Inactive'}
                  </Badge>
                )}
              </span>
            )
          },
          { key: 'phone', header: 'Phone' },
          { key: 'pan', header: 'PAN' },
          { key: 'city', header: 'City' },
          {
            key: 'createdAt',
            header: 'Created',
            render: (item) => format(new Date(item.createdAt), 'dd/MM/yyyy'),
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (item) => (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setViewingBorrower(item);
                    setIsViewDialogOpen(true);
                  }}
                  className="text-info hover:text-info"
                  title="View Details"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setViewingBorrowerLoans(item);
                    setIsLoansDialogOpen(true);
                  }}
                  className="text-primary hover:text-primary"
                  title="View Loans"
                >
                  <FileText className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setHistoryBorrower(item);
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
                  onClick={() => openEditDialog(item)}
                  className="text-primary hover:text-primary"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(item)}
                  className="text-destructive hover:text-destructive"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingBorrower 
                ? `Edit ${formData.borrowerType === 'company' ? 'Company' : 'Individual'} Borrower` 
                : `Add New ${formData.borrowerType === 'company' ? 'Company' : 'Individual'} Borrower`}
            </DialogTitle>
            <DialogDescription>
              {editingBorrower 
                ? `Update ${formData.borrowerType === 'company' ? 'company' : 'borrower'} information` 
                : `Enter the ${formData.borrowerType === 'company' ? 'company' : 'borrower'} details below`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            {formData.borrowerType === 'company' ? (
              <div className="grid grid-cols-2 gap-6 py-4">
                {/* Left Column - Company Basic Info */}
                <div className="space-y-4">
                  <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                    <h3 className="text-sm font-semibold text-foreground">Company Info</h3>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Company Name *</Label>
                        <Input
                          id="fullName"
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="Enter company name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="displayName">Short Name</Label>
                        <Input
                          id="displayName"
                          value={formData.displayName}
                          onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                          placeholder="Short name or alias"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="foreClosureStatus">Borrower Status *</Label>
                        <Select
                          value={formData.foreClosureStatus}
                          onValueChange={(value: 'active' | 'absconded' | 'defaulted') =>
                            setFormData({ ...formData, foreClosureStatus: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="absconded">Absconded</SelectItem>
                            <SelectItem value="defaulted">Defaulted</SelectItem>
                          </SelectContent>
                        </Select>
                        {formData.foreClosureStatus && formData.foreClosureStatus !== 'active' && (
                          <Alert variant="destructive" className="mt-2">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription className="text-xs">
                              This will mark all active loans as unrecoverable loan
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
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
                        <Label htmlFor="gstNumber">GST Number</Label>
                        <Input
                          id="gstNumber"
                          value={formData.gstNumber}
                          onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                          placeholder="22AAAAA0000A1Z5"
                        />
                      </div>
                    </div>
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
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="State"
                    />
                  </div>
                  {formData.foreClosureStatus && (
                    <div className="space-y-2">
                      <Label htmlFor="foreClosureRemarks">Status Remarks</Label>
                      <Textarea
                        id="foreClosureRemarks"
                        value={formData.foreClosureRemarks}
                        onChange={(e) => setFormData({ ...formData, foreClosureRemarks: e.target.value })}
                        placeholder="Enter remarks about the borrower status"
                        rows={2}
                      />
                    </div>
                  )}
                </div>
                
                {/* Right Column - Primary Contact Info */}
                <div className="space-y-4">
                  <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                    <h3 className="text-sm font-semibold text-foreground">Primary Contact Info</h3>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="primaryContactName">Full Name *</Label>
                        <Input
                          id="primaryContactName"
                          value={formData.primaryContactName}
                          onChange={(e) => setFormData({ ...formData, primaryContactName: e.target.value })}
                          placeholder="Contact person name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="govtId">Govt ID *</Label>
                        <Input
                          id="govtId"
                          value={formData.govtId}
                          onChange={(e) => setFormData({ ...formData, govtId: e.target.value })}
                          placeholder="XXXX-XXXX-XXXX"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pan">PAN Number *</Label>
                        <Input
                          id="pan"
                          value={formData.pan}
                          onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                          placeholder="AAAAA0000A"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="primaryContactGovtId">Secondary Contact Name</Label>
                        <Input
                          id="primaryContactGovtId"
                          value={formData.primaryContactGovtId}
                          onChange={(e) => setFormData({ ...formData, primaryContactGovtId: e.target.value })}
                          placeholder="Optional"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="primaryContactPan">Secondary Contact Govt ID</Label>
                        <Input
                          id="primaryContactPan"
                          value={formData.primaryContactPan}
                          onChange={(e) => setFormData({ ...formData, primaryContactPan: e.target.value.toUpperCase() })}
                          placeholder="Optional"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="secondaryMobile">Secondary Mobile No.</Label>
                        <Input
                          id="secondaryMobile"
                          value={formData.landline}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setFormData({ ...formData, landline: value });
                          }}
                          placeholder="10 digits (optional)"
                          maxLength={10}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pinCode">PIN Code</Label>
                    <Input
                      id="pinCode"
                      value={formData.pinCode}
                      onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                      placeholder="6-digit PIN"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Full address"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 py-4">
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
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    placeholder="Short name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fatherName">Father's Name</Label>
                  <Input
                    id="fatherName"
                    value={formData.fatherName}
                    onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    placeholder="Father's name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value: 'male' | 'female' | 'other') =>
                      setFormData({ ...formData, gender: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="foreClosureStatus">Borrower Status *</Label>
                    <Select
                      value={formData.foreClosureStatus}
                      onValueChange={(value: 'active' | 'death' | 'missing' | 'other') =>
                        setFormData({ ...formData, foreClosureStatus: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="death">Deceased</SelectItem>
                        <SelectItem value="missing">Missing or Absconded</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                </Select>
                {formData.foreClosureStatus && formData.foreClosureStatus !== 'active' && (
                  <Alert variant="destructive" className="mt-2">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      This will mark all active loans as unrecoverable loan
                    </AlertDescription>
                  </Alert>
                )}
              </div>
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
                <Label htmlFor="govtId">Govt ID *</Label>
                <Input
                  id="govtId"
                  value={formData.govtId}
                  onChange={(e) => setFormData({ ...formData, govtId: e.target.value })}
                  placeholder="XXXX-XXXX-XXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pan">PAN Number</Label>
                <Input
                  id="pan"
                  value={formData.pan}
                  onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                  placeholder="AAAAA0000A"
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
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="State"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pinCode">PIN Code</Label>
                <Input
                  id="pinCode"
                  value={formData.pinCode}
                  onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                  placeholder="6-digit PIN"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full address"
                  rows={3}
                />
              </div>
              {formData.foreClosureStatus && (
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="foreClosureRemarks">Status Remarks</Label>
                  <Textarea
                    id="foreClosureRemarks"
                    value={formData.foreClosureRemarks}
                    onChange={(e) => setFormData({ ...formData, foreClosureRemarks: e.target.value })}
                    placeholder="Enter remarks about the borrower status"
                    rows={2}
                  />
                </div>
              )}
            </div>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              {!editingBorrower && (
                <Button 
                  type="button" 
                  variant="secondary"
                  onClick={(e) => handleSubmit(e as unknown as React.FormEvent, true)}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Submit & Issue New Loan
                </Button>
              )}
              <Button type="submit">{editingBorrower ? 'Update' : 'Add'} Borrower</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Borrower Details</DialogTitle>
          </DialogHeader>
          {viewingBorrower && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                  {viewingBorrower.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold">{viewingBorrower.fullName}</h3>
                  <p className="text-sm text-muted-foreground">Borrower ID: {viewingBorrower.code}</p>
                </div>
              </div>
              
              {/* Overall Outstanding Amount */}
              {(() => {
                const borrowerLoans = loans.filter(loan => loan.borrowerId === viewingBorrower.id);
                if (borrowerLoans.length > 0) {
                  const totalOutstanding = borrowerLoans.reduce((sum, loan) => sum + loan.remainingBalance, 0);
                  const loanNumbers = borrowerLoans.map(loan => loan.loanNumber).join(', ');
                  return (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                      <p className="text-sm text-muted-foreground mb-1">
                        Overall Amount Outstanding ({loanNumbers})
                      </p>
                      <p className="text-xl font-bold text-orange-600">{formatIndianCurrency(totalOutstanding)}</p>
                      <p className="text-xs text-muted-foreground mt-1">Total {borrowerLoans.length} loan{borrowerLoans.length > 1 ? 's' : ''}</p>
                    </div>
                  );
                }
                return null;
              })()}
              
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Mobile Phone</p>
                  <p className="font-medium">{viewingBorrower.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Gender</p>
                  <p className="font-medium capitalize">{viewingBorrower.gender}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Govt ID</p>
                  <p className="font-medium">{viewingBorrower.govtId}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">PAN</p>
                  <p className="font-medium">{viewingBorrower.pan || '-'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Address</p>
                  <p className="font-medium">
                    {viewingBorrower.address}, {viewingBorrower.city}, {viewingBorrower.state} - {viewingBorrower.pinCode}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Created On</p>
                  <p className="font-medium">{format(new Date(viewingBorrower.createdAt), 'dd MMM yyyy')}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Status</p>
                  <span className="font-medium text-foreground">
                    {viewingBorrower.foreClosureStatus === 'active' || !viewingBorrower.foreClosureStatus ? 'Active' : ''}
                    {viewingBorrower.foreClosureStatus === 'death' && 'Deceased'}
                    {viewingBorrower.foreClosureStatus === 'missing' && 'Missing or Absconded'}
                    {viewingBorrower.foreClosureStatus === 'absconded' && 'Absconded'}
                    {viewingBorrower.foreClosureStatus === 'defaulted' && 'Defaulted'}
                    {viewingBorrower.foreClosureStatus === 'other' && 'Other'}
                  </span>
                </div>
                {viewingBorrower.foreClosureStatus && viewingBorrower.foreClosureStatus !== 'active' && (
                  <>
                    {viewingBorrower.foreClosureRemarks && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Status Remarks</p>
                        <p className="font-medium">{viewingBorrower.foreClosureRemarks}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>      
      {/* Borrower Loans Dialog */}
      <Dialog open={isLoansDialogOpen} onOpenChange={setIsLoansDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Loan Summary - {viewingBorrowerLoans?.fullName}</DialogTitle>
            <DialogDescription>
              All loans (active, closed, paid, unpaid) for Borrower ID: {viewingBorrowerLoans?.code}
            </DialogDescription>
          </DialogHeader>
          {viewingBorrowerLoans && (
            <div className="space-y-4">
              {(() => {
                const borrowerLoans = loans.filter(loan => loan.borrowerId === viewingBorrowerLoans.id);
                if (borrowerLoans.length === 0) {
                  return (
                    <div className="text-center py-8 text-muted-foreground">
                      No loans found for this borrower
                    </div>
                  );
                }
                const totalOutstanding = borrowerLoans.reduce((sum, loan) => sum + loan.remainingBalance, 0);
                const loanNumbers = borrowerLoans.map(loan => loan.loanNumber).join(', ');
                return (
                  <div className="space-y-4">
                    {/* Overall Outstanding Amount */}
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground mb-1">
                            Overall Amount Outstanding ({loanNumbers})
                          </p>
                          <p className="text-2xl font-bold text-orange-600">{formatIndianCurrency(totalOutstanding)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Total Loans</p>
                          <p className="text-lg font-semibold">{borrowerLoans.length}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {borrowerLoans.map(loan => (
                      <div key={loan.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{loan.loanNumber}</h3>
                            <p className="text-sm text-muted-foreground">{loan.loanTypeName}</p>
                          </div>
                          <Badge variant={
                            loan.status === 'active' ? 'default' :
                            loan.status === 'closed' ? 'secondary' :
                            loan.status === 'overdue' ? 'destructive' :
                            loan.status === 'unrecoverable' ? 'destructive' : 'secondary'
                          }>
                            {loan.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-muted-foreground">Principal</p>
                            <p className="font-medium">{formatIndianCurrency(loan.principalAmount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Total Amount</p>
                            <p className="font-medium">{formatIndianCurrency(loan.totalAmount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Total Paid</p>
                            <p className="font-medium">{formatIndianCurrency(loan.totalPaid)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Balance</p>
                            <p className="font-medium">{formatIndianCurrency(loan.remainingBalance)}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-muted-foreground">Disbursed</p>
                            <p className="font-medium">{format(new Date(loan.disbursementDate), 'dd/MM/yyyy')}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Start Date</p>
                            <p className="font-medium">{format(new Date(loan.startDate), 'dd/MM/yyyy')}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">End Date</p>
                            <p className="font-medium">{format(new Date(loan.endDate), 'dd/MM/yyyy')}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">EMI Amount</p>
                            <p className="font-medium">₹{loan.emiAmount.toLocaleString()}</p>
                          </div>
                        </div>
                        {loan.foreClosureType && (
                          <div className="mt-2 p-2 bg-destructive/10 rounded">
                            <p className="text-sm font-medium text-destructive">
                              Foreclosed: {loan.foreClosureType === 'death' ? 'Death' : loan.foreClosureType === 'missing' ? 'Missing' : loan.foreClosureType === 'full_payment' ? 'Full Payment' : 'Other'}
                            </p>
                            {loan.foreClosureRemarks && (
                              <p className="text-xs text-muted-foreground mt-1">{loan.foreClosureRemarks}</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  </div>
                );
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Audit History Dialog */}
      <AuditHistoryDialog
        open={isHistoryDialogOpen}
        onOpenChange={setIsHistoryDialogOpen}
        entityType="borrower"
        entityId={historyBorrower?.id || ''}
        entityName={historyBorrower ? `Borrower ID: ${historyBorrower.code} - ${historyBorrower.fullName}` : ''}
      />
    </div>
  );
}
