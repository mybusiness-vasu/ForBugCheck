export interface User {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'staff';
  email: string;
  phone: string;
  createdAt: Date;
}

export interface Borrower {
  id: string;
  code: string;
  fullName: string;
  displayName: string;
  fatherName?: string;
  borrowerType: 'individual' | 'company';
  gender: 'male' | 'female' | 'other';
  phone: string;
  landline?: string;
  email?: string;
  govtId: string;
  pan: string;
  gstNumber?: string;
  primaryContactName?: string;
  primaryContactGovtId?: string;
  primaryContactPan?: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  status?: 'active' | 'inactive';
  statusRemarks?: string;
  statusDate?: Date;
  foreClosureStatus?: 'active' | 'death' | 'missing' | 'other' | 'absconded' | 'defaulted';
  foreClosureRemarks?: string;
  createdAt: Date;
  createdBy: string;
}

export interface LoanType {
  id: string;
  code: string;
  name: string;
  description: string;
  borrowerType: 'individual' | 'business';
  interestRate: number;
  minAmount: number;
  maxAmount: number;
  minTenure: number;
  maxTenure: number;
  repaymentFrequency: 'daily' | 'weekly' | 'monthly';
  processingFee: number;
  latePaymentPenalty: number;
  isActive: boolean;
  createdAt: Date;
  createdBy: string;
}

export interface Loan {
  id: string;
  loanNumber: string;
  borrowerId: string;
  borrowerName: string;
  loanTypeId: string;
  loanTypeCode: string;
  loanTypeName: string;
  principalAmount: number;
  interestRate: number;
  tenure: number;
  repaymentFrequency: 'daily' | 'weekly' | 'monthly';
  emiAmount: number;
  totalInterest: number;
  totalAmount: number;
  processingFee: number;
  netDisbursed: number;
  disbursementDate: Date;
  startDate: Date;
  endDate: Date;
  status: 'active' | 'closed' | 'overdue' | 'defaulted' | 'unrecoverable';
  totalPaid: number;
  remainingBalance: number;
  foreclosureType?: 'voluntary' | 'involuntary' | 'death' | 'missing' | 'absconded' | 'defaulted';
  foreclosureDate?: Date;
  foreclosureRemarks?: string;
  createdBy: string;
  createdAt: Date;
}

export interface Collection {
  id: string;
  collectionNumber: string;
  loanId: string;
  loanNumber: string;
  borrowerId: string;
  borrowerName: string;
  borrowerPhone: string;
  collectionDate: Date;
  payDate: Date;
  installmentNumber: number;
  expectedAmount: number;
  collectedAmount: number;
  balanceAmount: number;
  paymentMode: 'cash' | 'upi' | 'bank_transfer' | 'cheque';
  transactionId?: string;
  realizationDate?: Date;
  repaymentMethodId?: string;
  remarks?: string;
  createdAt: Date;
}

export interface Staff {
  id: string;
  employeeCode: string;
  username?: string;
  fullName: string;
  role: 'staff' | 'admin';
  phone: string;
  landline?: string;
  email: string;
  address: string;
  city: string;
  joiningDate: Date;
  status: 'active' | 'inactive';
  password?: string; // Only used for creation, not returned from API
  mustChangePassword?: boolean;
  assignedLoansCount?: number;
  totalCollected?: number;
}

export interface DashboardStats {
  totalBorrowers: number;
  activeLoans: number;
  totalDisbursed: number;
  totalCollected: number;
  todayCollection: number;
  overdueAmount: number;
  unrecoverableAmount: number;
  unrecoverableLoans: number;
  collectionRate: number;
  pendingInstallments: number;
  unrealizedAmount: number;
}

export interface RepaymentMethod {
  id: string;
  code: string;
  name: string;
  type: 'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'custom';
  receivingBank?: string;
  accountNumber?: string;
  ifscCode?: string;
  branchLocation?: string;
  expectedRealizationDays: number;
  isActive: boolean;
  createdAt: Date;
  createdBy: string;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  userName: string | null;
  userRole: string | null;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'VIEW' | 'LOGIN' | 'LOGOUT' | 'EXPORT' | 'PRINT';
  entityType: 'borrower' | 'loan' | 'collection' | 'staff' | 'loan_type' | 'repayment_method' | 'report' | 'system';
  entityId: string | null;
  entityName: string | null;
  oldValues: Record<string, any> | null;
  newValues: Record<string, any> | null;
  changes: Record<string, { old: any; new: any }> | null;
  ipAddress: string | null;
  userAgent: string | null;
  requestMethod: string | null;
  requestPath: string | null;
  notes: string | null;
  createdAt: Date;
}

export interface AuditLogFilters {
  entityType?: string;
  entityId?: string;
  action?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AuditLogStats {
  totalLogs: number;
  byAction: { action: string; count: number }[];
  byEntityType: { entityType: string; count: number }[];
  recentActivity: { date: string; count: number }[];
}

