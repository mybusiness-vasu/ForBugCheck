import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import { toast } from 'sonner';
import { Save, ArrowLeft, Info } from 'lucide-react';
import { formatIndianCurrency } from '@/lib/utils';

export default function NewCollection() {
  const { loans, staff, addCollection, repaymentMethods, borrowers } = useData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedLoanId = searchParams.get('loanId');

  // Allow collection for all non-closed loans (even if borrower is deceased/defaulted)
  const activeLoans = loans.filter((l) => l.status !== 'closed');
  const activeRepaymentMethods = repaymentMethods.filter((rm) => rm.isActive);

  // Find default cash payment method (RM0001)
  const defaultCashMethod = activeRepaymentMethods.find(rm => rm.code === 'RM0001') || 
                            activeRepaymentMethods.find(rm => rm.type === 'cash');

  // Prepare loan options for searchable select
  const loanOptions = useMemo(() => 
    activeLoans.map((l) => {
      const borrower = borrowers.find(b => b.id === l.borrowerId);
      const status = borrower?.foreClosureStatus;
      const showStatus = status && status !== 'active';
      return {
        value: l.id,
        label: showStatus ? `${l.loanNumber} - ${l.borrowerName} [${status?.toUpperCase()}]` : `${l.loanNumber} - ${l.borrowerName}`,
        searchTerms: `${l.loanNumber} ${l.borrowerName} ${l.borrowerId}`,
        description: `${formatIndianCurrency(l.principalAmount)} • Balance: ${formatIndianCurrency(l.remainingBalance)}`,
      };
    }),
    [activeLoans, borrowers]
  );

  const [formData, setFormData] = useState({
    loanId: preselectedLoanId || '',
    collectionDate: new Date().toISOString().split('T')[0],
    collectedAmount: '',
    repaymentMethodId: defaultCashMethod?.id || '',
    transactionId: '',
    realizationDate: new Date().toISOString().split('T')[0],
    remarks: '',
  });

  // Get selected repayment method details
  const selectedRepaymentMethod = repaymentMethods.find(rm => rm.id === formData.repaymentMethodId);
  const isCashPayment = selectedRepaymentMethod?.type === 'cash';

  const selectedLoan = loans.find((l) => l.id === formData.loanId);

  // Auto-calculate realization date based on selected repayment method
  useEffect(() => {
    const collectionDate = new Date(formData.collectionDate);
    let realizationDate = new Date(collectionDate);

    if (selectedRepaymentMethod) {
      // Use the selected repayment method's expected realization days
      realizationDate.setDate(realizationDate.getDate() + selectedRepaymentMethod.expectedRealizationDays);
    }

    setFormData(prev => ({
      ...prev,
      realizationDate: realizationDate.toISOString().split('T')[0]
    }));
  }, [formData.repaymentMethodId, formData.collectionDate, selectedRepaymentMethod]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.loanId) {
      toast.error('Please select a loan');
      return;
    }

    if (!selectedLoan) {
      toast.error('Invalid loan selected');
      return;
    }

    // Validate repayment method is selected
    if (!formData.repaymentMethodId) {
      toast.error('Please select a payment mode');
      return;
    }

    // Validation: Collection date is mandatory
    if (!formData.collectionDate) {
      toast.error('Collection date is required');
      return;
    }

    // Validation: Realization date is mandatory for non-cash payments
    if (!isCashPayment && !formData.realizationDate) {
      toast.error('Realization date is required');
      return;
    }

    // Validate transaction ID for non-cash payments
    if (!isCashPayment && !formData.transactionId?.trim()) {
      toast.error('Transaction ID is required for non-cash payments');
      return;
    }

    const collected = selectedLoan.emiAmount;

    try {
      await addCollection({
        loanId: selectedLoan.id,
        loanNumber: selectedLoan.loanNumber,
        borrowerId: selectedLoan.borrowerId,
        borrowerName: selectedLoan.borrowerName,
        borrowerPhone: '9876543214',
        collectionDate: new Date(formData.collectionDate),
        payDate: new Date(formData.collectionDate),
        installmentNumber: Math.ceil((selectedLoan.totalPaid + collected) / selectedLoan.emiAmount),
        expectedAmount: selectedLoan.emiAmount,
        collectedAmount: collected,
        balanceAmount: selectedLoan.emiAmount - collected,
        paymentMode: selectedRepaymentMethod?.type || 'cash',
        transactionId: !isCashPayment ? formData.transactionId : undefined,
        realizationDate: !isCashPayment ? new Date(formData.realizationDate) : undefined,
        repaymentMethodId: formData.repaymentMethodId,
        remarks: formData.remarks,
      });
      // Toast handled by DataContext
      navigate('/collections');
    } catch (error) {
      // Error toast already handled by DataContext
    }
  };

  return (
    <div className="p-6">
      <PageHeader title="Record Collection" description="Record a new loan repayment">
        <Button variant="outline" onClick={() => navigate('/collections')}><ArrowLeft className="h-4 w-4 mr-2" />Back</Button>
      </PageHeader>

      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Collection Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Select Loan *</Label>
                <SearchableSelect
                  options={loanOptions}
                  value={formData.loanId}
                  onValueChange={(v) => setFormData({ ...formData, loanId: v })}
                  placeholder="Search loan by number or borrower..."
                  searchPlaceholder="Search by loan number, borrower name..."
                  emptyMessage="No active loans found."
                />
              </div>
              <div className="space-y-2">
                <Label>Collection Date *</Label>
                <Input type="date" value={formData.collectionDate} onChange={(e) => setFormData({ ...formData, collectionDate: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Amount Collected (₹) *</Label>
                <Input 
                  type="number" 
                  value={selectedLoan ? selectedLoan.emiAmount : ''} 
                  readOnly 
                  disabled
                  className="bg-muted cursor-not-allowed"
                  placeholder="Select a loan first"
                />
              </div>
              <div className="space-y-2">
                <Label>Payment Mode *</Label>
                <Select value={formData.repaymentMethodId} onValueChange={(v) => setFormData({ ...formData, repaymentMethodId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select payment mode" /></SelectTrigger>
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

              {/* Transaction ID - Only for non-cash payments */}
              {!isCashPayment && (
                <>
                  <div className="space-y-2">
                    <Label>
                      Transaction ID *
                      <span className="text-xs text-muted-foreground ml-2">
                        ({selectedRepaymentMethod?.type === 'upi' ? 'UPI Ref' : selectedRepaymentMethod?.type === 'cheque' ? 'Cheque No' : 'Transaction Ref'})
                      </span>
                    </Label>
                    <Input
                      type="text"
                      value={formData.transactionId}
                      onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                      placeholder={
                        selectedRepaymentMethod?.type === 'upi' ? 'Enter UPI transaction ID' :
                          selectedRepaymentMethod?.type === 'cheque' ? 'Enter cheque number' :
                            'Enter transaction reference'
                      }
                    />
                  </div>

                  {/* Expected Realization Date - Only for non-cash payments */}
                  <div className="space-y-2">
                    <Label>Expected Realization Date *</Label>
                    <Input
                      type="date"
                      value={formData.realizationDate}
                      onChange={(e) => setFormData({ ...formData, realizationDate: e.target.value })}
                      disabled={selectedRepaymentMethod?.type === 'upi'}
                      className={selectedRepaymentMethod?.type === 'upi' ? 'bg-muted cursor-not-allowed' : ''}
                      required
                    />
                    {selectedRepaymentMethod && (
                      <p className="text-xs text-muted-foreground">
                        Auto-filled: {selectedRepaymentMethod.expectedRealizationDays} day(s) from collection date
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
            {selectedLoan && (
              <>
                <div className="p-4 bg-muted rounded-lg text-sm">
                  <p>
                    <strong>Loan:</strong> {selectedLoan.loanNumber} | 
                    <strong> Amount Borrowed:</strong> {formatIndianCurrency(selectedLoan.principalAmount)} | 
                    <strong> EMI:</strong> {formatIndianCurrency(selectedLoan.emiAmount)} | 
                    <strong> Balance:</strong> {formatIndianCurrency(selectedLoan.remainingBalance)} | 
                    <strong> Remaining Installments:</strong> {Math.ceil(selectedLoan.remainingBalance / selectedLoan.emiAmount)}
                  </p>
                </div>
                <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong>Note:</strong> Only EMI amount can be collected here. To foreclose the entire loan (due to borrower being deceased, missing, full early payment, etc.), 
                    go to <strong>All Loans - Select Loan - Edit</strong> and use the Foreclosure option.
                  </p>
                </div>
              </>
            )}
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => navigate('/collections')}>Cancel</Button>
              <Button type="submit"><Save className="h-4 w-4 mr-2" />Save Collection</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
