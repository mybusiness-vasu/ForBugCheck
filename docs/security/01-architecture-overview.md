# 🏗️ Security Architecture Overview

## Introduction

The Microfinance Application uses a **Role-Based Access Control (RBAC)** system with a strict permission taxonomy. This document explains how all the pieces fit together.

---

## System Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              USER REQUEST                                       │
│                     (Frontend button click, API call)                           │
└─────────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          FRONTEND CHECK (UI Layer)                              │
│                                                                                 │
│   • usePermissions() hook checks if user can see the button/action              │
│   • If NO → Button is hidden, action is disabled                                │
│   • If YES → Button is shown, request proceeds                                  │
│                                                                                 │
│   ⚠️  NOTE: This is UI convenience only - NOT a security barrier!               │
└─────────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          BACKEND AUTHENTICATION                                 │
│                          (authenticate middleware)                              │
│                                                                                 │
│   1. Check for session token or X-User headers                                  │
│   2. Validate the user exists and is active                                     │
│   3. Attach user info to request (req.user)                                     │
│                                                                                 │
│   If FAIL → Return 401 Unauthorized                                             │
└─────────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          BACKEND AUTHORIZATION                                  │
│                       (requirePermission middleware)                            │
│                                                                                 │
│   1. Get user's role from req.user                                              │
│   2. Look up permissions for that role                                          │
│   3. Check if required permission is in the list                                │
│   4. Special case: admin.system.all grants everything                           │
│                                                                                 │
│   If FAIL → Return 403 Forbidden                                                │
│   If PASS → Continue to route handler                                           │
└─────────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          BUSINESS LOGIC                                         │
│                       (Route handler function)                                  │
│                                                                                 │
│   • Perform the actual operation                                                │
│   • Log audit trail for high-risk actions                                       │
│   • Return response to user                                                     │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Permission Registry (`permissions.js`)
**The Single Source of Truth**

Every permission in the system is defined here and ONLY here. Each permission has:

| Property | Description | Example |
|----------|-------------|---------|
| `code` | Unique identifier | `loan.application.approve` |
| `description` | Human-readable explanation | "Approve loan applications" |
| `apiEndpoints` | Backend routes this protects | `['POST /api/loans/:id/approve']` |
| `uiComponents` | UI elements this enables | `['LoanApproveButton']` |
| `riskLevel` | Security classification | `high` |
| `auditRequired` | Must log when used? | `true` |

### 2. Role Definitions (`roles.js`)
**Who Can Do What**

Three roles exist, each with an explicit list of permissions:

```
ADMIN
├── All 55 permissions
├── Including admin.system.all (master override)
└── Can manage other users

MANAGER
├── ~40 permissions
├── All business operations
├── CANNOT manage users
└── CANNOT access admin.system.all

STAFF
├── ~20 permissions
├── Create/Read operations only
├── CANNOT delete anything
└── CANNOT approve loans
```

### 3. Enforcement Middleware (`enforcement.js`)
**The Security Gate**

Middleware functions that protect API routes:

| Middleware | Purpose | Use Case |
|------------|---------|----------|
| `authenticate` | Verify user is logged in | All protected routes |
| `requirePermission(perm)` | Check specific permission | Most routes |
| `adminOnly` | Only allow admin role | User management |
| `selfOrAdmin` | Allow self-access or admin | Profile updates |

### 4. Mappings (`mappings.js`)
**Permission-to-Route Connection**

Maps which permissions protect which API endpoints and enable which UI components. This creates the connection between the permission taxonomy and actual code.

### 5. Validator (`validator.js`)
**Startup Health Check**

Runs when the application starts to ensure:
- All permissions are properly defined
- All roles reference valid permissions
- No orphan (unused) permissions exist
- All API mappings are valid

**If validation fails, the application will NOT start.**

---

## Security Principles Explained

### 1. Fail-Closed

```
IF permission_check_fails:
    RETURN "Access Denied"    # ← Default behavior

# Permission must be EXPLICITLY granted
# Absence of permission = NO access
```

### 2. Defense in Depth

```
Layer 1: Frontend hides UI elements (convenience)
Layer 2: Backend authentication (identity check)
Layer 3: Backend authorization (permission check)
Layer 4: Business logic validation (data integrity)
```

### 3. No Wildcards

```javascript
// ❌ WRONG - wildcards are NOT allowed
permissions: ['loan.*', 'user:*']

// ✅ CORRECT - explicit enumeration
permissions: [
  'loan.application.create',
  'loan.application.read',
  'loan.application.update',
  'loan.application.approve'
]
```

### 4. Audit Trail

High-risk operations are automatically logged:

```
WHO:    admin (user_id: 1)
WHAT:   loan.application.approve
WHEN:   2025-12-24 10:30:45
WHERE:  POST /api/loans/123/approve
BEFORE: status='pending'
AFTER:  status='approved'
```

---

## Data Flow Example

**Scenario**: A manager wants to approve a loan

```
1. MANAGER clicks "Approve Loan" button in UI

2. FRONTEND checks: Can manager see this button?
   → usePermissions().can('loan.application.approve')
   → YES, manager has this permission
   → Button is visible and enabled

3. MANAGER clicks the button, triggering:
   POST /api/loans/123/approve

4. BACKEND receives request

5. AUTHENTICATE middleware:
   → Extract user from session/headers
   → Find user in database
   → Verify status = 'active'
   → Attach to req.user

6. AUTHORIZE middleware (requirePermission):
   → Get role: 'manager'
   → Get manager's permissions: [list of ~40]
   → Check: 'loan.application.approve' in list?
   → YES! Permission granted

7. ROUTE HANDLER executes:
   → Update loan status to 'approved'
   → Log audit trail (high-risk action)
   → Return success response

8. FRONTEND shows success message
```

---

## File Structure

```
backend/security/
├── index.js          # Main entry point - import from here
├── permissions.js    # ⭐ SINGLE SOURCE OF TRUTH for all permissions
├── roles.js          # Role definitions and permission assignments
├── mappings.js       # Permission → API → UI connections
├── enforcement.js    # Express middleware for auth/authz
└── validator.js      # Startup validation

src/hooks/
└── usePermissions.tsx  # React hook for frontend permission checks

tests/security/
└── negative-permission-tests.js  # Tests that prove access is blocked
```

---

## Risk Levels

| Level | Description | Examples | Audit Required |
|-------|-------------|----------|----------------|
| **CRITICAL** | System-breaking if misused | Delete users, Assign roles | ✅ Always |
| **HIGH** | Financial/data impact | Approve loans, Void payments | ✅ Always |
| **MEDIUM** | Normal operations | Create borrowers, Update records | ✅ Usually |
| **LOW** | Read-only operations | View data, View reports | ❌ Optional |

---

## Next Steps

- Read [Permission Catalog](02-permission-catalog.md) for the complete list of permissions
- Read [Role Definitions](03-role-definitions.md) to understand what each role can do
- Read [Implementation Guide](06-implementation-guide.md) for code examples

---

*Document Version: 1.0*
*Last Updated: December 24, 2025*
