# ⚡ Quick Reference Card

> One-page cheat sheet for the permission system

---

## Permission Format

```
<domain>.<resource>.<action>
```

Examples:
- `loan.application.create`
- `user.account.delete`
- `collection.payment.void`

---

## Roles at a Glance

| Role | Staff Mgmt | Borrowers | Loans | Collections | Config | Reports | Audit |
|------|:----------:|:---------:|:-----:|:-----------:|:------:|:-------:|:-----:|
| **Admin** | Full | Full | Full | Full | Full | Full | Full |
| **Manager** | View | Full | Full | Full | Full | Full | View |
| **Staff** | Self | CRU | CR | CR | View | View | Activity |

**Legend**: Full = CRUD, CRU = Create/Read/Update, CR = Create/Read, View = Read-only

---

## Risk Level Indicators

| Symbol | Level | Count | Meaning |
|:------:|-------|:-----:|---------|
| 🔴 | Critical | 9 | Highest security risk |
| 🟠 | High | 17 | Significant risk |
| 🟡 | Medium | 13 | Moderate risk |
| 🟢 | Low | 16 | Minimal risk |

---

## Backend Quick Reference

### Import
```javascript
import { 
  P, authenticate, requirePermission, 
  adminOnly, selfOrAdmin 
} from './security/index.js';
```

### Protect Route
```javascript
router.post('/loans', 
  authenticate, 
  requirePermission(P.LOAN.APPLICATION.CREATE),
  handler
);
```

### Admin Only
```javascript
router.delete('/staff/:id', authenticate, adminOnly, handler);
```

### Self or Admin
```javascript
router.get('/staff/:id', authenticate, selfOrAdmin('id'), handler);
```

---

## Frontend Quick Reference

### Import
```tsx
import { usePermissions, Can, P } from '@/hooks/usePermissions';
```

### Permission Check
```tsx
<Can permission={P.LOAN.APPLICATION.APPROVE}>
  <ApproveButton />
</Can>
```

### Multiple (ANY)
```tsx
<CanAny permissions={[P.REPORT.EXPORT.CSV, P.REPORT.EXPORT.PDF]}>
  <ExportMenu />
</CanAny>
```

### Multiple (ALL)
```tsx
<CanAll permissions={[P.LOAN.APPLICATION.APPROVE, P.LOAN.DISBURSEMENT.PROCESS]}>
  <QuickDisburseButton />
</CanAll>
```

### Hook Usage
```tsx
const { can, isAdmin } = usePermissions();
if (can(P.BORROWER.PROFILE.DELETE)) { /* ... */ }
```

---

## Key Permission Codes

### User Management (Admin Only)
| Code | Action |
|------|--------|
| `user.account.create` | Create users |
| `user.account.delete` | Delete users |
| `user.role.assign` | Assign roles |
| `user.password.reset` | Reset passwords |

### Loans (Manager+)
| Code | Action |
|------|--------|
| `loan.application.approve` | Approve loans |
| `loan.disbursement.process` | Disburse funds |
| `loan.foreclosure.complete` | Foreclosure |

### Collections (Manager+)
| Code | Action |
|------|--------|
| `collection.payment.void` | Void payments |
| `collection.payment.update` | Edit payments |

### Self-Service (All Roles)
| Code | Action |
|------|--------|
| `user.account.read_self` | View own profile |
| `user.account.update_self` | Edit own profile |
| `user.password.change_self` | Change password |

---

## HTTP Error Codes

| Code | Meaning | Response |
|:----:|---------|----------|
| 401 | Not authenticated | Redirect to login |
| 403 | No permission | Show error, stay on page |
| 404 | Not found | Show 404 page |

---

## Run Security Tests

```powershell
node tests/security/negative-permission-tests.js
```

Expected: **50 tests, 100% pass rate**

---

## Common Patterns

### Show/Hide Button
```tsx
{can(P.BORROWER.PROFILE.DELETE) && <DeleteButton />}
```

### Conditional Navigation
```tsx
{can(P.USER.ACCOUNT.READ) && <NavLink to="/staff">Staff</NavLink>}
```

### Protected Route
```tsx
<Route path="/audit" element={
  <ProtectedRoute permission={P.AUDIT.LOG.VIEW}>
    <AuditPage />
  </ProtectedRoute>
} />
```

---

## File Locations

| File | Purpose |
|------|---------|
| `backend/security/permissions.js` | Permission definitions |
| `backend/security/roles.js` | Role mappings |
| `backend/security/mappings.js` | API/UI mappings |
| `backend/security/enforcement.js` | Middleware |
| `backend/security/validator.js` | Startup validation |
| `src/hooks/usePermissions.tsx` | Frontend hook |

---

## Domain Summary

| Domain | Permissions | Description |
|--------|:-----------:|-------------|
| admin | 1 | System admin |
| user | 15 | User management |
| borrower | 5 | Borrower mgmt |
| loan | 10 | Loan operations |
| collection | 5 | Payments |
| config | 8 | Configuration |
| report | 7 | Reports/Export |
| audit | 4 | Audit logs |
| **Total** | **55** | |

---

## Security Contacts

- **Security Issues**: Report to admin immediately
- **Permission Changes**: Requires code change + testing + rebuild
- **Audit Log Access**: Admin only for exports

---

*Version 1.0 | December 2025*
