import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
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
import { toast } from 'sonner';
import { Plus, Edit, Trash2, History, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { LoanType } from '@/types';
import { AuditHistoryDialog } from '@/components/common/AuditHistoryDialog';
import { formatIndianCurrency } from '@/lib/utils';

export default function LoanTypes() {
  const { loanTypes, addLoanType, updateLoanType, deleteLoanType } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLoanType, setEditingLoanType] = useState<LoanType | null>(null);
  const [historyLoanType, setHistoryLoanType] = useState<LoanType | null>(null);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [viewingLoanType, setViewingLoanType] = useState<LoanType | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    borrowerType: 'individual' as 'individual' | 'business',
    interestRate: '',
    minAmount: '',
    maxAmount: '',
    minTenure: '',
    maxTenure: '',
    repaymentFrequency: 'monthly' as 'daily' | 'weekly' | 'monthly',
    processingFee: '',
    latePaymentPenalty: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      borrowerType: 'individual',
      interestRate: '',
      minAmount: '',
      maxAmount: '',
      minTenure: '',
      maxTenure: '',
      repaymentFrequency: 'monthly',
      processingFee: '',
      latePaymentPenalty: '',
    });
    setEditingLoanType(null);
  };

  const openNewDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (loanType: LoanType) => {
    setEditingLoanType(loanType);
    setFormData({
      name: loanType.name,
      description: loanType.description,
      borrowerType: loanType.borrowerType || 'individual',
      interestRate: String(loanType.interestRate),
      minAmount: String(loanType.minAmount),
      maxAmount: String(loanType.maxAmount),
      minTenure: String(loanType.minTenure),
      maxTenure: String(loanType.maxTenure),
      repaymentFrequency: loanType.repaymentFrequency,
      processingFee: String(loanType.processingFee),
      latePaymentPenalty: String(loanType.latePaymentPenalty || 0),
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.interestRate) {
      toast.error('Please fill in all required fields');
      return;
    }

    const data = {
      name: formData.name,
      description: formData.description,
      borrowerType: formData.borrowerType,
      interestRate: Number(formData.interestRate),
      minAmount: Number(formData.minAmount),
      maxAmount: Number(formData.maxAmount),
      minTenure: Number(formData.minTenure),
      maxTenure: Number(formData.maxTenure),
      repaymentFrequency: formData.repaymentFrequency,
      processingFee: Number(formData.processingFee),
      latePaymentPenalty: Number(formData.latePaymentPenalty),
    };

    if (editingLoanType) {
      try {
        await updateLoanType(editingLoanType.id, data);
        // Toast handled by DataContext
      } catch (error) {
        // Error toast already handled by DataContext
        return;
      }
    } else {
      try {
        await addLoanType(data);
        // Toast handled by DataContext
      } catch (error) {
        // Error toast already handled by DataContext
        return;
      }
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (loanType: LoanType) => {
    if (confirm(`Are you sure you want to delete "${loanType.code} - ${loanType.name}"? This action cannot be undone.`)) {
      try {
        await deleteLoanType(loanType.id);
        // Toast handled by DataContext
      } catch (error) {
        // Error toast already handled by DataContext
      }
    }
  };

  const handleToggleActive = async (loanType: LoanType) => {
    try {
      await updateLoanType(loanType.id, { isActive: !loanType.isActive });
      toast.success(`Loan type ${loanType.isActive ? 'disabled' : 'enabled'} successfully`);
    } catch (error) {
      // Error toast already handled by DataContext
    }
  };

  const getFrequencyBadge = (frequency: string) => {
    const colors: Record<string, 'default' | 'secondary' | 'outline'> = {
      daily: 'default',
      weekly: 'secondary',
      monthly: 'outline',
    };
    return <Badge variant={colors[frequency]}>{frequency}</Badge>;
  };

  return (
    <div className="p-6">
      <PageHeader title="Loan Types" description="Configure different loan products">
        <Button onClick={openNewDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Loan Type
        </Button>
      </PageHeader>

      <DataTable
        data={loanTypes}
        keyExtractor={(item) => item.id}
        columns={[
          { 
            key: 'code', 
            header: 'Loan Type ID',
            render: (item) => (
              <span className="font-mono font-medium text-primary">{item.code}</span>
            ),
          },
          { key: 'name', header: 'Name' },
          {
            key: 'interestRate',
            header: 'Interest Rate',
            render: (item) => `${item.interestRate}% p.a.`,
          },
          {
            key: 'amount',
            header: 'Amount Range',
            render: (item) =>
              `${formatIndianCurrency(item.minAmount)} - ${formatIndianCurrency(item.maxAmount)}`,
          },
          {
            key: 'tenure',
            header: 'Tenure Range',
            render: (item) => `${item.minTenure} - ${item.maxTenure}`,
          },
          {
            key: 'repaymentFrequency',
            header: 'Frequency',
            render: (item) => getFrequencyBadge(item.repaymentFrequency),
          },
          {
            key: 'isActive',
            header: 'Status',
            render: (item) => (
              <div className="flex items-center gap-2">
                <Switch
                  checked={item.isActive}
                  onCheckedChange={() => handleToggleActive(item)}
                  className="data-[state=checked]:bg-green-600"
                />
                <span className={item.isActive ? 'text-green-600 font-medium' : 'text-gray-400'}>
                  {item.isActive ? 'Active' : 'Disabled'}
                </span>
              </div>
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (item) => (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewingLoanType(item)}
                  className="text-primary hover:text-primary"
                  title="View Details"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEditDialog(item)}
                  className="text-blue-600 hover:text-blue-700"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setHistoryLoanType(item);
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
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingLoanType ? 'Edit Loan Type' : 'Add New Loan Type'}</DialogTitle>
            <DialogDescription>Configure the loan product parameters</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="name">Loan Type Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Business Loan"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Borrower Type *</Label>
                <Select
                  value={formData.borrowerType}
                  onValueChange={(value: 'individual' | 'business') =>
                    setFormData({ ...formData, borrowerType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="business">Business/Establishment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Repayment Frequency</Label>
                <Select
                  value={formData.repaymentFrequency}
                  onValueChange={(value: 'daily' | 'weekly' | 'monthly') =>
                    setFormData({ ...formData, repaymentFrequency: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="interestRate">Interest Rate (% p.a.) *</Label>
                <Input
                  id="interestRate"
                  type="number"
                  step="0.1"
                  value={formData.interestRate}
                  onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                  placeholder="e.g., 18"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="processingFee">Processing Fee (%)</Label>
                <Input
                  id="processingFee"
                  type="number"
                  step="0.1"
                  value={formData.processingFee}
                  onChange={(e) => setFormData({ ...formData, processingFee: e.target.value })}
                  placeholder="e.g., 2"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="latePaymentPenalty">Late Payment Penalty (%)</Label>
                <Input
                  id="latePaymentPenalty"
                  type="number"
                  step="0.1"
                  value={formData.latePaymentPenalty}
                  onChange={(e) => setFormData({ ...formData, latePaymentPenalty: e.target.value })}
                  placeholder="e.g., 1"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minAmount">Min Amount (₹)</Label>
                <Input
                  id="minAmount"
                  type="number"
                  value={formData.minAmount}
                  onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                  placeholder="e.g., 10000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxAmount">Max Amount (₹)</Label>
                <Input
                  id="maxAmount"
                  type="number"
                  value={formData.maxAmount}
                  onChange={(e) => setFormData({ ...formData, maxAmount: e.target.value })}
                  placeholder="e.g., 500000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minTenure">Min Tenure ({formData.repaymentFrequency === 'monthly' ? 'In Months' : formData.repaymentFrequency === 'weekly' ? 'In Weeks' : 'In Days'})</Label>
                <Input
                  id="minTenure"
                  type="number"
                  value={formData.minTenure}
                  onChange={(e) => setFormData({ ...formData, minTenure: e.target.value })}
                  placeholder="e.g., 3"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxTenure">Max Tenure ({formData.repaymentFrequency === 'monthly' ? 'In Months' : formData.repaymentFrequency === 'weekly' ? 'In Weeks' : 'In Days'})</Label>
                <Input
                  id="maxTenure"
                  type="number"
                  value={formData.maxTenure}
                  onChange={(e) => setFormData({ ...formData, maxTenure: e.target.value })}
                  placeholder="e.g., 24"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of this loan type"
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingLoanType ? 'Update' : 'Add'} Loan Type</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Audit History Dialog */}
      <AuditHistoryDialog
        open={isHistoryDialogOpen}
        onOpenChange={setIsHistoryDialogOpen}
        entityType="loan_type"
        entityId={historyLoanType?.id || ''}
        entityName={historyLoanType ? `${historyLoanType.code} - ${historyLoanType.name}` : ''}
      />

      {/* View Loan Type Dialog */}
      <Dialog open={!!viewingLoanType} onOpenChange={() => setViewingLoanType(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Loan Type Details - {viewingLoanType?.code}
              <Badge variant={viewingLoanType?.isActive ? 'default' : 'secondary'}>
                {viewingLoanType?.isActive ? 'Active' : 'Disabled'}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          {viewingLoanType && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Loan Type Name</p>
                  <p className="font-medium">{viewingLoanType.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Borrower Type</p>
                  <p className="font-medium capitalize">{viewingLoanType.borrowerType || 'Individual'}</p>
                </div>
              </div>

              {/* Financial Details */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Interest Rate</p>
                  <p className="text-xl font-bold text-primary">{viewingLoanType.interestRate}% p.a.</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Processing Fee</p>
                  <p className="text-xl font-bold">{viewingLoanType.processingFee}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Late Payment Penalty</p>
                  <p className="text-xl font-bold">{viewingLoanType.latePaymentPenalty || 0}%</p>
                </div>
              </div>

              {/* Amount & Tenure Range */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Amount Range</p>
                  <p className="font-medium">
                    {formatIndianCurrency(viewingLoanType.minAmount)} - {formatIndianCurrency(viewingLoanType.maxAmount)}
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Tenure Range</p>
                  <p className="font-medium">
                    {viewingLoanType.minTenure} - {viewingLoanType.maxTenure} {viewingLoanType.repaymentFrequency === 'monthly' ? 'months' : viewingLoanType.repaymentFrequency === 'weekly' ? 'weeks' : 'days'}
                  </p>
                </div>
              </div>

              {/* Repayment Frequency */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Repayment Frequency</p>
                {getFrequencyBadge(viewingLoanType.repaymentFrequency)}
              </div>

              {/* Description */}
              {viewingLoanType.description && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Description</p>
                  <p className="text-sm">{viewingLoanType.description}</p>
                </div>
              )}

              {/* Created Date */}
              <div className="pt-4 border-t text-sm text-muted-foreground">
                Created on {format(new Date(viewingLoanType.createdAt), 'dd MMM yyyy, hh:mm a')}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewingLoanType(null)}>
              Close
            </Button>
            <Button onClick={() => {
              setViewingLoanType(null);
              if (viewingLoanType) openEditDialog(viewingLoanType);
            }}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
