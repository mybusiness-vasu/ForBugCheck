import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

export default function ForeClosure() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loanId = searchParams.get('loanId');
  const { loans, borrowers, closeLoan, updateBorrower, addCollection, updateLoan } = useData();
  const { toast } = useToast();

  const loan = loans.find((l) => l.id === loanId);
  const borrower = borrowers.find((b) => b.id === loan?.borrowerId);

  const [formData, setFormData] = useState({
    closureType: 'full_payment' as 'full_payment' | 'death' | 'missing' | 'other',
    collectedAmount: '',
    remarks: '',
    closureDate: format(new Date(), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    if (loan) {
      setFormData((prev) => ({
        ...prev,
        collectedAmount: String(loan.remainingBalance),
      }));
    }
  }, [loan]);

  if (!loan || !borrower) {
    return (
      <div className="p-6">
        <PageHeader title="Fore Closure" description="Loan not found">
          <Button variant="outline" onClick={() => navigate('/loans')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Loans
          </Button>
        </PageHeader>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.closureType) {
      toast({
        title: 'Validation Error',
        description: 'Please select a closure type',
        variant: 'destructive',
      });
      return;
    }

    // If death, missing, or other - mark borrower with status
    if (['death', 'missing', 'other'].includes(formData.closureType)) {
      updateBorrower(borrower.id, {
        foreClosureStatus: formData.closureType as 'death' | 'missing' | 'other',
        foreClosureRemarks: formData.remarks,
      });
      // Do NOT set remaining balance to 0 - keep actual balance due
    }

    // If full payment, record the collection and clear balance
    if (formData.closureType === 'full_payment' && Number(formData.collectedAmount) > 0) {
      addCollection({
        loanId: loan.id,
        loanNumber: loan.loanNumber,
        borrowerId: loan.borrowerId,
        borrowerName: loan.borrowerName,
        borrowerPhone: borrower.phone,
        collectionDate: new Date(formData.closureDate),
        payDate: new Date(formData.closureDate),
        installmentNumber: 0,
        expectedAmount: Number(formData.collectedAmount),
        collectedAmount: Number(formData.collectedAmount),
        balanceAmount: 0,
        paymentMode: 'cash',
        agentId: 'system',
        agentName: 'System - Foreclosure',
        remarks: `Foreclosure: ${formData.remarks}`,
      });
      // Clear the remaining balance for full payment
      updateLoan(loan.id, {
        remainingBalance: 0,
      });
    }

    // Close the loan
    closeLoan(loan.id);

    toast({
      title: 'Loan Foreclosed',
      description: `Loan ${loan.loanNumber} has been foreclosed successfully`,
    });

    navigate('/loans');
  };

  return (
    <div className="p-6">
      <PageHeader title="Fore Closure" description={`Close loan ${loan.loanNumber} before maturity`}>
        <Button variant="outline" onClick={() => navigate('/loans')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </PageHeader>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Loan Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Repayment Progress</span>
                  <span className="font-medium">
                    {((loan.totalPaid / loan.totalAmount) * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress value={(loan.totalPaid / loan.totalAmount) * 100} />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Paid: ₹{loan.totalPaid.toLocaleString()}</span>
                  <span>Total: ₹{loan.totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
                <div>
                  <p className="text-muted-foreground">Borrower</p>
                  <p className="font-semibold">{loan.borrowerName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Principal</p>
                  <p className="font-semibold">₹{loan.principalAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Interest</p>
                  <p className="font-semibold">₹{loan.totalInterest.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Interest Paid</p>
                  <p className="font-semibold text-primary">
                    ₹{Math.round((loan.totalPaid / loan.totalAmount) * loan.totalInterest).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Amount Paid</p>
                  <p className="font-semibold">₹{loan.totalPaid.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Balance Due</p>
                  <p className="font-semibold text-destructive">
                    ₹{formData.closureType === 'full_payment' ? '0' : loan.remainingBalance.toLocaleString()}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="closureType">Closure Type *</Label>
                  <Select
                    value={formData.closureType}
                    onValueChange={(value: 'full_payment' | 'death' | 'missing' | 'other') =>
                      setFormData({ ...formData, closureType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_payment">Full Outstanding Principal Received</SelectItem>
                      <SelectItem value="death">Borrower Deceased</SelectItem>
                      <SelectItem value="missing">Borrower Missing or Absconded</SelectItem>
                      <SelectItem value="other">Others (Defaulted/etc)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.closureType === 'full_payment' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="closureDate">Closure Date *</Label>
                      <Input
                        id="closureDate"
                        type="date"
                        value={formData.closureDate}
                        onChange={(e) => setFormData({ ...formData, closureDate: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="collectedAmount">Amount Collected *</Label>
                      <Input
                        id="collectedAmount"
                        type="number"
                        value={formData.collectedAmount}
                        disabled
                        className="bg-muted cursor-not-allowed"
                        placeholder="Enter amount"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea
                    id="remarks"
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    placeholder="Enter any additional details..."
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => navigate('/loans')}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="destructive">
                    Foreclose Loan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {['death', 'missing'].includes(formData.closureType) && (
          <div className="col-span-4">
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 sticky top-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-destructive mb-2">
                    {formData.closureType === 'death' ? 'Borrower Deceased' : 'Borrower Missing'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.closureType === 'death' 
                      ? 'Marking this borrower as deceased will update their status permanently.' 
                      : 'Marking this borrower as missing or absconded will update their status permanently.'}
                    {' '}The loan will be closed and the borrower's record will reflect this status.
                  </p>
                  <p className="text-sm text-muted-foreground mt-3">
                    Please ensure you have verified this information before proceeding.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
