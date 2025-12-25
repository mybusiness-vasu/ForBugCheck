/**
 * PERMISSIONS HOOK
 * ================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: 2025-12-25T13:24:41.284Z
 */

import { createContext, useContext, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';

// =============================================================================
// PERMISSION CODES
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
} as const;

// =============================================================================
// ROLE -> PERMISSION MAPPINGS
// =============================================================================

const ROLE_PERMISSIONS: Record<string, string[]> = {
  'admin': [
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
    'audit.activity.view',
  ],
  'staff': [
    'user.account.read_self',
    'user.account.update_self',
    'user.password.change_self',
    'user.permission.view',
    'borrower.profile.create',
    'borrower.profile.read',
    'borrower.profile.update',
    'loan.application.create',
    'loan.application.read',
    'loan.schedule.view',
    'collection.payment.create',
    'collection.payment.read',
    'config.loantype.read',
    'config.repaymentmethod.read',
    'report.dashboard.view',
    'report.borrower.view',
    'report.loan.view',
    'report.collection.view',
    'audit.activity.view',
  ],
};

// =============================================================================
// TYPES
// =============================================================================

type PermissionCode = string;

interface UsePermissionsReturn {
  can: (permission: PermissionCode) => boolean;
  canAll: (permissions: PermissionCode[]) => boolean;
  canAny: (permissions: PermissionCode[]) => boolean;
  isAdmin: boolean;
  userRole: string | null;
  userPermissions: string[];
  P: typeof P;
}

// =============================================================================
// HOOK
// =============================================================================

export function usePermissions(): UsePermissionsReturn {
  const { user } = useAuth();
  
  const userRole = user?.role || null;
  const userPermissions = userRole ? (ROLE_PERMISSIONS[userRole] || []) : [];
  const isAdmin = userRole === 'admin';
  
  const can = (permission: PermissionCode): boolean => {
    if (!userRole) return false;
    return userPermissions.includes(permission);
  };
  
  const canAll = (permissions: PermissionCode[]): boolean => {
    if (!userRole) return false;
    return permissions.every(p => userPermissions.includes(p));
  };
  
  const canAny = (permissions: PermissionCode[]): boolean => {
    if (!userRole) return false;
    return permissions.some(p => userPermissions.includes(p));
  };
  
  return {
    can,
    canAll,
    canAny,
    isAdmin,
    userRole,
    userPermissions,
    P
  };
}

// =============================================================================
// COMPONENTS
// =============================================================================

interface CanProps {
  permission: PermissionCode;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Can({ permission, children, fallback = null }: CanProps) {
  const { can } = usePermissions();
  return can(permission) ? <>{children}</> : <>{fallback}</>;
}

interface CanAllProps {
  permissions: PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function CanAll({ permissions, children, fallback = null }: CanAllProps) {
  const { canAll } = usePermissions();
  return canAll(permissions) ? <>{children}</> : <>{fallback}</>;
}

interface CanAnyProps {
  permissions: PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function CanAny({ permissions, children, fallback = null }: CanAnyProps) {
  const { canAny } = usePermissions();
  return canAny(permissions) ? <>{children}</> : <>{fallback}</>;
}

interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  const { isAdmin } = usePermissions();
  return isAdmin ? <>{children}</> : <>{fallback}</>;
}

export default usePermissions;
