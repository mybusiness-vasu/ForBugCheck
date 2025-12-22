import React, { useState, useEffect } from 'react';
import { useData } from '@/contexts/DataContext';
import { useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { DataTable } from '@/components/common/DataTable';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Calendar, CheckCircle2, XCircle, Clock, IndianRupee, TrendingUp, ChevronDown, Edit } from 'lucide-react';
import { format, addDays, addWeeks, addMonths, isBefore, isAfter, startOfDay } from 'date-fns';

interface ScheduleItem {
    installmentNumber: number;
    dueDate: Date;
    expectedAmount: number;
    paidAmount: number;
    paidDate?: Date;
    status: 'paid' | 'pending' | 'overdue' | 'upcoming';
    balanceAfter: number;
}

export default function RepaymentSchedule() {
    const { borrowers, loans, collections, staff, addCollection, repaymentMethods } = useData();
    const { toast } = useToast();
    const location = useLocation();
    const [selectedBorrowerId, setSelectedBorrowerId] = useState('');
    const [selectedLoanId, setSelectedLoanId] = useState('');
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [isScheduleOpen, setIsScheduleOpen] = useState(true);
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [selectedInstallment, setSelectedInstallment] = useState<ScheduleItem | null>(null);
    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMode: 'cash' as 'cash' | 'upi' | 'bank_transfer' | 'cheque',
        repaymentMethodId: '',
        agentId: '',
        remarks: '',
    });

    const agents = staff.filter((s) => s.role === 'agent');
    const activeRepaymentMethods = repaymentMethods.filter((rm) => rm.isActive);

    // Handle pre-filled data from navigation
    useEffect(() => {
        if (location.state?.loanId) {
            const loan = loans.find((l) => l.loanNumber === location.state.loanId);
            if (loan) {
                setSelectedBorrowerId(loan.borrowerId);
                setSelectedLoanId(loan.id);
                setIsScheduleOpen(true);
            }
        } else if (location.state?.borrowerId) {
            setSelectedBorrowerId(location.state.borrowerId);
            setIsScheduleOpen(true);
        }
    }, [location.state, loans]);

    // Filter loans for selected borrower
    const borrowerLoans = selectedBorrowerId
        ? loans.filter((l) => l.borrowerId === selectedBorrowerId)
        : [];

    const selectedLoan = loans.find((l) => l.id === selectedLoanId);

    // Auto-select loan if borrower has only one open loan
    useEffect(() => {
        // Only auto-select if coming from navigation and not already set
        if (!selectedLoanId && borrowerLoans.length > 0) {
            const openLoans = borrowerLoans.filter((l) => l.status === 'active');
            if (openLoans.length === 1) {
                setSelectedLoanId(openLoans[0].id);
            } else if (openLoans.length === 0 && borrowerLoans.length === 1) {
                // If no open loans but only one loan total, select it
                setSelectedLoanId(borrowerLoans[0].id);
            }
        } else if (borrowerLoans.length === 0) {
            setSelectedLoanId('');
        }
    }, [selectedBorrowerId, borrowerLoans, selectedLoanId]);

    // Generate repayment schedule
    useEffect(() => {
        if (!selectedLoan) {
            setSchedule([]);
            return;
        }

        const scheduleItems: ScheduleItem[] = [];
        const startDate = new Date(selectedLoan.startDate);
        const today = startOfDay(new Date());

        // Get all collections for this loan, sorted by installment number
        const loanCollections = collections
            .filter((c) => c.loanId === selectedLoan.id)
            .sort((a, b) => a.installmentNumber - b.installmentNumber);

        let remainingBalance = selectedLoan.totalAmount;

        for (let i = 1; i <= selectedLoan.tenure; i++) {
            let dueDate: Date;

            // Calculate due date based on frequency
            if (selectedLoan.repaymentFrequency === 'daily') {
                dueDate = addDays(startDate, i - 1);
            } else if (selectedLoan.repaymentFrequency === 'weekly') {
                dueDate = addWeeks(startDate, i - 1);
            } else {
                dueDate = addMonths(startDate, i - 1);
            }

            // Find collection for this installment
            const collection = loanCollections.find((c) => c.installmentNumber === i);
            const paidAmount = collection ? collection.collectedAmount : 0;
            const paidDate = collection ? new Date(collection.payDate) : undefined;

            // Determine status
            let status: 'paid' | 'pending' | 'overdue' | 'upcoming';
            if (paidAmount > 0) {
                status = 'paid';
            } else if (isBefore(dueDate, today)) {
                status = 'overdue';
            } else if (format(dueDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) {
                status = 'pending';
            } else {
                status = 'upcoming';
            }

            remainingBalance -= paidAmount;

            scheduleItems.push({
                installmentNumber: i,
                dueDate,
                expectedAmount: selectedLoan.emiAmount,
                paidAmount,
                paidDate,
                status,
                balanceAfter: Math.max(0, remainingBalance),
            });
        }

        setSchedule(scheduleItems);
    }, [selectedLoan, collections]);

    // Calculate statistics
    const stats = {
        totalInstallments: schedule.length,
        paidOnTime: schedule.filter((s) => s.status === 'paid' && s.paidDate && !isAfter(s.paidDate, s.dueDate)).length,
        paidLate: schedule.filter((s) => s.status === 'paid' && s.paidDate && isAfter(s.paidDate, s.dueDate)).length,
        overdue: schedule.filter((s) => s.status === 'overdue').length,
        upcoming: schedule.filter((s) => s.status === 'upcoming' || s.status === 'pending').length,
        totalPaid: schedule.reduce((sum, s) => sum + s.paidAmount, 0),
        totalExpected: selectedLoan ? selectedLoan.totalAmount : 0,
    };

    const formatCurrency = (value: number) => `₹${value.toLocaleString()}`;

    const handleRecordPayment = (installment: ScheduleItem) => {
        setSelectedInstallment(installment);
        setPaymentForm({
            amount: String(installment.expectedAmount),
            paymentDate: new Date().toISOString().split('T')[0],
            paymentMode: 'cash',
            repaymentMethodId: '',
            agentId: '',
            remarks: '',
        });
        setIsPaymentDialogOpen(true);
    };

    const handleSubmitPayment = () => {
        if (!selectedLoan || !selectedInstallment) return;

        if (!paymentForm.amount) {
            toast({
                title: 'Error',
                description: 'Please enter payment amount',
                variant: 'destructive',
            });
            return;
        }

        const agent = paymentForm.agentId ? staff.find((s) => s.id === paymentForm.agentId) : undefined;
        const collected = Number(paymentForm.amount);

        addCollection({
            loanId: selectedLoan.id,
            loanNumber: selectedLoan.loanNumber,
            borrowerId: selectedLoan.borrowerId,
            borrowerName: selectedLoan.borrowerName,
            borrowerPhone: '',
            collectionDate: new Date(paymentForm.paymentDate),
            payDate: new Date(paymentForm.paymentDate),
            installmentNumber: selectedInstallment.installmentNumber,
            expectedAmount: selectedInstallment.expectedAmount,
            collectedAmount: collected,
            balanceAmount: selectedInstallment.expectedAmount - collected,
            paymentMode: paymentForm.paymentMode,
            repaymentMethodId: paymentForm.paymentMode !== 'cash' ? paymentForm.repaymentMethodId : undefined,
            agentId: agent?.id,
            agentName: agent?.fullName,
            remarks: paymentForm.remarks,
        });

        toast({
            title: 'Success',
            description: 'Payment recorded successfully',
        });

        setIsPaymentDialogOpen(false);
        setSelectedInstallment(null);
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Repayment Schedule"
                description="View detailed repayment schedule for loans"
            />

            {/* Filters */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Select Loan</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Borrower *</Label>
                            <Select
                                value={selectedBorrowerId}
                                onValueChange={(value) => {
                                    setSelectedBorrowerId(value);
                                    setSelectedLoanId('');
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select borrower" />
                                </SelectTrigger>
                                <SelectContent>
                                    {borrowers.map((b) => (
                                        <SelectItem key={b.id} value={b.id}>
                                            {b.fullName} ({b.code})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label>Loan {borrowerLoans.length > 1 && '*'}</Label>
                                {selectedBorrowerId && borrowerLoans.length > 0 && (
                                    <span className="text-xs text-red-600 dark:text-red-400 font-semibold">
                                        {borrowerLoans.filter((l) => l.status === 'active').length} Pending Loan{borrowerLoans.filter((l) => l.status === 'active').length !== 1 ? 's' : ''}
                                    </span>
                                )}
                            </div>
                            {borrowerLoans.length === 0 ? (
                                <div className="h-10 flex items-center px-3 border rounded-md bg-muted text-muted-foreground text-sm">
                                    {selectedBorrowerId ? 'No loans found' : 'Select a borrower first'}
                                </div>
                            ) : borrowerLoans.length === 1 ? (
                                <div className="h-10 flex items-center px-3 border rounded-md bg-muted text-sm">
                                    {borrowerLoans[0].loanNumber} - ₹{borrowerLoans[0].principalAmount.toLocaleString()}
                                </div>
                            ) : (
                                <Select value={selectedLoanId} onValueChange={setSelectedLoanId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select loan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {borrowerLoans.map((l) => (
                                            <SelectItem key={l.id} value={l.id}>
                                                {l.loanNumber} - ₹{l.principalAmount.toLocaleString()} ({l.loanTypeName})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Loan Summary */}
            {selectedLoan && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Loan Amount</p>
                                        <p className="text-2xl font-bold">{formatCurrency(selectedLoan.principalAmount)}</p>
                                    </div>
                                    <IndianRupee className="h-8 w-8 text-primary" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">EMI Amount</p>
                                        <p className="text-2xl font-bold">{formatCurrency(selectedLoan.emiAmount)}</p>
                                    </div>
                                    <Calendar className="h-8 w-8 text-accent" />
                                </div>
                                <p className="text-xs text-muted-foreground mt-1 capitalize">
                                    {selectedLoan.repaymentFrequency} • {selectedLoan.tenure} installments
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Payable</p>
                                        <p className="text-2xl font-bold">{formatCurrency(selectedLoan.totalAmount)}</p>
                                    </div>
                                    <TrendingUp className="h-8 w-8 text-success" />
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Interest: {formatCurrency(selectedLoan.totalInterest)}
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Remaining</p>
                                        <p className="text-2xl font-bold">{formatCurrency(selectedLoan.remainingBalance)}</p>
                                    </div>
                                    <Clock className="h-8 w-8 text-warning" />
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Paid: {formatCurrency(selectedLoan.totalPaid)}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Payment Statistics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <Card className="bg-success/10 border-success/20">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-5 w-5 text-success" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Paid On Time</p>
                                        <p className="text-xl font-bold">{stats.paidOnTime}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-warning/10 border-warning/20">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-2">
                                    <Clock className="h-5 w-5 text-warning" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Paid Late</p>
                                        <p className="text-xl font-bold">{stats.paidLate}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-destructive/10 border-destructive/20">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-2">
                                    <XCircle className="h-5 w-5 text-destructive" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Overdue</p>
                                        <p className="text-xl font-bold">{stats.overdue}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-primary/10 border-primary/20">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-primary" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Upcoming</p>
                                        <p className="text-xl font-bold">{stats.upcoming}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Repayment Schedule Table */}
                    <Collapsible open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
                        <Card>
                            <CardHeader>
                                <CollapsibleTrigger asChild>
                                    <div className="flex items-center justify-between cursor-pointer">
                                        <CardTitle>Installment Schedule</CardTitle>
                                        <ChevronDown className={`h-5 w-5 transition-transform ${isScheduleOpen ? 'transform rotate-180' : ''}`} />
                                    </div>
                                </CollapsibleTrigger>
                            </CardHeader>
                            <CollapsibleContent>
                                <CardContent>
                                    <DataTable
                                data={schedule}
                                keyExtractor={(item) => item.installmentNumber.toString()}
                                columns={[
                                    {
                                        key: 'installmentNumber',
                                        header: '#',
                                        render: (item) => <span className="font-medium">#{item.installmentNumber}</span>,
                                    },
                                    {
                                        key: 'dueDate',
                                        header: 'Due Date',
                                        render: (item) => (
                                            <div>
                                                <p className="font-medium">{format(item.dueDate, 'dd MMM yyyy')}</p>
                                                <p className="text-xs text-muted-foreground">{format(item.dueDate, 'EEEE')}</p>
                                            </div>
                                        ),
                                    },
                                    {
                                        key: 'expectedAmount',
                                        header: 'Expected',
                                        render: (item) => <span className="font-medium">{formatCurrency(item.expectedAmount)}</span>,
                                    },
                                    {
                                        key: 'paidAmount',
                                        header: 'Paid',
                                        render: (item) => (
                                            <span className={item.paidAmount > 0 ? 'font-medium text-success' : 'text-muted-foreground'}>
                                                {item.paidAmount > 0 ? formatCurrency(item.paidAmount) : '-'}
                                            </span>
                                        ),
                                    },
                                    {
                                        key: 'paidDate',
                                        header: 'Paid On',
                                        render: (item) => (
                                            item.paidDate ? (
                                                <div>
                                                    <p className="font-medium">{format(item.paidDate, 'dd MMM yyyy')}</p>
                                                    {isAfter(item.paidDate, item.dueDate) && (
                                                        <p className="text-xs text-warning">Late by {Math.ceil((item.paidDate.getTime() - item.dueDate.getTime()) / (1000 * 60 * 60 * 24))} days</p>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
                                            )
                                        ),
                                    },
                                    {
                                        key: 'status',
                                        header: 'Status',
                                        render: (item) => {
                                            const variants = {
                                                paid: 'default' as const,
                                                pending: 'secondary' as const,
                                                overdue: 'destructive' as const,
                                                upcoming: 'outline' as const,
                                            };
                                            return (
                                                <Badge variant={variants[item.status]}>
                                                    {item.status}
                                                </Badge>
                                            );
                                        },
                                    },
                                    {
                                        key: 'balanceAfter',
                                        header: 'Balance After',
                                        render: (item) => (
                                            <span className="font-medium text-muted-foreground">
                                                {formatCurrency(item.balanceAfter)}
                                            </span>
                                        ),
                                    },
                                    {
                                        key: 'actions',
                                        header: 'Actions',
                                        render: (item) => (
                                            item.status !== 'paid' ? (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleRecordPayment(item)}
                                                    className="text-primary hover:text-primary"
                                                >
                                                    <Edit className="h-4 w-4 mr-1" />
                                                    Record Payment
                                                </Button>
                                            ) : (
                                                <span className="text-muted-foreground text-sm">-</span>
                                            )
                                        ),
                                    },
                                ]}
                                        pageSize={10}
                                    />
                                </CardContent>
                            </CollapsibleContent>
                        </Card>
                    </Collapsible>
                </>
            )}

            {/* Empty State */}
            {!selectedLoan && (
                <Card>
                    <CardContent className="py-12">
                        <div className="text-center text-muted-foreground">
                            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No Loan Selected</p>
                            <p className="text-sm mt-2">Select a borrower and loan to view the repayment schedule</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Payment Dialog */}
            <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Record Payment</DialogTitle>
                        <DialogDescription>
                            {selectedInstallment && `Installment #${selectedInstallment.installmentNumber} - Due: ${format(selectedInstallment.dueDate, 'dd MMM yyyy')}`}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Payment Amount (₹) *</Label>
                            <Input
                                type="number"
                                value={paymentForm.amount}
                                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                placeholder="Enter amount"
                            />
                            {selectedInstallment && (
                                <p className="text-xs text-muted-foreground">
                                    Expected: {formatCurrency(selectedInstallment.expectedAmount)}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Date</Label>
                            <Input
                                type="date"
                                value={paymentForm.paymentDate}
                                onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Mode</Label>
                            <Select
                                value={paymentForm.paymentMode}
                                onValueChange={(value: 'cash' | 'upi' | 'bank_transfer' | 'cheque') =>
                                    setPaymentForm({ ...paymentForm, paymentMode: value, repaymentMethodId: '' })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cash">Cash</SelectItem>
                                    <SelectItem value="upi">UPI</SelectItem>
                                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                    <SelectItem value="cheque">Cheque</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {paymentForm.paymentMode !== 'cash' && (
                            <div className="space-y-2">
                                <Label>Repayment Method</Label>
                                <Select
                                    value={paymentForm.repaymentMethodId}
                                    onValueChange={(value) => setPaymentForm({ ...paymentForm, repaymentMethodId: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select method (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {activeRepaymentMethods
                                            .filter(rm => rm.type === paymentForm.paymentMode)
                                            .map((method) => (
                                                <SelectItem key={method.id} value={method.id}>
                                                    {method.name}
                                                    {method.receivingBank && ` - ${method.receivingBank}`}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label>Collection Agent</Label>
                            <Select
                                value={paymentForm.agentId}
                                onValueChange={(value) => setPaymentForm({ ...paymentForm, agentId: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select agent (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {agents.map((agent) => (
                                        <SelectItem key={agent.id} value={agent.id}>
                                            {agent.fullName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Remarks</Label>
                            <Input
                                value={paymentForm.remarks}
                                onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
                                placeholder="Optional notes"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmitPayment}>Record Payment</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
