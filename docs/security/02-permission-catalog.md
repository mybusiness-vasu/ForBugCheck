# 📋 Permission Catalog

## Overview

This document lists **all 55 permissions** in the system, organized by domain. Each permission follows the format `domain.resource.action`.

---

## Permission Summary by Domain

| Domain | Permissions | Description |
|--------|-------------|-------------|
| [Admin](#admin-domain) | 1 | System-level administrative access |
| [User](#user-domain) | 16 | User account management |
| [Borrower](#borrower-domain) | 5 | Customer/borrower management |
| [Loan](#loan-domain) | 11 | Loan lifecycle management |
| [Collection](#collection-domain) | 5 | Payment collection management |
| [Config](#config-domain) | 8 | System configuration |
| [Report](#report-domain) | 5 | Reporting and analytics |
| [Audit](#audit-domain) | 4 | Audit log access |
| **TOTAL** | **55** | |

---

## Risk Level Legend

| Symbol | Level | Meaning |
|--------|-------|---------|
| 🔴 | CRITICAL | Extreme caution - can break system |
| 🟠 | HIGH | Significant impact - financial/data |
| 🟡 | MEDIUM | Normal operations |
| 🟢 | LOW | Read-only, minimal risk |

---

## Admin Domain

System-level administrative permissions.

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 1 | `admin.system.all` | 🔴 | **MASTER OVERRIDE** - Grants all permissions. Only admins have this. Use with extreme caution. |

---

## User Domain

User account and access management.

### Account Management

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 2 | `user.account.create` | 🟠 | Create new user accounts |
| 3 | `user.account.read` | 🟢 | View any user's account details |
| 4 | `user.account.read_self` | 🟢 | View own account details only |
| 5 | `user.account.update` | 🟠 | Modify any user's account (including admin fields) |
| 6 | `user.account.update_self` | 🟢 | Modify own account (limited fields) |
| 7 | `user.account.deactivate` | 🟠 | Deactivate user accounts (soft disable) |
| 8 | `user.account.delete` | 🔴 | Permanently delete user accounts |

### Password Management

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 9 | `user.password.reset` | 🟠 | Reset any user's password |
| 10 | `user.password.change_self` | 🟡 | Change own password (requires current password) |
| 11 | `user.password.force_change` | 🟡 | Force a user to change password on next login |

### Authentication Control

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 12 | `user.auth.lock` | 🟠 | Lock user account (prevent login) |
| 13 | `user.auth.unlock` | 🟠 | Unlock a locked user account |

### Role & Permission Management

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 14 | `user.role.assign` | 🔴 | Assign or change user roles (PRIVILEGE ESCALATION RISK) |
| 15 | `user.role.revoke` | 🔴 | Remove/demote user roles |
| 16 | `user.permission.view` | 🟢 | View permissions assigned to any user |

---

## Borrower Domain

Customer/borrower profile management.

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 17 | `borrower.profile.create` | 🟡 | Register new borrowers in the system |
| 18 | `borrower.profile.read` | 🟢 | View borrower information |
| 19 | `borrower.profile.update` | 🟡 | Modify borrower details |
| 20 | `borrower.profile.delete` | 🟠 | Remove borrower records (if no active loans) |
| 21 | `borrower.status.update` | 🟡 | Change borrower status (active/inactive/blacklisted) |

---

## Loan Domain

Loan lifecycle from application to closure.

### Loan Application

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 22 | `loan.application.create` | 🟡 | Create new loan applications |
| 23 | `loan.application.read` | 🟢 | View loan details and history |
| 24 | `loan.application.update` | 🟡 | Modify loan application details |
| 25 | `loan.application.approve` | 🟠 | **Approve loan applications** (financial commitment) |
| 26 | `loan.application.reject` | 🟡 | Reject loan applications |

### Loan Disbursement

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 27 | `loan.disbursement.process` | 🟠 | **Process loan disbursement** (release funds) |

### Loan Foreclosure

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 28 | `loan.foreclosure.initiate` | 🟡 | Request/initiate loan foreclosure |
| 29 | `loan.foreclosure.complete` | 🟠 | **Complete foreclosure process** (close loan early) |

### Repayment Schedule

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 30 | `loan.schedule.view` | 🟢 | View repayment schedules |
| 31 | `loan.schedule.generate` | 🟡 | Generate/regenerate repayment schedules |

---

## Collection Domain

Payment collection and processing.

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 32 | `collection.payment.create` | 🟡 | Record new payment collections |
| 33 | `collection.payment.read` | 🟢 | View payment records |
| 34 | `collection.payment.update` | 🟠 | Modify payment records |
| 35 | `collection.payment.void` | 🔴 | **Void/cancel payments** (financial reversal) |
| 36 | `collection.realization.update` | 🟡 | Update payment realization status |

---

## Config Domain

System configuration management.

### Loan Types

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 37 | `config.loantype.create` | 🟡 | Create new loan type configurations |
| 38 | `config.loantype.read` | 🟢 | View loan type settings |
| 39 | `config.loantype.update` | 🟡 | Modify loan type configurations |
| 40 | `config.loantype.delete` | 🟠 | Delete loan types (if unused) |

### Repayment Methods

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 41 | `config.repaymentmethod.create` | 🟡 | Create repayment method (auto-generates Method ID) |
| 42 | `config.repaymentmethod.read` | 🟢 | View repayment method settings |
| 43 | `config.repaymentmethod.update` | 🟡 | Modify repayment methods (includes enable/disable) |
| 44 | `config.repaymentmethod.delete` | ⛔ | **DEPRECATED** - Hard delete disabled. Use update with isActive=false |

> **Note:** Repayment methods now include a unique Method ID (code) field with format RM#### (e.g., RM0001). This ID is auto-generated and immutable.

---

## Report Domain

Reporting and data export.

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 45 | `report.dashboard.view` | 🟢 | View dashboard statistics and KPIs |
| 46 | `report.borrower.view` | 🟢 | Generate borrower reports |
| 47 | `report.loan.view` | 🟢 | Generate loan reports |
| 48 | `report.collection.view` | 🟢 | Generate collection reports |
| 49 | `report.custom.create` | 🟡 | Create custom report definitions |
| 50 | `report.export.csv` | 🟠 | **Export data to CSV** (data extraction) |
| 51 | `report.export.pdf` | 🟠 | **Export reports to PDF** |

---

## Audit Domain

Audit log access and monitoring.

| # | Permission | Risk | Description |
|---|------------|------|-------------|
| 52 | `audit.log.view` | 🟡 | View audit log entries |
| 53 | `audit.log.export` | 🟠 | **Export audit logs** (compliance data) |
| 54 | `audit.stats.view` | 🟢 | View audit statistics and summaries |
| 55 | `audit.activity.view` | 🟢 | View recent system activity |

---

## Permission Statistics

### By Risk Level

| Risk Level | Count | Percentage |
|------------|-------|------------|
| 🔴 Critical | 9 | 16% |
| 🟠 High | 17 | 31% |
| 🟡 Medium | 13 | 24% |
| 🟢 Low | 16 | 29% |

### Permissions Requiring Audit

| Category | Count |
|----------|-------|
| Audit Required | 39 |
| No Audit | 16 |

---

## Permission Naming Convention

All permissions follow this strict format:

```
<domain>.<resource>.<action>
```

### Domains
- `admin` - System administration
- `user` - User management
- `borrower` - Borrower/customer management
- `loan` - Loan operations
- `collection` - Payment collections
- `config` - System configuration
- `report` - Reports and analytics
- `audit` - Audit logs

### Common Actions
- `create` - Add new records
- `read` - View records
- `update` - Modify records
- `delete` - Remove records
- `view` - Display/generate (for reports)
- `export` - Export data
- `approve` - Approve pending items
- `process` - Execute an operation

### Self-Actions
Permissions ending in `_self` apply only to the user's own data:
- `user.account.read_self` - Can only read own account
- `user.account.update_self` - Can only update own account
- `user.password.change_self` - Can only change own password

---

## Adding New Permissions

When adding new permissions, update these files in order:

1. **`backend/security/permissions.js`** - Add the permission definition
2. **`backend/security/roles.js`** - Assign to appropriate roles
3. **`backend/security/mappings.js`** - Map to API endpoints and UI components
4. **`src/hooks/usePermissions.tsx`** - Add to frontend P constant

After changes, run validation:
```bash
node -e "import('./backend/security/validator.js').then(m => m.validateOnStartup())"
```

---

*Document Version: 1.0*
*Last Updated: December 24, 2025*
