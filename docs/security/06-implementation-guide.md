# 🔧 Implementation Guide

## Overview

This guide provides code examples and patterns for implementing the permission system in both backend (Express.js) and frontend (React/TypeScript) code.

---

## Backend Implementation

### Importing the Security Module

```javascript
import { 
  // Permissions
  PERMISSIONS,
  P,
  getPermissionsByRisk,
  
  // Roles
  ROLES,
  roleHasPermission,
  
  // Middleware
  authenticate,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
  adminOnly,
  selfOrAdmin,
  
  // Validation
  initializeSecurity
} from './security/index.js';
```

### Initializing the Security System

**This MUST be done at server startup!**

```javascript
// server/index.js
import express from 'express';
import { initializeSecurity } from './security/index.js';

const app = express();

// Initialize security FIRST
initializeSecurity();

// Rest of your setup...
```

### Protecting Routes

#### Single Permission

```javascript
import { authenticate, requirePermission, P } from './security/index.js';

// Protect a route with a single permission
router.get('/loans', 
  authenticate, 
  requirePermission(P.LOAN.APPLICATION.READ),
  async (req, res) => {
    const loans = await getLoansList();
    res.json({ success: true, data: loans });
  }
);

// Create operation
router.post('/loans',
  authenticate,
  requirePermission(P.LOAN.APPLICATION.CREATE),
  async (req, res) => {
    const loan = await createLoan(req.body);
    res.json({ success: true, data: loan });
  }
);

// Delete operation (high risk)
router.delete('/borrowers/:id',
  authenticate,
  requirePermission(P.BORROWER.PROFILE.DELETE),
  async (req, res) => {
    await deleteBorrower(req.params.id);
    res.json({ success: true });
  }
);
```

#### Multiple Permissions (ALL Required)

```javascript
import { requireAllPermissions, P } from './security/index.js';

// User needs BOTH permissions
router.post('/loans/:id/quick-disburse',
  authenticate,
  requireAllPermissions([
    P.LOAN.APPLICATION.APPROVE,
    P.LOAN.DISBURSEMENT.PROCESS
  ]),
  async (req, res) => {
    await approveLoan(req.params.id);
    await disburseLoan(req.params.id);
    res.json({ success: true });
  }
);
```

#### Multiple Permissions (ANY Required)

```javascript
import { requireAnyPermission, P } from './security/index.js';

// User needs AT LEAST ONE permission
router.get('/reports/export',
  authenticate,
  requireAnyPermission([
    P.REPORT.EXPORT.CSV,
    P.REPORT.EXPORT.PDF
  ]),
  async (req, res) => {
    const report = await generateReport(req.query);
    res.json({ success: true, data: report });
  }
);
```

#### Admin Only

```javascript
import { adminOnly, P } from './security/index.js';

// Only admins can access
router.delete('/staff/:id',
  authenticate,
  adminOnly,
  async (req, res) => {
    await deleteStaff(req.params.id);
    res.json({ success: true });
  }
);
```

#### Self or Admin Pattern

```javascript
import { selfOrAdmin, P } from './security/index.js';

// User can access their own resource OR must be admin
router.get('/staff/:id',
  authenticate,
  selfOrAdmin('id'), // 'id' is the param name
  async (req, res) => {
    const staff = await getStaffById(req.params.id);
    res.json({ success: true, data: staff });
  }
);
```

### Permission Checking in Code

```javascript
import { roleHasPermission, P } from './security/index.js';

async function processLoanApproval(userId, loanId) {
  const user = await getUserById(userId);
  
  // Check if user can approve
  if (!roleHasPermission(user.role, P.LOAN.APPLICATION.APPROVE)) {
    throw new Error('User cannot approve loans');
  }
  
  // Check risk level for additional validation
  const permission = PERMISSIONS[P.LOAN.APPLICATION.APPROVE];
  if (permission.riskLevel === 'critical' || permission.riskLevel === 'high') {
    // Log this high-risk action
    await logAuditEvent({
      action: P.LOAN.APPLICATION.APPROVE,
      userId,
      loanId,
      riskLevel: permission.riskLevel
    });
  }
  
  await approveLoan(loanId);
}
```

### Creating Audit Logs

```javascript
import { P, PERMISSIONS } from './security/index.js';

function createAuditMiddleware(permissionCode) {
  return async (req, res, next) => {
    const permission = PERMISSIONS[permissionCode];
    
    // Log before executing
    await auditLog.create({
      action: permissionCode,
      userId: req.user.id,
      userRole: req.user.role,
      riskLevel: permission.riskLevel,
      targetResource: req.params.id,
      requestBody: req.body,
      timestamp: new Date(),
      ip: req.ip
    });
    
    next();
  };
}

// Usage
router.delete('/borrowers/:id',
  authenticate,
  requirePermission(P.BORROWER.PROFILE.DELETE),
  createAuditMiddleware(P.BORROWER.PROFILE.DELETE),
  deleteBorrowerHandler
);
```

---

## Frontend Implementation

### Setting Up the Permission Hook

The `usePermissions` hook is already created at `src/hooks/usePermissions.tsx`.

### Using Permission Components

#### Basic Permission Check

```tsx
import { Can, P } from '@/hooks/usePermissions';

function BorrowerActions({ borrowerId }) {
  return (
    <div className="flex gap-2">
      {/* Always visible */}
      <Button onClick={() => view(borrowerId)}>View</Button>
      
      {/* Only if user can update */}
      <Can permission={P.BORROWER.PROFILE.UPDATE}>
        <Button onClick={() => edit(borrowerId)}>Edit</Button>
      </Can>
      
      {/* Only if user can delete */}
      <Can permission={P.BORROWER.PROFILE.DELETE}>
        <Button variant="destructive" onClick={() => remove(borrowerId)}>
          Delete
        </Button>
      </Can>
    </div>
  );
}
```

#### Multiple Permissions - ANY

```tsx
import { CanAny, P } from '@/hooks/usePermissions';

function ExportButton() {
  return (
    <CanAny permissions={[P.REPORT.EXPORT.CSV, P.REPORT.EXPORT.PDF]}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Export</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <Can permission={P.REPORT.EXPORT.CSV}>
            <DropdownMenuItem onClick={exportCSV}>
              Export as CSV
            </DropdownMenuItem>
          </Can>
          <Can permission={P.REPORT.EXPORT.PDF}>
            <DropdownMenuItem onClick={exportPDF}>
              Export as PDF
            </DropdownMenuItem>
          </Can>
        </DropdownMenuContent>
      </DropdownMenu>
    </CanAny>
  );
}
```

#### Multiple Permissions - ALL

```tsx
import { CanAll, P } from '@/hooks/usePermissions';

function QuickApproveAndDisburse({ loanId }) {
  return (
    <CanAll permissions={[
      P.LOAN.APPLICATION.APPROVE,
      P.LOAN.DISBURSEMENT.PROCESS
    ]}>
      <Button onClick={() => quickApproveDisburse(loanId)}>
        Approve & Disburse
      </Button>
    </CanAll>
  );
}
```

#### Admin Only Content

```tsx
import { AdminOnly } from '@/hooks/usePermissions';

function SettingsPage() {
  return (
    <div>
      <h1>Settings</h1>
      
      {/* Everyone sees this */}
      <ProfileSettings />
      
      {/* Only admins see this */}
      <AdminOnly>
        <SystemSettings />
        <DangerZone />
      </AdminOnly>
    </div>
  );
}
```

### Using the Hook Directly

```tsx
import { usePermissions, P } from '@/hooks/usePermissions';

function LoanDetails({ loan }) {
  const { can, canAll, canAny, isAdmin, user } = usePermissions();
  
  const canManageLoan = can(P.LOAN.APPLICATION.UPDATE);
  const canApproveLoan = can(P.LOAN.APPLICATION.APPROVE);
  const canExport = canAny([P.REPORT.EXPORT.CSV, P.REPORT.EXPORT.PDF]);
  
  return (
    <div>
      <h1>Loan #{loan.id}</h1>
      
      {/* Conditional rendering with hook */}
      {canManageLoan && (
        <Button onClick={() => editLoan(loan.id)}>Edit</Button>
      )}
      
      {canApproveLoan && loan.status === 'pending' && (
        <Button onClick={() => approveLoan(loan.id)}>Approve</Button>
      )}
      
      {/* Complex conditions */}
      {isAdmin && loan.status === 'approved' && (
        <Button variant="destructive" onClick={() => reverseLoan(loan.id)}>
          Reverse (Admin Only)
        </Button>
      )}
      
      {/* Show user's role */}
      <Badge>Your role: {user?.role}</Badge>
    </div>
  );
}
```

### Protected Routes

```tsx
import { usePermissions, P } from '@/hooks/usePermissions';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ permission, children }) {
  const { can, isAuthenticated } = usePermissions();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (!can(permission)) {
    return <Navigate to="/unauthorized" />;
  }
  
  return children;
}

// Usage in router
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/staff" element={
        <ProtectedRoute permission={P.USER.ACCOUNT.READ}>
          <StaffPage />
        </ProtectedRoute>
      } />
      
      <Route path="/audit" element={
        <ProtectedRoute permission={P.AUDIT.LOG.VIEW}>
          <AuditPage />
        </ProtectedRoute>
      } />
    </Routes>
  );
}
```

### Conditional Navigation

```tsx
import { usePermissions, P } from '@/hooks/usePermissions';

function Sidebar() {
  const { can, P } = usePermissions();
  
  const navItems = [
    { to: '/dashboard', label: 'Dashboard', permission: P.REPORT.DASHBOARD.VIEW },
    { to: '/borrowers', label: 'Borrowers', permission: P.BORROWER.PROFILE.READ },
    { to: '/loans', label: 'Loans', permission: P.LOAN.APPLICATION.READ },
    { to: '/collections', label: 'Collections', permission: P.COLLECTION.PAYMENT.READ },
    { to: '/staff', label: 'Staff', permission: P.USER.ACCOUNT.READ },
    { to: '/audit', label: 'Audit Logs', permission: P.AUDIT.LOG.VIEW },
  ];
  
  return (
    <nav>
      {navItems.filter(item => can(item.permission)).map(item => (
        <NavLink key={item.to} to={item.to}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
```

---

## Common Patterns

### 1. Show Different UI Based on Role

```tsx
function ActionButtons({ resourceId }) {
  const { can, isAdmin, P } = usePermissions();
  
  if (isAdmin) {
    return (
      <>
        <ViewButton id={resourceId} />
        <EditButton id={resourceId} />
        <DeleteButton id={resourceId} />
        <AdminPanelButton id={resourceId} />
      </>
    );
  }
  
  if (can(P.RESOURCE.UPDATE)) {
    return (
      <>
        <ViewButton id={resourceId} />
        <EditButton id={resourceId} />
      </>
    );
  }
  
  return <ViewButton id={resourceId} />;
}
```

### 2. Form Field Visibility

```tsx
function LoanForm({ loan }) {
  const { can, P } = usePermissions();
  
  return (
    <form>
      {/* Everyone can see/edit these */}
      <Input name="amount" label="Loan Amount" />
      <Input name="term" label="Term (months)" />
      
      {/* Only managers+ can set interest rate */}
      <Can permission={P.LOAN.APPLICATION.APPROVE}>
        <Input name="interestRate" label="Interest Rate" />
      </Can>
      
      {/* Only admins can see internal notes */}
      <AdminOnly>
        <Textarea name="internalNotes" label="Internal Notes" />
      </AdminOnly>
    </form>
  );
}
```

### 3. API Call with Permission Check

```tsx
function useDeleteBorrower() {
  const { can, P } = usePermissions();
  
  const deleteBorrower = async (id) => {
    // Double-check permission before API call
    if (!can(P.BORROWER.PROFILE.DELETE)) {
      throw new Error('Permission denied');
    }
    
    const response = await fetch(`/api/borrowers/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete borrower');
    }
    
    return response.json();
  };
  
  return {
    deleteBorrower,
    canDelete: can(P.BORROWER.PROFILE.DELETE)
  };
}
```

### 4. Confirmation Dialog with Risk Warning

```tsx
function HighRiskAction({ permission, onConfirm, children }) {
  const { can, getRiskLevel, P } = usePermissions();
  
  if (!can(permission)) return null;
  
  const riskLevel = getRiskLevel(permission);
  const isHighRisk = riskLevel === 'critical' || riskLevel === 'high';
  
  const handleClick = () => {
    if (isHighRisk) {
      const confirmed = window.confirm(
        `⚠️ This is a ${riskLevel}-risk action. Are you sure?`
      );
      if (!confirmed) return;
    }
    onConfirm();
  };
  
  return (
    <Button 
      variant={isHighRisk ? 'destructive' : 'default'}
      onClick={handleClick}
    >
      {children}
      {isHighRisk && <WarningIcon />}
    </Button>
  );
}
```

---

## Error Handling

### Backend Error Response

```javascript
// Unauthorized (not logged in)
{
  "success": false,
  "error": "Authentication required",
  "code": "UNAUTHORIZED"
}

// Forbidden (logged in but no permission)
{
  "success": false,
  "error": "You do not have permission to perform this action",
  "code": "FORBIDDEN",
  "requiredPermission": "loan.application.approve"
}
```

### Frontend Error Handling

```tsx
async function apiCall(endpoint, options) {
  const response = await fetch(endpoint, options);
  const data = await response.json();
  
  if (response.status === 401) {
    // Redirect to login
    window.location.href = '/login';
    return;
  }
  
  if (response.status === 403) {
    toast.error(`Permission denied: ${data.requiredPermission}`);
    return;
  }
  
  return data;
}
```

---

## Testing Your Implementation

```javascript
// Test that a route is protected
it('should require authentication', async () => {
  const response = await fetch('/api/loans');
  expect(response.status).toBe(401);
});

// Test permission enforcement
it('should deny staff from approving loans', async () => {
  const staffToken = await loginAs('staff');
  const response = await fetch('/api/loans/1/approve', {
    method: 'POST',
    headers: { Authorization: `Bearer ${staffToken}` }
  });
  expect(response.status).toBe(403);
});

// Test admin access
it('should allow admin to delete users', async () => {
  const adminToken = await loginAs('admin');
  const response = await fetch('/api/staff/2', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  expect(response.status).toBe(200);
});
```

---

*Document Version: 1.0*
*Last Updated: December 24, 2025*
