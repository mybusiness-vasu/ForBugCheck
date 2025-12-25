import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
/**
 * Format a number using Indian number system (lakhs, crores)
 * Example: 200000 -> "2,00,000"
 * @param num - The number to format
 * @param includeRupee - Whether to include the rupee symbol (default: true)
 * @returns Formatted string
 */
export function formatIndianCurrency(num: number | string, includeRupee: boolean = true): string {
  const numValue = typeof num === 'string' ? parseFloat(num) : num;
  
  if (isNaN(numValue)) {
    return includeRupee ? '₹0' : '0';
  }
  
  // Handle negative numbers
  const isNegative = numValue < 0;
  const absNum = Math.abs(numValue);
  
  // Format using Indian locale
  const formatted = absNum.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
  
  const result = isNegative ? `-${formatted}` : formatted;
  return includeRupee ? `₹${result}` : result;
}

import { addDays, addWeeks, addMonths, isBefore, isAfter, startOfDay, isSameDay } from 'date-fns';
import type { Loan, Collection } from '@/types';

/**
 * Installment payment status types
 */
export type InstallmentStatus = 'paid_on_time' | 'paid_late' | 'overdue' | 'pending' | 'upcoming';

/**
 * Calculated installment metrics for a loan
 */
export interface LoanInstallmentMetrics {
  totalInstallments: number;
  paidOnTime: number;      // Paid on or before due date
  paidLate: number;        // Paid after due date (delayed but settled)
  overdueUnpaid: number;   // Due date passed but not paid yet
  future: number;          // Not yet due
}

/**
 * Calculate the due date for an installment based on loan parameters
 */
export function calculateInstallmentDueDate(
  startDate: Date,
  installmentNumber: number,
  repaymentFrequency: 'daily' | 'weekly' | 'monthly'
): Date {
  // First installment is due at start date (deducted at disbursement)
  if (installmentNumber === 1) {
    return startDate;
  }
  
  // For subsequent installments, calculate based on frequency
  const periodOffset = installmentNumber - 1;
  
  switch (repaymentFrequency) {
    case 'daily':
      return addDays(startDate, periodOffset);
    case 'weekly':
      return addWeeks(startDate, periodOffset);
    case 'monthly':
    default:
      return addMonths(startDate, periodOffset);
  }
}

/**
 * Determine the status of an installment
 * @param dueDate - When the installment is due
 * @param paidDate - When the installment was paid (undefined if not paid)
 * @param today - Current date for comparison
 */
export function getInstallmentStatus(
  dueDate: Date,
  paidDate: Date | undefined,
  today: Date = startOfDay(new Date())
): InstallmentStatus {
  const dueDateStart = startOfDay(dueDate);
  
  if (paidDate) {
    const paidDateStart = startOfDay(paidDate);
    // Payment was made
    if (isAfter(paidDateStart, dueDateStart)) {
      return 'paid_late'; // Paid after due date
    }
    return 'paid_on_time'; // Paid on or before due date
  }
  
  // Not paid yet
  if (isBefore(dueDateStart, today)) {
    return 'overdue'; // Due date passed, not paid
  }
  
  if (isSameDay(dueDateStart, today)) {
    return 'pending'; // Due today
  }
  
  return 'upcoming'; // Future installment
}

/**
 * Calculate comprehensive installment metrics for a loan
 * This is the SINGLE SOURCE OF TRUTH for all installment calculations
 * Used by: Loans page, BorrowerReports, RepaymentSchedule, Dashboard
 */
export function calculateLoanInstallmentMetrics(
  loan: Loan,
  loanCollections: Collection[],
  today: Date = startOfDay(new Date())
): LoanInstallmentMetrics {
  const startDate = new Date(loan.startDate);
  const collectionsMap = new Map<number, Collection>();
  
  // Build a map of installment number to collection
  loanCollections.forEach(c => {
    collectionsMap.set(c.installmentNumber, c);
  });
  
  let paidOnTime = 0;
  let paidLate = 0;
  let overdueUnpaid = 0;
  let future = 0;
  
  for (let i = 1; i <= loan.tenure; i++) {
    const dueDate = calculateInstallmentDueDate(
      startDate,
      i,
      loan.repaymentFrequency as 'daily' | 'weekly' | 'monthly'
    );
    
    const collection = collectionsMap.get(i);
    
    // For first installment (deducted at disbursement), always count as on-time
    if (i === 1) {
      paidOnTime++;
      continue;
    }
    
    const paidDate = collection ? new Date(collection.collectionDate) : undefined;
    const status = getInstallmentStatus(dueDate, paidDate, today);
    
    switch (status) {
      case 'paid_on_time':
        paidOnTime++;
        break;
      case 'paid_late':
        paidLate++;
        break;
      case 'overdue':
        overdueUnpaid++;
        break;
      case 'pending':
      case 'upcoming':
        future++;
        break;
    }
  }
  
  return {
    totalInstallments: loan.tenure,
    paidOnTime,
    paidLate,
    overdueUnpaid,
    future,
  };
}