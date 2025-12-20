# Repayment Schedule Feature - Documentation

## Overview
Added a comprehensive Repayment Schedule page under the Finance tab that allows users to view detailed payment schedules for any loan, including past payments and future due dates.

## Location
**Navigation:** Finance → Repayment Schedule  
**URL:** `/repayment-schedule`

## Features

### 1. **Loan Selection**
- **Borrower Dropdown**: Select any borrower from the system
- **Loan Dropdown**: 
  - If borrower has only 1 loan → Auto-selected
  - If borrower has multiple loans → Dropdown to choose
  - Shows loan number, amount, and type for easy identification

### 2. **Loan Summary Cards**
Displays 4 key metrics:
- **Loan Amount**: Principal amount borrowed
- **EMI Amount**: Installment amount with frequency (daily/weekly/monthly) and tenure
- **Total Payable**: Total amount including interest
- **Remaining**: Outstanding balance and total paid so far

### 3. **Payment Statistics**
4 color-coded cards showing:
- ✅ **Paid On Time** (Green): Payments made on or before due date
- ⏰ **Paid Late** (Yellow): Payments made after due date
- ❌ **Overdue** (Red): Missed payments past due date
- 📅 **Upcoming** (Blue): Future installments not yet due

### 4. **Detailed Installment Schedule**
A comprehensive table showing:

| Column | Description |
|--------|-------------|
| **#** | Installment number |
| **Due Date** | Expected payment date with day of week |
| **Expected** | EMI amount due |
| **Paid** | Actual amount paid (green if paid, gray if not) |
| **Paid On** | Actual payment date with late indicator |
| **Status** | Badge showing: Paid, Pending, Overdue, or Upcoming |
| **Balance After** | Remaining loan balance after this payment |

### 5. **Payment Status Logic**

```typescript
Status Determination:
- PAID: Payment has been recorded
- OVERDUE: Due date passed, no payment
- PENDING: Due today, not yet paid
- UPCOMING: Future installment
```

### 6. **Late Payment Indicator**
- Shows "Late by X days" for payments made after due date
- Helps track payment discipline

## How It Works

### Schedule Generation Algorithm

1. **Calculate Due Dates**:
   ```typescript
   For each installment (1 to tenure):
     - Daily: startDate + (i-1) days
     - Weekly: startDate + (i-1) weeks
     - Monthly: startDate + (i-1) months
   ```

2. **Match Collections**:
   - Finds collection records for each installment
   - Extracts paid amount and payment date

3. **Determine Status**:
   - Compares due date with today's date
   - Checks if payment exists
   - Marks as paid/pending/overdue/upcoming

4. **Calculate Balance**:
   - Starts with total loan amount
   - Subtracts each payment progressively
   - Shows remaining balance after each installment

## User Workflow

### Example: Viewing Schedule for a Borrower

1. Navigate to **Finance → Repayment Schedule**
2. Select borrower "Prakash Sharma" from dropdown
3. If he has one loan, it auto-selects
4. View summary showing:
   - Loan: ₹70,000
   - EMI: ₹840 (daily, 100 installments)
   - Total Payable: ₹84,000
   - Remaining: ₹58,800

5. See statistics:
   - Paid On Time: 30
   - Paid Late: 0
   - Overdue: 0
   - Upcoming: 70

6. Scroll through installment table:
   - #1: Due 17 Dec, Paid ₹840 on 17 Dec ✅
   - #2: Due 18 Dec, Paid ₹840 on 18 Dec ✅
   - ...
   - #31: Due 16 Jan, Pending ⏰
   - #32: Due 17 Jan, Upcoming 📅

## Technical Implementation

### Key Components

1. **State Management**:
   ```typescript
   - selectedBorrowerId: Tracks selected borrower
   - selectedLoanId: Tracks selected loan
   - schedule: Array of ScheduleItem objects
   ```

2. **Auto-Selection Logic**:
   ```typescript
   useEffect(() => {
     if (borrowerLoans.length === 1) {
       setSelectedLoanId(borrowerLoans[0].id);
     }
   }, [selectedBorrowerId]);
   ```

3. **Schedule Generation**:
   ```typescript
   useEffect(() => {
     // Generate schedule when loan changes
     // Calculate due dates based on frequency
     // Match with collections
     // Determine status
     // Calculate running balance
   }, [selectedLoan, collections]);
   ```

### Data Structure

```typescript
interface ScheduleItem {
  installmentNumber: number;
  dueDate: Date;
  expectedAmount: number;
  paidAmount: number;
  paidDate?: Date;
  status: 'paid' | 'pending' | 'overdue' | 'upcoming';
  balanceAfter: number;
}
```

## Integration Points

### Data Sources
- **Borrowers**: From `useData().borrowers`
- **Loans**: From `useData().loans`
- **Collections**: From `useData().collections`

### Dependencies
- `date-fns`: For date calculations and formatting
- `DataTable`: Reusable table component
- `Card`, `Badge`, `Select`: UI components

## Use Cases

### 1. **Track Payment History**
- See which payments were made on time
- Identify late payments
- Review payment patterns

### 2. **Monitor Overdue Payments**
- Quickly spot missed payments
- Calculate overdue amounts
- Plan collection activities

### 3. **Plan Future Collections**
- View upcoming due dates
- Schedule collection visits
- Forecast cash flow

### 4. **Customer Service**
- Answer borrower queries about payment status
- Show payment history
- Explain remaining balance

### 5. **Performance Analysis**
- Measure payment discipline
- Calculate on-time payment rate
- Identify problematic loans

## Benefits

✅ **Complete Visibility**: See entire loan lifecycle in one view  
✅ **Real-time Status**: Automatically updates with new collections  
✅ **Smart Auto-Selection**: Reduces clicks for single-loan borrowers  
✅ **Visual Indicators**: Color-coded statuses for quick scanning  
✅ **Detailed Information**: Every payment tracked with dates and amounts  
✅ **Future Planning**: See all upcoming installments  
✅ **Performance Metrics**: Quick stats on payment behavior  

## Example Scenarios

### Scenario 1: Daily Collection Loan
- Borrower: Prakash Sharma
- Loan: ₹70,000 @ 24% for 100 days
- EMI: ₹840/day
- Schedule shows 100 rows, one for each day
- Agent can see which days were collected

### Scenario 2: Monthly Business Loan
- Borrower: Hanisha Enterprises
- Loan: ₹2,00,000 @ 18% for 12 months
- EMI: ₹18,334/month
- Schedule shows 12 rows, one for each month
- Manager can track monthly payments

### Scenario 3: Multiple Loans
- Borrower has 3 active loans
- Dropdown shows all 3 with amounts
- Select specific loan to view its schedule
- Switch between loans easily

## Future Enhancements (Optional)

1. **Export to PDF/Excel**: Download schedule for printing
2. **Payment Reminders**: Mark installments for reminder calls
3. **Bulk Payment Entry**: Record multiple payments at once
4. **Payment Forecast**: Predict future payment likelihood
5. **Comparison View**: Compare multiple loans side-by-side
6. **SMS Integration**: Send payment reminders from schedule
7. **Agent Assignment**: Show which agent collected each payment
8. **Payment Mode Filter**: Filter by cash/UPI/bank transfer
9. **Date Range Filter**: View schedule for specific period
10. **Print View**: Optimized layout for printing

## Files Modified

1. **`src/pages/RepaymentSchedule.tsx`** - New page (450+ lines)
2. **`src/App.tsx`** - Added route
3. **`src/components/layout/Sidebar.tsx`** - Added navigation link

## Testing Checklist

- [x] Select borrower with one loan → Auto-selects loan
- [x] Select borrower with multiple loans → Shows dropdown
- [x] View loan summary cards → Shows correct amounts
- [x] View payment statistics → Counts match schedule
- [x] View installment table → All installments shown
- [x] Check paid status → Green badge, shows amount
- [x] Check overdue status → Red badge, no payment
- [x] Check upcoming status → Blue badge, future date
- [x] Late payment indicator → Shows days late
- [x] Balance calculation → Decreases with payments
- [x] Date formatting → Readable format with day name
- [x] Empty state → Shows message when no loan selected

## Conclusion

The Repayment Schedule feature provides comprehensive visibility into loan repayment status, helping staff track payments, identify issues, and plan collection activities effectively. It's a critical tool for loan portfolio management and customer service.
