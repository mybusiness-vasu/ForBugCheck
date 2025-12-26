import React, { useState, useEffect } from 'react';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, History, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { AuditHistoryDialog } from '@/components/common/AuditHistoryDialog';
import { Collection } from '@/types';
import { formatIndianCurrency } from '@/lib/utils';

export default function Collections() {
  const { collections, repaymentMethods, updateCollection, borrowers } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [historyCollection, setHistoryCollection] = useState<Collection | null>(null);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [editForm, setEditForm] = useState({
    collectedAmount: '',
    collectionDate: '',
    repaymentMethodId: '',
    transactionId: '',
    realizationDate: '',
    remarks: '',
  });

  const activeRepaymentMethods = repaymentMethods.filter((rm) => rm.isActive);

  const filteredCollections = collections.filter(
    (c) =>
      c.collectionNumber.toLowerCase().includes(search.toLowerCase()) ||
      c.borrowerName.toLowerCase().includes(search.toLowerCase()) ||
      c.loanNumber.toLowerCase().includes(search.toLowerCase())
  );

  const handleEditClick = (collection: Collection) => {
    setEditingCollection(collection);
    setEditForm({
      collectedAmount: String(collection.collectedAmount),
      collectionDate: collection.collectionDate ? format(new Date(collection.collectionDate), 'yyyy-MM-dd') : '',
      repaymentMethodId: collection.repaymentMethodId || '',
      transactionId: collection.transactionId || '',
      realizationDate: collection.realizationDate ? format(new Date(collection.realizationDate), 'yyyy-MM-dd') : '',
      remarks: collection.remarks || '',
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editingCollection) return;

    const selectedMethod = repaymentMethods.find(rm => rm.id === editForm.repaymentMethodId);
    const isCashPayment = selectedMethod?.type === 'cash';

    // Validation: Payment date is mandatory
    if (!editForm.collectionDate) {
      toast.error('Payment date is required');
      return;
    }

    // Validation: Realization date is mandatory
    if (!editForm.realizationDate) {
      toast.error('Realization date is required');
      return;
    }

    // Validation: Transaction ID is mandatory for non-cash payments
    if (!isCashPayment && !editForm.transactionId?.trim()) {
      toast.error('Transaction ID is required for non-cash payments');
      return;
    }

    try {
      await updateCollection(editingCollection.id, {
        collectedAmount: Number(editForm.collectedAmount),
        collectionDate: new Date(editForm.collectionDate),
        paymentMode: selectedMethod?.type || 'cash',
        repaymentMethodId: editForm.repaymentMethodId || undefined,
        transactionId: !isCashPayment ? editForm.transactionId : undefined,
        realizationDate: editForm.realizationDate ? new Date(editForm.realizationDate) : undefined,
        remarks: editForm.remarks,
      });
      setIsEditDialogOpen(false);
      setEditingCollection(null);
    } catch (error) {
      // Error handled by context
    }
  };

  // Get selected repayment method for edit form
  const selectedEditMethod = repaymentMethods.find(rm => rm.id === editForm.repaymentMethodId);
  const isEditCashPayment = selectedEditMethod?.type === 'cash';

  // Auto-fill realization date when payment method changes in edit form
  useEffect(() => {
    if (editForm.repaymentMethodId && editForm.collectionDate && selectedEditMethod) {
      const collectionDate = new Date(editForm.collectionDate);
      const realizationDate = new Date(collectionDate);
      realizationDate.setDate(realizationDate.getDate() + (selectedEditMethod.expectedRealizationDays || 0));
      setEditForm(prev => ({
        ...prev,
        realizationDate: realizationDate.toISOString().split('T')[0]
      }));
    }
  }, [editForm.repaymentMethodId, editForm.collectionDate, selectedEditMethod]);

  return (
    <div className="p-6">
      <PageHeader title="Collections" description="Track all loan repayments">
        <Button onClick={() => navigate('/collections/new')}>
          <Plus className="h-4 w-4 mr-2" />
          New Collection
        </Button>
      </PageHeader>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search collections..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      <DataTable
        data={filteredCollections}
        keyExtractor={(item) => item.id}
        columns={[
          { key: 'collectionNumber', header: 'Collection #' },
          { key: 'loanNumber', header: 'Loan #' },
          { 
            key: 'borrowerName', 
            header: 'Borrower',
            render: (item) => {
              const borrower = borrowers.find(b => b.id === item.borrowerId);
              const status = borrower?.foreClosureStatus;
              const showStatus = status && status !== 'active';
              return (
                <div className="flex items-center gap-2">
                  <span>{item.borrowerName}</span>
                  {showStatus && (
                    <Badge variant="outline" className={`text-xs px-1.5 py-0 capitalize ${
                      status === 'deceased' ? 'border-red-300 text-red-700 bg-red-50' :
                      status === 'missing' ? 'border-orange-300 text-orange-700 bg-orange-50' :
                      status === 'absconded' ? 'border-purple-300 text-purple-700 bg-purple-50' :
                      status === 'defaulted' ? 'border-red-300 text-red-700 bg-red-50' :
                      'border-gray-300 text-gray-700 bg-gray-50'
                    }`}>
                      {status}
                    </Badge>
                  )}
                </div>
              );
            }
          },
          { key: 'borrowerPhone', header: 'Phone' },
          { key: 'collectionDate', header: 'Collection Date', render: (item) => format(new Date(item.collectionDate), 'dd/MM/yyyy') },
          { key: 'expectedAmount', header: 'Expected', render: (item) => formatIndianCurrency(item.expectedAmount) },
          { key: 'collectedAmount', header: 'Collected', render: (item) => formatIndianCurrency(item.collectedAmount) },
          {
            key: 'paymentMode',
            header: 'Payment Mode',
            render: (item) => {
              const method = repaymentMethods.find(rm => rm.id === item.repaymentMethodId);
              return (
                <div>
                  <Badge variant="outline">{method?.name || item.paymentMode}</Badge>
                  {item.transactionId && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Ref: {item.transactionId}
                    </p>
                  )}
                </div>
              );
            }
          },
          {
            key: 'realizationDate',
            header: 'Realization Date',
            render: (item) => (
              item.realizationDate ? (
                <div>
                  <p className="font-medium">{format(new Date(item.realizationDate), 'dd/MM/yyyy')}</p>
                </div>
              ) : (
                <span className="text-muted-foreground">-</span>
              )
            )
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (item) => (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditClick(item)}
                  className="text-blue-600 hover:text-blue-700"
                  title="Edit Collection"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setHistoryCollection(item);
                    setIsHistoryDialogOpen(true);
                  }}
                  className="text-orange-600 hover:text-orange-700"
                  title="Activity History"
                >
                  <History className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      {/* Edit Collection Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Collection</DialogTitle>
            <DialogDescription>
              {editingCollection && `${editingCollection.collectionNumber} - ${editingCollection.borrowerName}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Collected Amount (₹) *</Label>
              <Input
                type="number"
                value={editForm.collectedAmount}
                onChange={(e) => setEditForm({ ...editForm, collectedAmount: e.target.value })}
                placeholder="Enter amount"
              />
            </div>
            <div className="space-y-2">
              <Label>Payment Date *</Label>
              <Input
                type="date"
                value={editForm.collectionDate}
                onChange={(e) => setEditForm({ ...editForm, collectionDate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Payment Mode *</Label>
              <Select
                value={editForm.repaymentMethodId}
                onValueChange={(value) => setEditForm({ ...editForm, repaymentMethodId: value, transactionId: '' })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  {activeRepaymentMethods.map((method) => (
                    <SelectItem key={method.id} value={method.id}>
                      <span className="font-medium">{method.name}</span>
                      <span className="text-muted-foreground ml-2">• {method.type.replace('_', ' ').toUpperCase()}</span>
                      <span className="text-muted-foreground ml-2">• {method.code}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {!isEditCashPayment && (
              <div className="space-y-2">
                <Label>Transaction ID / Reference *</Label>
                <Input
                  value={editForm.transactionId}
                  onChange={(e) => setEditForm({ ...editForm, transactionId: e.target.value })}
                  placeholder="Enter transaction ID"
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Realization Date *</Label>
              <Input
                type="date"
                value={editForm.realizationDate}
                onChange={(e) => setEditForm({ ...editForm, realizationDate: e.target.value })}
                required
              />
              {selectedEditMethod && (
                <p className="text-xs text-muted-foreground">
                  Auto-filled: {selectedEditMethod.expectedRealizationDays} day(s) from payment date
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Remarks</Label>
              <Input
                value={editForm.remarks}
                onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                placeholder="Optional notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditSubmit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Audit History Dialog */}
      <AuditHistoryDialog
        open={isHistoryDialogOpen}
        onOpenChange={setIsHistoryDialogOpen}
        entityType="collection"
        entityId={historyCollection?.id || ''}
        entityName={historyCollection ? `${historyCollection.collectionNumber} - ${historyCollection.borrowerName}` : ''}
      />
    </div>
  );
}
