# Realization Date Feature - Documentation

## Overview
Added realization date tracking for collections to monitor when funds are actually realized/cleared in the account, with smart defaults based on payment mode.

## Changes Made

### 1. **Updated Collection Interface**
**File:** `src/types/index.ts`

Added optional `realizationDate` field:
```typescript
export interface Collection {
  // ... existing fields
  transactionId?: string;
  realizationDate?: Date;  // ← NEW FIELD
  agentId: string;
  // ... rest of fields
}
```

### 2. **Updated New Collection Form**
**File:** `src/pages/NewCollection.tsx`

#### Added Features:
1. **Realization Date Field** - Conditionally displayed for non-cash payments
2. **Auto-calculation** - Smart defaults based on payment mode
3. **Conditional Editability** - UPI is read-only, others are editable
4. **Visual Indicators** - Shows calculation logic in label

#### Auto-calculation Logic:
```typescript
useEffect(() => {
  const collectionDate = new Date(formData.collectionDate);
  let realizationDate = new Date(collectionDate);

  switch (formData.paymentMode) {
    case 'cash':
    case 'upi':
      // Same day realization
      realizationDate = new Date(collectionDate);
      break;
    case 'bank_transfer':
      // +1 day for bank transfer
      realizationDate.setDate(realizationDate.getDate() + 1);
      break;
    case 'cheque':
      // +2 days for cheque
      realizationDate.setDate(realizationDate.getDate() + 2);
      break;
  }

  setFormData(prev => ({
    ...prev,
    realizationDate: realizationDate.toISOString().split('T')[0]
  }));
}, [formData.paymentMode, formData.collectionDate]);
```

### 3. **Updated Collections Display**
**File:** `src/pages/Collections.tsx`

Added new column "Realization Date" that shows:
- Formatted date (dd/MM/yyyy)
- Payment type indicator (Bank/Cheque) for non-instant payments
- Dash (-) for cash payments (no realization tracking needed)

## Payment Mode Rules

| Payment Mode | Realization Date | Editable? | Default Calculation |
|--------------|------------------|-----------|---------------------|
| **Cash** | Not tracked | N/A | - |
| **UPI** | Same day | ❌ No | Collection Date + 0 days |
| **Bank Transfer** | Next day | ✅ Yes | Collection Date + 1 day |
| **Cheque** | 2 days later | ✅ Yes | Collection Date + 2 days |

## User Experience

### Recording a Collection

#### Scenario 1: Cash Payment
1. Select "Cash" as payment mode
2. Realization date field **does not appear**
3. No tracking needed (instant realization)

#### Scenario 2: UPI Payment
1. Select "UPI" as payment mode
2. Transaction ID field appears
3. Realization date field appears with label "Realization Date (Same day)"
4. Field shows collection date
5. Field is **disabled** (grayed out, cannot edit)
6. Rationale: UPI is instant, always same day

#### Scenario 3: Bank Transfer
1. Select "Bank Transfer" as payment mode
2. Transaction ID field appears
3. Realization date field appears with label "Realization Date (+1 day, editable)"
4. Field shows collection date + 1 day (auto-calculated)
5. Field is **editable** (can change if needed)
6. Example: Collection on 20th Dec → Realization defaults to 21st Dec

#### Scenario 4: Cheque Payment
1. Select "Cheque" as payment mode
2. Transaction ID field appears (for cheque number)
3. Realization date field appears with label "Realization Date (+2 days, editable)"
4. Field shows collection date + 2 days (auto-calculated)
5. Field is **editable** (can change based on actual clearance)
6. Example: Collection on 20th Dec → Realization defaults to 22nd Dec

### Dynamic Recalculation

**When collection date changes:**
- Realization date automatically recalculates
- Maintains the offset (+0, +1, or +2 days)

**Example:**
```
Initial: Collection Date = 20 Dec, Payment Mode = Bank Transfer
→ Realization Date = 21 Dec

User changes Collection Date to 25 Dec
→ Realization Date automatically updates to 26 Dec
```

**When payment mode changes:**
- Realization date recalculates based on new mode
- Uses current collection date as base

**Example:**
```
Initial: Collection Date = 20 Dec, Payment Mode = UPI
→ Realization Date = 20 Dec (same day)

User changes Payment Mode to Cheque
→ Realization Date automatically updates to 22 Dec (+2 days)
```

### Viewing Collections

In the Collections list table:

**Cash Payment:**
```
Collection Date: 20/12/2025
Realization Date: -
```

**UPI Payment:**
```
Collection Date: 20/12/2025
Realization Date: 20/12/2025
```

**Bank Transfer:**
```
Collection Date: 20/12/2025
Realization Date: 21/12/2025
                  Bank
```

**Cheque Payment:**
```
Collection Date: 20/12/2025
Realization Date: 22/12/2025
                  Cheque
```

## Technical Implementation

### Form Field (Conditional Rendering)
```tsx
{formData.paymentMode !== 'cash' && (
  <div className="space-y-2">
    <Label>
      Realization Date
      <span className="text-xs text-muted-foreground ml-2">
        {formData.paymentMode === 'upi' && '(Same day)'}
        {formData.paymentMode === 'bank_transfer' && '(+1 day, editable)'}
        {formData.paymentMode === 'cheque' && '(+2 days, editable)'}
      </span>
    </Label>
    <Input
      type="date"
      value={formData.realizationDate}
      onChange={(e) => setFormData({ ...formData, realizationDate: e.target.value })}
      disabled={formData.paymentMode === 'upi'}
      className={formData.paymentMode === 'upi' ? 'bg-muted cursor-not-allowed' : ''}
    />
  </div>
)}
```

### Auto-calculation Hook
```typescript
useEffect(() => {
  const collectionDate = new Date(formData.collectionDate);
  let realizationDate = new Date(collectionDate);

  switch (formData.paymentMode) {
    case 'cash':
    case 'upi':
      realizationDate = new Date(collectionDate);
      break;
    case 'bank_transfer':
      realizationDate.setDate(realizationDate.getDate() + 1);
      break;
    case 'cheque':
      realizationDate.setDate(realizationDate.getDate() + 2);
      break;
  }

  setFormData(prev => ({
    ...prev,
    realizationDate: realizationDate.toISOString().split('T')[0]
  }));
}, [formData.paymentMode, formData.collectionDate]);
```

### Data Submission
```typescript
realizationDate: formData.paymentMode !== 'cash' 
  ? new Date(formData.realizationDate) 
  : undefined
```

### Display in Table
```tsx
{
  key: 'realizationDate',
  header: 'Realization Date',
  render: (item) => (
    item.realizationDate ? (
      <div>
        <p className="font-medium">{format(new Date(item.realizationDate), 'dd/MM/yyyy')}</p>
        {item.paymentMode !== 'cash' && item.paymentMode !== 'upi' && (
          <p className="text-xs text-muted-foreground">
            {item.paymentMode === 'bank_transfer' ? 'Bank' : 'Cheque'}
          </p>
        )}
      </div>
    ) : (
      <span className="text-muted-foreground">-</span>
    )
  )
}
```

## Benefits

### 1. **Cash Flow Management**
- Know exactly when funds will be available
- Plan expenses based on actual realization dates
- Avoid overdrafts

### 2. **Reconciliation**
- Match collections with bank statements by realization date
- Identify delayed clearances
- Track cheque bounce patterns

### 3. **Financial Reporting**
- Accurate cash position reporting
- Distinguish between collected and realized amounts
- Better liquidity management

### 4. **Operational Efficiency**
- Auto-calculation reduces manual work
- Smart defaults based on industry standards
- Flexibility to override when needed

### 5. **Audit Trail**
- Track when funds were collected vs. when they were realized
- Identify delays in fund realization
- Support compliance requirements

## Use Cases

### Use Case 1: Cash Flow Forecasting
**Scenario:** Planning daily cash availability

**Solution:**
1. View collections for the week
2. Check realization dates
3. Know exactly when funds will be available
4. Plan disbursements accordingly

### Use Case 2: Bank Reconciliation
**Scenario:** Monthly bank reconciliation

**Solution:**
1. Export collections with realization dates
2. Match with bank statement by realization date (not collection date)
3. Identify discrepancies
4. Investigate delayed clearances

### Use Case 3: Cheque Bounce Tracking
**Scenario:** Monitor cheque clearances

**Solution:**
1. Filter collections by payment mode "cheque"
2. Check realization dates
3. Compare with actual bank clearance
4. Identify bounced cheques (not cleared by realization date)
5. Follow up with borrowers

### Use Case 4: UPI Instant Verification
**Scenario:** Verify UPI payment immediately

**Solution:**
1. Record UPI collection
2. Realization date = Collection date (same day)
3. Check bank statement same day
4. Confirm receipt

### Use Case 5: Weekend/Holiday Adjustment
**Scenario:** Bank transfer on Friday

**Solution:**
1. Collection Date: Friday, 20 Dec
2. Default Realization: Saturday, 21 Dec
3. User edits to Monday, 23 Dec (bank closed on weekend)
4. Accurate tracking of actual realization

## Data Examples

### Cash Collection
```json
{
  "collectionDate": "2025-12-20",
  "paymentMode": "cash",
  "realizationDate": undefined,
  "collectedAmount": 840
}
```

### UPI Collection
```json
{
  "collectionDate": "2025-12-20",
  "paymentMode": "upi",
  "transactionId": "123456789012",
  "realizationDate": "2025-12-20",
  "collectedAmount": 840
}
```

### Bank Transfer Collection
```json
{
  "collectionDate": "2025-12-20",
  "paymentMode": "bank_transfer",
  "transactionId": "NEFT2025122012345",
  "realizationDate": "2025-12-21",
  "collectedAmount": 18334
}
```

### Cheque Collection
```json
{
  "collectionDate": "2025-12-20",
  "paymentMode": "cheque",
  "transactionId": "456789",
  "realizationDate": "2025-12-22",
  "collectedAmount": 5000
}
```

### Cheque Collection (Custom Realization)
```json
{
  "collectionDate": "2025-12-20",
  "paymentMode": "cheque",
  "transactionId": "456789",
  "realizationDate": "2025-12-26",
  "collectedAmount": 5000,
  "remarks": "Extended clearance due to holidays"
}
```

## Future Enhancements (Optional)

1. **Holiday Calendar**: Auto-skip weekends and holidays for realization date
2. **Clearance Status**: Track actual vs. expected realization
3. **Alerts**: Notify when cheque doesn't clear by realization date
4. **Reports**: Realization-based cash flow reports
5. **Bulk Update**: Update realization dates in bulk
6. **Bank-specific Rules**: Different clearance times for different banks
7. **Realization Confirmation**: Mark when funds are actually realized
8. **Delay Tracking**: Track and report delayed realizations
9. **Bounce Management**: Link bounced cheques to realization dates
10. **Predictive Analytics**: Predict realization delays based on historical data

## Files Modified

1. ✅ `src/types/index.ts` - Added `realizationDate` field to Collection interface
2. ✅ `src/pages/NewCollection.tsx` - Added field with auto-calculation logic
3. ✅ `src/pages/Collections.tsx` - Display realization date in table

## Testing Checklist

- [x] Cash payment → No realization date field shown
- [x] UPI payment → Realization date = collection date, read-only
- [x] Bank transfer → Realization date = collection date + 1, editable
- [x] Cheque payment → Realization date = collection date + 2, editable
- [x] Change collection date → Realization date recalculates
- [x] Change payment mode → Realization date recalculates
- [x] Edit realization date (bank/cheque) → Accepts custom date
- [x] Cannot edit realization date (UPI) → Field is disabled
- [x] Collections table shows realization date
- [x] Collections table shows payment type indicator
- [x] Cash collections show dash (-) for realization date

## Business Rules

### Realization Time Standards
- **Cash**: Instant (same day)
- **UPI**: Instant (same day)
- **NEFT/RTGS**: Next business day
- **Cheque**: 2 business days (can vary)

### Editability Rules
- **Cash**: No realization tracking
- **UPI**: Not editable (always instant)
- **Bank Transfer**: Editable (may vary based on time of day, holidays)
- **Cheque**: Editable (clearance time varies)

### Validation Rules
- Realization date cannot be before collection date
- For UPI, realization date must equal collection date
- For bank transfer, realization date should typically be within 1-3 days
- For cheque, realization date should typically be within 2-7 days

## Conclusion

The realization date feature provides:
- ✅ Accurate cash flow tracking
- ✅ Better financial planning
- ✅ Easier bank reconciliation
- ✅ Smart automation with flexibility
- ✅ Industry-standard defaults

This is essential for managing liquidity and understanding the true cash position of the business.
