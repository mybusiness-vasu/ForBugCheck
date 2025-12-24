# 🔌 API Endpoint Mapping

## Overview

This document maps every API endpoint to its required permission(s). All endpoints follow REST conventions and require authentication unless specified otherwise.

---

## Quick Reference

| HTTP Method | Action Type | Example |
|-------------|-------------|---------|
| GET | Read data | `loan.application.read` |
| POST | Create data | `loan.application.create` |
| PUT/PATCH | Update data | `loan.application.update` |
| DELETE | Delete data | `loan.application.delete` |

---

## Authentication Endpoints

These endpoints do NOT require authorization (but may require authentication):

| Method | Endpoint | Auth Required | Permission | Description |
|--------|----------|:-------------:|------------|-------------|
| POST | `/api/auth/login` | ❌ | None | User login |
| POST | `/api/auth/logout` | ✅ | None | User logout |
| GET | `/api/auth/me` | ✅ | None | Get current user |

---

## Staff Management Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/staff` | `user.account.read` | 🟢 | List all staff |
| POST | `/api/staff` | `user.account.create` | 🟠 | Create new staff |
| GET | `/api/staff/:id` | `user.account.read` | 🟢 | Get staff details |
| PUT | `/api/staff/:id` | `user.account.update` | 🟠 | Update staff |
| DELETE | `/api/staff/:id` | `user.account.delete` | 🔴 | Delete staff |
| PUT | `/api/staff/:id/role` | `user.role.assign` | 🔴 | Change role |
| POST | `/api/staff/:id/reset-password` | `user.password.reset` | 🟠 | Reset password |
| POST | `/api/staff/:id/lock` | `user.auth.lock` | 🟠 | Lock account |
| POST | `/api/staff/:id/unlock` | `user.auth.unlock` | 🟠 | Unlock account |

### Special Rules

- **Self-access**: Users can access their own profile with `user.account.read_self`
- **Self-update**: Users can update their own profile with `user.account.update_self`
- **Password change**: Users can change their own password with `user.password.change_self`

---

## Borrower Management Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/borrowers` | `borrower.profile.read` | 🟢 | List all borrowers |
| POST | `/api/borrowers` | `borrower.profile.create` | 🟡 | Create borrower |
| GET | `/api/borrowers/:id` | `borrower.profile.read` | 🟢 | Get borrower details |
| PUT | `/api/borrowers/:id` | `borrower.profile.update` | 🟡 | Update borrower |
| DELETE | `/api/borrowers/:id` | `borrower.profile.delete` | 🟠 | Delete borrower |
| PUT | `/api/borrowers/:id/status` | `borrower.status.update` | 🟡 | Change status |

### Query Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `status` | Filter by status | `?status=active` |
| `search` | Search by name/code | `?search=john` |
| `limit` | Pagination limit | `?limit=50` |
| `offset` | Pagination offset | `?offset=100` |

---

## Loan Management Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/loans` | `loan.application.read` | 🟢 | List all loans |
| POST | `/api/loans` | `loan.application.create` | 🟡 | Create loan |
| GET | `/api/loans/:id` | `loan.application.read` | 🟢 | Get loan details |
| PUT | `/api/loans/:id` | `loan.application.update` | 🟡 | Update loan |
| POST | `/api/loans/:id/approve` | `loan.application.approve` | 🟠 | Approve loan |
| POST | `/api/loans/:id/reject` | `loan.application.reject` | 🟡 | Reject loan |
| POST | `/api/loans/:id/disburse` | `loan.disbursement.process` | 🟠 | Process disbursement |

### Foreclosure Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| POST | `/api/loans/:id/foreclosure/initiate` | `loan.foreclosure.initiate` | 🟡 | Start foreclosure |
| POST | `/api/loans/:id/foreclosure/complete` | `loan.foreclosure.complete` | 🟠 | Complete foreclosure |
| POST | `/api/foreclosure` | `loan.foreclosure.complete` | 🟠 | Process foreclosure |

### Repayment Schedule Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/loans/:id/schedule` | `loan.schedule.view` | 🟢 | View schedule |
| POST | `/api/loans/:id/schedule/generate` | `loan.schedule.generate` | 🟡 | Generate schedule |
| GET | `/api/repayment-schedule` | `loan.schedule.view` | 🟢 | List all schedules |
| GET | `/api/repayment-schedule/:id` | `loan.schedule.view` | 🟢 | Get schedule |

---

## Collection Management Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/collections` | `collection.payment.read` | 🟢 | List all collections |
| POST | `/api/collections` | `collection.payment.create` | 🟡 | Record payment |
| GET | `/api/collections/:id` | `collection.payment.read` | 🟢 | Get collection details |
| PUT | `/api/collections/:id` | `collection.payment.update` | 🟠 | Update collection |
| POST | `/api/collections/:id/void` | `collection.payment.void` | 🔴 | Void payment |
| PUT | `/api/collections/:id/realization` | `collection.realization.update` | 🟡 | Update realization |

### Bulk Operations

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| POST | `/api/collections/bulk` | `collection.payment.create` | 🟡 | Bulk record payments |

---

## Configuration Endpoints

### Loan Types

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/loan-types` | `config.loantype.read` | 🟢 | List loan types |
| POST | `/api/loan-types` | `config.loantype.create` | 🟡 | Create loan type |
| GET | `/api/loan-types/:id` | `config.loantype.read` | 🟢 | Get loan type |
| PUT | `/api/loan-types/:id` | `config.loantype.update` | 🟡 | Update loan type |
| DELETE | `/api/loan-types/:id` | `config.loantype.delete` | 🟠 | Delete loan type |

### Repayment Methods

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/repayment-methods` | `config.repaymentmethod.read` | 🟢 | List all methods (includes code/Method ID) |
| POST | `/api/repayment-methods` | `config.repaymentmethod.create` | 🟡 | Create method (auto-generates code RM####) |
| GET | `/api/repayment-methods/:id` | `config.repaymentmethod.read` | 🟢 | Get single method |
| PUT | `/api/repayment-methods/:id` | `config.repaymentmethod.update` | 🟡 | Update method (use for enable/disable) |
| DELETE | `/api/repayment-methods/:id` | N/A | ⛔ | **DISABLED** - Returns 403. Use PUT with isActive=false instead |

> **Note:** Repayment methods use soft-delete only. To disable a method, send PUT with `{ isActive: false }`. Hard delete is not allowed to maintain data integrity for historical collections.

---

## Report Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/dashboard` | `report.dashboard.view` | 🟢 | Dashboard data |
| GET | `/api/reports/borrowers` | `report.borrower.view` | 🟢 | Borrower reports |
| GET | `/api/reports/loans` | `report.loan.view` | 🟢 | Loan reports |
| GET | `/api/reports/collections` | `report.collection.view` | 🟢 | Collection reports |
| POST | `/api/reports/custom` | `report.custom.create` | 🟡 | Custom report |
| GET | `/api/reports/export/csv` | `report.export.csv` | 🟠 | Export as CSV |
| GET | `/api/reports/export/pdf` | `report.export.pdf` | 🟠 | Export as PDF |

---

## Audit Endpoints

| Method | Endpoint | Permission | Risk | Description |
|--------|----------|------------|:----:|-------------|
| GET | `/api/audit/logs` | `audit.log.view` | 🟡 | View audit logs |
| GET | `/api/audit/logs/export` | `audit.log.export` | 🟠 | Export audit logs |
| GET | `/api/audit/stats` | `audit.stats.view` | 🟢 | View statistics |
| GET | `/api/audit/activity` | `audit.activity.view` | 🟢 | Recent activity |

---

## Endpoint Security by Role

### Admin (All Endpoints) ✅
Admins have access to all 52 endpoints.

### Manager (Most Endpoints)

**Cannot Access:**
| Method | Endpoint | Required Permission |
|--------|----------|---------------------|
| POST | `/api/staff` | `user.account.create` |
| PUT | `/api/staff/:id` | `user.account.update` |
| DELETE | `/api/staff/:id` | `user.account.delete` |
| PUT | `/api/staff/:id/role` | `user.role.assign` |
| POST | `/api/staff/:id/reset-password` | `user.password.reset` |
| POST | `/api/staff/:id/lock` | `user.auth.lock` |
| POST | `/api/staff/:id/unlock` | `user.auth.unlock` |
| GET | `/api/audit/logs/export` | `audit.log.export` |

### Staff (Limited Endpoints)

**Can Access:**
| Category | Endpoints |
|----------|-----------|
| Self | Own profile, own password change |
| Borrowers | Create, read, update |
| Loans | Create, read, view schedule |
| Collections | Create, read |
| Config | Read only |
| Reports | View dashboard and basic reports |
| Audit | Activity only |

---

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Authentication required",
  "code": "AUTH_REQUIRED"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Insufficient permissions",
  "code": "FORBIDDEN",
  "requiredPermission": "user.account.create"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Resource not found",
  "code": "NOT_FOUND"
}
```

---

## Rate Limiting

| Endpoint Type | Limit | Window |
|---------------|-------|--------|
| Auth endpoints | 10 | 1 minute |
| Read endpoints | 100 | 1 minute |
| Write endpoints | 50 | 1 minute |
| Export endpoints | 5 | 1 minute |

---

## Request Headers

All authenticated requests must include:

```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

---

## Complete Endpoint Count

| Domain | GET | POST | PUT | DELETE | Total |
|--------|-----|------|-----|--------|-------|
| Auth | 1 | 2 | 0 | 0 | 3 |
| Staff | 2 | 3 | 2 | 1 | 8 |
| Borrowers | 2 | 1 | 2 | 1 | 6 |
| Loans | 4 | 4 | 1 | 0 | 9 |
| Collections | 2 | 2 | 2 | 0 | 6 |
| Loan Types | 2 | 1 | 1 | 1 | 5 |
| Repayment Methods | 2 | 1 | 1 | 1 | 5 |
| Reports | 5 | 1 | 0 | 0 | 6 |
| Audit | 4 | 0 | 0 | 0 | 4 |
| **Total** | **24** | **15** | **9** | **4** | **52** |

---

*Document Version: 1.0*
*Last Updated: December 24, 2025*
