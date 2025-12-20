# Unrealized Money Feature

## Overview
Added a new dashboard tile that tracks "Unrealized Money" - collections that have been recorded but have future realization dates (money collected but not yet cleared in the bank).

## Implementation Details

### 1. Type Updates (`src/types/index.ts`)
- Added `unrealizedAmount: number` field to `DashboardStats` interface

### 2. Data Context Updates (`src/contexts/DataContext.tsx`)
- Updated `getStats()` function to calculate unrealized money
- Logic: Filters collections where `realizationDate` exists and is in the future (after today)
- Calculation: Sums up `collectedAmount` from all unrealized collections

### 3. Dashboard Updates (`src/pages/Dashboard.tsx`)
- Added `Clock` icon import from lucide-react
- Changed second stats grid from 4 columns to 5 columns to accommodate new card
- Added new "Unrealized Money" stat card with:
  - Title: "Unrealized Money"
  - Icon: Clock
  - Variant: warning (yellow/amber color)
  - Position: Second card in the second row (after "Today's Collection")

### 4. Demo Data
Added sample collections with future realization dates:
- **COL00002**: Cheque payment of ₹18,334 with realization date 2025-12-21
- **COL00003**: Bank transfer of ₹840 with realization date 2025-12-22

## Business Logic

### What is Unrealized Money?
Money that has been collected from borrowers but is not yet available in the bank account due to:
- **Cheque payments**: Typically take 2 days to clear
- **Bank transfers**: Typically take 1 day to clear
- **UPI/Cash**: Realized immediately (same day)

### How it Works
1. When a collection is recorded with payment mode "cheque" or "bank_transfer", a realization date is automatically calculated
2. Until that realization date arrives, the collection amount is counted as "unrealized"
3. The dashboard shows the total unrealized amount across all collections
4. This helps track cash flow and understand how much money is "in transit"

### Calculation Example
If today is 2025-12-20:
- Collection with realization date 2025-12-21 → **Unrealized** (future date)
- Collection with realization date 2025-12-20 → **Realized** (today)
- Collection with realization date 2025-12-19 → **Realized** (past date)
- Collection with no realization date (cash/UPI) → **Realized** (immediate)

## UI Display
The "Unrealized Money" card appears in the dashboard with:
- **Warning variant**: Yellow/amber color to indicate money in transit
- **Clock icon**: Visual indicator of time-based status
- **Formatted currency**: Shows amount in ₹ with K/L/Cr formatting

## Benefits
1. **Cash Flow Visibility**: Know exactly how much money is pending clearance
2. **Financial Planning**: Better understand actual vs expected liquidity
3. **Risk Management**: Track exposure to payment instruments that haven't cleared
4. **Operational Insights**: Monitor the volume of non-cash collections
