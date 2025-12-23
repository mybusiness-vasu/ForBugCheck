# Permission System Documentation

## Overview

This document describes the security permission taxonomy implemented for the Microfinance Software. The system follows strict security principles to ensure proper access control, auditability, and fail-closed enforcement.

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PERMISSION TAXONOMY                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │
│  │   permissions   │───▶│      roles      │◀───│    mappings     │         │
│  │      .js        │    │       .js       │    │       .js       │         │
│  └────────┬────────┘    └────────┬────────┘    └────────┬────────┘         │
│           │                      │                      │                   │
│           └──────────┬───────────┴───────────┬──────────┘                   │
│                      ▼                       ▼                              │
│              ┌─────────────────────────────────────────┐                    │
│              │            enforcement.js               │                    │
│              │     (Middleware + Validation)           │                    │
│              └────────────────────┬────────────────────┘                    │
│                                   │                                         │
│                                   ▼                                         │
│              ┌─────────────────────────────────────────┐                    │
│              │            validator.js                 │                    │
│              │      (Startup Validation)               │                    │
│              └─────────────────────────────────────────┘                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Security Rules Implemented

### Rule 1: Permission Format
Every permission follows the format: `<domain>.<resource>.<action>`

Examples:
- `user.account.create`
- `loan.application.approve`
- `report.data.export`

### Rule 2: Permission Metadata
Every permission has complete metadata:
- `code`: The permission code (e.g., `borrower.profile.create`)
- `description`: Human-readable description
- `apiEndpoints`: Array of API endpoints this permission grants access to
- `uiComponents`: Array of UI components this permission enables
- `riskLevel`: One of `low`, `medium`, `high`, `critical`
- `auditRequired`: Boolean indicating if actions require audit logging
- `domain`, `resource`, `action`: Parsed components

### Rule 3: Atomic Permissions Only
Roles ONLY reference atomic permissions. There are no permission groups like "user.manage".

❌ Wrong: `user.manage` (grouping)
✅ Correct: `user.account.create`, `user.account.read`, `user.account.update`, `user.account.delete`

### Rule 4: Explicit Enumeration
Roles list every single permission explicitly. No wildcards or inheritance.

```javascript
// CORRECT - explicit enumeration
staff: [
  'borrower.profile.create',
  'borrower.profile.read',
  'borrower.profile.update',
  // ... every permission listed
]

// WRONG - wildcard
staff: ['borrower.*']
```

### Rule 5: UI-Backend Linkage
Every permission is linked to specific API endpoints AND UI components:

```javascript
'borrower.profile.create': {
  apiEndpoints: ['POST /api/borrowers'],
  uiComponents: ['BorrowerForm', 'AddBorrowerButton']
}
```

### Rule 6: Fail-Closed
If a permission is not explicitly granted, access is DENIED by default.

### Rule 7: Startup Validation
On application startup, the validator ensures:
- All permissions have required fields
- All role mappings reference valid permissions
- No orphan permissions exist
- Permission format is correct

### Rule 8: Audit Trail
All high-risk operations are logged with:
- Who performed the action
- What was the action
- When it happened
- What changed

### Rule 9: Negative Tests
High-risk permissions include negative test cases proving unauthorized access is blocked.

### Rule 10: Single Source of Truth
`backend/security/permissions.js` is the ONLY place permissions are defined.

## Permission Domains

### Admin Domain (1 permission)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `admin.system.all` | Master override - grants all permissions | critical |

### User Domain (14 permissions)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `user.account.create` | Create new user accounts | high |
| `user.account.read` | View user account details | low |
| `user.account.update` | Modify user account information | medium |
| `user.account.delete` | Delete user accounts | critical |
| `user.account.list` | List all user accounts | low |
| `user.password.reset` | Reset other users' passwords | high |
| `user.password.change_own` | Change own password | low |
| `user.auth.login` | Authenticate to the system | low |
| `user.auth.logout` | End authenticated session | low |
| `user.role.assign` | Assign roles to users | critical |
| `user.role.revoke` | Remove roles from users | critical |
| `user.status.activate` | Activate user accounts | high |
| `user.status.deactivate` | Deactivate user accounts | high |
| `user.profile.view_own` | View own profile information | low |

### Borrower Domain (5 permissions)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `borrower.profile.create` | Register new borrowers | medium |
| `borrower.profile.read` | View borrower information | low |
| `borrower.profile.update` | Modify borrower details | medium |
| `borrower.profile.delete` | Remove borrower records | high |
| `borrower.status.modify` | Change borrower status | medium |

### Loan Domain (10 permissions)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `loan.application.create` | Create new loan applications | medium |
| `loan.application.read` | View loan details | low |
| `loan.application.update` | Modify loan applications | medium |
| `loan.application.delete` | Delete loan records | high |
| `loan.application.approve` | Approve loan applications | high |
| `loan.disbursement.process` | Process loan disbursement | high |
| `loan.foreclosure.request` | Request loan foreclosure | medium |
| `loan.foreclosure.process` | Process loan foreclosure | high |
| `loan.schedule.view` | View repayment schedules | low |
| `loan.schedule.regenerate` | Regenerate repayment schedules | medium |

### Collection Domain (5 permissions)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `collection.payment.create` | Record new payments | medium |
| `collection.payment.read` | View payment records | low |
| `collection.payment.update` | Modify payment records | high |
| `collection.payment.delete` | Delete payment records | high |
| `collection.realization.process` | Process payment realization | high |

### Config Domain (8 permissions)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `config.loantype.create` | Create new loan types | medium |
| `config.loantype.read` | View loan type configuration | low |
| `config.loantype.update` | Modify loan type settings | medium |
| `config.loantype.delete` | Delete loan types | high |
| `config.repaymentmethod.create` | Create repayment methods | medium |
| `config.repaymentmethod.read` | View repayment methods | low |
| `config.repaymentmethod.update` | Modify repayment methods | medium |
| `config.repaymentmethod.delete` | Delete repayment methods | high |

### Report Domain (7 permissions)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `report.dashboard.view` | View dashboard statistics | low |
| `report.borrower.generate` | Generate borrower reports | low |
| `report.loan.generate` | Generate loan reports | low |
| `report.collection.generate` | Generate collection reports | low |
| `report.custom.create` | Create custom reports | medium |
| `report.custom.view` | View custom reports | low |
| `report.data.export` | Export data to files | high |

### Audit Domain (4 permissions)
| Permission | Description | Risk Level |
|------------|-------------|------------|
| `audit.log.read` | View audit log entries | medium |
| `audit.log.export` | Export audit logs | high |
| `audit.stats.view` | View audit statistics | low |
| `audit.activity.monitor` | Monitor real-time activity | medium |

## Role Definitions

### Admin Role
**Total Permissions:** 48

Admin has full access to all system functions including:
- User management (create, delete, modify)
- Role and permission management
- All operational functions
- Audit log access and export
- System configuration

**Key Exclusive Permissions:**
- `admin.system.all` - Master override
- `user.account.delete`
- `user.role.assign` / `user.role.revoke`
- `audit.log.export`

### Manager Role
**Total Permissions:** 38

Manager has operational access but NO user management:
- Can approve loans
- Can process disbursements and foreclosures
- Can manage borrowers
- Can configure loan types and repayment methods
- Can view audit stats (but not export)
- Cannot create/delete users
- Cannot assign roles

### Staff Role
**Total Permissions:** 18

Staff has limited operational access:
- Can create borrowers and loans
- Can record payments
- Can view data and reports
- Cannot approve loans
- Cannot process foreclosures
- Cannot delete anything
- Cannot access audit logs

## API Endpoint Mapping

| Endpoint | Required Permission(s) |
|----------|----------------------|
| `GET /api/borrowers` | `borrower.profile.read` |
| `POST /api/borrowers` | `borrower.profile.create` |
| `PUT /api/borrowers/:id` | `borrower.profile.update` |
| `DELETE /api/borrowers/:id` | `borrower.profile.delete` |
| `GET /api/loans` | `loan.application.read` |
| `POST /api/loans` | `loan.application.create` |
| `PUT /api/loans/:id` | `loan.application.update` |
| `DELETE /api/loans/:id` | `loan.application.delete` |
| `POST /api/loans/:id/approve` | `loan.application.approve` |
| `GET /api/collections` | `collection.payment.read` |
| `POST /api/collections` | `collection.payment.create` |
| `PUT /api/collections/:id` | `collection.payment.update` |
| `DELETE /api/collections/:id` | `collection.payment.delete` |
| `GET /api/users` | `user.account.list` |
| `POST /api/users` | `user.account.create` |
| `PUT /api/users/:id` | `user.account.update` |
| `DELETE /api/users/:id` | `user.account.delete` |
| `GET /api/audit-logs` | `audit.log.read` |
| `GET /api/audit-logs/export` | `audit.log.export` |

## Usage Examples

### Backend Middleware

```javascript
import { authenticate, requirePermission } from './security/index.js';

// Protect a route with authentication + permission check
router.post('/borrowers', 
  authenticate, 
  requirePermission('borrower.profile.create'),
  async (req, res) => {
    // Only users with borrower.profile.create can reach here
  }
);

// Multiple permissions required (AND)
router.post('/loans/:id/approve',
  authenticate,
  requireAllPermissions(['loan.application.read', 'loan.application.approve']),
  async (req, res) => {
    // User needs BOTH permissions
  }
);

// Admin-only route
router.delete('/users/:id',
  authenticate,
  adminOnly,
  async (req, res) => {
    // Only admin role can access
  }
);
```

### Frontend Permission Check

```tsx
import { usePermissions, P, Can, AdminOnly } from '@/hooks/usePermissions';

function BorrowerList() {
  const { can } = usePermissions();
  
  return (
    <div>
      {/* Conditional rendering based on permission */}
      {can(P.BORROWER_PROFILE_CREATE) && (
        <Button>Add Borrower</Button>
      )}
      
      {/* Using Can component */}
      <Can permission={P.BORROWER_PROFILE_DELETE}>
        <Button variant="destructive">Delete</Button>
      </Can>
      
      {/* Admin-only content */}
      <AdminOnly>
        <Button>Manage Users</Button>
      </AdminOnly>
    </div>
  );
}
```

## Running Validation

```bash
# Run permission system validation
node -e "import('./backend/security/validator.js').then(m => m.validateOnStartup())"

# Run negative test cases
node tests/security/negative-permission-tests.js
```

## File Structure

```
backend/security/
├── index.js          # Main entry point, exports all modules
├── permissions.js    # Canonical permission registry (SINGLE SOURCE OF TRUTH)
├── roles.js          # Role-to-permission mapping
├── mappings.js       # Permission → API → UI mapping
├── enforcement.js    # Middleware for enforcing permissions
└── validator.js      # Startup validation

src/hooks/
└── usePermissions.tsx  # Frontend permission hook and components

tests/security/
└── negative-permission-tests.js  # Negative test cases for high-risk permissions
```

## Security Considerations

1. **Never trust frontend permission checks** - They are UI hints only. Backend ALWAYS re-validates.

2. **Last admin protection** - System prevents deletion/deactivation of the last admin user.

3. **Audit everything** - All high-risk operations are logged.

4. **Fail closed** - If permission check fails for any reason, access is denied.

5. **No permission inheritance** - Each role must explicitly list all permissions.

6. **Version control** - Permission changes should go through code review.

## Migration from Old System

The old RBAC system used permissions like `user:create`, `loan:approve`. The new system uses:
- `user.account.create` instead of `user:create`
- `loan.application.approve` instead of `loan:approve`

Old code importing from `utils/rbac.js` should be updated to use `security/index.js`.
