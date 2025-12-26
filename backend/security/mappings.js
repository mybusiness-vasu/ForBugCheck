/**
 * PERMISSION MAPPINGS
 * ===================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: 2025-12-26T14:20:22.185Z
 * API Endpoints: 85
 * UI Components: 130
 */

import { PERMISSIONS } from './permissions.js';

// =============================================================================
// API ENDPOINT -> PERMISSION MAPPING
// =============================================================================

export const API_ENDPOINT_PERMISSIONS = {
  'PUT /api/settings': {
    endpoint: 'PUT /api/settings',
    permission: 'admin.system.configure',
    action: 'update_system_settings'
  },
  'GET /api/settings': {
    endpoint: 'GET /api/settings',
    permission: 'admin.system.configure',
    action: 'read_system_settings'
  },
  'POST /api/staff': {
    endpoint: 'POST /api/staff',
    permission: 'user.account.create',
    action: 'create_user'
  },
  'GET /api/staff': {
    endpoint: 'GET /api/staff',
    permission: 'user.account.read',
    action: 'list_users'
  },
  'GET /api/staff/:id': {
    endpoint: 'GET /api/staff/:id',
    permission: 'user.account.read',
    action: 'read_user'
  },
  'GET /api/staff/me': {
    endpoint: 'GET /api/staff/me',
    permission: 'user.account.read_self',
    action: 'read_own_profile'
  },
  'PUT /api/staff/:id': {
    endpoint: 'PUT /api/staff/:id',
    permission: 'user.account.update',
    action: 'update_user'
  },
  'PATCH /api/staff/:id': {
    endpoint: 'PATCH /api/staff/:id',
    permission: 'user.account.update',
    action: 'partial_update_user'
  },
  'POST /api/staff/:id/deactivate': {
    endpoint: 'POST /api/staff/:id/deactivate',
    permission: 'user.account.deactivate',
    action: 'deactivate_user'
  },
  'DELETE /api/staff/:id': {
    endpoint: 'DELETE /api/staff/:id',
    permission: 'user.account.delete',
    action: 'delete_user'
  },
  'POST /api/staff/:id/reset-password': {
    endpoint: 'POST /api/staff/:id/reset-password',
    permission: 'user.password.reset',
    action: 'reset_user_password'
  },
  'POST /api/staff/me/change-password': {
    endpoint: 'POST /api/staff/me/change-password',
    permission: 'user.password.change_self',
    action: 'change_own_password'
  },
  'POST /api/staff/:id/change-password': {
    endpoint: 'POST /api/staff/:id/change-password',
    permission: 'user.password.change_self',
    action: 'change_password',
    condition: 'user.id === params.id'
  },
  'POST /api/staff/:id/force-password-change': {
    endpoint: 'POST /api/staff/:id/force-password-change',
    permission: 'user.password.force_change',
    action: 'force_password_change'
  },
  'POST /api/staff/:id/lock': {
    endpoint: 'POST /api/staff/:id/lock',
    permission: 'user.auth.lock',
    action: 'lock_user_account'
  },
  'POST /api/staff/:id/unlock': {
    endpoint: 'POST /api/staff/:id/unlock',
    permission: 'user.auth.unlock',
    action: 'unlock_user_account'
  },
  'PUT /api/staff/:id/role': {
    endpoint: 'PUT /api/staff/:id/role',
    permission: 'user.role.assign',
    action: 'assign_role'
  },
  'POST /api/staff/:id/roles': {
    endpoint: 'POST /api/staff/:id/roles',
    permission: 'user.role.assign',
    action: 'add_role'
  },
  'DELETE /api/staff/:id/roles/:role': {
    endpoint: 'DELETE /api/staff/:id/roles/:role',
    permission: 'user.role.revoke',
    action: 'revoke_role'
  },
  'GET /api/staff/:id/permissions': {
    endpoint: 'GET /api/staff/:id/permissions',
    permission: 'user.permission.view',
    action: 'list_user_permissions'
  },
  'GET /api/roles/:role/permissions': {
    endpoint: 'GET /api/roles/:role/permissions',
    permission: 'user.permission.view',
    action: 'list_role_permissions'
  },
  'POST /api/borrowers': {
    endpoint: 'POST /api/borrowers',
    permission: 'borrower.profile.create',
    action: 'create_borrower'
  },
  'GET /api/borrowers': {
    endpoint: 'GET /api/borrowers',
    permission: 'borrower.profile.read',
    action: 'list_borrowers'
  },
  'GET /api/borrowers/:id': {
    endpoint: 'GET /api/borrowers/:id',
    permission: 'borrower.profile.read',
    action: 'read_borrower'
  },
  'PUT /api/borrowers/:id': {
    endpoint: 'PUT /api/borrowers/:id',
    permission: 'borrower.profile.update',
    action: 'update_borrower'
  },
  'PATCH /api/borrowers/:id': {
    endpoint: 'PATCH /api/borrowers/:id',
    permission: 'borrower.profile.update',
    action: 'partial_update_borrower'
  },
  'DELETE /api/borrowers/:id': {
    endpoint: 'DELETE /api/borrowers/:id',
    permission: 'borrower.profile.delete',
    action: 'delete_borrower'
  },
  'PUT /api/borrowers/:id/status': {
    endpoint: 'PUT /api/borrowers/:id/status',
    permission: 'borrower.status.update',
    action: 'update_borrower_status'
  },
  'POST /api/borrowers/:id/activate': {
    endpoint: 'POST /api/borrowers/:id/activate',
    permission: 'borrower.status.update',
    action: 'activate_borrower'
  },
  'POST /api/borrowers/:id/deactivate': {
    endpoint: 'POST /api/borrowers/:id/deactivate',
    permission: 'borrower.status.update',
    action: 'deactivate_borrower'
  },
  'POST /api/loans': {
    endpoint: 'POST /api/loans',
    permission: 'loan.application.create',
    action: 'create_loan'
  },
  'GET /api/loans': {
    endpoint: 'GET /api/loans',
    permission: 'loan.application.read',
    action: 'list_loans'
  },
  'GET /api/loans/:id': {
    endpoint: 'GET /api/loans/:id',
    permission: 'loan.application.read',
    action: 'read_loan'
  },
  'PUT /api/loans/:id': {
    endpoint: 'PUT /api/loans/:id',
    permission: 'loan.application.update',
    action: 'update_loan'
  },
  'PATCH /api/loans/:id': {
    endpoint: 'PATCH /api/loans/:id',
    permission: 'loan.application.update',
    action: 'partial_update_loan'
  },
  'POST /api/loans/:id/approve': {
    endpoint: 'POST /api/loans/:id/approve',
    permission: 'loan.application.approve',
    action: 'approve_loan'
  },
  'POST /api/loans/:id/reject': {
    endpoint: 'POST /api/loans/:id/reject',
    permission: 'loan.application.reject',
    action: 'reject_loan'
  },
  'POST /api/loans/:id/disburse': {
    endpoint: 'POST /api/loans/:id/disburse',
    permission: 'loan.disbursement.process',
    action: 'disburse_loan'
  },
  'POST /api/loans/:id/foreclosure/initiate': {
    endpoint: 'POST /api/loans/:id/foreclosure/initiate',
    permission: 'loan.foreclosure.initiate',
    action: 'initiate_foreclosure'
  },
  'POST /api/loans/:id/foreclosure/complete': {
    endpoint: 'POST /api/loans/:id/foreclosure/complete',
    permission: 'loan.foreclosure.complete',
    action: 'complete_foreclosure'
  },
  'POST /api/foreclosure': {
    endpoint: 'POST /api/foreclosure',
    permission: 'loan.foreclosure.complete',
    action: 'process_foreclosure'
  },
  'GET /api/loans/:id/schedule': {
    endpoint: 'GET /api/loans/:id/schedule',
    permission: 'loan.schedule.view',
    action: 'read_loan_schedule'
  },
  'GET /api/repayment-schedule': {
    endpoint: 'GET /api/repayment-schedule',
    permission: 'loan.schedule.view',
    action: 'list_schedules'
  },
  'GET /api/repayment-schedule/:id': {
    endpoint: 'GET /api/repayment-schedule/:id',
    permission: 'loan.schedule.view',
    action: 'read_schedule'
  },
  'POST /api/loans/:id/schedule/generate': {
    endpoint: 'POST /api/loans/:id/schedule/generate',
    permission: 'loan.schedule.generate',
    action: 'generate_schedule'
  },
  'POST /api/repayment-schedule/generate': {
    endpoint: 'POST /api/repayment-schedule/generate',
    permission: 'loan.schedule.generate',
    action: 'create_schedule'
  },
  'POST /api/collections': {
    endpoint: 'POST /api/collections',
    permission: 'collection.payment.create',
    action: 'create_collection'
  },
  'GET /api/collections': {
    endpoint: 'GET /api/collections',
    permission: 'collection.payment.read',
    action: 'list_collections'
  },
  'GET /api/collections/:id': {
    endpoint: 'GET /api/collections/:id',
    permission: 'collection.payment.read',
    action: 'read_collection'
  },
  'PUT /api/collections/:id': {
    endpoint: 'PUT /api/collections/:id',
    permission: 'collection.payment.update',
    action: 'update_collection'
  },
  'PATCH /api/collections/:id': {
    endpoint: 'PATCH /api/collections/:id',
    permission: 'collection.payment.update',
    action: 'partial_update_collection'
  },
  'POST /api/collections/:id/void': {
    endpoint: 'POST /api/collections/:id/void',
    permission: 'collection.payment.void',
    action: 'void_collection'
  },
  'DELETE /api/collections/:id': {
    endpoint: 'DELETE /api/collections/:id',
    permission: 'collection.payment.void',
    action: 'delete_collection'
  },
  'PUT /api/collections/:id/realization': {
    endpoint: 'PUT /api/collections/:id/realization',
    permission: 'collection.realization.update',
    action: 'update_realization'
  },
  'POST /api/collections/:id/realize': {
    endpoint: 'POST /api/collections/:id/realize',
    permission: 'collection.realization.update',
    action: 'realize_payment'
  },
  'POST /api/loan-types': {
    endpoint: 'POST /api/loan-types',
    permission: 'config.loantype.create',
    action: 'create_loan_type'
  },
  'GET /api/loan-types': {
    endpoint: 'GET /api/loan-types',
    permission: 'config.loantype.read',
    action: 'list_loan_types'
  },
  'GET /api/loan-types/:id': {
    endpoint: 'GET /api/loan-types/:id',
    permission: 'config.loantype.read',
    action: 'read_loan_type'
  },
  'PUT /api/loan-types/:id': {
    endpoint: 'PUT /api/loan-types/:id',
    permission: 'config.loantype.update',
    action: 'update_loan_type'
  },
  'PATCH /api/loan-types/:id': {
    endpoint: 'PATCH /api/loan-types/:id',
    permission: 'config.loantype.update',
    action: 'partial_update_loan_type'
  },
  'DELETE /api/loan-types/:id': {
    endpoint: 'DELETE /api/loan-types/:id',
    permission: 'config.loantype.delete',
    action: 'delete_loan_type'
  },
  'POST /api/repayment-methods': {
    endpoint: 'POST /api/repayment-methods',
    permission: 'config.repaymentmethod.create',
    action: 'create_repayment_method'
  },
  'GET /api/repayment-methods': {
    endpoint: 'GET /api/repayment-methods',
    permission: 'config.repaymentmethod.read',
    action: 'list_repayment_methods'
  },
  'GET /api/repayment-methods/:id': {
    endpoint: 'GET /api/repayment-methods/:id',
    permission: 'config.repaymentmethod.read',
    action: 'read_repayment_method'
  },
  'PUT /api/repayment-methods/:id': {
    endpoint: 'PUT /api/repayment-methods/:id',
    permission: 'config.repaymentmethod.update',
    action: 'update_repayment_method'
  },
  'PATCH /api/repayment-methods/:id': {
    endpoint: 'PATCH /api/repayment-methods/:id',
    permission: 'config.repaymentmethod.update',
    action: 'partial_update_repayment_method'
  },
  'DELETE /api/repayment-methods/:id': {
    endpoint: 'DELETE /api/repayment-methods/:id',
    permission: 'config.repaymentmethod.delete',
    action: 'delete_repayment_method'
  },
  'GET /api/dashboard': {
    endpoint: 'GET /api/dashboard',
    permission: 'report.dashboard.view',
    action: 'read_dashboard'
  },
  'GET /api/dashboard/stats': {
    endpoint: 'GET /api/dashboard/stats',
    permission: 'report.dashboard.view',
    action: 'read_dashboard_stats'
  },
  'GET /api/reports/borrowers': {
    endpoint: 'GET /api/reports/borrowers',
    permission: 'report.borrower.view',
    action: 'read_borrower_reports'
  },
  'GET /api/reports/loans': {
    endpoint: 'GET /api/reports/loans',
    permission: 'report.loan.view',
    action: 'read_loan_reports'
  },
  'GET /api/reports/collections': {
    endpoint: 'GET /api/reports/collections',
    permission: 'report.collection.view',
    action: 'read_collection_reports'
  },
  'POST /api/reports/custom': {
    endpoint: 'POST /api/reports/custom',
    permission: 'report.custom.create',
    action: 'create_custom_report'
  },
  'GET /api/reports/custom': {
    endpoint: 'GET /api/reports/custom',
    permission: 'report.custom.create',
    action: 'list_custom_reports'
  },
  'GET /api/reports/export/csv': {
    endpoint: 'GET /api/reports/export/csv',
    permission: 'report.export.csv',
    action: 'export_csv'
  },
  'POST /api/reports/export/csv': {
    endpoint: 'POST /api/reports/export/csv',
    permission: 'report.export.csv',
    action: 'generate_csv_export'
  },
  'GET /api/reports/export/pdf': {
    endpoint: 'GET /api/reports/export/pdf',
    permission: 'report.export.pdf',
    action: 'export_pdf'
  },
  'POST /api/reports/export/pdf': {
    endpoint: 'POST /api/reports/export/pdf',
    permission: 'report.export.pdf',
    action: 'generate_pdf_export'
  },
  'GET /api/audit/logs': {
    endpoint: 'GET /api/audit/logs',
    permission: 'audit.log.view',
    action: 'list_audit_logs'
  },
  'GET /api/audit/logs/:id': {
    endpoint: 'GET /api/audit/logs/:id',
    permission: 'audit.log.view',
    action: 'read_audit_log'
  },
  'GET /api/audit/logs/export': {
    endpoint: 'GET /api/audit/logs/export',
    permission: 'audit.log.export',
    action: 'export_audit_logs'
  },
  'POST /api/audit/logs/export': {
    endpoint: 'POST /api/audit/logs/export',
    permission: 'audit.log.export',
    action: 'generate_audit_export'
  },
  'GET /api/audit/stats': {
    endpoint: 'GET /api/audit/stats',
    permission: 'audit.stats.view',
    action: 'read_audit_stats'
  },
  'GET /api/audit/activity': {
    endpoint: 'GET /api/audit/activity',
    permission: 'audit.activity.view',
    action: 'read_recent_activity'
  },
  'GET /api/activity': {
    endpoint: 'GET /api/activity',
    permission: 'audit.activity.view',
    action: 'list_activity'
  },
};

// =============================================================================
// UI COMPONENT -> PERMISSION MAPPING
// =============================================================================

export const UI_COMPONENT_PERMISSIONS = {
  '/settings': {
    element: '/settings',
    type: 'route',
    permission: 'admin.system.configure',
    visibility: true
  },
  'SystemSettingsForm': {
    element: 'SystemSettingsForm',
    type: 'component',
    permission: 'admin.system.configure',
    visibility: true
  },
  '/staff/new': {
    element: '/staff/new',
    type: 'route',
    permission: 'user.account.create',
    visibility: true
  },
  'NewStaffButton': {
    element: 'NewStaffButton',
    type: 'component',
    permission: 'user.account.create',
    visibility: true
  },
  'StaffCreateForm': {
    element: 'StaffCreateForm',
    type: 'component',
    permission: 'user.account.create',
    visibility: true
  },
  '/staff': {
    element: '/staff',
    type: 'route',
    permission: 'user.account.read',
    visibility: true
  },
  'StaffTable': {
    element: 'StaffTable',
    type: 'component',
    permission: 'user.account.read',
    visibility: true
  },
  'StaffNavLink': {
    element: 'StaffNavLink',
    type: 'component',
    permission: 'user.account.read',
    visibility: true
  },
  '/profile': {
    element: '/profile',
    type: 'route',
    permission: 'user.account.read_self',
    visibility: true
  },
  'ProfileCard': {
    element: 'ProfileCard',
    type: 'component',
    permission: 'user.account.read_self',
    visibility: true
  },
  'EditStaffButton': {
    element: 'EditStaffButton',
    type: 'component',
    permission: 'user.account.update',
    visibility: true
  },
  'StaffEditForm': {
    element: 'StaffEditForm',
    type: 'component',
    permission: 'user.account.update',
    visibility: true
  },
  'EditOwnProfileButton': {
    element: 'EditOwnProfileButton',
    type: 'component',
    permission: 'user.account.update_self',
    visibility: true
  },
  'ProfileEditForm': {
    element: 'ProfileEditForm',
    type: 'component',
    permission: 'user.account.update_self',
    visibility: true
  },
  'DeactivateUserButton': {
    element: 'DeactivateUserButton',
    type: 'component',
    permission: 'user.account.deactivate',
    visibility: true
  },
  'DeleteStaffButton': {
    element: 'DeleteStaffButton',
    type: 'component',
    permission: 'user.account.delete',
    visibility: true
  },
  'DeleteConfirmDialog': {
    element: 'DeleteConfirmDialog',
    type: 'component',
    permission: 'user.account.delete',
    visibility: true
  },
  'ResetPasswordButton': {
    element: 'ResetPasswordButton',
    type: 'component',
    permission: 'user.password.reset',
    visibility: true
  },
  'ChangePasswordButton': {
    element: 'ChangePasswordButton',
    type: 'component',
    permission: 'user.password.change_self',
    visibility: true
  },
  'ChangePasswordForm': {
    element: 'ChangePasswordForm',
    type: 'component',
    permission: 'user.password.change_self',
    visibility: true
  },
  'ForcePasswordChangeButton': {
    element: 'ForcePasswordChangeButton',
    type: 'component',
    permission: 'user.password.force_change',
    visibility: true
  },
  'LockAccountButton': {
    element: 'LockAccountButton',
    type: 'component',
    permission: 'user.auth.lock',
    visibility: true
  },
  'UnlockAccountButton': {
    element: 'UnlockAccountButton',
    type: 'component',
    permission: 'user.auth.unlock',
    visibility: true
  },
  'RoleAssignDropdown': {
    element: 'RoleAssignDropdown',
    type: 'component',
    permission: 'user.role.assign',
    visibility: true
  },
  'ChangeRoleButton': {
    element: 'ChangeRoleButton',
    type: 'component',
    permission: 'user.role.assign',
    visibility: true
  },
  'RevokeRoleButton': {
    element: 'RevokeRoleButton',
    type: 'component',
    permission: 'user.role.revoke',
    visibility: true
  },
  'PermissionsViewer': {
    element: 'PermissionsViewer',
    type: 'component',
    permission: 'user.permission.view',
    visibility: true
  },
  '/borrowers/new': {
    element: '/borrowers/new',
    type: 'route',
    permission: 'borrower.profile.create',
    visibility: true
  },
  'NewBorrowerButton': {
    element: 'NewBorrowerButton',
    type: 'component',
    permission: 'borrower.profile.create',
    visibility: true
  },
  'BorrowerCreateForm': {
    element: 'BorrowerCreateForm',
    type: 'component',
    permission: 'borrower.profile.create',
    visibility: true
  },
  '/borrowers': {
    element: '/borrowers',
    type: 'route',
    permission: 'borrower.profile.read',
    visibility: true
  },
  '/borrowers/:id': {
    element: '/borrowers/:id',
    type: 'route',
    permission: 'borrower.profile.read',
    visibility: true
  },
  'BorrowersNavLink': {
    element: 'BorrowersNavLink',
    type: 'component',
    permission: 'borrower.profile.read',
    visibility: true
  },
  'BorrowerTable': {
    element: 'BorrowerTable',
    type: 'component',
    permission: 'borrower.profile.read',
    visibility: true
  },
  'BorrowerCard': {
    element: 'BorrowerCard',
    type: 'component',
    permission: 'borrower.profile.read',
    visibility: true
  },
  '/borrowers/:id/edit': {
    element: '/borrowers/:id/edit',
    type: 'route',
    permission: 'borrower.profile.update',
    visibility: true
  },
  'EditBorrowerButton': {
    element: 'EditBorrowerButton',
    type: 'component',
    permission: 'borrower.profile.update',
    visibility: true
  },
  'BorrowerEditForm': {
    element: 'BorrowerEditForm',
    type: 'component',
    permission: 'borrower.profile.update',
    visibility: true
  },
  'DeleteBorrowerButton': {
    element: 'DeleteBorrowerButton',
    type: 'component',
    permission: 'borrower.profile.delete',
    visibility: true
  },
  'BorrowerStatusDropdown': {
    element: 'BorrowerStatusDropdown',
    type: 'component',
    permission: 'borrower.status.update',
    visibility: true
  },
  'ActivateBorrowerButton': {
    element: 'ActivateBorrowerButton',
    type: 'component',
    permission: 'borrower.status.update',
    visibility: true
  },
  'DeactivateBorrowerButton': {
    element: 'DeactivateBorrowerButton',
    type: 'component',
    permission: 'borrower.status.update',
    visibility: true
  },
  '/loans/new': {
    element: '/loans/new',
    type: 'route',
    permission: 'loan.application.create',
    visibility: true
  },
  'NewLoanButton': {
    element: 'NewLoanButton',
    type: 'component',
    permission: 'loan.application.create',
    visibility: true
  },
  'LoanCreateForm': {
    element: 'LoanCreateForm',
    type: 'component',
    permission: 'loan.application.create',
    visibility: true
  },
  '/loans': {
    element: '/loans',
    type: 'route',
    permission: 'loan.application.read',
    visibility: true
  },
  '/loans/:id': {
    element: '/loans/:id',
    type: 'route',
    permission: 'loan.application.read',
    visibility: true
  },
  'LoansNavLink': {
    element: 'LoansNavLink',
    type: 'component',
    permission: 'loan.application.read',
    visibility: true
  },
  'LoanTable': {
    element: 'LoanTable',
    type: 'component',
    permission: 'loan.application.read',
    visibility: true
  },
  'LoanCard': {
    element: 'LoanCard',
    type: 'component',
    permission: 'loan.application.read',
    visibility: true
  },
  '/loans/:id/edit': {
    element: '/loans/:id/edit',
    type: 'route',
    permission: 'loan.application.update',
    visibility: true
  },
  'EditLoanButton': {
    element: 'EditLoanButton',
    type: 'component',
    permission: 'loan.application.update',
    visibility: true
  },
  'LoanEditForm': {
    element: 'LoanEditForm',
    type: 'component',
    permission: 'loan.application.update',
    visibility: true
  },
  'ApproveLoanButton': {
    element: 'ApproveLoanButton',
    type: 'component',
    permission: 'loan.application.approve',
    visibility: true
  },
  'ApprovalDialog': {
    element: 'ApprovalDialog',
    type: 'component',
    permission: 'loan.application.approve',
    visibility: true
  },
  'RejectLoanButton': {
    element: 'RejectLoanButton',
    type: 'component',
    permission: 'loan.application.reject',
    visibility: true
  },
  'RejectionDialog': {
    element: 'RejectionDialog',
    type: 'component',
    permission: 'loan.application.reject',
    visibility: true
  },
  'DisburseLoanButton': {
    element: 'DisburseLoanButton',
    type: 'component',
    permission: 'loan.disbursement.process',
    visibility: true
  },
  'DisbursementForm': {
    element: 'DisbursementForm',
    type: 'component',
    permission: 'loan.disbursement.process',
    visibility: true
  },
  'InitiateForeclosureButton': {
    element: 'InitiateForeclosureButton',
    type: 'component',
    permission: 'loan.foreclosure.initiate',
    visibility: true
  },
  '/foreclosure': {
    element: '/foreclosure',
    type: 'route',
    permission: 'loan.foreclosure.complete',
    visibility: true
  },
  'CompleteForeclosureButton': {
    element: 'CompleteForeclosureButton',
    type: 'component',
    permission: 'loan.foreclosure.complete',
    visibility: true
  },
  'ForeclosureForm': {
    element: 'ForeclosureForm',
    type: 'component',
    permission: 'loan.foreclosure.complete',
    visibility: true
  },
  '/repayment-schedule': {
    element: '/repayment-schedule',
    type: 'route',
    permission: 'loan.schedule.view',
    visibility: true
  },
  'RepaymentScheduleTable': {
    element: 'RepaymentScheduleTable',
    type: 'component',
    permission: 'loan.schedule.view',
    visibility: true
  },
  'ScheduleViewer': {
    element: 'ScheduleViewer',
    type: 'component',
    permission: 'loan.schedule.view',
    visibility: true
  },
  'GenerateScheduleButton': {
    element: 'GenerateScheduleButton',
    type: 'component',
    permission: 'loan.schedule.generate',
    visibility: true
  },
  '/collections/new': {
    element: '/collections/new',
    type: 'route',
    permission: 'collection.payment.create',
    visibility: true
  },
  'NewCollectionButton': {
    element: 'NewCollectionButton',
    type: 'component',
    permission: 'collection.payment.create',
    visibility: true
  },
  'CollectionCreateForm': {
    element: 'CollectionCreateForm',
    type: 'component',
    permission: 'collection.payment.create',
    visibility: true
  },
  '/collections': {
    element: '/collections',
    type: 'route',
    permission: 'collection.payment.read',
    visibility: true
  },
  '/collections/:id': {
    element: '/collections/:id',
    type: 'route',
    permission: 'collection.payment.read',
    visibility: true
  },
  'CollectionsNavLink': {
    element: 'CollectionsNavLink',
    type: 'component',
    permission: 'collection.payment.read',
    visibility: true
  },
  'CollectionTable': {
    element: 'CollectionTable',
    type: 'component',
    permission: 'collection.payment.read',
    visibility: true
  },
  'PaymentHistory': {
    element: 'PaymentHistory',
    type: 'component',
    permission: 'collection.payment.read',
    visibility: true
  },
  'EditCollectionButton': {
    element: 'EditCollectionButton',
    type: 'component',
    permission: 'collection.payment.update',
    visibility: true
  },
  'CollectionEditForm': {
    element: 'CollectionEditForm',
    type: 'component',
    permission: 'collection.payment.update',
    visibility: true
  },
  'VoidPaymentButton': {
    element: 'VoidPaymentButton',
    type: 'component',
    permission: 'collection.payment.void',
    visibility: true
  },
  'VoidConfirmDialog': {
    element: 'VoidConfirmDialog',
    type: 'component',
    permission: 'collection.payment.void',
    visibility: true
  },
  'RealizationStatusDropdown': {
    element: 'RealizationStatusDropdown',
    type: 'component',
    permission: 'collection.realization.update',
    visibility: true
  },
  'UpdateRealizationButton': {
    element: 'UpdateRealizationButton',
    type: 'component',
    permission: 'collection.realization.update',
    visibility: true
  },
  '/loan-types/new': {
    element: '/loan-types/new',
    type: 'route',
    permission: 'config.loantype.create',
    visibility: true
  },
  'NewLoanTypeButton': {
    element: 'NewLoanTypeButton',
    type: 'component',
    permission: 'config.loantype.create',
    visibility: true
  },
  'LoanTypeCreateForm': {
    element: 'LoanTypeCreateForm',
    type: 'component',
    permission: 'config.loantype.create',
    visibility: true
  },
  '/loan-types': {
    element: '/loan-types',
    type: 'route',
    permission: 'config.loantype.read',
    visibility: true
  },
  'LoanTypesNavLink': {
    element: 'LoanTypesNavLink',
    type: 'component',
    permission: 'config.loantype.read',
    visibility: true
  },
  'LoanTypeTable': {
    element: 'LoanTypeTable',
    type: 'component',
    permission: 'config.loantype.read',
    visibility: true
  },
  'LoanTypeSelector': {
    element: 'LoanTypeSelector',
    type: 'component',
    permission: 'config.loantype.read',
    visibility: true
  },
  'EditLoanTypeButton': {
    element: 'EditLoanTypeButton',
    type: 'component',
    permission: 'config.loantype.update',
    visibility: true
  },
  'LoanTypeEditForm': {
    element: 'LoanTypeEditForm',
    type: 'component',
    permission: 'config.loantype.update',
    visibility: true
  },
  'DeleteLoanTypeButton': {
    element: 'DeleteLoanTypeButton',
    type: 'component',
    permission: 'config.loantype.delete',
    visibility: true
  },
  '/repayment-methods/new': {
    element: '/repayment-methods/new',
    type: 'route',
    permission: 'config.repaymentmethod.create',
    visibility: true
  },
  'NewRepaymentMethodButton': {
    element: 'NewRepaymentMethodButton',
    type: 'component',
    permission: 'config.repaymentmethod.create',
    visibility: true
  },
  'RepaymentMethodCreateForm': {
    element: 'RepaymentMethodCreateForm',
    type: 'component',
    permission: 'config.repaymentmethod.create',
    visibility: true
  },
  '/repayment-methods': {
    element: '/repayment-methods',
    type: 'route',
    permission: 'config.repaymentmethod.read',
    visibility: true
  },
  '/repayment-methods/:id': {
    element: '/repayment-methods/:id',
    type: 'route',
    permission: 'config.repaymentmethod.read',
    visibility: true
  },
  'RepaymentMethodsNavLink': {
    element: 'RepaymentMethodsNavLink',
    type: 'component',
    permission: 'config.repaymentmethod.read',
    visibility: true
  },
  'RepaymentMethodTable': {
    element: 'RepaymentMethodTable',
    type: 'component',
    permission: 'config.repaymentmethod.read',
    visibility: true
  },
  'RepaymentMethodSelector': {
    element: 'RepaymentMethodSelector',
    type: 'component',
    permission: 'config.repaymentmethod.read',
    visibility: true
  },
  'EditRepaymentMethodButton': {
    element: 'EditRepaymentMethodButton',
    type: 'component',
    permission: 'config.repaymentmethod.update',
    visibility: true
  },
  'RepaymentMethodEditForm': {
    element: 'RepaymentMethodEditForm',
    type: 'component',
    permission: 'config.repaymentmethod.update',
    visibility: true
  },
  'DeleteRepaymentMethodButton': {
    element: 'DeleteRepaymentMethodButton',
    type: 'component',
    permission: 'config.repaymentmethod.delete',
    visibility: true
  },
  '/': {
    element: '/',
    type: 'route',
    permission: 'report.dashboard.view',
    visibility: true
  },
  '/dashboard': {
    element: '/dashboard',
    type: 'route',
    permission: 'report.dashboard.view',
    visibility: true
  },
  'DashboardNavLink': {
    element: 'DashboardNavLink',
    type: 'component',
    permission: 'report.dashboard.view',
    visibility: true
  },
  'DashboardStats': {
    element: 'DashboardStats',
    type: 'component',
    permission: 'report.dashboard.view',
    visibility: true
  },
  'DashboardCharts': {
    element: 'DashboardCharts',
    type: 'component',
    permission: 'report.dashboard.view',
    visibility: true
  },
  '/reports/borrowers': {
    element: '/reports/borrowers',
    type: 'route',
    permission: 'report.borrower.view',
    visibility: true
  },
  'BorrowerReportsNavLink': {
    element: 'BorrowerReportsNavLink',
    type: 'component',
    permission: 'report.borrower.view',
    visibility: true
  },
  'BorrowerReportViewer': {
    element: 'BorrowerReportViewer',
    type: 'component',
    permission: 'report.borrower.view',
    visibility: true
  },
  '/reports/loans': {
    element: '/reports/loans',
    type: 'route',
    permission: 'report.loan.view',
    visibility: true
  },
  'LoanReportsNavLink': {
    element: 'LoanReportsNavLink',
    type: 'component',
    permission: 'report.loan.view',
    visibility: true
  },
  'LoanReportViewer': {
    element: 'LoanReportViewer',
    type: 'component',
    permission: 'report.loan.view',
    visibility: true
  },
  '/reports/collections': {
    element: '/reports/collections',
    type: 'route',
    permission: 'report.collection.view',
    visibility: true
  },
  'CollectionReportsNavLink': {
    element: 'CollectionReportsNavLink',
    type: 'component',
    permission: 'report.collection.view',
    visibility: true
  },
  'CollectionReportViewer': {
    element: 'CollectionReportViewer',
    type: 'component',
    permission: 'report.collection.view',
    visibility: true
  },
  '/reports/custom': {
    element: '/reports/custom',
    type: 'route',
    permission: 'report.custom.create',
    visibility: true
  },
  'CustomReportBuilder': {
    element: 'CustomReportBuilder',
    type: 'component',
    permission: 'report.custom.create',
    visibility: true
  },
  'CreateReportButton': {
    element: 'CreateReportButton',
    type: 'component',
    permission: 'report.custom.create',
    visibility: true
  },
  'ExportCSVButton': {
    element: 'ExportCSVButton',
    type: 'component',
    permission: 'report.export.csv',
    visibility: true
  },
  'ExportPDFButton': {
    element: 'ExportPDFButton',
    type: 'component',
    permission: 'report.export.pdf',
    visibility: true
  },
  '/audit': {
    element: '/audit',
    type: 'route',
    permission: 'audit.log.view',
    visibility: true
  },
  'AuditNavLink': {
    element: 'AuditNavLink',
    type: 'component',
    permission: 'audit.log.view',
    visibility: true
  },
  'AuditLogTable': {
    element: 'AuditLogTable',
    type: 'component',
    permission: 'audit.log.view',
    visibility: true
  },
  'AuditLogViewer': {
    element: 'AuditLogViewer',
    type: 'component',
    permission: 'audit.log.view',
    visibility: true
  },
  'ExportAuditButton': {
    element: 'ExportAuditButton',
    type: 'component',
    permission: 'audit.log.export',
    visibility: true
  },
  'AuditStatsCard': {
    element: 'AuditStatsCard',
    type: 'component',
    permission: 'audit.stats.view',
    visibility: true
  },
  'AuditDashboard': {
    element: 'AuditDashboard',
    type: 'component',
    permission: 'audit.stats.view',
    visibility: true
  },
  'ActivityFeed': {
    element: 'ActivityFeed',
    type: 'component',
    permission: 'audit.activity.view',
    visibility: true
  },
  'RecentActivityWidget': {
    element: 'RecentActivityWidget',
    type: 'component',
    permission: 'audit.activity.view',
    visibility: true
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get required permission for an API endpoint
 */
export function getEndpointPermission(method, path) {
  const key = `${method.toUpperCase()} ${path}`;
  return API_ENDPOINT_PERMISSIONS[key]?.permission || null;
}

/**
 * Get required permission for a UI component
 */
export function getComponentPermission(componentName) {
  return UI_COMPONENT_PERMISSIONS[componentName]?.permission || null;
}

/**
 * Get required permission for a route
 */
export function getRoutePermission(routePath) {
  return UI_COMPONENT_PERMISSIONS[routePath]?.permission || null;
}

/**
 * Check if a component should be visible based on permission
 */
export function isComponentVisible(componentName, userPermissions) {
  const mapping = UI_COMPONENT_PERMISSIONS[componentName];
  if (!mapping) return true; // Not mapped = visible
  return userPermissions.includes(mapping.permission);
}

/**
 * Get all endpoints
 */
export function getAllEndpoints() {
  return Object.keys(API_ENDPOINT_PERMISSIONS);
}

/**
 * Get all UI components
 */
export function getAllUIComponents() {
  return Object.keys(UI_COMPONENT_PERMISSIONS);
}

export default {
  API_ENDPOINT_PERMISSIONS,
  UI_COMPONENT_PERMISSIONS
};
