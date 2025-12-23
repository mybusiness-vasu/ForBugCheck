/**
 * EMI Calculator Unit Tests
 * Source of Truth: DataContext.tsx calculateEMI function
 * 
 * Formula: EMI = (P × r × (1+r)^n) / ((1+r)^n - 1)
 * Where:
 *   P = Principal Amount
 *   r = Periodic Interest Rate (annual rate / periods per year / 100)
 *   n = Number of periods (tenure)
 * 
 * Periods Per Year:
 *   - Daily: 365
 *   - Weekly: 52
 *   - Monthly: 12
 */

// EMI Calculation Function (from frontend DataContext.tsx)
function calculateEMI(principal, annualRate, tenure, repaymentFrequency) {
  if (principal <= 0 || tenure <= 0) return 0;
  
  const periodsPerYear = repaymentFrequency === 'daily' ? 365 : 
                         repaymentFrequency === 'weekly' ? 52 : 12;
  const periodicRate = annualRate / 100 / periodsPerYear;
  const totalPeriods = tenure;

  if (periodicRate === 0) return principal / totalPeriods;

  const emi = (principal * periodicRate * Math.pow(1 + periodicRate, totalPeriods)) /
              (Math.pow(1 + periodicRate, totalPeriods) - 1);

  return Math.round(emi * 100) / 100;
}

// Test Results Tracker
const results = { passed: 0, failed: 0, errors: [] };

function test(name, condition, expected, actual) {
  if (condition) {
    console.log(`✅ ${name}`);
    results.passed++;
  } else {
    console.log(`❌ ${name} - Expected: ${expected}, Got: ${actual}`);
    results.failed++;
    results.errors.push({ name, expected, actual });
  }
}

function assertApprox(actual, expected, tolerance = 0.01) {
  return Math.abs(actual - expected) < tolerance;
}

console.log('\n' + '='.repeat(60));
console.log('EMI CALCULATOR UNIT TESTS');
console.log('='.repeat(60) + '\n');

// ============================================================================
// TEST SUITE 1: Monthly Repayment Frequency
// ============================================================================

console.log('--- Monthly Frequency Tests ---\n');

// EMI-001: Standard Monthly Loan
let emi = calculateEMI(100000, 12, 12, 'monthly');
let expected = 8884.88; // Calculated: P=100000, R=12%/12=1%, N=12
test('EMI-001: Monthly ₹1L @ 12% for 12 months', assertApprox(emi, expected, 1), expected, emi);

// EMI-002: Higher Principal
emi = calculateEMI(500000, 12, 24, 'monthly');
expected = 23536.74;
test('EMI-002: Monthly ₹5L @ 12% for 24 months', assertApprox(emi, expected, 1), expected, emi);

// EMI-003: Higher Interest Rate
emi = calculateEMI(100000, 24, 12, 'monthly');
expected = 9455.96;
test('EMI-003: Monthly ₹1L @ 24% for 12 months', assertApprox(emi, expected, 1), expected, emi);

// EMI-004: Short Tenure
emi = calculateEMI(50000, 12, 3, 'monthly');
expected = 17001.11;
test('EMI-004: Monthly ₹50K @ 12% for 3 months', assertApprox(emi, expected, 1), expected, emi);

// EMI-005: Long Tenure
emi = calculateEMI(100000, 12, 60, 'monthly');
expected = 2224.44;
test('EMI-005: Monthly ₹1L @ 12% for 60 months', assertApprox(emi, expected, 1), expected, emi);

// ============================================================================
// TEST SUITE 2: Weekly Repayment Frequency
// ============================================================================

console.log('\n--- Weekly Frequency Tests ---\n');

// EMI-006: Standard Weekly Loan
emi = calculateEMI(100000, 12, 52, 'weekly');
expected = 2042.98; // Calculated: P=100000, R=12%/52, N=52
test('EMI-006: Weekly ₹1L @ 12% for 52 weeks', assertApprox(emi, expected, 1), expected, emi);

// EMI-007: Short Weekly Loan
emi = calculateEMI(50000, 12, 12, 'weekly');
expected = 4229.43;
test('EMI-007: Weekly ₹50K @ 12% for 12 weeks', assertApprox(emi, expected, 1), expected, emi);

// EMI-008: Higher Interest Weekly
emi = calculateEMI(200000, 18, 26, 'weekly');
expected = 8056.95;
test('EMI-008: Weekly ₹2L @ 18% for 26 weeks', assertApprox(emi, expected, 1), expected, emi);

// ============================================================================
// TEST SUITE 3: Daily Repayment Frequency
// ============================================================================

console.log('\n--- Daily Frequency Tests ---\n');

// EMI-009: Standard Daily Loan
emi = calculateEMI(100000, 12, 365, 'daily');
expected = 290.78; // Calculated: P=100000, R=12%/365, N=365
test('EMI-009: Daily ₹1L @ 12% for 365 days', assertApprox(emi, expected, 1), expected, emi);

// EMI-010: Short Daily Loan
emi = calculateEMI(50000, 12, 30, 'daily');
expected = 1675.17;
test('EMI-010: Daily ₹50K @ 12% for 30 days', assertApprox(emi, expected, 1), expected, emi);

// EMI-011: Higher Interest Daily
emi = calculateEMI(25000, 18, 90, 'daily');
expected = 284.06;
test('EMI-011: Daily ₹25K @ 18% for 90 days', assertApprox(emi, expected, 1), expected, emi);

// ============================================================================
// TEST SUITE 4: Edge Cases
// ============================================================================

console.log('\n--- Edge Case Tests ---\n');

// EMI-012: Zero Interest Rate
emi = calculateEMI(100000, 0, 12, 'monthly');
expected = 8333.33; // Should be principal / tenure
test('EMI-012: Zero Interest Rate', assertApprox(emi, expected, 1), expected, emi);

// EMI-013: Very High Interest Rate
emi = calculateEMI(100000, 36, 12, 'monthly');
expected = 10046.21;
test('EMI-013: Very High Interest (36%)', assertApprox(emi, expected, 1), expected, emi);

// EMI-014: Very Low Interest Rate
emi = calculateEMI(100000, 1, 12, 'monthly');
expected = 8378.54;
test('EMI-014: Very Low Interest (1%)', assertApprox(emi, expected, 1), expected, emi);

// EMI-015: Small Principal
emi = calculateEMI(1000, 12, 6, 'monthly');
expected = 172.55;
test('EMI-015: Small Principal ₹1000', assertApprox(emi, expected, 1), expected, emi);

// EMI-016: Large Principal
emi = calculateEMI(10000000, 12, 120, 'monthly');
expected = 143471.31;
test('EMI-016: Large Principal ₹1Cr', assertApprox(emi, expected, 10), expected, emi);

// EMI-017: Single Period Tenure
emi = calculateEMI(100000, 12, 1, 'monthly');
expected = 101000; // Principal + 1 month interest
test('EMI-017: Single Period Loan', assertApprox(emi, expected, 10), expected, emi);

// EMI-018: Zero Principal
emi = calculateEMI(0, 12, 12, 'monthly');
expected = 0;
test('EMI-018: Zero Principal Returns 0', emi === expected, expected, emi);

// EMI-019: Zero Tenure
emi = calculateEMI(100000, 12, 0, 'monthly');
expected = 0;
test('EMI-019: Zero Tenure Returns 0', emi === expected, expected, emi);

// EMI-020: Negative Principal
emi = calculateEMI(-100000, 12, 12, 'monthly');
expected = 0;
test('EMI-020: Negative Principal Returns 0', emi === expected, expected, emi);

// ============================================================================
// TEST SUITE 5: Total Calculations
// ============================================================================

console.log('\n--- Total Calculations Tests ---\n');

// EMI-021: Total Amount = EMI × Tenure
const principal = 100000;
const rate = 12;
const tenure = 12;
emi = calculateEMI(principal, rate, tenure, 'monthly');
const totalAmount = emi * tenure;
const totalInterest = totalAmount - principal;
test('EMI-021: Total Amount Calculation', totalAmount > principal, `> ${principal}`, totalAmount.toFixed(2));

// EMI-022: Total Interest Positive
test('EMI-022: Total Interest Positive', totalInterest > 0, '> 0', totalInterest.toFixed(2));

// EMI-023: Processing Fee Calculation
const processingFeePercent = 2;
const processingFee = principal * processingFeePercent / 100;
const netDisbursed = principal - processingFee;
test('EMI-023: Net Disbursed Calculation', netDisbursed === 98000, 98000, netDisbursed);

// ============================================================================
// TEST SUITE 6: Consistency Tests
// ============================================================================

console.log('\n--- Consistency Tests ---\n');

// EMI-024: Monthly EMI > Weekly EMI for same period
const monthlyEMI = calculateEMI(100000, 12, 12, 'monthly');
const weeklyEMI = calculateEMI(100000, 12, 52, 'weekly'); // ~12 weeks = ~3 months worth
test('EMI-024: Monthly EMI > Weekly EMI (same tenure)', monthlyEMI > weeklyEMI, `${monthlyEMI} > ${weeklyEMI}`, true);

// EMI-025: Higher Interest = Higher EMI (same principal/tenure)
const lowInterestEMI = calculateEMI(100000, 10, 12, 'monthly');
const highInterestEMI = calculateEMI(100000, 20, 12, 'monthly');
test('EMI-025: Higher Interest = Higher EMI', highInterestEMI > lowInterestEMI, true, true);

// EMI-026: Longer Tenure = Lower EMI (same principal/interest)
const shortTenureEMI = calculateEMI(100000, 12, 6, 'monthly');
const longTenureEMI = calculateEMI(100000, 12, 24, 'monthly');
test('EMI-026: Longer Tenure = Lower EMI', shortTenureEMI > longTenureEMI, true, true);

// EMI-027: Higher Principal = Higher EMI (same interest/tenure)
const lowPrincipalEMI = calculateEMI(50000, 12, 12, 'monthly');
const highPrincipalEMI = calculateEMI(200000, 12, 12, 'monthly');
test('EMI-027: Higher Principal = Higher EMI', highPrincipalEMI > lowPrincipalEMI, true, true);

// EMI-028: EMI always positive for valid inputs
const randomEMI = calculateEMI(Math.random() * 1000000 + 1000, Math.random() * 30 + 1, Math.floor(Math.random() * 60) + 1, 'monthly');
test('EMI-028: EMI Always Positive', randomEMI > 0, '> 0', randomEMI.toFixed(2));

// ============================================================================
// SUMMARY
// ============================================================================

console.log('\n' + '='.repeat(60));
console.log('EMI CALCULATOR TEST SUMMARY');
console.log('='.repeat(60));
console.log(`✅ PASSED: ${results.passed}`);
console.log(`❌ FAILED: ${results.failed}`);
console.log(`📊 TOTAL:  ${results.passed + results.failed}`);
console.log(`📈 RATE:   ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);

if (results.errors.length > 0) {
  console.log('\nFailed Tests:');
  results.errors.forEach(e => console.log(`  - ${e.name}`));
}

console.log('='.repeat(60) + '\n');
