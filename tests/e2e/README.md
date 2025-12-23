# End-to-End Tests

## Overview
Full stack tests that verify complete user workflows from UI to database.

## Structure

```
e2e/
└── complete-workflows.test.js    # Complete business workflows
```

## Running

```bash
npm run test:e2e
```

## Prerequisites
- Docker container running OR
- Both frontend (`npm run client`) and backend (`npm run server`) running

## Test Scenarios

### complete-workflows.test.js

1. **Borrower Management Workflow**
   - Create new borrower
   - View borrower details
   - Update borrower information
   - Search borrowers

2. **Loan Workflow**
   - Select borrower
   - Choose loan type
   - Enter loan details
   - Verify EMI calculations
   - Create loan
   - View loan schedule

3. **Collection Workflow**
   - View pending collections
   - Record payment
   - Verify balance updates
   - Check loan status update

4. **Reporting Workflow**
   - Dashboard statistics
   - Borrower reports
   - Collection reports

## Adding New E2E Tests

```javascript
// Example E2E test structure
async function testCompleteWorkflow() {
  console.log('Testing: Complete loan disbursement workflow');
  
  // 1. Create borrower
  const borrower = await createBorrower(testData);
  
  // 2. Create loan for borrower
  const loan = await createLoan(borrower.id, loanData);
  
  // 3. Record collections
  await recordCollection(loan.id, collectionData);
  
  // 4. Verify final state
  const finalLoan = await getLoan(loan.id);
  assert(finalLoan.remainingBalance < loan.remainingBalance);
  
  console.log('✅ Workflow complete');
}
```

## Best Practices

1. **Clean up test data** - Delete created records after tests
2. **Use unique identifiers** - Avoid conflicts with existing data
3. **Test in isolation** - Each test should be independent
4. **Verify full flow** - Check database state, not just API responses
