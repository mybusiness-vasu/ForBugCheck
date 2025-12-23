/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CANONICAL PERMISSION TAXONOMY
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * CRITICAL SECURITY FILE - DO NOT MODIFY WITHOUT SECURITY REVIEW
 * 
 * This file is the SINGLE SOURCE OF TRUTH for all permissions in the system.
 * 
 * Rules enforced by this file:
 * 1. Every permission MUST be explicitly defined here
 * 2. No permission may be used in code unless defined here
 * 3. Wildcards are NOT allowed (except admin:* override)
 * 4. All permissions follow format: <domain>.<resource>.<action>
 * 5. Every permission has mandatory metadata
 * 6. Fail-closed: undefined permissions = DENY
 * 
 * Last Updated: 2025-12-24
 * Security Level: CRITICAL
 */

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION REGISTRY
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Permission metadata structure
 * @typedef {Object} PermissionMetadata
 * @property {string} code - Unique permission code (format: domain.resource.action)
 * @property {string} description - Human-readable description
 * @property {string[]} apiEndpoints - Backend API endpoints protected by this permission
 * @property {string[]} uiComponents - UI components/actions enabled by this permission
 * @property {'low'|'medium'|'high'|'critical'} riskLevel - Security risk classification
 * @property {boolean} auditRequired - Whether actions require audit logging
 * @property {string} domain - Permission domain (user, borrower, loan, etc.)
 * @property {string} resource - Resource within domain
 * @property {string} action - Action on resource
 */

/**
 * All permissions in the system - CANONICAL REGISTRY
 * DO NOT ADD PERMISSIONS ELSEWHERE
 */
export const PERMISSIONS = Object.freeze({
  // ═══════════════════════════════════════════════════════════════════════════
  // ADMIN DOMAIN - System-level administrative permissions
  // ═══════════════════════════════════════════════════════════════════════════
  
  'admin.system.all': {
    code: 'admin.system.all',
    description: 'Full system access - bypasses all permission checks. EXTREME CAUTION.',
    apiEndpoints: ['*'],
    uiComponents: ['*'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'admin',
    resource: 'system',
    action: 'all'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // USER DOMAIN - User account and access management
  // ═══════════════════════════════════════════════════════════════════════════
  
  // USER / ACCOUNT
  'user.account.create': {
    code: 'user.account.create',
    description: 'Create new user accounts in the system',
    apiEndpoints: ['POST /api/users'],
    uiComponents: ['UserManagement.CreateButton', 'UserManagement.CreateDialog', 'Staff.AddButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'user',
    resource: 'account',
    action: 'create'
  },
  
  'user.account.read': {
    code: 'user.account.read',
    description: 'View user account information',
    apiEndpoints: ['GET /api/users', 'GET /api/users/:id', 'GET /api/staff'],
    uiComponents: ['UserManagement.Table', 'UserManagement.ViewDialog', 'Staff.Table'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'user',
    resource: 'account',
    action: 'read'
  },
  
  'user.account.read_self': {
    code: 'user.account.read_self',
    description: 'View own user account information only',
    apiEndpoints: ['GET /api/users/:id (self)', 'GET /api/auth/me'],
    uiComponents: ['ProfilePage', 'Navbar.UserInfo'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'user',
    resource: 'account',
    action: 'read_self'
  },
  
  'user.account.update': {
    code: 'user.account.update',
    description: 'Update any user account details (admin fields included)',
    apiEndpoints: ['PUT /api/users/:id', 'PUT /api/staff/:id'],
    uiComponents: ['UserManagement.EditDialog', 'Staff.EditDialog'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'user',
    resource: 'account',
    action: 'update'
  },
  
  'user.account.update_self': {
    code: 'user.account.update_self',
    description: 'Update own user account details (limited fields only)',
    apiEndpoints: ['PUT /api/users/:id (self, limited fields)'],
    uiComponents: ['ProfilePage.EditForm'],
    riskLevel: 'low',
    auditRequired: true,
    domain: 'user',
    resource: 'account',
    action: 'update_self'
  },
  
  'user.account.deactivate': {
    code: 'user.account.deactivate',
    description: 'Deactivate user accounts (soft disable)',
    apiEndpoints: ['POST /api/users/:id/toggle-status'],
    uiComponents: ['UserManagement.ToggleStatusButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'user',
    resource: 'account',
    action: 'deactivate'
  },
  
  'user.account.delete': {
    code: 'user.account.delete',
    description: 'Permanently delete user accounts',
    apiEndpoints: ['DELETE /api/users/:id', 'DELETE /api/staff/:id'],
    uiComponents: ['UserManagement.DeleteButton', 'Staff.DeleteButton'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'user',
    resource: 'account',
    action: 'delete'
  },

  // USER / PASSWORD & AUTHENTICATION
  'user.password.reset': {
    code: 'user.password.reset',
    description: 'Reset password for any user account',
    apiEndpoints: ['POST /api/users/:id/reset-password'],
    uiComponents: ['UserManagement.ResetPasswordButton', 'UserManagement.ResetPasswordDialog'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'user',
    resource: 'password',
    action: 'reset'
  },
  
  'user.password.change_self': {
    code: 'user.password.change_self',
    description: 'Change own password (requires current password)',
    apiEndpoints: ['POST /api/users/change-password', 'PUT /api/auth/change-password'],
    uiComponents: ['ProfilePage.ChangePasswordDialog', 'ChangePasswordModal'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'user',
    resource: 'password',
    action: 'change_self'
  },
  
  'user.password.force_change': {
    code: 'user.password.force_change',
    description: 'Force user to change password on next login',
    apiEndpoints: ['POST /api/users/:id/force-password-change'],
    uiComponents: ['UserManagement.ForcePasswordChangeButton'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'user',
    resource: 'password',
    action: 'force_change'
  },
  
  'user.auth.lock': {
    code: 'user.auth.lock',
    description: 'Lock user account (prevent login)',
    apiEndpoints: ['POST /api/users/:id/lock'],
    uiComponents: ['UserManagement.LockButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'user',
    resource: 'auth',
    action: 'lock'
  },
  
  'user.auth.unlock': {
    code: 'user.auth.unlock',
    description: 'Unlock locked user account',
    apiEndpoints: ['POST /api/users/:id/unlock'],
    uiComponents: ['UserManagement.UnlockButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'user',
    resource: 'auth',
    action: 'unlock'
  },

  // USER / ROLE & ACCESS
  'user.role.assign': {
    code: 'user.role.assign',
    description: 'Assign or change user role',
    apiEndpoints: ['PUT /api/users/:id (role field)'],
    uiComponents: ['UserManagement.RoleDropdown'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'user',
    resource: 'role',
    action: 'assign'
  },
  
  'user.role.revoke': {
    code: 'user.role.revoke',
    description: 'Revoke/demote user role',
    apiEndpoints: ['PUT /api/users/:id (role field)'],
    uiComponents: ['UserManagement.RoleDropdown'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'user',
    resource: 'role',
    action: 'revoke'
  },
  
  'user.permission.view': {
    code: 'user.permission.view',
    description: 'View permissions assigned to current user',
    apiEndpoints: ['GET /api/users/me/permissions'],
    uiComponents: ['ProfilePage.Permissions'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'user',
    resource: 'permission',
    action: 'view'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // BORROWER DOMAIN - Borrower/customer management
  // ═══════════════════════════════════════════════════════════════════════════
  
  'borrower.profile.create': {
    code: 'borrower.profile.create',
    description: 'Create new borrower profiles',
    apiEndpoints: ['POST /api/borrowers'],
    uiComponents: ['Borrowers.AddButton', 'Borrowers.CreateDialog'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'borrower',
    resource: 'profile',
    action: 'create'
  },
  
  'borrower.profile.read': {
    code: 'borrower.profile.read',
    description: 'View borrower profile information',
    apiEndpoints: ['GET /api/borrowers', 'GET /api/borrowers/:id'],
    uiComponents: ['Borrowers.Table', 'Borrowers.ViewDialog', 'LoanForm.BorrowerSelect'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'borrower',
    resource: 'profile',
    action: 'read'
  },
  
  'borrower.profile.update': {
    code: 'borrower.profile.update',
    description: 'Update borrower profile information',
    apiEndpoints: ['PUT /api/borrowers/:id'],
    uiComponents: ['Borrowers.EditButton', 'Borrowers.EditDialog'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'borrower',
    resource: 'profile',
    action: 'update'
  },
  
  'borrower.profile.delete': {
    code: 'borrower.profile.delete',
    description: 'Delete borrower profiles (if no active loans)',
    apiEndpoints: ['DELETE /api/borrowers/:id'],
    uiComponents: ['Borrowers.DeleteButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'borrower',
    resource: 'profile',
    action: 'delete'
  },
  
  'borrower.status.update': {
    code: 'borrower.status.update',
    description: 'Update borrower status (active/inactive/blacklisted)',
    apiEndpoints: ['PUT /api/borrowers/:id (status field)'],
    uiComponents: ['Borrowers.StatusDropdown'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'borrower',
    resource: 'status',
    action: 'update'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LOAN DOMAIN - Loan lifecycle management
  // ═══════════════════════════════════════════════════════════════════════════
  
  'loan.application.create': {
    code: 'loan.application.create',
    description: 'Create new loan applications',
    apiEndpoints: ['POST /api/loans'],
    uiComponents: ['NewLoan.Page', 'Loans.AddButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'loan',
    resource: 'application',
    action: 'create'
  },
  
  'loan.application.read': {
    code: 'loan.application.read',
    description: 'View loan application details',
    apiEndpoints: ['GET /api/loans', 'GET /api/loans/:id'],
    uiComponents: ['Loans.Table', 'Loans.ViewDialog', 'Dashboard.LoansSummary'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'loan',
    resource: 'application',
    action: 'read'
  },
  
  'loan.application.update': {
    code: 'loan.application.update',
    description: 'Update loan application details',
    apiEndpoints: ['PUT /api/loans/:id'],
    uiComponents: ['Loans.EditButton', 'Loans.EditDialog'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'loan',
    resource: 'application',
    action: 'update'
  },
  
  'loan.application.approve': {
    code: 'loan.application.approve',
    description: 'Approve pending loan applications',
    apiEndpoints: ['PUT /api/loans/:id (status: approved)'],
    uiComponents: ['Loans.ApproveButton'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'loan',
    resource: 'application',
    action: 'approve'
  },
  
  'loan.application.reject': {
    code: 'loan.application.reject',
    description: 'Reject pending loan applications',
    apiEndpoints: ['PUT /api/loans/:id (status: rejected)'],
    uiComponents: ['Loans.RejectButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'loan',
    resource: 'application',
    action: 'reject'
  },
  
  'loan.disbursement.process': {
    code: 'loan.disbursement.process',
    description: 'Process loan disbursement',
    apiEndpoints: ['PUT /api/loans/:id (status: active, disbursement fields)'],
    uiComponents: ['Loans.DisburseButton'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'loan',
    resource: 'disbursement',
    action: 'process'
  },
  
  'loan.foreclosure.initiate': {
    code: 'loan.foreclosure.initiate',
    description: 'Initiate loan foreclosure process',
    apiEndpoints: ['PUT /api/loans/:id (foreclosure fields)', 'POST /api/loans/:id/foreclose'],
    uiComponents: ['ForeClosure.Page', 'Loans.ForecloseButton'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'loan',
    resource: 'foreclosure',
    action: 'initiate'
  },
  
  'loan.foreclosure.complete': {
    code: 'loan.foreclosure.complete',
    description: 'Complete/finalize loan foreclosure',
    apiEndpoints: ['PUT /api/loans/:id (status: foreclosed)'],
    uiComponents: ['ForeClosure.CompleteButton'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'loan',
    resource: 'foreclosure',
    action: 'complete'
  },
  
  'loan.schedule.view': {
    code: 'loan.schedule.view',
    description: 'View loan repayment schedule',
    apiEndpoints: ['GET /api/loans/:id/schedule'],
    uiComponents: ['RepaymentSchedule.Page', 'Loans.ScheduleButton'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'loan',
    resource: 'schedule',
    action: 'view'
  },
  
  'loan.schedule.generate': {
    code: 'loan.schedule.generate',
    description: 'Generate/regenerate loan repayment schedule',
    apiEndpoints: ['POST /api/loans/:id/schedule'],
    uiComponents: ['RepaymentSchedule.GenerateButton'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'loan',
    resource: 'schedule',
    action: 'generate'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // COLLECTION DOMAIN - Payment collection management
  // ═══════════════════════════════════════════════════════════════════════════
  
  'collection.payment.create': {
    code: 'collection.payment.create',
    description: 'Record new payment collection',
    apiEndpoints: ['POST /api/collections'],
    uiComponents: ['NewCollection.Page', 'Collections.AddButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'collection',
    resource: 'payment',
    action: 'create'
  },
  
  'collection.payment.read': {
    code: 'collection.payment.read',
    description: 'View payment collection records',
    apiEndpoints: ['GET /api/collections', 'GET /api/collections/:id'],
    uiComponents: ['Collections.Table', 'Collections.ViewDialog', 'Dashboard.CollectionSummary'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'collection',
    resource: 'payment',
    action: 'read'
  },
  
  'collection.payment.update': {
    code: 'collection.payment.update',
    description: 'Update payment collection records',
    apiEndpoints: ['PUT /api/collections/:id'],
    uiComponents: ['Collections.EditButton', 'Collections.EditDialog'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'collection',
    resource: 'payment',
    action: 'update'
  },
  
  'collection.payment.void': {
    code: 'collection.payment.void',
    description: 'Void/cancel payment collection',
    apiEndpoints: ['DELETE /api/collections/:id', 'PUT /api/collections/:id (void)'],
    uiComponents: ['Collections.VoidButton'],
    riskLevel: 'critical',
    auditRequired: true,
    domain: 'collection',
    resource: 'payment',
    action: 'void'
  },
  
  'collection.realization.update': {
    code: 'collection.realization.update',
    description: 'Update payment realization status',
    apiEndpoints: ['PUT /api/collections/:id (realization fields)'],
    uiComponents: ['Collections.RealizationButton'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'collection',
    resource: 'realization',
    action: 'update'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CONFIG DOMAIN - System configuration management
  // ═══════════════════════════════════════════════════════════════════════════
  
  'config.loantype.create': {
    code: 'config.loantype.create',
    description: 'Create new loan type configurations',
    apiEndpoints: ['POST /api/loan-types'],
    uiComponents: ['LoanTypes.AddButton', 'LoanTypes.CreateDialog'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'config',
    resource: 'loantype',
    action: 'create'
  },
  
  'config.loantype.read': {
    code: 'config.loantype.read',
    description: 'View loan type configurations',
    apiEndpoints: ['GET /api/loan-types', 'GET /api/loan-types/:id'],
    uiComponents: ['LoanTypes.Table', 'NewLoan.LoanTypeSelect'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'config',
    resource: 'loantype',
    action: 'read'
  },
  
  'config.loantype.update': {
    code: 'config.loantype.update',
    description: 'Update loan type configurations',
    apiEndpoints: ['PUT /api/loan-types/:id'],
    uiComponents: ['LoanTypes.EditButton', 'LoanTypes.EditDialog'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'config',
    resource: 'loantype',
    action: 'update'
  },
  
  'config.loantype.delete': {
    code: 'config.loantype.delete',
    description: 'Delete loan type configurations (if unused)',
    apiEndpoints: ['DELETE /api/loan-types/:id'],
    uiComponents: ['LoanTypes.DeleteButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'config',
    resource: 'loantype',
    action: 'delete'
  },
  
  'config.repaymentmethod.create': {
    code: 'config.repaymentmethod.create',
    description: 'Create new repayment method configurations',
    apiEndpoints: ['POST /api/repayment-methods'],
    uiComponents: ['NewRepaymentMethod.Page', 'RepaymentMethods.AddButton'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'create'
  },
  
  'config.repaymentmethod.read': {
    code: 'config.repaymentmethod.read',
    description: 'View repayment method configurations',
    apiEndpoints: ['GET /api/repayment-methods', 'GET /api/repayment-methods/:id'],
    uiComponents: ['RepaymentMethods.Table', 'ViewRepaymentMethod.Page', 'NewCollection.MethodSelect'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'read'
  },
  
  'config.repaymentmethod.update': {
    code: 'config.repaymentmethod.update',
    description: 'Update repayment method configurations',
    apiEndpoints: ['PUT /api/repayment-methods/:id'],
    uiComponents: ['RepaymentMethods.EditButton'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'update'
  },
  
  'config.repaymentmethod.delete': {
    code: 'config.repaymentmethod.delete',
    description: 'Delete repayment method configurations',
    apiEndpoints: ['DELETE /api/repayment-methods/:id'],
    uiComponents: ['RepaymentMethods.DeleteButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'delete'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // REPORT DOMAIN - Reports and analytics
  // ═══════════════════════════════════════════════════════════════════════════
  
  'report.dashboard.view': {
    code: 'report.dashboard.view',
    description: 'View dashboard statistics and summaries',
    apiEndpoints: ['GET /api/stats'],
    uiComponents: ['Dashboard.Page', 'Dashboard.StatsCards'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'report',
    resource: 'dashboard',
    action: 'view'
  },
  
  'report.borrower.view': {
    code: 'report.borrower.view',
    description: 'View borrower reports',
    apiEndpoints: ['GET /api/reports/borrowers'],
    uiComponents: ['BorrowerReports.Page'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'report',
    resource: 'borrower',
    action: 'view'
  },
  
  'report.loan.view': {
    code: 'report.loan.view',
    description: 'View loan reports',
    apiEndpoints: ['GET /api/reports/loans'],
    uiComponents: ['Reports.LoanReport'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'report',
    resource: 'loan',
    action: 'view'
  },
  
  'report.collection.view': {
    code: 'report.collection.view',
    description: 'View collection reports',
    apiEndpoints: ['GET /api/reports/collections'],
    uiComponents: ['Reports.CollectionReport'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'report',
    resource: 'collection',
    action: 'view'
  },
  
  'report.custom.create': {
    code: 'report.custom.create',
    description: 'Create custom reports',
    apiEndpoints: ['POST /api/reports/custom'],
    uiComponents: ['CustomReports.Page', 'CustomReports.Builder'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'report',
    resource: 'custom',
    action: 'create'
  },
  
  'report.export.csv': {
    code: 'report.export.csv',
    description: 'Export reports to CSV format',
    apiEndpoints: ['GET /api/reports/*/export/csv'],
    uiComponents: ['Reports.ExportCSVButton'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'report',
    resource: 'export',
    action: 'csv'
  },
  
  'report.export.pdf': {
    code: 'report.export.pdf',
    description: 'Export reports to PDF format',
    apiEndpoints: ['GET /api/reports/*/export/pdf'],
    uiComponents: ['Reports.ExportPDFButton'],
    riskLevel: 'medium',
    auditRequired: true,
    domain: 'report',
    resource: 'export',
    action: 'pdf'
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // AUDIT DOMAIN - Audit log access
  // ═══════════════════════════════════════════════════════════════════════════
  
  'audit.log.view': {
    code: 'audit.log.view',
    description: 'View audit logs',
    apiEndpoints: ['GET /api/audit-logs', 'GET /api/audit-logs/:entityType/:entityId'],
    uiComponents: ['AuditHistoryDialog', 'Reports.AuditTab'],
    riskLevel: 'medium',
    auditRequired: false,
    domain: 'audit',
    resource: 'log',
    action: 'view'
  },
  
  'audit.log.export': {
    code: 'audit.log.export',
    description: 'Export audit logs',
    apiEndpoints: ['GET /api/audit-logs/export/csv'],
    uiComponents: ['AuditLog.ExportButton'],
    riskLevel: 'high',
    auditRequired: true,
    domain: 'audit',
    resource: 'log',
    action: 'export'
  },
  
  'audit.stats.view': {
    code: 'audit.stats.view',
    description: 'View audit statistics and summary',
    apiEndpoints: ['GET /api/audit-logs/summary/stats'],
    uiComponents: ['Dashboard.AuditStats'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'audit',
    resource: 'stats',
    action: 'view'
  },
  
  'audit.activity.view': {
    code: 'audit.activity.view',
    description: 'View recent activity feed',
    apiEndpoints: ['GET /api/audit-logs/recent/activity'],
    uiComponents: ['Dashboard.RecentActivity'],
    riskLevel: 'low',
    auditRequired: false,
    domain: 'audit',
    resource: 'activity',
    action: 'view'
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION CODE LIST (for easy iteration and validation)
// ═══════════════════════════════════════════════════════════════════════════════

export const PERMISSION_CODES = Object.freeze(Object.keys(PERMISSIONS));

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION DOMAINS (for grouping in UI)
// ═══════════════════════════════════════════════════════════════════════════════

export const DOMAINS = Object.freeze({
  admin: {
    name: 'Administration',
    description: 'System-level administrative functions',
    icon: 'Shield'
  },
  user: {
    name: 'User Management',
    description: 'User account and access control',
    icon: 'Users'
  },
  borrower: {
    name: 'Borrower Management',
    description: 'Customer/borrower profiles',
    icon: 'UserCheck'
  },
  loan: {
    name: 'Loan Management',
    description: 'Loan lifecycle operations',
    icon: 'Wallet'
  },
  collection: {
    name: 'Collection Management',
    description: 'Payment collection operations',
    icon: 'DollarSign'
  },
  config: {
    name: 'Configuration',
    description: 'System configuration settings',
    icon: 'Settings'
  },
  report: {
    name: 'Reports',
    description: 'Reports and analytics',
    icon: 'BarChart'
  },
  audit: {
    name: 'Audit',
    description: 'Audit logs and tracking',
    icon: 'History'
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Check if a permission code exists in the canonical registry
 * @param {string} permissionCode 
 * @returns {boolean}
 */
export function isValidPermission(permissionCode) {
  return PERMISSION_CODES.includes(permissionCode);
}

/**
 * Get permission metadata by code
 * @param {string} permissionCode 
 * @returns {PermissionMetadata|null}
 */
export function getPermission(permissionCode) {
  return PERMISSIONS[permissionCode] || null;
}

/**
 * Get all permissions for a domain
 * @param {string} domain 
 * @returns {PermissionMetadata[]}
 */
export function getPermissionsByDomain(domain) {
  return Object.values(PERMISSIONS).filter(p => p.domain === domain);
}

/**
 * Get all high-risk permissions
 * @returns {PermissionMetadata[]}
 */
export function getHighRiskPermissions() {
  return Object.values(PERMISSIONS).filter(p => 
    p.riskLevel === 'high' || p.riskLevel === 'critical'
  );
}

/**
 * Get permissions by risk level
 * @param {'low'|'medium'|'high'|'critical'} riskLevel
 * @returns {string[]} Array of permission codes
 */
export function getPermissionsByRisk(riskLevel) {
  return Object.keys(PERMISSIONS).filter(code => 
    PERMISSIONS[code].riskLevel === riskLevel
  );
}

/**
 * Check if a permission is high-risk (high or critical)
 * @param {string} permissionCode
 * @returns {boolean}
 */
export function isHighRiskPermission(permissionCode) {
  const perm = PERMISSIONS[permissionCode];
  return perm && (perm.riskLevel === 'high' || perm.riskLevel === 'critical');
}

/**
 * Check if a permission has a specific action (for validation)
 * @param {string} permissionCode
 * @returns {boolean}
 */
export function hasPermission(permissionCode) {
  return permissionCode in PERMISSIONS;
}

/**
 * Get all permissions that require audit logging
 * @returns {PermissionMetadata[]}
 */
export function getAuditRequiredPermissions() {
  return Object.values(PERMISSIONS).filter(p => p.auditRequired);
}

/**
 * Validate that a list of permission codes are all valid
 * @param {string[]} permissionCodes 
 * @returns {{valid: boolean, invalid: string[]}}
 */
export function validatePermissionCodes(permissionCodes) {
  const invalid = permissionCodes.filter(code => !isValidPermission(code));
  return {
    valid: invalid.length === 0,
    invalid
  };
}

/**
 * Get permissions by API endpoint
 * @param {string} method HTTP method
 * @param {string} path API path
 * @returns {PermissionMetadata[]}
 */
export function getPermissionsByEndpoint(method, path) {
  const normalizedEndpoint = `${method.toUpperCase()} ${path}`;
  return Object.values(PERMISSIONS).filter(p => 
    p.apiEndpoints.some(ep => {
      // Exact match or pattern match
      if (ep === normalizedEndpoint) return true;
      if (ep === '*') return true;
      // Handle :id patterns
      const pattern = ep.replace(/:id/g, '\\d+').replace(/\*/g, '.*');
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(normalizedEndpoint);
    })
  );
}

/**
 * Get permissions by UI component
 * @param {string} componentName 
 * @returns {PermissionMetadata[]}
 */
export function getPermissionsByUIComponent(componentName) {
  return Object.values(PERMISSIONS).filter(p => 
    p.uiComponents.includes(componentName)
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION COUNT SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════

export const PERMISSION_SUMMARY = Object.freeze({
  total: PERMISSION_CODES.length,
  byDomain: Object.keys(DOMAINS).reduce((acc, domain) => {
    acc[domain] = getPermissionsByDomain(domain).length;
    return acc;
  }, {}),
  byRiskLevel: {
    critical: Object.values(PERMISSIONS).filter(p => p.riskLevel === 'critical').length,
    high: Object.values(PERMISSIONS).filter(p => p.riskLevel === 'high').length,
    medium: Object.values(PERMISSIONS).filter(p => p.riskLevel === 'medium').length,
    low: Object.values(PERMISSIONS).filter(p => p.riskLevel === 'low').length
  }
});

export default {
  PERMISSIONS,
  PERMISSION_CODES,
  DOMAINS,
  isValidPermission,
  getPermission,
  getPermissionsByDomain,
  getPermissionsByRisk,
  getHighRiskPermissions,
  isHighRiskPermission,
  hasPermission,
  getAuditRequiredPermissions,
  validatePermissionCodes,
  getPermissionsByEndpoint,
  getPermissionsByUIComponent,
  PERMISSION_SUMMARY
};
