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
import { Save, ArrowLeft } from 'lucide-react';
import { formatIndianCurrency } from '@/lib/utils';

export default function NewCollection() {
  const { loans, staff, addCollection, repaymentMethods } = useData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedLoanId = searchParams.get('loanId');

  const activeLoans = loans.filter((l) => l.status === 'active');
  const activeRepaymentMethods = repaymentMethods.filter((rm) => rm.isActive);

  // Find default cash payment method (RM0001)
  const defaultCashMethod = activeRepaymentMethods.find(rm => rm.code === 'RM0001') || 
                            activeRepaymentMethods.find(rm => rm.type === 'cash');

  // Prepare loan options for searchable select
  const loanOptions = useMemo(() => 
    activeLoans.map((l) => ({
      value: l.id,
      label: `${l.loanNumber} - ${l.borrowerName}`,
      searchTerms: `${l.loanNumber} ${l.borrowerName} ${l.borrowerId}`,
      description: `${formatIndianCurrency(l.principalAmount)} • Balance: ${formatIndianCurrency(l.remainingBalance)}`,
    })),
    [activeLoans]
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
    if (!formData.loanId || !formData.collectedAmount) {
      toast.error('Please fill required fields');
      return;
    }

    // Validate repayment method is selected
    if (!formData.repaymentMethodId) {
      toast.error('Please select a payment mode');
      return;
    }

    // Validate transaction ID for non-cash payments
    if (!isCashPayment && !formData.transactionId) {
      toast.error('Transaction ID is required for non-cash payments');
      return;
    }

    const loan = loans.find((l) => l.id === formData.loanId)!;
    const collected = Number(formData.collectedAmount);

    try {
      await addCollection({
        loanId: loan.id,
        loanNumber: loan.loanNumber,
        borrowerId: loan.borrowerId,
        borrowerName: loan.borrowerName,
        borrowerPhone: '9876543214',
        collectionDate: new Date(formData.collectionDate),
        payDate: new Date(formData.collectionDate),
        installmentNumber: Math.ceil((loan.totalPaid + collected) / loan.emiAmount),
        expectedAmount: loan.emiAmount,
        collectedAmount: collected,
        balanceAmount: loan.emiAmount - collected,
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
                <Label>Collection Date</Label>
                <Input type="date" value={formData.collectionDate} onChange={(e) => setFormData({ ...formData, collectionDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Amount Collected (₹) *</Label>
                <Input type="number" value={formData.collectedAmount} onChange={(e) => setFormData({ ...formData, collectedAmount: e.target.value })} placeholder={selectedLoan ? `EMI: ₹${selectedLoan.emiAmount}` : 'Enter amount'} />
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
                    <Label>Expected Realization Date</Label>
                    <Input
                      type="date"
                      value={formData.realizationDate}
                      onChange={(e) => setFormData({ ...formData, realizationDate: e.target.value })}
                      disabled={selectedRepaymentMethod?.type === 'upi'}
                      className={selectedRepaymentMethod?.type === 'upi' ? 'bg-muted cursor-not-allowed' : ''}
                    />
                  </div>
                </>
              )}
            </div>
            {selectedLoan && (
              <div className="p-4 bg-muted rounded-lg text-sm">
                <p>
                  <strong>Loan:</strong> {selectedLoan.loanNumber} | 
                  <strong> Amount Borrowed:</strong> {formatIndianCurrency(selectedLoan.principalAmount)} | 
                  <strong> EMI:</strong> {formatIndianCurrency(selectedLoan.emiAmount)} | 
                  <strong> Balance:</strong> {formatIndianCurrency(selectedLoan.remainingBalance)} | 
                  <strong> Remaining Installments:</strong> {Math.ceil(selectedLoan.remainingBalance / selectedLoan.emiAmount)}
                </p>
              </div>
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
