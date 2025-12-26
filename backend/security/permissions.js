/**
 * PERMISSIONS REGISTRY
 * ====================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: 2025-12-26T14:04:31.334Z
 * Total Permissions: 55
 * Risk Levels: Critical(5), High(16), Medium(18), Low(16)
 */

// =============================================================================
// PERMISSION DEFINITIONS
// =============================================================================

export const PERMISSIONS = {
  'admin.system.configure': {
    code: 'admin.system.configure',
    description: 'Configure system-wide settings',
    riskLevel: 'critical',
    domain: 'admin',
    resource: 'system',
    action: 'configure',
    backend: [
          {
                "endpoint": "PUT /api/settings",
                "action": "update_system_settings"
          },
          {
                "endpoint": "GET /api/settings",
                "action": "read_system_settings"
          }
    ],
    ui: [
          {
                "route": "/settings",
                "element": "settings_page"
          },
          {
                "component": "SystemSettingsForm",
                "visibility": true
          }
    ]
  },
  'user.account.create': {
    code: 'user.account.create',
    description: 'Create new user accounts',
    riskLevel: 'high',
    domain: 'user',
    resource: 'account',
    action: 'create',
    backend: [
          {
                "endpoint": "POST /api/staff",
                "action": "create_user"
          }
    ],
    ui: [
          {
                "route": "/staff/new",
                "element": "new_staff_page"
          },
          {
                "component": "NewStaffButton",
                "visibility": true
          },
          {
                "component": "StaffCreateForm",
                "visibility": true
          }
    ]
  },
  'user.account.read': {
    code: 'user.account.read',
    description: 'View all user accounts',
    riskLevel: 'low',
    domain: 'user',
    resource: 'account',
    action: 'read',
    backend: [
          {
                "endpoint": "GET /api/staff",
                "action": "list_users"
          },
          {
                "endpoint": "GET /api/staff/:id",
                "action": "read_user"
          }
    ],
    ui: [
          {
                "route": "/staff",
                "element": "staff_list_page"
          },
          {
                "component": "StaffTable",
                "visibility": true
          },
          {
                "component": "StaffNavLink",
                "visibility": true
          }
    ]
  },
  'user.account.read_self': {
    code: 'user.account.read_self',
    description: 'View own user profile',
    riskLevel: 'low',
    domain: 'user',
    resource: 'account',
    action: 'read_self',
    backend: [
          {
                "endpoint": "GET /api/staff/me",
                "action": "read_own_profile"
          },
          {
                "endpoint": "GET /api/staff/:id",
                "action": "read_user",
                "condition": "user.id === params.id"
          }
    ],
    ui: [
          {
                "route": "/profile",
                "element": "profile_page"
          },
          {
                "component": "ProfileCard",
                "visibility": true
          }
    ]
  },
  'user.account.update': {
    code: 'user.account.update',
    description: 'Update any user account',
    riskLevel: 'high',
    domain: 'user',
    resource: 'account',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/staff/:id",
                "action": "update_user"
          },
          {
                "endpoint": "PATCH /api/staff/:id",
                "action": "partial_update_user"
          }
    ],
    ui: [
          {
                "component": "EditStaffButton",
                "visibility": true
          },
          {
                "component": "StaffEditForm",
                "visibility": true
          }
    ]
  },
  'user.account.update_self': {
    code: 'user.account.update_self',
    description: 'Update own user profile',
    riskLevel: 'low',
    domain: 'user',
    resource: 'account',
    action: 'update_self',
    backend: [
          {
                "endpoint": "PUT /api/staff/:id",
                "action": "update_user",
                "condition": "user.id === params.id"
          },
          {
                "endpoint": "PATCH /api/staff/:id",
                "action": "partial_update_user",
                "condition": "user.id === params.id"
          }
    ],
    ui: [
          {
                "component": "EditOwnProfileButton",
                "visibility": true
          },
          {
                "component": "ProfileEditForm",
                "visibility": true
          }
    ]
  },
  'user.account.deactivate': {
    code: 'user.account.deactivate',
    description: 'Deactivate user accounts',
    riskLevel: 'high',
    domain: 'user',
    resource: 'account',
    action: 'deactivate',
    backend: [
          {
                "endpoint": "POST /api/staff/:id/deactivate",
                "action": "deactivate_user"
          },
          {
                "endpoint": "PATCH /api/staff/:id",
                "action": "set_user_inactive"
          }
    ],
    ui: [
          {
                "component": "DeactivateUserButton",
                "visibility": true
          }
    ]
  },
  'user.account.delete': {
    code: 'user.account.delete',
    description: 'Permanently delete user accounts',
    riskLevel: 'critical',
    domain: 'user',
    resource: 'account',
    action: 'delete',
    backend: [
          {
                "endpoint": "DELETE /api/staff/:id",
                "action": "delete_user"
          }
    ],
    ui: [
          {
                "component": "DeleteStaffButton",
                "visibility": true
          },
          {
                "component": "DeleteConfirmDialog",
                "visibility": true
          }
    ]
  },
  'user.password.reset': {
    code: 'user.password.reset',
    description: 'Reset any user\'s password',
    riskLevel: 'high',
    domain: 'user',
    resource: 'password',
    action: 'reset',
    backend: [
          {
                "endpoint": "POST /api/staff/:id/reset-password",
                "action": "reset_user_password"
          }
    ],
    ui: [
          {
                "component": "ResetPasswordButton",
                "visibility": true
          }
    ]
  },
  'user.password.change_self': {
    code: 'user.password.change_self',
    description: 'Change own password',
    riskLevel: 'medium',
    domain: 'user',
    resource: 'password',
    action: 'change_self',
    backend: [
          {
                "endpoint": "POST /api/staff/me/change-password",
                "action": "change_own_password"
          },
          {
                "endpoint": "POST /api/staff/:id/change-password",
                "action": "change_password",
                "condition": "user.id === params.id"
          }
    ],
    ui: [
          {
                "component": "ChangePasswordButton",
                "visibility": true
          },
          {
                "component": "ChangePasswordForm",
                "visibility": true
          }
    ]
  },
  'user.password.force_change': {
    code: 'user.password.force_change',
    description: 'Force user to change password on next login',
    riskLevel: 'medium',
    domain: 'user',
    resource: 'password',
    action: 'force_change',
    backend: [
          {
                "endpoint": "POST /api/staff/:id/force-password-change",
                "action": "force_password_change"
          }
    ],
    ui: [
          {
                "component": "ForcePasswordChangeButton",
                "visibility": true
          }
    ]
  },
  'user.auth.lock': {
    code: 'user.auth.lock',
    description: 'Lock user accounts',
    riskLevel: 'high',
    domain: 'user',
    resource: 'auth',
    action: 'lock',
    backend: [
          {
                "endpoint": "POST /api/staff/:id/lock",
                "action": "lock_user_account"
          }
    ],
    ui: [
          {
                "component": "LockAccountButton",
                "visibility": true
          }
    ]
  },
  'user.auth.unlock': {
    code: 'user.auth.unlock',
    description: 'Unlock user accounts',
    riskLevel: 'high',
    domain: 'user',
    resource: 'auth',
    action: 'unlock',
    backend: [
          {
                "endpoint": "POST /api/staff/:id/unlock",
                "action": "unlock_user_account"
          }
    ],
    ui: [
          {
                "component": "UnlockAccountButton",
                "visibility": true
          }
    ]
  },
  'user.role.assign': {
    code: 'user.role.assign',
    description: 'Assign roles to users',
    riskLevel: 'critical',
    domain: 'user',
    resource: 'role',
    action: 'assign',
    backend: [
          {
                "endpoint": "PUT /api/staff/:id/role",
                "action": "assign_role"
          },
          {
                "endpoint": "POST /api/staff/:id/roles",
                "action": "add_role"
          }
    ],
    ui: [
          {
                "component": "RoleAssignDropdown",
                "visibility": true
          },
          {
                "component": "ChangeRoleButton",
                "visibility": true
          }
    ]
  },
  'user.role.revoke': {
    code: 'user.role.revoke',
    description: 'Revoke roles from users',
    riskLevel: 'critical',
    domain: 'user',
    resource: 'role',
    action: 'revoke',
    backend: [
          {
                "endpoint": "DELETE /api/staff/:id/roles/:role",
                "action": "revoke_role"
          }
    ],
    ui: [
          {
                "component": "RevokeRoleButton",
                "visibility": true
          }
    ]
  },
  'user.permission.view': {
    code: 'user.permission.view',
    description: 'View permission assignments',
    riskLevel: 'low',
    domain: 'user',
    resource: 'permission',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/staff/:id/permissions",
                "action": "list_user_permissions"
          },
          {
                "endpoint": "GET /api/roles/:role/permissions",
                "action": "list_role_permissions"
          }
    ],
    ui: [
          {
                "component": "PermissionsViewer",
                "visibility": true
          }
    ]
  },
  'borrower.profile.create': {
    code: 'borrower.profile.create',
    description: 'Create new borrower profiles',
    riskLevel: 'medium',
    domain: 'borrower',
    resource: 'profile',
    action: 'create',
    backend: [
          {
                "endpoint": "POST /api/borrowers",
                "action": "create_borrower"
          }
    ],
    ui: [
          {
                "route": "/borrowers/new",
                "element": "new_borrower_page"
          },
          {
                "component": "NewBorrowerButton",
                "visibility": true
          },
          {
                "component": "BorrowerCreateForm",
                "visibility": true
          }
    ]
  },
  'borrower.profile.read': {
    code: 'borrower.profile.read',
    description: 'View borrower profiles',
    riskLevel: 'low',
    domain: 'borrower',
    resource: 'profile',
    action: 'read',
    backend: [
          {
                "endpoint": "GET /api/borrowers",
                "action": "list_borrowers"
          },
          {
                "endpoint": "GET /api/borrowers/:id",
                "action": "read_borrower"
          }
    ],
    ui: [
          {
                "route": "/borrowers",
                "element": "borrowers_list_page"
          },
          {
                "route": "/borrowers/:id",
                "element": "borrower_detail_page"
          },
          {
                "component": "BorrowersNavLink",
                "visibility": true
          },
          {
                "component": "BorrowerTable",
                "visibility": true
          },
          {
                "component": "BorrowerCard",
                "visibility": true
          }
    ]
  },
  'borrower.profile.update': {
    code: 'borrower.profile.update',
    description: 'Update borrower profiles',
    riskLevel: 'medium',
    domain: 'borrower',
    resource: 'profile',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/borrowers/:id",
                "action": "update_borrower"
          },
          {
                "endpoint": "PATCH /api/borrowers/:id",
                "action": "partial_update_borrower"
          }
    ],
    ui: [
          {
                "route": "/borrowers/:id/edit",
                "element": "edit_borrower_page"
          },
          {
                "component": "EditBorrowerButton",
                "visibility": true
          },
          {
                "component": "BorrowerEditForm",
                "visibility": true
          }
    ]
  },
  'borrower.profile.delete': {
    code: 'borrower.profile.delete',
    description: 'Delete borrower profiles',
    riskLevel: 'high',
    domain: 'borrower',
    resource: 'profile',
    action: 'delete',
    backend: [
          {
                "endpoint": "DELETE /api/borrowers/:id",
                "action": "delete_borrower"
          }
    ],
    ui: [
          {
                "component": "DeleteBorrowerButton",
                "visibility": true
          }
    ]
  },
  'borrower.status.update': {
    code: 'borrower.status.update',
    description: 'Change borrower status',
    riskLevel: 'medium',
    domain: 'borrower',
    resource: 'status',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/borrowers/:id/status",
                "action": "update_borrower_status"
          },
          {
                "endpoint": "POST /api/borrowers/:id/activate",
                "action": "activate_borrower"
          },
          {
                "endpoint": "POST /api/borrowers/:id/deactivate",
                "action": "deactivate_borrower"
          }
    ],
    ui: [
          {
                "component": "BorrowerStatusDropdown",
                "visibility": true
          },
          {
                "component": "ActivateBorrowerButton",
                "visibility": true
          },
          {
                "component": "DeactivateBorrowerButton",
                "visibility": true
          }
    ]
  },
  'loan.application.create': {
    code: 'loan.application.create',
    description: 'Create new loan applications',
    riskLevel: 'medium',
    domain: 'loan',
    resource: 'application',
    action: 'create',
    backend: [
          {
                "endpoint": "POST /api/loans",
                "action": "create_loan"
          }
    ],
    ui: [
          {
                "route": "/loans/new",
                "element": "new_loan_page"
          },
          {
                "component": "NewLoanButton",
                "visibility": true
          },
          {
                "component": "LoanCreateForm",
                "visibility": true
          }
    ]
  },
  'loan.application.read': {
    code: 'loan.application.read',
    description: 'View loan applications',
    riskLevel: 'low',
    domain: 'loan',
    resource: 'application',
    action: 'read',
    backend: [
          {
                "endpoint": "GET /api/loans",
                "action": "list_loans"
          },
          {
                "endpoint": "GET /api/loans/:id",
                "action": "read_loan"
          }
    ],
    ui: [
          {
                "route": "/loans",
                "element": "loans_list_page"
          },
          {
                "route": "/loans/:id",
                "element": "loan_detail_page"
          },
          {
                "component": "LoansNavLink",
                "visibility": true
          },
          {
                "component": "LoanTable",
                "visibility": true
          },
          {
                "component": "LoanCard",
                "visibility": true
          }
    ]
  },
  'loan.application.update': {
    code: 'loan.application.update',
    description: 'Update loan applications',
    riskLevel: 'medium',
    domain: 'loan',
    resource: 'application',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/loans/:id",
                "action": "update_loan"
          },
          {
                "endpoint": "PATCH /api/loans/:id",
                "action": "partial_update_loan"
          }
    ],
    ui: [
          {
                "route": "/loans/:id/edit",
                "element": "edit_loan_page"
          },
          {
                "component": "EditLoanButton",
                "visibility": true
          },
          {
                "component": "LoanEditForm",
                "visibility": true
          }
    ]
  },
  'loan.application.approve': {
    code: 'loan.application.approve',
    description: 'Approve loan applications',
    riskLevel: 'high',
    domain: 'loan',
    resource: 'application',
    action: 'approve',
    backend: [
          {
                "endpoint": "POST /api/loans/:id/approve",
                "action": "approve_loan"
          }
    ],
    ui: [
          {
                "component": "ApproveLoanButton",
                "visibility": true
          },
          {
                "component": "ApprovalDialog",
                "visibility": true
          }
    ]
  },
  'loan.application.reject': {
    code: 'loan.application.reject',
    description: 'Reject loan applications',
    riskLevel: 'medium',
    domain: 'loan',
    resource: 'application',
    action: 'reject',
    backend: [
          {
                "endpoint": "POST /api/loans/:id/reject",
                "action": "reject_loan"
          }
    ],
    ui: [
          {
                "component": "RejectLoanButton",
                "visibility": true
          },
          {
                "component": "RejectionDialog",
                "visibility": true
          }
    ]
  },
  'loan.disbursement.process': {
    code: 'loan.disbursement.process',
    description: 'Process loan disbursements',
    riskLevel: 'high',
    domain: 'loan',
    resource: 'disbursement',
    action: 'process',
    backend: [
          {
                "endpoint": "POST /api/loans/:id/disburse",
                "action": "disburse_loan"
          }
    ],
    ui: [
          {
                "component": "DisburseLoanButton",
                "visibility": true
          },
          {
                "component": "DisbursementForm",
                "visibility": true
          }
    ]
  },
  'loan.foreclosure.initiate': {
    code: 'loan.foreclosure.initiate',
    description: 'Initiate loan foreclosure',
    riskLevel: 'medium',
    domain: 'loan',
    resource: 'foreclosure',
    action: 'initiate',
    backend: [
          {
                "endpoint": "POST /api/loans/:id/foreclosure/initiate",
                "action": "initiate_foreclosure"
          }
    ],
    ui: [
          {
                "component": "InitiateForeclosureButton",
                "visibility": true
          }
    ]
  },
  'loan.foreclosure.complete': {
    code: 'loan.foreclosure.complete',
    description: 'Complete loan foreclosure',
    riskLevel: 'high',
    domain: 'loan',
    resource: 'foreclosure',
    action: 'complete',
    backend: [
          {
                "endpoint": "POST /api/loans/:id/foreclosure/complete",
                "action": "complete_foreclosure"
          },
          {
                "endpoint": "POST /api/foreclosure",
                "action": "process_foreclosure"
          }
    ],
    ui: [
          {
                "route": "/foreclosure",
                "element": "foreclosure_page"
          },
          {
                "component": "CompleteForeclosureButton",
                "visibility": true
          },
          {
                "component": "ForeclosureForm",
                "visibility": true
          }
    ]
  },
  'loan.schedule.view': {
    code: 'loan.schedule.view',
    description: 'View repayment schedules',
    riskLevel: 'low',
    domain: 'loan',
    resource: 'schedule',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/loans/:id/schedule",
                "action": "read_loan_schedule"
          },
          {
                "endpoint": "GET /api/repayment-schedule",
                "action": "list_schedules"
          },
          {
                "endpoint": "GET /api/repayment-schedule/:id",
                "action": "read_schedule"
          }
    ],
    ui: [
          {
                "route": "/repayment-schedule",
                "element": "repayment_schedule_page"
          },
          {
                "component": "RepaymentScheduleTable",
                "visibility": true
          },
          {
                "component": "ScheduleViewer",
                "visibility": true
          }
    ]
  },
  'loan.schedule.generate': {
    code: 'loan.schedule.generate',
    description: 'Generate repayment schedules',
    riskLevel: 'medium',
    domain: 'loan',
    resource: 'schedule',
    action: 'generate',
    backend: [
          {
                "endpoint": "POST /api/loans/:id/schedule/generate",
                "action": "generate_schedule"
          },
          {
                "endpoint": "POST /api/repayment-schedule/generate",
                "action": "create_schedule"
          }
    ],
    ui: [
          {
                "component": "GenerateScheduleButton",
                "visibility": true
          }
    ]
  },
  'collection.payment.create': {
    code: 'collection.payment.create',
    description: 'Record new payments',
    riskLevel: 'medium',
    domain: 'collection',
    resource: 'payment',
    action: 'create',
    backend: [
          {
                "endpoint": "POST /api/collections",
                "action": "create_collection"
          }
    ],
    ui: [
          {
                "route": "/collections/new",
                "element": "new_collection_page"
          },
          {
                "component": "NewCollectionButton",
                "visibility": true
          },
          {
                "component": "CollectionCreateForm",
                "visibility": true
          }
    ]
  },
  'collection.payment.read': {
    code: 'collection.payment.read',
    description: 'View payment records',
    riskLevel: 'low',
    domain: 'collection',
    resource: 'payment',
    action: 'read',
    backend: [
          {
                "endpoint": "GET /api/collections",
                "action": "list_collections"
          },
          {
                "endpoint": "GET /api/collections/:id",
                "action": "read_collection"
          }
    ],
    ui: [
          {
                "route": "/collections",
                "element": "collections_list_page"
          },
          {
                "route": "/collections/:id",
                "element": "collection_detail_page"
          },
          {
                "component": "CollectionsNavLink",
                "visibility": true
          },
          {
                "component": "CollectionTable",
                "visibility": true
          },
          {
                "component": "PaymentHistory",
                "visibility": true
          }
    ]
  },
  'collection.payment.update': {
    code: 'collection.payment.update',
    description: 'Update payment records',
    riskLevel: 'high',
    domain: 'collection',
    resource: 'payment',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/collections/:id",
                "action": "update_collection"
          },
          {
                "endpoint": "PATCH /api/collections/:id",
                "action": "partial_update_collection"
          }
    ],
    ui: [
          {
                "component": "EditCollectionButton",
                "visibility": true
          },
          {
                "component": "CollectionEditForm",
                "visibility": true
          }
    ]
  },
  'collection.payment.void': {
    code: 'collection.payment.void',
    description: 'Void payment records',
    riskLevel: 'critical',
    domain: 'collection',
    resource: 'payment',
    action: 'void',
    backend: [
          {
                "endpoint": "POST /api/collections/:id/void",
                "action": "void_collection"
          },
          {
                "endpoint": "DELETE /api/collections/:id",
                "action": "delete_collection"
          }
    ],
    ui: [
          {
                "component": "VoidPaymentButton",
                "visibility": true
          },
          {
                "component": "VoidConfirmDialog",
                "visibility": true
          }
    ]
  },
  'collection.realization.update': {
    code: 'collection.realization.update',
    description: 'Update payment realization status',
    riskLevel: 'medium',
    domain: 'collection',
    resource: 'realization',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/collections/:id/realization",
                "action": "update_realization"
          },
          {
                "endpoint": "POST /api/collections/:id/realize",
                "action": "realize_payment"
          }
    ],
    ui: [
          {
                "component": "RealizationStatusDropdown",
                "visibility": true
          },
          {
                "component": "UpdateRealizationButton",
                "visibility": true
          }
    ]
  },
  'config.loantype.create': {
    code: 'config.loantype.create',
    description: 'Create loan types',
    riskLevel: 'medium',
    domain: 'config',
    resource: 'loantype',
    action: 'create',
    backend: [
          {
                "endpoint": "POST /api/loan-types",
                "action": "create_loan_type"
          }
    ],
    ui: [
          {
                "route": "/loan-types/new",
                "element": "new_loan_type_page"
          },
          {
                "component": "NewLoanTypeButton",
                "visibility": true
          },
          {
                "component": "LoanTypeCreateForm",
                "visibility": true
          }
    ]
  },
  'config.loantype.read': {
    code: 'config.loantype.read',
    description: 'View loan types',
    riskLevel: 'low',
    domain: 'config',
    resource: 'loantype',
    action: 'read',
    backend: [
          {
                "endpoint": "GET /api/loan-types",
                "action": "list_loan_types"
          },
          {
                "endpoint": "GET /api/loan-types/:id",
                "action": "read_loan_type"
          }
    ],
    ui: [
          {
                "route": "/loan-types",
                "element": "loan_types_page"
          },
          {
                "component": "LoanTypesNavLink",
                "visibility": true
          },
          {
                "component": "LoanTypeTable",
                "visibility": true
          },
          {
                "component": "LoanTypeSelector",
                "visibility": true
          }
    ]
  },
  'config.loantype.update': {
    code: 'config.loantype.update',
    description: 'Update loan types',
    riskLevel: 'medium',
    domain: 'config',
    resource: 'loantype',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/loan-types/:id",
                "action": "update_loan_type"
          },
          {
                "endpoint": "PATCH /api/loan-types/:id",
                "action": "partial_update_loan_type"
          }
    ],
    ui: [
          {
                "component": "EditLoanTypeButton",
                "visibility": true
          },
          {
                "component": "LoanTypeEditForm",
                "visibility": true
          }
    ]
  },
  'config.loantype.delete': {
    code: 'config.loantype.delete',
    description: 'Delete loan types',
    riskLevel: 'high',
    domain: 'config',
    resource: 'loantype',
    action: 'delete',
    backend: [
          {
                "endpoint": "DELETE /api/loan-types/:id",
                "action": "delete_loan_type"
          }
    ],
    ui: [
          {
                "component": "DeleteLoanTypeButton",
                "visibility": true
          }
    ]
  },
  'config.repaymentmethod.create': {
    code: 'config.repaymentmethod.create',
    description: 'Create repayment methods',
    riskLevel: 'medium',
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'create',
    backend: [
          {
                "endpoint": "POST /api/repayment-methods",
                "action": "create_repayment_method"
          }
    ],
    ui: [
          {
                "route": "/repayment-methods/new",
                "element": "new_repayment_method_page"
          },
          {
                "component": "NewRepaymentMethodButton",
                "visibility": true
          },
          {
                "component": "RepaymentMethodCreateForm",
                "visibility": true
          }
    ]
  },
  'config.repaymentmethod.read': {
    code: 'config.repaymentmethod.read',
    description: 'View repayment methods',
    riskLevel: 'low',
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'read',
    backend: [
          {
                "endpoint": "GET /api/repayment-methods",
                "action": "list_repayment_methods"
          },
          {
                "endpoint": "GET /api/repayment-methods/:id",
                "action": "read_repayment_method"
          }
    ],
    ui: [
          {
                "route": "/repayment-methods",
                "element": "repayment_methods_page"
          },
          {
                "route": "/repayment-methods/:id",
                "element": "repayment_method_detail_page"
          },
          {
                "component": "RepaymentMethodsNavLink",
                "visibility": true
          },
          {
                "component": "RepaymentMethodTable",
                "visibility": true
          },
          {
                "component": "RepaymentMethodSelector",
                "visibility": true
          }
    ]
  },
  'config.repaymentmethod.update': {
    code: 'config.repaymentmethod.update',
    description: 'Update repayment methods',
    riskLevel: 'medium',
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'update',
    backend: [
          {
                "endpoint": "PUT /api/repayment-methods/:id",
                "action": "update_repayment_method"
          },
          {
                "endpoint": "PATCH /api/repayment-methods/:id",
                "action": "partial_update_repayment_method"
          }
    ],
    ui: [
          {
                "component": "EditRepaymentMethodButton",
                "visibility": true
          },
          {
                "component": "RepaymentMethodEditForm",
                "visibility": true
          }
    ]
  },
  'config.repaymentmethod.delete': {
    code: 'config.repaymentmethod.delete',
    description: 'Delete repayment methods',
    riskLevel: 'high',
    domain: 'config',
    resource: 'repaymentmethod',
    action: 'delete',
    backend: [
          {
                "endpoint": "DELETE /api/repayment-methods/:id",
                "action": "delete_repayment_method"
          }
    ],
    ui: [
          {
                "component": "DeleteRepaymentMethodButton",
                "visibility": true
          }
    ]
  },
  'report.dashboard.view': {
    code: 'report.dashboard.view',
    description: 'View dashboard',
    riskLevel: 'low',
    domain: 'report',
    resource: 'dashboard',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/dashboard",
                "action": "read_dashboard"
          },
          {
                "endpoint": "GET /api/dashboard/stats",
                "action": "read_dashboard_stats"
          }
    ],
    ui: [
          {
                "route": "/",
                "element": "dashboard_page"
          },
          {
                "route": "/dashboard",
                "element": "dashboard_page"
          },
          {
                "component": "DashboardNavLink",
                "visibility": true
          },
          {
                "component": "DashboardStats",
                "visibility": true
          },
          {
                "component": "DashboardCharts",
                "visibility": true
          }
    ]
  },
  'report.borrower.view': {
    code: 'report.borrower.view',
    description: 'View borrower reports',
    riskLevel: 'low',
    domain: 'report',
    resource: 'borrower',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/reports/borrowers",
                "action": "read_borrower_reports"
          }
    ],
    ui: [
          {
                "route": "/reports/borrowers",
                "element": "borrower_reports_page"
          },
          {
                "component": "BorrowerReportsNavLink",
                "visibility": true
          },
          {
                "component": "BorrowerReportViewer",
                "visibility": true
          }
    ]
  },
  'report.loan.view': {
    code: 'report.loan.view',
    description: 'View loan reports',
    riskLevel: 'low',
    domain: 'report',
    resource: 'loan',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/reports/loans",
                "action": "read_loan_reports"
          }
    ],
    ui: [
          {
                "route": "/reports/loans",
                "element": "loan_reports_page"
          },
          {
                "component": "LoanReportsNavLink",
                "visibility": true
          },
          {
                "component": "LoanReportViewer",
                "visibility": true
          }
    ]
  },
  'report.collection.view': {
    code: 'report.collection.view',
    description: 'View collection reports',
    riskLevel: 'low',
    domain: 'report',
    resource: 'collection',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/reports/collections",
                "action": "read_collection_reports"
          }
    ],
    ui: [
          {
                "route": "/reports/collections",
                "element": "collection_reports_page"
          },
          {
                "component": "CollectionReportsNavLink",
                "visibility": true
          },
          {
                "component": "CollectionReportViewer",
                "visibility": true
          }
    ]
  },
  'report.custom.create': {
    code: 'report.custom.create',
    description: 'Create custom reports',
    riskLevel: 'medium',
    domain: 'report',
    resource: 'custom',
    action: 'create',
    backend: [
          {
                "endpoint": "POST /api/reports/custom",
                "action": "create_custom_report"
          },
          {
                "endpoint": "GET /api/reports/custom",
                "action": "list_custom_reports"
          }
    ],
    ui: [
          {
                "route": "/reports/custom",
                "element": "custom_reports_page"
          },
          {
                "component": "CustomReportBuilder",
                "visibility": true
          },
          {
                "component": "CreateReportButton",
                "visibility": true
          }
    ]
  },
  'report.export.csv': {
    code: 'report.export.csv',
    description: 'Export reports as CSV',
    riskLevel: 'high',
    domain: 'report',
    resource: 'export',
    action: 'csv',
    backend: [
          {
                "endpoint": "GET /api/reports/export/csv",
                "action": "export_csv"
          },
          {
                "endpoint": "POST /api/reports/export/csv",
                "action": "generate_csv_export"
          }
    ],
    ui: [
          {
                "component": "ExportCSVButton",
                "visibility": true
          }
    ]
  },
  'report.export.pdf': {
    code: 'report.export.pdf',
    description: 'Export reports as PDF',
    riskLevel: 'high',
    domain: 'report',
    resource: 'export',
    action: 'pdf',
    backend: [
          {
                "endpoint": "GET /api/reports/export/pdf",
                "action": "export_pdf"
          },
          {
                "endpoint": "POST /api/reports/export/pdf",
                "action": "generate_pdf_export"
          }
    ],
    ui: [
          {
                "component": "ExportPDFButton",
                "visibility": true
          }
    ]
  },
  'audit.log.view': {
    code: 'audit.log.view',
    description: 'View audit logs',
    riskLevel: 'medium',
    domain: 'audit',
    resource: 'log',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/audit/logs",
                "action": "list_audit_logs"
          },
          {
                "endpoint": "GET /api/audit/logs/:id",
                "action": "read_audit_log"
          }
    ],
    ui: [
          {
                "route": "/audit",
                "element": "audit_logs_page"
          },
          {
                "component": "AuditNavLink",
                "visibility": true
          },
          {
                "component": "AuditLogTable",
                "visibility": true
          },
          {
                "component": "AuditLogViewer",
                "visibility": true
          }
    ]
  },
  'audit.log.export': {
    code: 'audit.log.export',
    description: 'Export audit logs',
    riskLevel: 'high',
    domain: 'audit',
    resource: 'log',
    action: 'export',
    backend: [
          {
                "endpoint": "GET /api/audit/logs/export",
                "action": "export_audit_logs"
          },
          {
                "endpoint": "POST /api/audit/logs/export",
                "action": "generate_audit_export"
          }
    ],
    ui: [
          {
                "component": "ExportAuditButton",
                "visibility": true
          }
    ]
  },
  'audit.stats.view': {
    code: 'audit.stats.view',
    description: 'View audit statistics',
    riskLevel: 'low',
    domain: 'audit',
    resource: 'stats',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/audit/stats",
                "action": "read_audit_stats"
          }
    ],
    ui: [
          {
                "component": "AuditStatsCard",
                "visibility": true
          },
          {
                "component": "AuditDashboard",
                "visibility": true
          }
    ]
  },
  'audit.activity.view': {
    code: 'audit.activity.view',
    description: 'View recent activity',
    riskLevel: 'low',
    domain: 'audit',
    resource: 'activity',
    action: 'view',
    backend: [
          {
                "endpoint": "GET /api/audit/activity",
                "action": "read_recent_activity"
          },
          {
                "endpoint": "GET /api/activity",
                "action": "list_activity"
          }
    ],
    ui: [
          {
                "component": "ActivityFeed",
                "visibility": true
          },
          {
                "component": "RecentActivityWidget",
                "visibility": true
          }
    ]
  },
};

// =============================================================================
// PERMISSION CODES (Flat list)
// =============================================================================

export const PERMISSION_CODES = [
  'admin.system.configure',
  'user.account.create',
  'user.account.read',
  'user.account.read_self',
  'user.account.update',
  'user.account.update_self',
  'user.account.deactivate',
  'user.account.delete',
  'user.password.reset',
  'user.password.change_self',
  'user.password.force_change',
  'user.auth.lock',
  'user.auth.unlock',
  'user.role.assign',
  'user.role.revoke',
  'user.permission.view',
  'borrower.profile.create',
  'borrower.profile.read',
  'borrower.profile.update',
  'borrower.profile.delete',
  'borrower.status.update',
  'loan.application.create',
  'loan.application.read',
  'loan.application.update',
  'loan.application.approve',
  'loan.application.reject',
  'loan.disbursement.process',
  'loan.foreclosure.initiate',
  'loan.foreclosure.complete',
  'loan.schedule.view',
  'loan.schedule.generate',
  'collection.payment.create',
  'collection.payment.read',
  'collection.payment.update',
  'collection.payment.void',
  'collection.realization.update',
  'config.loantype.create',
  'config.loantype.read',
  'config.loantype.update',
  'config.loantype.delete',
  'config.repaymentmethod.create',
  'config.repaymentmethod.read',
  'config.repaymentmethod.update',
  'config.repaymentmethod.delete',
  'report.dashboard.view',
  'report.borrower.view',
  'report.loan.view',
  'report.collection.view',
  'report.custom.create',
  'report.export.csv',
  'report.export.pdf',
  'audit.log.view',
  'audit.log.export',
  'audit.stats.view',
  'audit.activity.view'
];

// =============================================================================
// PERMISSION SHORTHAND (P object for easy access)
// =============================================================================

export const P = {
  ADMIN: {
    SYSTEM: {
      CONFIGURE: 'admin.system.configure',
    },
  },
  USER: {
    ACCOUNT: {
      CREATE: 'user.account.create',
      READ: 'user.account.read',
      READ_SELF: 'user.account.read_self',
      UPDATE: 'user.account.update',
      UPDATE_SELF: 'user.account.update_self',
      DEACTIVATE: 'user.account.deactivate',
      DELETE: 'user.account.delete',
    },
    PASSWORD: {
      RESET: 'user.password.reset',
      CHANGE_SELF: 'user.password.change_self',
      FORCE_CHANGE: 'user.password.force_change',
    },
    AUTH: {
      LOCK: 'user.auth.lock',
      UNLOCK: 'user.auth.unlock',
    },
    ROLE: {
      ASSIGN: 'user.role.assign',
      REVOKE: 'user.role.revoke',
    },
    PERMISSION: {
      VIEW: 'user.permission.view',
    },
  },
  BORROWER: {
    PROFILE: {
      CREATE: 'borrower.profile.create',
      READ: 'borrower.profile.read',
      UPDATE: 'borrower.profile.update',
      DELETE: 'borrower.profile.delete',
    },
    STATUS: {
      UPDATE: 'borrower.status.update',
    },
  },
  LOAN: {
    APPLICATION: {
      CREATE: 'loan.application.create',
      READ: 'loan.application.read',
      UPDATE: 'loan.application.update',
      APPROVE: 'loan.application.approve',
      REJECT: 'loan.application.reject',
    },
    DISBURSEMENT: {
      PROCESS: 'loan.disbursement.process',
    },
    FORECLOSURE: {
      INITIATE: 'loan.foreclosure.initiate',
      COMPLETE: 'loan.foreclosure.complete',
    },
    SCHEDULE: {
      VIEW: 'loan.schedule.view',
      GENERATE: 'loan.schedule.generate',
    },
  },
  COLLECTION: {
    PAYMENT: {
      CREATE: 'collection.payment.create',
      READ: 'collection.payment.read',
      UPDATE: 'collection.payment.update',
      VOID: 'collection.payment.void',
    },
    REALIZATION: {
      UPDATE: 'collection.realization.update',
    },
  },
  CONFIG: {
    LOANTYPE: {
      CREATE: 'config.loantype.create',
      READ: 'config.loantype.read',
      UPDATE: 'config.loantype.update',
      DELETE: 'config.loantype.delete',
    },
    REPAYMENTMETHOD: {
      CREATE: 'config.repaymentmethod.create',
      READ: 'config.repaymentmethod.read',
      UPDATE: 'config.repaymentmethod.update',
      DELETE: 'config.repaymentmethod.delete',
    },
  },
  REPORT: {
    DASHBOARD: {
      VIEW: 'report.dashboard.view',
    },
    BORROWER: {
      VIEW: 'report.borrower.view',
    },
    LOAN: {
      VIEW: 'report.loan.view',
    },
    COLLECTION: {
      VIEW: 'report.collection.view',
    },
    CUSTOM: {
      CREATE: 'report.custom.create',
    },
    EXPORT: {
      CSV: 'report.export.csv',
      PDF: 'report.export.pdf',
    },
  },
  AUDIT: {
    LOG: {
      VIEW: 'audit.log.view',
      EXPORT: 'audit.log.export',
    },
    STATS: {
      VIEW: 'audit.stats.view',
    },
    ACTIVITY: {
      VIEW: 'audit.activity.view',
    },
  },
};

// =============================================================================
// DOMAINS
// =============================================================================

export const DOMAINS = [
  'admin',
  'user',
  'borrower',
  'loan',
  'collection',
  'config',
  'report',
  'audit'
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all permissions for a domain
 */
export function getPermissionsByDomain(domain) {
  return Object.values(PERMISSIONS).filter(p => p.domain === domain);
}

/**
 * Get all permissions by risk level
 */
export function getPermissionsByRisk(riskLevel) {
  return Object.values(PERMISSIONS).filter(p => p.riskLevel === riskLevel);
}

/**
 * Check if a permission code is valid
 */
export function isValidPermission(code) {
  return code in PERMISSIONS;
}

/**
 * Check if a permission is high risk (critical or high)
 */
export function isHighRiskPermission(code) {
  const perm = PERMISSIONS[code];
  return perm && (perm.riskLevel === 'critical' || perm.riskLevel === 'high');
}

/**
 * Check if a permission code exists
 */
export function hasPermission(code) {
  return code in PERMISSIONS;
}

/**
 * Get permission metadata
 */
export function getPermission(code) {
  return PERMISSIONS[code] || null;
}

export default PERMISSIONS;
