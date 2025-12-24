# 🖥️ UI Component Mapping

## Overview

This document maps every UI component to its visibility permissions. Components will only be rendered if the user has the required permission(s).

---

## How It Works

```jsx
// Component is hidden if user lacks permission
<Can permission="loan.application.create">
  <NewLoanButton />
</Can>

// Component checks multiple permissions (ANY)
<CanAny permissions={['report.export.csv', 'report.export.pdf']}>
  <ExportMenu />
</CanAny>

// Component checks multiple permissions (ALL)
<CanAll permissions={['loan.application.read', 'loan.schedule.view']}>
  <LoanDetailsWithSchedule />
</CanAll>
```

---

## Navigation Components

| Component | Permission | Visibility |
|-----------|------------|------------|
| Dashboard Link | `report.dashboard.view` | Staff, Manager, Admin |
| Borrowers Link | `borrower.profile.read` | Staff, Manager, Admin |
| Loans Link | `loan.application.read` | Staff, Manager, Admin |
| Collections Link | `collection.payment.read` | Staff, Manager, Admin |
| Staff Link | `user.account.read` | Manager, Admin |
| Reports Link | `report.borrower.view` | Staff, Manager, Admin |
| Loan Types Link | `config.loantype.read` | Staff, Manager, Admin |
| Repayment Methods Link | `config.repaymentmethod.read` | Staff, Manager, Admin |
| Audit Logs Link | `audit.log.view` | Manager, Admin |

---

## Dashboard Components

| Component | Permission | Description |
|-----------|------------|-------------|
| DashboardPage | `report.dashboard.view` | Main dashboard |
| DashboardStats | `report.dashboard.view` | Summary cards |
| LoanChart | `report.loan.view` | Loan statistics |
| CollectionChart | `report.collection.view` | Collection stats |
| RecentActivity | `audit.activity.view` | Activity feed |

---

## Borrower Management Components

### List & View

| Component | Permission | Description |
|-----------|------------|-------------|
| BorrowerList | `borrower.profile.read` | List all borrowers |
| BorrowerTable | `borrower.profile.read` | Table view |
| BorrowerCard | `borrower.profile.read` | Card view |
| BorrowerDetails | `borrower.profile.read` | Detail view |
| BorrowerSearch | `borrower.profile.read` | Search box |

### Actions

| Component | Permission | Visibility |
|-----------|------------|------------|
| NewBorrowerButton | `borrower.profile.create` | All roles |
| EditBorrowerButton | `borrower.profile.update` | All roles |
| DeleteBorrowerButton | `borrower.profile.delete` | Manager, Admin |
| ChangeStatusButton | `borrower.status.update` | Manager, Admin |

---

## Loan Management Components

### List & View

| Component | Permission | Description |
|-----------|------------|-------------|
| LoanList | `loan.application.read` | List all loans |
| LoanTable | `loan.application.read` | Table view |
| LoanDetails | `loan.application.read` | Detail view |
| LoanSearch | `loan.application.read` | Search box |
| RepaymentSchedule | `loan.schedule.view` | Schedule table |

### Actions

| Component | Permission | Visibility |
|-----------|------------|------------|
| NewLoanButton | `loan.application.create` | All roles |
| EditLoanButton | `loan.application.update` | Manager, Admin |
| ApproveLoanButton | `loan.application.approve` | Manager, Admin |
| RejectLoanButton | `loan.application.reject` | Manager, Admin |
| DisburseButton | `loan.disbursement.process` | Manager, Admin |
| ForeclosureButton | `loan.foreclosure.initiate` | Manager, Admin |
| CompleteForeclosureButton | `loan.foreclosure.complete` | Manager, Admin |
| GenerateScheduleButton | `loan.schedule.generate` | Manager, Admin |

---

## Collection Management Components

### List & View

| Component | Permission | Description |
|-----------|------------|-------------|
| CollectionList | `collection.payment.read` | List collections |
| CollectionTable | `collection.payment.read` | Table view |
| CollectionDetails | `collection.payment.read` | Detail view |
| PaymentHistory | `collection.payment.read` | Payment history |

### Actions

| Component | Permission | Visibility |
|-----------|------------|------------|
| NewCollectionButton | `collection.payment.create` | All roles |
| EditCollectionButton | `collection.payment.update` | Manager, Admin |
| VoidPaymentButton | `collection.payment.void` | Manager, Admin |
| UpdateRealizationButton | `collection.realization.update` | Manager, Admin |

---

## Staff Management Components

### List & View

| Component | Permission | Description |
|-----------|------------|-------------|
| StaffList | `user.account.read` | List all staff |
| StaffTable | `user.account.read` | Table view |
| StaffDetails | `user.account.read` | Detail view |
| UserProfile | `user.account.read_self` | Own profile |

### Actions

| Component | Permission | Visibility |
|-----------|------------|------------|
| NewStaffButton | `user.account.create` | Admin only |
| EditStaffButton | `user.account.update` | Admin only |
| DeleteStaffButton | `user.account.delete` | Admin only |
| ChangeRoleButton | `user.role.assign` | Admin only |
| ResetPasswordButton | `user.password.reset` | Admin only |
| LockAccountButton | `user.auth.lock` | Admin only |
| UnlockAccountButton | `user.auth.unlock` | Admin only |
| ChangeOwnPasswordButton | `user.password.change_self` | All roles |
| EditOwnProfileButton | `user.account.update_self` | All roles |

---

## Configuration Components

### Loan Types

| Component | Permission | Visibility |
|-----------|------------|------------|
| LoanTypeList | `config.loantype.read` | All roles |
| NewLoanTypeButton | `config.loantype.create` | Manager, Admin |
| EditLoanTypeButton | `config.loantype.update` | Manager, Admin |
| DeleteLoanTypeButton | `config.loantype.delete` | Manager, Admin |

### Repayment Methods

| Component | Permission | Visibility |
|-----------|------------|------------|
| RepaymentMethodList | `config.repaymentmethod.read` | All roles |
| NewRepaymentMethodButton | `config.repaymentmethod.create` | Manager, Admin |
| EditRepaymentMethodButton | `config.repaymentmethod.update` | Manager, Admin |
| EnableDisableMethodButton | `config.repaymentmethod.update` | Manager, Admin |
| MethodHistoryButton | `config.repaymentmethod.read` | All roles |
| ShowInactiveToggle | `config.repaymentmethod.read` | All roles |

> **Note:** Delete button has been removed. Methods are disabled/enabled via toggle using the Update permission. Method ID (code) is displayed on all method cards.

---

## Report Components

### Viewers

| Component | Permission | Description |
|-----------|------------|-------------|
| DashboardReport | `report.dashboard.view` | Main dashboard |
| BorrowerReport | `report.borrower.view` | Borrower reports |
| LoanReport | `report.loan.view` | Loan reports |
| CollectionReport | `report.collection.view` | Collection reports |

### Actions

| Component | Permission | Visibility |
|-----------|------------|------------|
| CustomReportBuilder | `report.custom.create` | Manager, Admin |
| ExportCSVButton | `report.export.csv` | Manager, Admin |
| ExportPDFButton | `report.export.pdf` | Manager, Admin |

---

## Audit Components

| Component | Permission | Visibility |
|-----------|------------|------------|
| AuditLogViewer | `audit.log.view` | Manager, Admin |
| AuditLogTable | `audit.log.view` | Manager, Admin |
| ExportAuditButton | `audit.log.export` | Admin only |
| AuditStats | `audit.stats.view` | Manager, Admin |
| ActivityFeed | `audit.activity.view` | All roles |

---

## Component Visibility by Role

### Staff View

```
Navigation:
├── Dashboard ✅
├── Borrowers ✅
├── Loans ✅
├── Collections ✅
├── Staff ❌
├── Reports ✅ (view only)
├── Loan Types ✅ (view only)
├── Repayment Methods ✅ (view only)
└── Audit Logs ❌

Borrowers Page:
├── List/Search ✅
├── New ✅
├── Edit ✅
└── Delete ❌

Loans Page:
├── List/Search ✅
├── New ✅
├── Approve/Reject ❌
├── Disburse ❌
└── Foreclosure ❌

Collections Page:
├── List ✅
├── New ✅
├── Edit ❌
└── Void ❌

Reports:
├── View Reports ✅
└── Export ❌
```

### Manager View

```
Navigation:
├── Dashboard ✅
├── Borrowers ✅
├── Loans ✅
├── Collections ✅
├── Staff ✅ (view only)
├── Reports ✅
├── Loan Types ✅
├── Repayment Methods ✅
└── Audit Logs ✅ (view only)

Borrowers Page:
├── List/Search ✅
├── New ✅
├── Edit ✅
└── Delete ✅

Loans Page:
├── List/Search ✅
├── New ✅
├── Approve/Reject ✅
├── Disburse ✅
└── Foreclosure ✅

Collections Page:
├── List ✅
├── New ✅
├── Edit ✅
└── Void ✅

Staff Page:
├── View ✅
├── New ❌
├── Edit ❌
├── Delete ❌
└── Change Role ❌

Reports:
├── View Reports ✅
└── Export ✅

Audit:
├── View Logs ✅
└── Export Logs ❌
```

### Admin View

```
Navigation:
├── Dashboard ✅
├── Borrowers ✅
├── Loans ✅
├── Collections ✅
├── Staff ✅
├── Reports ✅
├── Loan Types ✅
├── Repayment Methods ✅
└── Audit Logs ✅

All Pages: FULL ACCESS ✅
```

---

## Complete Component Count

| Category | Components | Staff | Manager | Admin |
|----------|:----------:|:-----:|:-------:|:-----:|
| Navigation | 9 | 7 | 9 | 9 |
| Borrower | 9 | 7 | 9 | 9 |
| Loan | 12 | 5 | 12 | 12 |
| Collection | 8 | 4 | 8 | 8 |
| Staff | 11 | 3 | 4 | 11 |
| Config | 8 | 4 | 8 | 8 |
| Report | 7 | 5 | 7 | 7 |
| Audit | 5 | 1 | 4 | 5 |
| **Total** | **69** | **36** | **61** | **69** |

---

## Implementation Example

### Using the Permission Hook

```tsx
import { usePermissions, Can, CanAll, CanAny, AdminOnly } from '@/hooks/usePermissions';

function LoanActions({ loanId }) {
  const { can, P } = usePermissions();
  
  return (
    <div>
      {/* Simple permission check */}
      <Can permission={P.LOAN.APPLICATION.UPDATE}>
        <Button onClick={() => editLoan(loanId)}>Edit</Button>
      </Can>
      
      {/* Multiple permissions - ANY */}
      <CanAny permissions={[P.LOAN.APPLICATION.APPROVE, P.LOAN.APPLICATION.REJECT]}>
        <ReviewButtons loanId={loanId} />
      </CanAny>
      
      {/* Multiple permissions - ALL */}
      <CanAll permissions={[P.LOAN.DISBURSEMENT.PROCESS, P.LOAN.APPLICATION.APPROVE]}>
        <QuickDisburseButton loanId={loanId} />
      </CanAll>
      
      {/* Admin only */}
      <AdminOnly>
        <DangerousOperations loanId={loanId} />
      </AdminOnly>
      
      {/* Using hook directly */}
      {can(P.LOAN.FORECLOSURE.COMPLETE) && (
        <ForeclosureButton loanId={loanId} />
      )}
    </div>
  );
}
```

### Conditional Navigation

```tsx
function Sidebar() {
  const { can, P } = usePermissions();
  
  return (
    <nav>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/borrowers">Borrowers</NavLink>
      <NavLink to="/loans">Loans</NavLink>
      <NavLink to="/collections">Collections</NavLink>
      
      {can(P.USER.ACCOUNT.READ) && (
        <NavLink to="/staff">Staff</NavLink>
      )}
      
      {can(P.AUDIT.LOG.VIEW) && (
        <NavLink to="/audit">Audit Logs</NavLink>
      )}
    </nav>
  );
}
```

---

## Visual Indicators

### Button States

| State | Style | Meaning |
|-------|-------|---------|
| Visible | Normal | User has permission |
| Hidden | Not rendered | User lacks permission |
| Disabled | Grayed out | Conditional restriction |

### Badges

| Badge | Meaning |
|-------|---------|
| 🔴 Admin Only | Only admins can see/use |
| 🟠 Manager+ | Managers and admins only |
| 🟡 Restricted | Limited access |
| 🟢 All Users | All authenticated users |

---

*Document Version: 1.0*
*Last Updated: December 24, 2025*
