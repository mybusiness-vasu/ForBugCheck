# Custom Repayment Methods Feature

## Overview
Added functionality to create and manage custom repayment methods with bank details for better reconciliation and tracking of pending amounts by bank.

## Changes Made

### 1. Type Definitions (`src/types/index.ts`)

Added new `RepaymentMethod` interface:
```typescript
export interface RepaymentMethod {
  id: string;
  name: string;
  type: 'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'custom';
  receivingBank?: string;
  accountNumber?: string;
  branchLocation?: string;
  expectedRealizationDays: number;
  isActive: boolean;
  createdAt: Date;
  createdBy: string;
}
```

### 2. Data Context Updates (`src/contexts/DataContext.tsx`)

#### Added State Management:
- `repaymentMethods` state with demo data
- `addRepaymentMethod()` - Create new repayment method
- `updateRepaymentMethod()` - Update existing method
- `deleteRepaymentMethod()` - Delete method

#### Demo Data Includes:
1. **Cash Payment** - Immediate realization
2. **UPI Payment** - Same day realization
3. **HDFC Bank Transfer** - 1 day realization with bank details
4. **ICICI Cheque** - 2 days realization with bank details

### 3. New Page: New Repayment Method (`src/pages/NewRepaymentMethod.tsx`)

A comprehensive form to add custom repayment methods with:

#### Form Fields:
- **Method Name** * (required) - e.g., "HDFC Bank Transfer"
- **Payment Type** * (required) - Cash, UPI, Bank Transfer, Cheque, Custom
- **Receiving Bank** * (required for bank types) - Bank name
- **Account Number** * (required for bank types) - Account number
- **Home Branch Location** * (required for bank types) - Branch location
- **Expected Realization Days** * (required) - 0-30 days

#### Features:
- Conditional fields based on payment type
- Bank details only required for bank_transfer, cheque, and custom types
- Validation for required fields
- Informational section explaining benefits
- Navigation back to repayment methods list

### 4. Updated Repayment Methods Page (`src/pages/RepaymentMethods.tsx`)

Enhanced to show both default and custom methods:

#### New Sections:
1. **"New Repayment Method" Button** - Top right of page header
2. **Configured Repayment Methods** - Shows custom methods with:
   - Method name and type
   - Realization timeline badge
   - Bank details (if available):
     - Bank name with Building icon
     - Account number with Hash icon
     - Branch location with MapPin icon
3. **Default Payment Methods** - Original overview cards
4. **Bank Reconciliation** - New explanation section

### 5. Routing Updates (`src/App.tsx`)
- Added import for `NewRepaymentMethod`
- Added route: `/repayment-methods/new`

## Use Cases

### 1. Multiple Bank Accounts
Track collections going to different bank accounts:
- HDFC Current Account (Chennai)
- ICICI Savings Account (Madurai)
- SBI Business Account (Coimbatore)

### 2. Reconciliation Tracking
Admin can query:
- How much money is pending from HDFC Bank?
- Which collections are unrealized in ICICI account?
- Total unrealized amount by bank

### 3. Branch-Specific Tracking
Monitor collections by branch location:
- Chennai Anna Nagar branch
- Madurai Main Branch
- Coimbatore RS Puram

### 4. Realization Timeline Management
Different banks may have different clearance times:
- Some banks: 1 day
- Others: 2-3 days
- Custom arrangements: Variable days

## Benefits

1. **Better Reconciliation** - Match collections with bank statements by account
2. **Cash Flow Tracking** - Know exactly which bank has pending clearances
3. **Audit Trail** - Complete record of where money is deposited
4. **Financial Reporting** - Generate bank-wise collection reports
5. **Risk Management** - Monitor exposure per bank account
6. **Operational Efficiency** - Quick identification of unrealized amounts by bank

## Future Enhancements

Potential features that can be built on this foundation:
- Bank-wise unrealized money dashboard widget
- Reconciliation reports by bank and branch
- Automatic matching with bank statements
- Alert system for delayed realizations
- Bank performance analytics
- Integration with banking APIs for real-time status

## Data Flow

```
User creates collection
    ↓
Selects repayment method (with bank details)
    ↓
System calculates realization date
    ↓
Collection tracked as unrealized
    ↓
Admin can query by:
    - Bank name
    - Account number
    - Branch location
    - Realization date
    ↓
Reconciliation with bank statement
```

## Example Queries (Future)

With this data structure, you can answer:
- "Show me all unrealized collections for HDFC Bank"
- "What's the total pending in Chennai Anna Nagar branch?"
- "Which collections should clear tomorrow?"
- "Generate reconciliation report for account 50200012345678"
