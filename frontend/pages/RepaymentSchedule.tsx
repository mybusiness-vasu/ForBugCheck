import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useData } from '@/contexts/DataContext';
import { useLocation, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import { DataTable } from '@/components/common/DataTable';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Calendar, CheckCircle2, XCircle, Clock, IndianRupee, TrendingUp, ChevronDown, Edit, Printer } from 'lucide-react';
import { format, addDays, addWeeks, addMonths, isBefore, isAfter, startOfDay } from 'date-fns';
import { formatIndianCurrency } from '@/lib/utils';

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
    const { borrowers, loans, collections, staff, addCollection, updateCollection, repaymentMethods } = useData();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [selectedBorrowerId, setSelectedBorrowerId] = useState('');
    const [selectedLoanId, setSelectedLoanId] = useState('');
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [isScheduleOpen, setIsScheduleOpen] = useState(true);
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [selectedInstallment, setSelectedInstallment] = useState<ScheduleItem | null>(null);
    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        paymentDate: new Date().toISOString().split('T')[0],
        repaymentMethodId: '',
        transactionId: '',
        realizationDate: '',
        remarks: '',
    });

    // Edit payment state
    const [isEditPaymentDialogOpen, setIsEditPaymentDialogOpen] = useState(false);
    const [editingPayment, setEditingPayment] = useState<{ installment: ScheduleItem; collectionId: string } | null>(null);
    const [editPaymentForm, setEditPaymentForm] = useState({
        amount: '',
        paymentDate: '',
        repaymentMethodId: '',
        transactionId: '',
        realizationDate: '',
        remarks: '',
    });

    const activeRepaymentMethods = repaymentMethods.filter((rm) => rm.isActive);

    // Get selected payment method for new payment form
    const selectedPaymentMethod = repaymentMethods.find(rm => rm.id === paymentForm.repaymentMethodId);
    const isPaymentCash = selectedPaymentMethod?.type === 'cash';
    
    // Get selected payment method for edit payment form
    const selectedEditPaymentMethod = repaymentMethods.find(rm => rm.id === editPaymentForm.repaymentMethodId);
    const isEditPaymentCash = selectedEditPaymentMethod?.type === 'cash';

    // Auto-fill realization date when payment method changes in new payment form
    useEffect(() => {
        if (paymentForm.repaymentMethodId && paymentForm.paymentDate && selectedPaymentMethod) {
            const paymentDate = new Date(paymentForm.paymentDate);
            const realizationDate = new Date(paymentDate);
            realizationDate.setDate(realizationDate.getDate() + (selectedPaymentMethod.expectedRealizationDays || 0));
            setPaymentForm(prev => ({
                ...prev,
                realizationDate: realizationDate.toISOString().split('T')[0]
            }));
        }
    }, [paymentForm.repaymentMethodId, paymentForm.paymentDate, selectedPaymentMethod]);

    // Auto-fill realization date when payment method changes in edit payment form
    useEffect(() => {
        if (editPaymentForm.repaymentMethodId && editPaymentForm.paymentDate && selectedEditPaymentMethod) {
            const paymentDate = new Date(editPaymentForm.paymentDate);
            const realizationDate = new Date(paymentDate);
            realizationDate.setDate(realizationDate.getDate() + (selectedEditPaymentMethod.expectedRealizationDays || 0));
            setEditPaymentForm(prev => ({
                ...prev,
                realizationDate: realizationDate.toISOString().split('T')[0]
            }));
        }
    }, [editPaymentForm.repaymentMethodId, editPaymentForm.paymentDate, selectedEditPaymentMethod]);

    // Handle pre-filled data from navigation (both state and URL params)
    useEffect(() => {
        // Check URL query params first (for auto-print after loan creation)
        const borrowerIdParam = searchParams.get('borrowerId');
        const loanIdParam = searchParams.get('loanId');
        const autoPrint = searchParams.get('print') === 'true';
        
        if (borrowerIdParam && loanIdParam) {
            setSelectedBorrowerId(borrowerIdParam);
            setSelectedLoanId(loanIdParam);
            setIsScheduleOpen(true);
            return;
        }
        
        // Then check location state (for navigation from other pages)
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
    }, [location.state, loans, searchParams]);

    // Auto-print when redirected from NewLoan with print=true param
    useEffect(() => {
        const autoPrint = searchParams.get('print') === 'true';
        if (autoPrint && selectedLoan && schedule.length > 0) {
            // Small delay to ensure schedule is loaded
            const timer = setTimeout(() => {
                handlePrintSchedule();
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [searchParams, selectedLoan, schedule]);

    // Filter loans for selected borrower - memoize to prevent recalculation
    const borrowerLoans = React.useMemo(() => 
        selectedBorrowerId
            ? loans.filter((l) => l.borrowerId === selectedBorrowerId)
            : [],
        [selectedBorrowerId, loans]
    );

    const selectedLoan = React.useMemo(() => 
        loans.find((l) => l.id === selectedLoanId),
        [selectedLoanId, loans]
    );

    // Prepare borrower options for searchable select
    const borrowerOptions = useMemo(() => 
        borrowers.map((b) => {
            const status = b.foreClosureStatus;
            const showStatus = status && status !== 'active';
            return {
                value: b.id,
                label: showStatus ? `${b.fullName} (ID: ${b.code}) [${status?.toUpperCase()}]` : `${b.fullName} (ID: ${b.code})`,
                searchTerms: `${b.fullName} ${b.code} ${b.phone || ''}`,
                description: showStatus ? `${b.phone || ''} • Status: ${status}` : (b.phone || undefined),
            };
        }),
        [borrowers]
    );

    // Prepare loan options for searchable select (for selected borrower)
    const loanOptions = useMemo(() => 
        borrowerLoans.map((l) => ({
            value: l.id,
            label: `${l.loanNumber} - ${formatIndianCurrency(l.principalAmount)}`,
            searchTerms: `${l.loanNumber} ${l.loanTypeName}`,
            description: `${l.loanTypeName} • ${l.status}`,
        })),
        [borrowerLoans]
    );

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

        // Total amount to be repaid
        const totalAmount = selectedLoan.totalAmount;
        const emiAmount = selectedLoan.emiAmount;

        for (let i = 1; i <= selectedLoan.tenure; i++) {
            let dueDate: Date;

            // First installment (i=1) is deducted at disbursement (startDate)
            // Subsequent installments are due 1 period, 2 periods, etc. after start date
            if (i === 1) {
                // First EMI is deducted at disbursement
                dueDate = startDate;
            } else if (selectedLoan.repaymentFrequency === 'daily') {
                dueDate = addDays(startDate, i - 1); // 2nd EMI after 1 day, 3rd after 2 days, etc.
            } else if (selectedLoan.repaymentFrequency === 'weekly') {
                dueDate = addWeeks(startDate, i - 1); // 2nd EMI after 1 week, 3rd after 2 weeks, etc.
            } else {
                dueDate = addMonths(startDate, i - 1); // 2nd EMI after 1 month, 3rd after 2 months, etc.
            }

            // Find collection for this installment
            const collection = loanCollections.find((c) => c.installmentNumber === i);
            
            // First installment is auto-paid at disbursement (deducted from loan amount)
            const isFirstInstallment = i === 1;
            const paidAmount = collection ? collection.collectedAmount : (isFirstInstallment ? emiAmount : 0);
            const paidDate = collection ? new Date(collection.payDate) : (isFirstInstallment ? startDate : undefined);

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

            // Calculate expected balance after this installment payment
            // Balance should decrease by EMI amount each installment and reach 0 at the end
            const expectedBalanceAfter = Math.max(0, totalAmount - (emiAmount * i));

            scheduleItems.push({
                installmentNumber: i,
                dueDate,
                expectedAmount: emiAmount,
                paidAmount,
                paidDate,
                status,
                balanceAfter: expectedBalanceAfter,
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

    const formatCurrency = (value: number) => formatIndianCurrency(value);

    const handleRecordPayment = (installment: ScheduleItem) => {
        // Check if there are any unpaid installments before this one
        const unpaidPriorInstallments = schedule.filter(
            (s) => s.installmentNumber < installment.installmentNumber && s.status !== 'paid'
        );

        if (unpaidPriorInstallments.length > 0) {
            const overdueCount = unpaidPriorInstallments.filter(s => s.status === 'overdue').length;
            const pendingCount = unpaidPriorInstallments.filter(s => s.status === 'pending').length;
            
            let message = 'Please clear ';
            if (overdueCount > 0 && pendingCount > 0) {
                message += `${overdueCount} overdue and ${pendingCount} pending installment(s)`;
            } else if (overdueCount > 0) {
                message += `${overdueCount} overdue installment(s)`;
            } else {
                message += `${pendingCount} pending installment(s)`;
            }
            message += ' before recording advance payments.';
            
            toast.error(message);
            return;
        }

        setSelectedInstallment(installment);
        setPaymentForm({
            amount: String(installment.expectedAmount),
            paymentDate: new Date().toISOString().split('T')[0],
            repaymentMethodId: '',
            transactionId: '',
            realizationDate: '',
            remarks: '',
        });
        setIsPaymentDialogOpen(true);
    };

    // Handle Edit Payment for paid installments
    const handleEditPayment = (installment: ScheduleItem) => {
        if (!selectedLoan) return;
        
        // Find the collection for this installment
        const collection = collections.find(
            (c) => c.loanId === selectedLoan.id && c.installmentNumber === installment.installmentNumber
        );
        
        if (!collection) {
            toast.error('Collection record not found');
            return;
        }
        
        setEditingPayment({ installment, collectionId: collection.id });
        setEditPaymentForm({
            amount: String(collection.collectedAmount),
            paymentDate: collection.collectionDate ? format(new Date(collection.collectionDate), 'yyyy-MM-dd') : '',
            repaymentMethodId: collection.repaymentMethodId || '',
            transactionId: collection.transactionId || '',
            realizationDate: collection.realizationDate ? format(new Date(collection.realizationDate), 'yyyy-MM-dd') : '',
            remarks: collection.remarks || '',
        });
        setIsEditPaymentDialogOpen(true);
    };

    const handleSubmitEditPayment = async () => {
        if (!editingPayment) return;
        
        if (!editPaymentForm.amount) {
            toast.error('Please enter payment amount');
            return;
        }
        
        // Validation: Payment date is mandatory
        if (!editPaymentForm.paymentDate) {
            toast.error('Payment date is required');
            return;
        }
        
        const selectedMethod = repaymentMethods.find(rm => rm.id === editPaymentForm.repaymentMethodId);
        const isCashPayment = selectedMethod?.type === 'cash';
        
        // Validation: Realization date is mandatory for non-cash
        if (!isCashPayment && !editPaymentForm.realizationDate) {
            toast.error('Realization date is required');
            return;
        }
        
        // Validation: Transaction ID is mandatory for non-cash payments
        if (!isCashPayment && !editPaymentForm.transactionId?.trim()) {
            toast.error('Transaction ID is required for non-cash payments');
            return;
        }
        
        try {
            await updateCollection(editingPayment.collectionId, {
                collectedAmount: Number(editPaymentForm.amount),
                collectionDate: new Date(editPaymentForm.paymentDate),
                paymentMode: selectedMethod?.type || 'cash',
                repaymentMethodId: editPaymentForm.repaymentMethodId || undefined,
                transactionId: !isCashPayment ? editPaymentForm.transactionId : undefined,
                realizationDate: editPaymentForm.realizationDate ? new Date(editPaymentForm.realizationDate) : undefined,
                remarks: editPaymentForm.remarks,
            });
            toast.success('Payment updated successfully');
            setIsEditPaymentDialogOpen(false);
            setEditingPayment(null);
        } catch {
            // Error handled by context
        }
    };

    const handleSubmitPayment = () => {
        if (!selectedLoan || !selectedInstallment) return;

        if (!paymentForm.amount) {
            toast.error('Please enter payment amount');
            return;
        }
        
        // Validation: Payment date is mandatory
        if (!paymentForm.paymentDate) {
            toast.error('Payment date is required');
            return;
        }

        const collected = Number(paymentForm.amount);
        const selectedMethod = repaymentMethods.find(rm => rm.id === paymentForm.repaymentMethodId);
        const isCashPayment = selectedMethod?.type === 'cash';
        
        // Validation: Realization date is mandatory for non-cash
        if (!isCashPayment && !paymentForm.realizationDate) {
            toast.error('Realization date is required');
            return;
        }
        
        // Validation: Transaction ID is mandatory for non-cash payments
        if (!isCashPayment && !paymentForm.transactionId?.trim()) {
            toast.error('Transaction ID is required for non-cash payments');
            return;
        }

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
            paymentMode: selectedMethod?.type || 'cash',
            repaymentMethodId: paymentForm.repaymentMethodId || undefined,
            transactionId: !isCashPayment ? paymentForm.transactionId : undefined,
            realizationDate: paymentForm.realizationDate ? new Date(paymentForm.realizationDate) : undefined,
            remarks: paymentForm.remarks,
        });

        toast.success('Payment recorded successfully');

        setIsPaymentDialogOpen(false);
        setSelectedInstallment(null);
    };

    // Get selected borrower details
    const selectedBorrower = borrowers.find((b) => b.id === selectedBorrowerId);

    // Print Installment Schedule as PDF
    const handlePrintSchedule = () => {
        if (!selectedLoan || !selectedBorrower || schedule.length === 0) {
            toast.error('Please select a loan to print the schedule');
            return;
        }

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error('Please allow popups to print the schedule');
            return;
        }

        const formatCurrencyForPrint = (value: number) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(value);
        };

        const printContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Installment Schedule - ${selectedLoan.loanNumber}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        body {
            padding: 20px;
            background: #fff;
            color: #000;
            font-size: 11pt;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #000;
        }
        .header h1 {
            font-size: 18pt;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .header h2 {
            font-size: 14pt;
            font-weight: normal;
            color: #333;
        }
        .header .doc-info {
            font-size: 9pt;
            color: #666;
            margin-top: 8px;
        }
        
        /* Summary Box - Excel Style */
        .summary-box {
            border: 2px solid #000;
            margin-bottom: 20px;
            background: #fff;
        }
        .summary-title {
            background: #f0f0f0;
            padding: 10px 15px;
            font-weight: bold;
            font-size: 12pt;
            border-bottom: 2px solid #000;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
        }
        .summary-section {
            border-right: 1px solid #000;
        }
        .summary-section:last-child {
            border-right: none;
        }
        .summary-row {
            display: grid;
            grid-template-columns: 160px 1fr;
            border-bottom: 1px solid #ccc;
        }
        .summary-row:last-child {
            border-bottom: none;
        }
        .summary-label {
            padding: 8px 12px;
            font-weight: 600;
            background: #fafafa;
            border-right: 1px solid #ccc;
            font-size: 10pt;
        }
        .summary-value {
            padding: 8px 12px;
            font-size: 10pt;
        }
        .summary-value.highlight {
            font-weight: bold;
            background: #fff9e6;
        }
        
        /* Installment Table */
        .schedule-section {
            margin-top: 20px;
        }
        .schedule-title {
            font-size: 12pt;
            font-weight: bold;
            margin-bottom: 10px;
            padding: 8px 0;
            border-bottom: 2px solid #000;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10pt;
        }
        th, td {
            border: 1px solid #000;
            padding: 8px 10px;
            text-align: left;
        }
        th {
            background: #e8e8e8;
            font-weight: bold;
            text-align: center;
        }
        td {
            vertical-align: middle;
        }
        .text-center {
            text-align: center;
        }
        .text-right {
            text-align: right;
        }
        .signature-cell {
            min-width: 120px;
            height: 40px;
        }
        tbody tr:nth-child(even) {
            background: #fafafa;
        }
        
        /* Footer */
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ccc;
        }
        .signature-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            margin-top: 40px;
        }
        .signature-box {
            text-align: center;
        }
        .signature-line {
            border-top: 1px solid #000;
            padding-top: 8px;
            margin-top: 50px;
            font-size: 10pt;
        }
        .legal-note {
            font-size: 9pt;
            color: #666;
            margin-top: 20px;
            padding: 10px;
            background: #f9f9f9;
            border: 1px solid #ddd;
        }
        .legal-note strong {
            color: #000;
        }
        
        @media print {
            body {
                padding: 10px;
            }
            @page {
                size: A4;
                margin: 10mm;
            }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>INSTALLMENT SCHEDULE</h1>
        <h2>Loan Reference: ${selectedLoan.loanNumber}</h2>
        <div class="doc-info">
            Generated on: ${format(new Date(), 'dd MMMM yyyy, hh:mm a')} | Document ID: SCH-${selectedLoan.loanNumber}-${format(new Date(), 'yyyyMMdd')}
        </div>
    </div>
    
    <div class="summary-box">
        <div class="summary-title">LOAN SUMMARY${selectedBorrower.borrowerType === 'company' ? ' - BUSINESS LOAN' : ''}</div>
        <div class="summary-grid">
            <div class="summary-section">
                <div class="summary-row">
                    <div class="summary-label">${selectedBorrower.borrowerType === 'company' ? 'Company Name' : 'Borrower Name'}</div>
                    <div class="summary-value highlight">${selectedBorrower.fullName}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Borrower ID</div>
                    <div class="summary-value">${selectedBorrower.code}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Government ID</div>
                    <div class="summary-value">${selectedBorrower.govtId || 'Not Provided'}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Mobile Number</div>
                    <div class="summary-value">${selectedBorrower.phone || 'Not Provided'}</div>
                </div>
                ${selectedBorrower.borrowerType === 'company' && selectedBorrower.primaryContactName ? `
                <div class="summary-row" style="background: #fff3e0;">
                    <div class="summary-label" style="font-weight: bold; color: #e65100;">Primary Contact</div>
                    <div class="summary-value highlight">${selectedBorrower.primaryContactName}</div>
                </div>
                ${selectedBorrower.primaryContactGovtId ? `
                <div class="summary-row" style="background: #fff3e0;">
                    <div class="summary-label" style="color: #e65100;">Contact Govt ID</div>
                    <div class="summary-value">${selectedBorrower.primaryContactGovtId}</div>
                </div>` : ''}
                ${selectedBorrower.primaryContactPan ? `
                <div class="summary-row" style="background: #fff3e0;">
                    <div class="summary-label" style="color: #e65100;">Contact PAN</div>
                    <div class="summary-value">${selectedBorrower.primaryContactPan}</div>
                </div>` : ''}
                ` : ''}
                <div class="summary-row">
                    <div class="summary-label">Loan Number</div>
                    <div class="summary-value highlight">${selectedLoan.loanNumber}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Loan Type</div>
                    <div class="summary-value">${selectedLoan.loanTypeName}</div>
                </div>
            </div>
            <div class="summary-section">
                <div class="summary-row">
                    <div class="summary-label">Principal Amount</div>
                    <div class="summary-value highlight">${formatCurrencyForPrint(selectedLoan.principalAmount)}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Interest Rate (p.a.)</div>
                    <div class="summary-value">${selectedLoan.interestRate}%</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Repayment Frequency</div>
                    <div class="summary-value" style="text-transform: capitalize;">${selectedLoan.repaymentFrequency}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">EMI Amount</div>
                    <div class="summary-value highlight">${formatCurrencyForPrint(selectedLoan.emiAmount)}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Number of EMIs</div>
                    <div class="summary-value">${selectedLoan.tenure} Installments</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Total Interest</div>
                    <div class="summary-value">${formatCurrencyForPrint(selectedLoan.totalInterest)}</div>
                </div>
            </div>
        </div>
        <div class="summary-grid" style="border-top: 2px solid #000;">
            <div class="summary-section">
                <div class="summary-row">
                    <div class="summary-label">Processing Fee</div>
                    <div class="summary-value">${formatCurrencyForPrint(selectedLoan.processingFee)}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Net Disbursed</div>
                    <div class="summary-value highlight">${formatCurrencyForPrint(selectedLoan.netDisbursed)}</div>
                </div>
            </div>
            <div class="summary-section">
                <div class="summary-row">
                    <div class="summary-label">Total Repayable</div>
                    <div class="summary-value highlight" style="font-size: 12pt; color: #d32f2f;">${formatCurrencyForPrint(selectedLoan.totalAmount)}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Disbursement Date</div>
                    <div class="summary-value">${format(new Date(selectedLoan.disbursementDate), 'dd MMM yyyy')}</div>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Payment Progress Summary -->
    <div class="summary-box" style="margin-bottom: 15px;">
        <div class="summary-title">PAYMENT PROGRESS (As of ${format(new Date(), 'dd MMM yyyy')})</div>
        <div class="summary-grid">
            <div class="summary-section">
                <div class="summary-row">
                    <div class="summary-label">Total Installments</div>
                    <div class="summary-value">${stats.totalInstallments}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Paid Installments</div>
                    <div class="summary-value highlight" style="color: #28a745;">${stats.paidOnTime + stats.paidLate}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Overdue Installments</div>
                    <div class="summary-value" style="color: ${stats.overdue > 0 ? '#dc3545' : '#666'}; font-weight: ${stats.overdue > 0 ? 'bold' : 'normal'};">${stats.overdue}</div>
                </div>
            </div>
            <div class="summary-section">
                <div class="summary-row">
                    <div class="summary-label">Total Paid Amount</div>
                    <div class="summary-value highlight" style="color: #28a745;">${formatCurrencyForPrint(stats.totalPaid)}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Remaining Balance</div>
                    <div class="summary-value highlight" style="color: #d32f2f;">${formatCurrencyForPrint(selectedLoan.remainingBalance)}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Upcoming Installments</div>
                    <div class="summary-value">${stats.upcoming}</div>
                </div>
            </div>
        </div>
    </div>
    
    <div class="schedule-section">
        <div class="schedule-title">INSTALLMENT SCHEDULE</div>
        <table>
            <thead>
                <tr>
                    <th style="width: 50px;">S.No.</th>
                    <th style="width: 100px;">Due Date</th>
                    <th style="width: 100px;">EMI Amount</th>
                    <th style="width: 90px;">Status</th>
                    <th style="width: 90px;">Paid Amount</th>
                    <th style="width: 100px;">Paid Date</th>
                    <th style="width: 110px;">Balance After</th>
                    <th>Signature</th>
                </tr>
            </thead>
            <tbody>
                ${schedule.map((item, index) => {
                    const statusColor = item.status === 'paid' ? '#28a745' : item.status === 'overdue' ? '#dc3545' : '#666';
                    const statusBg = item.status === 'paid' ? '#e8f5e9' : item.status === 'overdue' ? '#ffebee' : '#fff';
                    const isFirstInstallment = item.installmentNumber === 1;
                    const displayStatus = isFirstInstallment && item.status === 'paid' ? 'PAID (At Disbursement)' : item.status.toUpperCase();
                    return `
                    <tr style="background: ${item.status === 'paid' ? '#f8fff8' : (item.status === 'overdue' ? '#fff8f8' : (index % 2 === 0 ? '#fff' : '#fafafa'))}">
                        <td class="text-center">${item.installmentNumber}</td>
                        <td class="text-center">${format(item.dueDate, 'dd MMM yyyy')}</td>
                        <td class="text-right">${formatCurrencyForPrint(item.expectedAmount)}</td>
                        <td class="text-center" style="background: ${statusBg}; color: ${statusColor}; font-weight: bold; font-size: ${isFirstInstallment && item.status === 'paid' ? '8pt' : '10pt'};">
                            ${displayStatus}
                        </td>
                        <td class="text-right" style="color: ${item.paidAmount > 0 ? '#28a745' : '#999'}">
                            ${item.paidAmount > 0 ? formatCurrencyForPrint(item.paidAmount) : '-'}
                        </td>
                        <td class="text-center">
                            ${item.paidDate ? format(item.paidDate, 'dd MMM yyyy') : '-'}
                        </td>
                        <td class="text-right">${formatCurrencyForPrint(item.balanceAfter)}</td>
                        <td class="signature-cell">${item.status === 'paid' ? '✓' : ''}</td>
                    </tr>
                `}).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="footer">
        <div class="signature-section">
            <div class="signature-box">
                <div class="signature-line">${selectedBorrower.borrowerType === 'company' ? 'Authorized Signatory (Company)' : "Borrower's Signature"}</div>
                <div style="font-size: 9pt; color: #666; margin-top: 5px;">${selectedBorrower.borrowerType === 'company' && selectedBorrower.primaryContactName ? selectedBorrower.primaryContactName : selectedBorrower.fullName}</div>
                ${selectedBorrower.borrowerType === 'company' ? `<div style="font-size: 8pt; color: #888; margin-top: 2px;">For: ${selectedBorrower.fullName}</div>` : ''}
            </div>
            <div class="signature-box">
                <div class="signature-line">Authorized Signatory</div>
                <div style="font-size: 9pt; color: #666; margin-top: 5px;">Company Representative</div>
            </div>
        </div>
        
        <div class="legal-note">
            <strong>IMPORTANT NOTICE:</strong> This is a computer-generated document and serves as an official record of the repayment schedule. 
            The ${selectedBorrower.borrowerType === 'company' ? 'company' : 'borrower'} acknowledges receipt of loan amount and agrees to repay as per the above schedule. 
            Late payments may attract additional charges as per the loan terms. 
            This document should be preserved for future reference and may be required for legal purposes.
        </div>
    </div>
</body>
</html>
        `;

        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = () => {
            printWindow.print();
        };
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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <div className="space-y-2">
                            <Label>Borrower * (Search by Name or Borrower ID)</Label>
                            <SearchableSelect
                                options={borrowerOptions}
                                value={selectedBorrowerId}
                                onValueChange={(value) => {
                                    setSelectedBorrowerId(value);
                                    setSelectedLoanId('');
                                }}
                                placeholder="Search borrower..."
                                searchPlaceholder="Search by name, ID, or phone..."
                                emptyMessage="No borrowers found."
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Loan {borrowerLoans.length > 1 && '*'}</Label>
                            {borrowerLoans.length === 0 ? (
                                <div className="h-10 flex items-center px-3 border rounded-md bg-muted text-muted-foreground text-sm">
                                    {selectedBorrowerId ? 'No loans found' : 'Select a borrower first'}
                                </div>
                            ) : borrowerLoans.length === 1 ? (
                                <div className="h-10 flex items-center px-3 border rounded-md bg-muted text-sm">
                                    {borrowerLoans[0].loanNumber} - {formatIndianCurrency(borrowerLoans[0].principalAmount)}
                                </div>
                            ) : (
                                <SearchableSelect
                                    options={loanOptions}
                                    value={selectedLoanId}
                                    onValueChange={setSelectedLoanId}
                                    placeholder="Search loan..."
                                    searchPlaceholder="Search by loan number or type..."
                                    emptyMessage="No loans found."
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Pending Loans</Label>
                            <div className="h-10 flex items-center justify-center px-3 border rounded-md bg-red-50 border-red-200">
                                <span className="text-red-600 font-semibold">
                                    {selectedBorrowerId 
                                        ? `${borrowerLoans.filter((l) => l.status === 'active').length} Pending Loan${borrowerLoans.filter((l) => l.status === 'active').length !== 1 ? 's' : ''}`
                                        : '-'
                                    }
                                </span>
                            </div>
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
                                <div className="flex items-center justify-between">
                                    <CollapsibleTrigger asChild>
                                        <div className="flex items-center gap-2 cursor-pointer flex-1">
                                            <CardTitle>Installment Schedule</CardTitle>
                                            <ChevronDown className={`h-5 w-5 transition-transform ${isScheduleOpen ? 'transform rotate-180' : ''}`} />
                                        </div>
                                    </CollapsibleTrigger>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handlePrintSchedule();
                                        }}
                                        className="gap-2"
                                    >
                                        <Printer className="h-4 w-4" />
                                        Print Schedule
                                    </Button>
                                </div>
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
                                        render: (item) => {
                                            const isFirstInstallmentPaid = item.installmentNumber === 1 && item.status === 'paid';
                                            return (
                                            item.paidDate ? (
                                                <div>
                                                    <p className="font-medium">{format(item.paidDate, 'dd MMM yyyy')}</p>
                                                    {isFirstInstallmentPaid ? (
                                                        <p className="text-xs text-green-600">Deducted at issuance</p>
                                                    ) : isAfter(item.paidDate, item.dueDate) && (
                                                        <p className="text-xs text-warning">Late by {Math.ceil((item.paidDate.getTime() - item.dueDate.getTime()) / (1000 * 60 * 60 * 24))} days</p>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
                                            )
                                        )},
                                    },
                                    {
                                        key: 'status',
                                        header: 'Status',
                                        render: (item) => {
                                            const colors: Record<string, string> = {
                                                paid: 'text-green-600',
                                                pending: 'text-muted-foreground',
                                                overdue: 'text-red-600',
                                                upcoming: 'text-blue-600',
                                            };
                                            const isFirstInstallmentPaid = item.installmentNumber === 1 && item.status === 'paid';
                                            return (
                                                <div>
                                                    <span className={`font-medium capitalize ${colors[item.status] || ''}`}>
                                                        {item.status}
                                                    </span>
                                                    {isFirstInstallmentPaid && (
                                                        <p className="text-xs text-muted-foreground">At Disbursement</p>
                                                    )}
                                                </div>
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
                                        render: (item) => {
                                            // First installment (deducted at disbursement) cannot be edited
                                            const isFirstInstallment = item.installmentNumber === 1;
                                            
                                            if (item.status === 'paid') {
                                                return isFirstInstallment ? (
                                                    <span className="text-muted-foreground text-sm">Auto-deducted</span>
                                                ) : (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleEditPayment(item)}
                                                        className="text-blue-600 hover:text-blue-700"
                                                        title="Edit Payment"
                                                    >
                                                        <Edit className="h-4 w-4 mr-1" />
                                                        Edit
                                                    </Button>
                                                );
                                            }
                                            return (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleRecordPayment(item)}
                                                    className="text-primary hover:text-primary"
                                                >
                                                    <Edit className="h-4 w-4 mr-1" />
                                                    Record Payment
                                                </Button>
                                            );
                                        },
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
                            <Label>Payment Date *</Label>
                            <Input
                                type="date"
                                value={paymentForm.paymentDate}
                                onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Mode *</Label>
                            <Select
                                value={paymentForm.repaymentMethodId}
                                onValueChange={(value) =>
                                    setPaymentForm({ ...paymentForm, repaymentMethodId: value, transactionId: '' })
                                }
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
                        {!isPaymentCash && selectedPaymentMethod && (
                            <>
                                <div className="space-y-2">
                                    <Label>Transaction ID / Reference *</Label>
                                    <Input
                                        value={paymentForm.transactionId}
                                        onChange={(e) => setPaymentForm({ ...paymentForm, transactionId: e.target.value })}
                                        placeholder="Enter transaction ID"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Realization Date *</Label>
                                    <Input
                                        type="date"
                                        value={paymentForm.realizationDate}
                                        onChange={(e) => setPaymentForm({ ...paymentForm, realizationDate: e.target.value })}
                                        required
                                    />
                                    {selectedPaymentMethod && (
                                        <p className="text-xs text-muted-foreground">
                                            Auto-filled: {selectedPaymentMethod.expectedRealizationDays} day(s) from payment date
                                        </p>
                                    )}
                                </div>
                            </>
                        )}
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

            {/* Edit Payment Dialog */}
            <Dialog open={isEditPaymentDialogOpen} onOpenChange={setIsEditPaymentDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Payment</DialogTitle>
                        <DialogDescription>
                            {editingPayment && `Installment #${editingPayment.installment.installmentNumber} - Paid on ${editingPayment.installment.paidDate ? format(editingPayment.installment.paidDate, 'dd MMM yyyy') : ''}`}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Payment Amount (₹) *</Label>
                            <Input
                                type="number"
                                value={editPaymentForm.amount}
                                onChange={(e) => setEditPaymentForm({ ...editPaymentForm, amount: e.target.value })}
                                placeholder="Enter amount"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Date *</Label>
                            <Input
                                type="date"
                                value={editPaymentForm.paymentDate}
                                onChange={(e) => setEditPaymentForm({ ...editPaymentForm, paymentDate: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Payment Mode *</Label>
                            <Select
                                value={editPaymentForm.repaymentMethodId}
                                onValueChange={(value) =>
                                    setEditPaymentForm({ ...editPaymentForm, repaymentMethodId: value, transactionId: '' })
                                }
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
                        {!isEditPaymentCash && selectedEditPaymentMethod && (
                            <>
                                <div className="space-y-2">
                                    <Label>Transaction ID / Reference *</Label>
                                    <Input
                                        value={editPaymentForm.transactionId}
                                        onChange={(e) => setEditPaymentForm({ ...editPaymentForm, transactionId: e.target.value })}
                                        placeholder="Enter transaction ID"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Realization Date *</Label>
                                    <Input
                                        type="date"
                                        value={editPaymentForm.realizationDate}
                                        onChange={(e) => setEditPaymentForm({ ...editPaymentForm, realizationDate: e.target.value })}
                                        required
                                    />
                                    {selectedEditPaymentMethod && (
                                        <p className="text-xs text-muted-foreground">
                                            Auto-filled: {selectedEditPaymentMethod.expectedRealizationDays} day(s) from payment date
                                        </p>
                                    )}
                                </div>
                            </>
                        )}
                        <div className="space-y-2">
                            <Label>Remarks</Label>
                            <Input
                                value={editPaymentForm.remarks}
                                onChange={(e) => setEditPaymentForm({ ...editPaymentForm, remarks: e.target.value })}
                                placeholder="Optional notes"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsEditPaymentDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmitEditPayment}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
