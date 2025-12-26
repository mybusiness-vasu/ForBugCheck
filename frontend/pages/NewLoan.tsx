import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import { toast } from 'sonner';
import { Calculator, Save, ArrowLeft, AlertCircle, Printer } from 'lucide-react';
import { formatIndianCurrency } from '@/lib/utils';
import { format, addDays, addWeeks, addMonths } from 'date-fns';

export default function NewLoan() {
  const { borrowers, loanTypes, staff, addLoan, calculateEMI } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({
    borrowerId: '',
    loanTypeId: '',
    principalAmount: '',
    tenure: '',
    disbursementDate: new Date().toISOString().split('T')[0],
  });

  // Handle pre-selected borrower from URL params (e.g., from "Submit and Issue New Loan")
  useEffect(() => {
    const borrowerIdParam = searchParams.get('borrowerId');
    if (borrowerIdParam && borrowers.length > 0) {
      // Verify borrower exists and is active
      const borrower = borrowers.find((b) => b.id === borrowerIdParam);
      if (borrower && (!borrower.foreClosureStatus || borrower.foreClosureStatus === 'active')) {
        setFormData((prev) => ({ ...prev, borrowerId: borrowerIdParam }));
      }
    }
  }, [searchParams, borrowers]);

  const [calculations, setCalculations] = useState({
    interestRate: 0,
    repaymentFrequency: '' as '' | 'daily' | 'weekly' | 'monthly',
    processingFee: 0,
    emiAmount: 0,
    totalInterest: 0,
    totalAmount: 0,
    netDisbursed: 0,
  });

  // Track created loan for print button - store full loan details
  const [createdLoan, setCreatedLoan] = useState<{
    id: string;
    loanNumber: string;
    borrowerId: string;
    borrowerName: string;
    borrowerCode: string;
    borrowerPhone: string;
    borrowerAddress: string;
    borrowerType: 'individual' | 'company';
    primaryContactName?: string;
    primaryContactGovtId?: string;
    primaryContactPan?: string;
    loanTypeName: string;
    principalAmount: number;
    interestRate: number;
    tenure: number;
    repaymentFrequency: 'daily' | 'weekly' | 'monthly';
    emiAmount: number;
    totalInterest: number;
    totalAmount: number;
    processingFee: number;
    netDisbursed: number;
    disbursementDate: Date;
    startDate: Date;
  } | null>(null);

  const selectedBorrower = borrowers.find((b) => b.id === formData.borrowerId);
  const selectedLoanType = loanTypes.find((lt) => lt.id === formData.loanTypeId);
  
  // Check if selected borrower is inactive (deceased, missing, etc.)
  const isBorrowerInactive = selectedBorrower?.foreClosureStatus && selectedBorrower.foreClosureStatus !== 'active';

  // Filter borrowers based on selected loan type's borrower type
  // individual loan type -> show only individual borrowers
  // business loan type -> show only company borrowers
  const borrowerOptions = useMemo(() => {
    // If no loan type selected, show empty list (loan type must be selected first)
    if (!selectedLoanType) {
      return [];
    }
    
    const loanBorrowerType = selectedLoanType.borrowerType;
    
    return borrowers
      .filter((b) => {
        // Match borrower type with loan type's eligible borrower type
        // Loan type 'individual' -> borrower type 'individual'
        // Loan type 'business' -> borrower type 'company'
        if (loanBorrowerType === 'individual') {
          return b.borrowerType === 'individual';
        } else if (loanBorrowerType === 'business') {
          return b.borrowerType === 'company';
        }
        return true; // fallback show all
      })
      .map((b) => {
        const status = b.foreClosureStatus;
        const isInactive = status && status !== 'active';
        return {
          value: b.id,
          label: isInactive 
            ? `${b.fullName} (ID: ${b.code}) [${status?.toUpperCase()}]` 
            : `${b.fullName} (ID: ${b.code})`,
          searchTerms: `${b.fullName} ${b.code} ${b.phone || ''}`,
          description: isInactive ? `Status: ${status} - Cannot issue new loans` : (b.phone || undefined),
          disabled: isInactive,
        };
      });
  }, [borrowers, selectedLoanType]);

  // Check if both borrower and loan type are selected to enable other fields
  const isFormEnabled = formData.borrowerId && formData.loanTypeId;

  // Validation errors
  const [errors, setErrors] = useState<{ amount?: string; tenure?: string }>({});

  // Validate amount and tenure
  useEffect(() => {
    const newErrors: { amount?: string; tenure?: string } = {};
    
    if (selectedLoanType && formData.principalAmount) {
      const amount = Number(formData.principalAmount);
      if (amount < selectedLoanType.minAmount || amount > selectedLoanType.maxAmount) {
        newErrors.amount = `Amount must be between ${formatIndianCurrency(selectedLoanType.minAmount)} and ${formatIndianCurrency(selectedLoanType.maxAmount)}`;
      }
    }
    
    if (selectedLoanType && formData.tenure) {
      const tenure = Number(formData.tenure);
      if (tenure < selectedLoanType.minTenure || tenure > selectedLoanType.maxTenure) {
        newErrors.tenure = `Tenure must be between ${selectedLoanType.minTenure} and ${selectedLoanType.maxTenure}`;
      }
    }
    
    setErrors(newErrors);
  }, [formData.principalAmount, formData.tenure, selectedLoanType]);

  // Update calculator in real-time when loan type is selected
  useEffect(() => {
    if (selectedLoanType) {
      const principal = Number(formData.principalAmount) || 0;
      const tenure = Number(formData.tenure) || 0;
      const rate = selectedLoanType.interestRate;
      const freq = selectedLoanType.repaymentFrequency;
      const procFeePercent = selectedLoanType.processingFee;

      // Calculate values only if we have principal and tenure
      if (principal > 0 && tenure > 0) {
        const emi = calculateEMI(principal, rate, tenure, freq);
        const total = emi * tenure;
        const interest = total - principal;
        const procFee = (principal * procFeePercent) / 100;
        const netDisbursed = principal - procFee;

        setCalculations({
          interestRate: rate,
          repaymentFrequency: freq,
          processingFee: procFee,
          emiAmount: Math.round(emi * 100) / 100,
          totalInterest: Math.round(interest * 100) / 100,
          totalAmount: Math.round(total * 100) / 100,
          netDisbursed: Math.round(netDisbursed * 100) / 100,
        });
      } else {
        // Update interest rate, frequency immediately even without principal/tenure
        setCalculations(prev => ({
          ...prev,
          interestRate: rate,
          repaymentFrequency: freq,
          processingFee: 0,
          emiAmount: 0,
          totalInterest: 0,
          totalAmount: 0,
          netDisbursed: 0,
        }));
      }
    } else {
      // Reset everything if no loan type selected
      setCalculations({
        interestRate: 0,
        repaymentFrequency: '',
        processingFee: 0,
        emiAmount: 0,
        totalInterest: 0,
        totalAmount: 0,
        netDisbursed: 0,
      });
    }
  }, [formData.loanTypeId, formData.principalAmount, formData.tenure, selectedLoanType, calculateEMI]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.borrowerId || !formData.loanTypeId || !formData.principalAmount || !formData.tenure) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Check for validation errors
    if (errors.amount || errors.tenure) {
      toast.error('Please fix validation errors before submitting');
      return;
    }
    
    // Check if borrower is marked as deceased, missing, or other (not active)
    if (selectedBorrower?.foreClosureStatus && selectedBorrower.foreClosureStatus !== 'active') {
      const statusText = selectedBorrower.foreClosureStatus === 'deceased' 
        ? 'deceased' 
        : selectedBorrower.foreClosureStatus === 'missing' 
        ? 'missing or absconded' 
        : selectedBorrower.foreClosureStatus;
      toast.error(`This borrower is marked as ${statusText}. New loans cannot be issued.`);
      return;
    }

    const disbursementDate = new Date(formData.disbursementDate);
    const startDate = new Date(disbursementDate);
    startDate.setDate(startDate.getDate() + 1);

    const endDate = new Date(startDate);
    if (calculations.repaymentFrequency === 'daily') {
      endDate.setDate(endDate.getDate() + Number(formData.tenure));
    } else if (calculations.repaymentFrequency === 'weekly') {
      endDate.setDate(endDate.getDate() + Number(formData.tenure) * 7);
    } else {
      endDate.setMonth(endDate.getMonth() + Number(formData.tenure));
    }

    try {
      const newLoan = await addLoan({
        borrowerId: formData.borrowerId,
        borrowerName: selectedBorrower!.fullName,
        loanTypeId: formData.loanTypeId,
        loanTypeCode: selectedLoanType!.code,
        loanTypeName: selectedLoanType!.name,
        principalAmount: Number(formData.principalAmount),
        interestRate: calculations.interestRate,
        tenure: Number(formData.tenure),
        repaymentFrequency: calculations.repaymentFrequency as 'daily' | 'weekly' | 'monthly',
        emiAmount: calculations.emiAmount,
        totalInterest: calculations.totalInterest,
        totalAmount: calculations.totalAmount,
        processingFee: calculations.processingFee,
        netDisbursed: calculations.netDisbursed,
        disbursementDate,
        startDate,
        endDate,
        status: 'active',
        createdBy: user?.id || '1',
      });
      
      // Store full loan details for print button
      setCreatedLoan({
        id: newLoan.id,
        loanNumber: newLoan.loanNumber,
        borrowerId: formData.borrowerId,
        borrowerName: selectedBorrower!.fullName,
        borrowerCode: selectedBorrower!.code,
        borrowerPhone: selectedBorrower!.phone || '',
        borrowerAddress: `${selectedBorrower!.address || ''}, ${selectedBorrower!.city || ''}`,
        borrowerType: selectedBorrower!.borrowerType,
        primaryContactName: selectedBorrower!.primaryContactName,
        primaryContactGovtId: selectedBorrower!.primaryContactGovtId,
        primaryContactPan: selectedBorrower!.primaryContactPan,
        loanTypeName: selectedLoanType!.name,
        principalAmount: Number(formData.principalAmount),
        interestRate: calculations.interestRate,
        tenure: Number(formData.tenure),
        repaymentFrequency: calculations.repaymentFrequency as 'daily' | 'weekly' | 'monthly',
        emiAmount: calculations.emiAmount,
        totalInterest: calculations.totalInterest,
        totalAmount: calculations.totalAmount,
        processingFee: calculations.processingFee,
        netDisbursed: calculations.netDisbursed,
        disbursementDate,
        startDate,
      });
    } catch (error) {
      // Error toast already handled by DataContext
    }
  };

  // Print repayment schedule - navigate to RepaymentSchedule page with auto-print
  const handlePrintSchedule = () => {
    if (!createdLoan) {
      toast.error('No loan data available for printing');
      return;
    }

    // Navigate to RepaymentSchedule page with borrowerId and loanId, auto-trigger print
    navigate(`/repayment-schedule?borrowerId=${createdLoan.borrowerId}&loanId=${createdLoan.id}&print=true`);
  };

  return (
    <div className="p-6">
      <PageHeader title="Create New Loan" description="Disburse a new loan to a borrower">
        <Button variant="outline" onClick={() => navigate('/loans')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Loans
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Loan Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Loan Type * (Select First)</Label>
                    <Select
                      value={formData.loanTypeId}
                      onValueChange={(value) => {
                        // Clear borrower selection when loan type changes
                        setFormData({ ...formData, loanTypeId: value, borrowerId: '' });
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select loan type first" />
                      </SelectTrigger>
                      <SelectContent>
                        {loanTypes.filter(lt => lt.isActive !== false).map((lt) => (
                          <SelectItem key={lt.id} value={lt.id}>
                            {lt.name} ({lt.code}) - {lt.borrowerType === 'business' ? 'Business' : 'Individual'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedLoanType && (
                      <p className="text-xs text-muted-foreground">
                        Eligible: {selectedLoanType.borrowerType === 'business' ? 'Business/Company' : 'Individual'} borrowers only
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className={!formData.loanTypeId ? 'text-muted-foreground' : ''}>
                      Borrower * (Search by Name or ID)
                    </Label>
                    <SearchableSelect
                      options={borrowerOptions}
                      value={formData.borrowerId}
                      onValueChange={(value) => setFormData({ ...formData, borrowerId: value })}
                      placeholder={formData.loanTypeId ? "Select borrower..." : "Select loan type first..."}
                      searchPlaceholder="Search by name, ID, or phone..."
                      emptyMessage={formData.loanTypeId ? "No matching borrowers found." : "Please select a loan type first."}
                      disabled={!formData.loanTypeId}
                    />
                    {formData.loanTypeId && borrowerOptions.length === 0 && (
                      <p className="text-xs text-amber-600">
                        No {selectedLoanType?.borrowerType === 'business' ? 'business/company' : 'individual'} borrowers found
                      </p>
                    )}
                  </div>
                </div>

                {/* Show message when borrower and loan type not selected */}
                {!isFormEnabled && (
                  <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    Please select Borrower and Loan Type above to enable additional fields
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className={!isFormEnabled ? 'text-muted-foreground' : ''}>Principal Amount (₹) *</Label>
                    <Input
                      type="number"
                      value={formData.principalAmount}
                      onChange={(e) => setFormData({ ...formData, principalAmount: e.target.value })}
                      placeholder="Enter amount"
                      disabled={!isFormEnabled}
                      className={!isFormEnabled ? 'bg-muted cursor-not-allowed' : ''}
                    />
                    {selectedLoanType && (
                      <p className="text-xs text-muted-foreground">
                        Range: {formatIndianCurrency(selectedLoanType.minAmount)} - {formatIndianCurrency(selectedLoanType.maxAmount)}
                      </p>
                    )}
                    {errors.amount && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.amount}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className={!isFormEnabled ? 'text-muted-foreground' : ''}>
                      {calculations.repaymentFrequency === 'daily' 
                        ? 'No of Days *' 
                        : calculations.repaymentFrequency === 'weekly' 
                        ? 'No of Weeks *' 
                        : 'No of Months *'}
                    </Label>
                    <Input
                      type="number"
                      value={formData.tenure}
                      onChange={(e) => setFormData({ ...formData, tenure: e.target.value })}
                      placeholder={`Number of ${calculations.repaymentFrequency === 'daily' ? 'days' : calculations.repaymentFrequency === 'weekly' ? 'weeks' : 'months'}`}
                      disabled={!isFormEnabled}
                      className={!isFormEnabled ? 'bg-muted cursor-not-allowed' : ''}
                    />
                    {selectedLoanType && (
                      <p className="text-xs text-muted-foreground">
                        Range: {selectedLoanType.minTenure} - {selectedLoanType.maxTenure}
                      </p>
                    )}
                    {errors.tenure && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.tenure}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className={!isFormEnabled ? 'text-muted-foreground' : ''}>Disbursement Date</Label>
                    <Input
                      type="date"
                      value={formData.disbursementDate}
                      onChange={(e) => setFormData({ ...formData, disbursementDate: e.target.value })}
                      disabled={!isFormEnabled}
                      className={!isFormEnabled ? 'bg-muted cursor-not-allowed' : ''}
                    />
                  </div>
                </div>

                {selectedBorrower && (
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-2">Borrower Information</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <p><span className="text-muted-foreground">Mobile Phone:</span> {selectedBorrower.phone}</p>
                      <p><span className="text-muted-foreground">PAN:</span> {selectedBorrower.pan}</p>
                      <p className="col-span-2"><span className="text-muted-foreground">Address:</span> {selectedBorrower.address}, {selectedBorrower.city}</p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => navigate('/loans')}>
                    Cancel
                  </Button>
                  {createdLoan ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrintSchedule}
                        className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                      >
                        <Printer className="h-4 w-4 mr-2" />
                        Print Repayment Schedule
                      </Button>
                      <Button type="button" onClick={() => navigate('/loans')}>
                        Done
                      </Button>
                    </>
                  ) : (
                    <Button type="submit" disabled={!isFormEnabled || !!errors.amount || !!errors.tenure}>
                      <Save className="h-4 w-4 mr-2" />
                      Create Loan
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Calculations Panel */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-primary" />
                Loan Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Principal Amount</span>
                <span className="font-medium">{formatIndianCurrency(Number(formData.principalAmount || 0))}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Interest Rate</span>
                <span className="font-medium">{calculations.interestRate}% p.a.</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Repayment</span>
                <span className="font-medium capitalize">{calculations.repaymentFrequency || '-'}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">EMI Amount</span>
                <span className="font-bold text-primary">{formatIndianCurrency(calculations.emiAmount)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Total Interest</span>
                <span className="font-medium">{formatIndianCurrency(calculations.totalInterest)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">
                  Processing Fee {selectedLoanType ? `(${selectedLoanType.processingFee}%)` : ''}
                </span>
                <span className="font-medium">{formatIndianCurrency(calculations.processingFee)}</span>
              </div>
              <div className="flex justify-between py-2 border-b bg-primary/5 -mx-4 px-4 rounded">
                <span className="text-muted-foreground">Net Disbursed</span>
                <span className="font-bold">{formatIndianCurrency(calculations.netDisbursed)}</span>
              </div>
              <div className="flex justify-between py-2 bg-success/10 -mx-4 px-4 rounded">
                <span className="font-medium">Total Repayable</span>
                <span className="font-bold text-lg">{formatIndianCurrency(calculations.totalAmount)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}