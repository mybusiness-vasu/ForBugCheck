# 👥 Role Definitions

## Overview

The system has **three predefined roles**. Each role has a specific set of permissions that determine what actions users can perform.

---

## Role Comparison Matrix

| Capability | Admin | Manager | Staff |
|------------|:-----:|:-------:|:-----:|
| **User Management** |
| Create users | ✅ | ❌ | ❌ |
| View all users | ✅ | ✅ | ❌ |
| Delete users | ✅ | ❌ | ❌ |
| Assign roles | ✅ | ❌ | ❌ |
| Reset passwords | ✅ | ❌ | ❌ |
| **Borrower Management** |
| Create borrowers | ✅ | ✅ | ✅ |
| Update borrowers | ✅ | ✅ | ✅ |
| Delete borrowers | ✅ | ✅ | ❌ |
| **Loan Management** |
| Create loans | ✅ | ✅ | ✅ |
| Approve loans | ✅ | ✅ | ❌ |
| Process disbursement | ✅ | ✅ | ❌ |
| Complete foreclosure | ✅ | ✅ | ❌ |
| **Collection Management** |
| Record payments | ✅ | ✅ | ✅ |
| Void payments | ✅ | ✅ | ❌ |
| **Configuration** |
| Create loan types | ✅ | ✅ | ❌ |
| Delete loan types | ✅ | ✅ | ❌ |
| **Reports** |
| View dashboard | ✅ | ✅ | ✅ |
| Export data | ✅ | ✅ | ❌ |
| **Audit** |
| View audit logs | ✅ | ✅ | ❌ |
| Export audit logs | ✅ | ❌ | ❌ |

---

## 👑 Admin Role

### Description
**Full system access** including user management and all administrative functions. Admins are the only users who can manage other users, assign roles, and access the most sensitive operations.

### Key Characteristics
- Has the `admin.system.all` permission (master override)
- Can create, modify, and delete ANY user
- Can assign and revoke roles (privilege escalation)
- Full access to audit logs including export
- Can perform any operation in the system

### When to Assign
- System administrators
- IT department heads
- Business owners/stakeholders who need full control

### Permission Count: 55 (all permissions)

### Complete Permission List

```
ADMIN DOMAIN:
✅ admin.system.all              [CRITICAL] Master override

USER DOMAIN:
✅ user.account.create           [HIGH]     Create new users
✅ user.account.read             [LOW]      View all users
✅ user.account.read_self        [LOW]      View own profile
✅ user.account.update           [HIGH]     Update any user
✅ user.account.update_self      [LOW]      Update own profile
✅ user.account.deactivate       [HIGH]     Deactivate users
✅ user.account.delete           [CRITICAL] Delete users
✅ user.password.reset           [HIGH]     Reset any password
✅ user.password.change_self     [MEDIUM]   Change own password
✅ user.password.force_change    [MEDIUM]   Force password change
✅ user.auth.lock                [HIGH]     Lock accounts
✅ user.auth.unlock              [HIGH]     Unlock accounts
✅ user.role.assign              [CRITICAL] Assign roles
✅ user.role.revoke              [CRITICAL] Revoke roles
✅ user.permission.view          [LOW]      View permissions

BORROWER DOMAIN:
✅ borrower.profile.create       [MEDIUM]   Create borrowers
✅ borrower.profile.read         [LOW]      View borrowers
✅ borrower.profile.update       [MEDIUM]   Update borrowers
✅ borrower.profile.delete       [HIGH]     Delete borrowers
✅ borrower.status.update        [MEDIUM]   Change status

LOAN DOMAIN:
✅ loan.application.create       [MEDIUM]   Create loans
✅ loan.application.read         [LOW]      View loans
✅ loan.application.update       [MEDIUM]   Update loans
✅ loan.application.approve      [HIGH]     Approve loans
✅ loan.application.reject       [MEDIUM]   Reject loans
✅ loan.disbursement.process     [HIGH]     Disburse funds
✅ loan.foreclosure.initiate     [MEDIUM]   Start foreclosure
✅ loan.foreclosure.complete     [HIGH]     Complete foreclosure
✅ loan.schedule.view            [LOW]      View schedules
✅ loan.schedule.generate        [MEDIUM]   Generate schedules

COLLECTION DOMAIN:
✅ collection.payment.create     [MEDIUM]   Record payments
✅ collection.payment.read       [LOW]      View payments
✅ collection.payment.update     [HIGH]     Update payments
✅ collection.payment.void       [CRITICAL] Void payments
✅ collection.realization.update [MEDIUM]   Update realization

CONFIG DOMAIN:
✅ config.loantype.create        [MEDIUM]   Create loan types
✅ config.loantype.read          [LOW]      View loan types
✅ config.loantype.update        [MEDIUM]   Update loan types
✅ config.loantype.delete        [HIGH]     Delete loan types
✅ config.repaymentmethod.create [MEDIUM]   Create methods
✅ config.repaymentmethod.read   [LOW]      View methods
✅ config.repaymentmethod.update [MEDIUM]   Update methods
✅ config.repaymentmethod.delete [HIGH]     Delete methods

REPORT DOMAIN:
✅ report.dashboard.view         [LOW]      View dashboard
✅ report.borrower.view          [LOW]      Borrower reports
✅ report.loan.view              [LOW]      Loan reports
✅ report.collection.view        [LOW]      Collection reports
✅ report.custom.create          [MEDIUM]   Custom reports
✅ report.export.csv             [HIGH]     Export CSV
✅ report.export.pdf             [HIGH]     Export PDF

AUDIT DOMAIN:
✅ audit.log.view                [MEDIUM]   View audit logs
✅ audit.log.export              [HIGH]     Export audit logs
✅ audit.stats.view              [LOW]      View audit stats
✅ audit.activity.view           [LOW]      View activity
```

---

## 📊 Manager Role

### Description
**Operations management** with full access to business functions but **NO user management capabilities**. Managers can approve loans, process payments, and configure the system, but cannot create or modify other users.

### Key Characteristics
- NO access to `admin.system.all`
- Cannot create, delete, or modify other users
- Cannot assign roles (no privilege escalation)
- Can approve loans and process financial transactions
- Can configure loan types and repayment methods
- Can view audit logs but NOT export them

### When to Assign
- Branch managers
- Operations managers
- Senior loan officers
- Team leads

### Permission Count: ~40 permissions

### Complete Permission List

```
USER DOMAIN (Limited):
✅ user.account.read             [LOW]      View all users (read-only)
✅ user.account.read_self        [LOW]      View own profile
✅ user.account.update_self      [LOW]      Update own profile
✅ user.password.change_self     [MEDIUM]   Change own password
✅ user.permission.view          [LOW]      View permissions
❌ user.account.create           Cannot create users
❌ user.account.update           Cannot update other users
❌ user.account.delete           Cannot delete users
❌ user.role.assign              Cannot assign roles
❌ user.password.reset           Cannot reset others' passwords

BORROWER DOMAIN (Full):
✅ borrower.profile.create       [MEDIUM]   Create borrowers
✅ borrower.profile.read         [LOW]      View borrowers
✅ borrower.profile.update       [MEDIUM]   Update borrowers
✅ borrower.profile.delete       [HIGH]     Delete borrowers
✅ borrower.status.update        [MEDIUM]   Change status

LOAN DOMAIN (Full):
✅ loan.application.create       [MEDIUM]   Create loans
✅ loan.application.read         [LOW]      View loans
✅ loan.application.update       [MEDIUM]   Update loans
✅ loan.application.approve      [HIGH]     Approve loans
✅ loan.application.reject       [MEDIUM]   Reject loans
✅ loan.disbursement.process     [HIGH]     Disburse funds
✅ loan.foreclosure.initiate     [MEDIUM]   Start foreclosure
✅ loan.foreclosure.complete     [HIGH]     Complete foreclosure
✅ loan.schedule.view            [LOW]      View schedules
✅ loan.schedule.generate        [MEDIUM]   Generate schedules

COLLECTION DOMAIN (Full):
✅ collection.payment.create     [MEDIUM]   Record payments
✅ collection.payment.read       [LOW]      View payments
✅ collection.payment.update     [HIGH]     Update payments
✅ collection.payment.void       [CRITICAL] Void payments
✅ collection.realization.update [MEDIUM]   Update realization

CONFIG DOMAIN (Full):
✅ config.loantype.create        [MEDIUM]   Create loan types
✅ config.loantype.read          [LOW]      View loan types
✅ config.loantype.update        [MEDIUM]   Update loan types
✅ config.loantype.delete        [HIGH]     Delete loan types
✅ config.repaymentmethod.create [MEDIUM]   Create methods
✅ config.repaymentmethod.read   [LOW]      View methods
✅ config.repaymentmethod.update [MEDIUM]   Update methods
✅ config.repaymentmethod.delete [HIGH]     Delete methods

REPORT DOMAIN (Full):
✅ report.dashboard.view         [LOW]      View dashboard
✅ report.borrower.view          [LOW]      Borrower reports
✅ report.loan.view              [LOW]      Loan reports
✅ report.collection.view        [LOW]      Collection reports
✅ report.custom.create          [MEDIUM]   Custom reports
✅ report.export.csv             [HIGH]     Export CSV
✅ report.export.pdf             [HIGH]     Export PDF

AUDIT DOMAIN (Limited):
✅ audit.log.view                [MEDIUM]   View audit logs
✅ audit.stats.view              [LOW]      View audit stats
✅ audit.activity.view           [LOW]      View activity
❌ audit.log.export              Cannot export audit logs
```

---

## 👤 Staff Role

### Description
**Day-to-day operations** with limited access. Staff can create and view records, record payments, but cannot delete anything, approve loans, or access sensitive configuration.

### Key Characteristics
- NO access to any user management
- Can create borrowers, loans, and record payments
- Can only view own profile (not other users)
- Cannot approve or reject loans
- Cannot delete any records
- Cannot void payments
- Cannot export data
- Cannot access audit logs (except activity)

### When to Assign
- Loan officers
- Collection agents
- Customer service representatives
- Data entry staff

### Permission Count: ~20 permissions

### Complete Permission List

```
USER DOMAIN (Self Only):
✅ user.account.read_self        [LOW]      View own profile
✅ user.account.update_self      [LOW]      Update own profile
✅ user.password.change_self     [MEDIUM]   Change own password
✅ user.permission.view          [LOW]      View own permissions
❌ user.account.read             Cannot view other users
❌ user.account.create           Cannot create users
❌ user.account.update           Cannot update other users
❌ user.account.delete           Cannot delete users
❌ user.role.assign              Cannot assign roles

BORROWER DOMAIN (Create/Read/Update):
✅ borrower.profile.create       [MEDIUM]   Create borrowers
✅ borrower.profile.read         [LOW]      View borrowers
✅ borrower.profile.update       [MEDIUM]   Update borrowers
❌ borrower.profile.delete       Cannot delete borrowers
❌ borrower.status.update        Cannot change status

LOAN DOMAIN (Create/Read Only):
✅ loan.application.create       [MEDIUM]   Create loans
✅ loan.application.read         [LOW]      View loans
✅ loan.schedule.view            [LOW]      View schedules
❌ loan.application.update       Cannot update loans
❌ loan.application.approve      Cannot approve loans
❌ loan.application.reject       Cannot reject loans
❌ loan.disbursement.process     Cannot disburse
❌ loan.foreclosure.initiate     Cannot start foreclosure
❌ loan.foreclosure.complete     Cannot complete foreclosure
❌ loan.schedule.generate        Cannot regenerate schedules

COLLECTION DOMAIN (Create/Read Only):
✅ collection.payment.create     [MEDIUM]   Record payments
✅ collection.payment.read       [LOW]      View payments
❌ collection.payment.update     Cannot update payments
❌ collection.payment.void       Cannot void payments
❌ collection.realization.update Cannot update realization

CONFIG DOMAIN (Read Only):
✅ config.loantype.read          [LOW]      View loan types
✅ config.repaymentmethod.read   [LOW]      View methods
❌ config.loantype.create        Cannot create loan types
❌ config.loantype.update        Cannot update loan types
❌ config.loantype.delete        Cannot delete loan types
❌ config.repaymentmethod.create Cannot create methods
❌ config.repaymentmethod.update Cannot update methods
❌ config.repaymentmethod.delete Cannot delete methods

REPORT DOMAIN (View Only):
✅ report.dashboard.view         [LOW]      View dashboard
✅ report.borrower.view          [LOW]      Borrower reports
✅ report.loan.view              [LOW]      Loan reports
✅ report.collection.view        [LOW]      Collection reports
❌ report.custom.create          Cannot create custom reports
❌ report.export.csv             Cannot export CSV
❌ report.export.pdf             Cannot export PDF

AUDIT DOMAIN (Activity Only):
✅ audit.activity.view           [LOW]      View recent activity
❌ audit.log.view                Cannot view full audit logs
❌ audit.log.export              Cannot export audit logs
❌ audit.stats.view              Cannot view audit stats
```

---

## Role Assignment Rules

### 1. Last Admin Protection
The system prevents:
- Deleting the last admin user
- Demoting the last admin to a lower role
- Deactivating the last admin account

### 2. Self-Demotion Prevention
Admins cannot demote themselves. Another admin must do it.

### 3. New User Default
When creating a user, if no role is specified, the default is `staff` (lowest privilege).

### 4. Role Changes Require Admin
Only users with `user.role.assign` permission (admins only) can change roles.

---

## Recommended Role Assignment

| User Type | Recommended Role | Reason |
|-----------|------------------|--------|
| System Administrator | Admin | Needs full access |
| IT Support | Admin | May need to create users |
| Branch Manager | Manager | Operations oversight |
| Senior Loan Officer | Manager | Needs to approve loans |
| Team Lead | Manager | Needs management functions |
| Loan Officer | Staff | Day-to-day loan processing |
| Collection Agent | Staff | Payment recording |
| Customer Service | Staff | Customer interactions |
| Data Entry Clerk | Staff | Basic data entry |

---

## Auditing Role Actions

All role-related actions are logged:

| Action | Logged Fields |
|--------|---------------|
| Role assigned | Who, To whom, New role, When |
| Role changed | Who, To whom, Old role, New role, When |
| Role revoked | Who, To whom, Old role, When |

Example audit entry:
```json
{
  "action": "user.role.assign",
  "performedBy": "admin",
  "targetUser": "john.doe",
  "oldRole": "staff",
  "newRole": "manager",
  "timestamp": "2025-12-24T10:30:00Z",
  "ip": "192.168.1.100"
}
```

---

*Document Version: 1.0*
*Last Updated: December 24, 2025*
