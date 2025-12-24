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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { toast } from 'sonner';
import { Calculator, Save, ArrowLeft, AlertCircle, Check, ChevronsUpDown } from 'lucide-react';
import { formatIndianCurrency, cn } from '@/lib/utils';

export default function NewLoan() {
  const { borrowers, loanTypes, staff, addLoan, calculateEMI } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Get pre-selected borrower from URL params
  const preSelectedBorrowerId = searchParams.get('borrowerId');
  
  // State for borrower search popover
  const [borrowerSearchOpen, setBorrowerSearchOpen] = useState(false);
  
  // State for loan type search popover
  const [loanTypeSearchOpen, setLoanTypeSearchOpen] = useState(false);

  const [formData, setFormData] = useState({
    borrowerId: preSelectedBorrowerId || '',
    loanTypeId: '',
    principalAmount: '',
    tenure: '',
    disbursementDate: new Date().toISOString().split('T')[0],
  });
  
  // Update formData when URL params change (e.g., navigating from borrower creation)
  useEffect(() => {
    if (preSelectedBorrowerId && !formData.borrowerId) {
      setFormData(prev => ({ ...prev, borrowerId: preSelectedBorrowerId }));
    }
  }, [preSelectedBorrowerId]);

  const [calculations, setCalculations] = useState({
    interestRate: 0,
    repaymentFrequency: 'monthly' as 'daily' | 'weekly' | 'monthly',
    processingFee: 0,
    emiAmount: 0,
    totalInterest: 0,
    totalAmount: 0,
    netDisbursed: 0,
  });

  const selectedBorrower = borrowers.find((b) => b.id === formData.borrowerId);
  const selectedLoanType = loanTypes.find((lt) => lt.id === formData.loanTypeId);
  
  // Filter out borrowers who are marked as deceased, missing, or other (not active)
  const activeBorrowers = borrowers.filter((b) => !b.foreClosureStatus || b.foreClosureStatus === 'active');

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
        repaymentFrequency: 'monthly',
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
      const statusText = selectedBorrower.foreClosureStatus === 'death' 
        ? 'deceased' 
        : selectedBorrower.foreClosureStatus === 'missing' 
        ? 'missing or absconded' 
        : 'inactive';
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
      await addLoan({
        borrowerId: formData.borrowerId,
        borrowerName: selectedBorrower!.fullName,
        loanTypeId: formData.loanTypeId,
        loanTypeName: selectedLoanType!.name,
        principalAmount: Number(formData.principalAmount),
        interestRate: calculations.interestRate,
        tenure: Number(formData.tenure),
        repaymentFrequency: calculations.repaymentFrequency,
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
      // Toast handled by DataContext
      navigate('/loans');
    } catch (error) {
      // Error toast already handled by DataContext
    }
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
                    <Label>Borrower *</Label>
                    <Popover open={borrowerSearchOpen} onOpenChange={setBorrowerSearchOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={borrowerSearchOpen}
                          className="w-full justify-between font-normal"
                        >
                          {selectedBorrower
                            ? `${selectedBorrower.fullName} (ID: ${selectedBorrower.code})`
                            : "Select borrower..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search by name, phone, or ID..." />
                          <CommandList>
                            <CommandEmpty>No borrower found.</CommandEmpty>
                            <CommandGroup>
                              {activeBorrowers.map((b) => (
                                <CommandItem
                                  key={b.id}
                                  value={`${b.fullName} ${b.phone} ${b.code}`}
                                  onSelect={() => {
                                    setFormData({ ...formData, borrowerId: b.id });
                                    setBorrowerSearchOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      formData.borrowerId === b.id ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  <div className="flex flex-col">
                                    <span className="font-medium">{b.fullName}</span>
                                    <span className="text-xs text-muted-foreground">
                                      ID: {b.code} | Phone: {b.phone}
                                    </span>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Loan Type *</Label>
                    <Popover open={loanTypeSearchOpen} onOpenChange={setLoanTypeSearchOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={loanTypeSearchOpen}
                          className="w-full justify-between font-normal"
                        >
                          {selectedLoanType
                            ? `${selectedLoanType.name} (${selectedLoanType.code})`
                            : "Select loan type..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search by name or loan type ID..." />
                          <CommandList>
                            <CommandEmpty>No loan type found.</CommandEmpty>
                            <CommandGroup>
                              {loanTypes.filter(lt => lt.isActive !== false).map((lt) => (
                                <CommandItem
                                  key={lt.id}
                                  value={`${lt.name} ${lt.code}`}
                                  onSelect={() => {
                                    setFormData({ ...formData, loanTypeId: lt.id });
                                    setLoanTypeSearchOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      formData.loanTypeId === lt.id ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  <div className="flex flex-col">
                                    <span className="font-medium">{lt.name}</span>
                                    <span className="text-xs text-muted-foreground">
                                      ID: {lt.code} | Rate: {lt.interestRate}% | {lt.repaymentFrequency}
                                    </span>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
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
                  <Button type="submit" disabled={!isFormEnabled || !!errors.amount || !!errors.tenure}>
                    <Save className="h-4 w-4 mr-2" />
                    Create Loan
                  </Button>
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
                <span className="font-medium capitalize">{calculations.repaymentFrequency}</span>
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