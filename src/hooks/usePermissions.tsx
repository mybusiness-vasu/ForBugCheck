/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PERMISSION HOOK - FRONTEND UI ENFORCEMENT
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * React hooks and utilities for enforcing permissions on UI components.
 * 
 * SECURITY RULE: UI must hide elements user cannot access.
 * This is DEFENSE-IN-DEPTH only - backend ALWAYS re-validates.
 * 
 * Usage:
 *   const { can, canAll, canAny } = usePermissions();
 *   {can('borrower.profile.create') && <CreateButton />}
 * 
 * Last Updated: 2025-12-24
 */

import { createContext, useContext, useMemo, ReactNode, useCallback } from 'react';

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION CODES (MIRROR OF BACKEND)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Permission codes - MUST match backend/security/permissions.js exactly
 */
export const P = {
  // Admin
  ADMIN_SYSTEM_ALL: 'admin.system.all',
  
  // User Management
  USER_ACCOUNT_CREATE: 'user.account.create',
  USER_ACCOUNT_READ: 'user.account.read',
  USER_ACCOUNT_UPDATE: 'user.account.update',
  USER_ACCOUNT_DELETE: 'user.account.delete',
  USER_ACCOUNT_LIST: 'user.account.list',
  USER_PASSWORD_RESET: 'user.password.reset',
  USER_PASSWORD_CHANGE_OWN: 'user.password.change_own',
  USER_AUTH_LOGIN: 'user.auth.login',
  USER_AUTH_LOGOUT: 'user.auth.logout',
  USER_ROLE_ASSIGN: 'user.role.assign',
  USER_ROLE_REVOKE: 'user.role.revoke',
  USER_STATUS_ACTIVATE: 'user.status.activate',
  USER_STATUS_DEACTIVATE: 'user.status.deactivate',
  USER_PROFILE_VIEW_OWN: 'user.profile.view_own',
  
  // Borrower Management
  BORROWER_PROFILE_CREATE: 'borrower.profile.create',
  BORROWER_PROFILE_READ: 'borrower.profile.read',
  BORROWER_PROFILE_UPDATE: 'borrower.profile.update',
  BORROWER_PROFILE_DELETE: 'borrower.profile.delete',
  BORROWER_STATUS_MODIFY: 'borrower.status.modify',
  
  // Loan Management
  LOAN_APPLICATION_CREATE: 'loan.application.create',
  LOAN_APPLICATION_READ: 'loan.application.read',
  LOAN_APPLICATION_UPDATE: 'loan.application.update',
  LOAN_APPLICATION_DELETE: 'loan.application.delete',
  LOAN_APPLICATION_APPROVE: 'loan.application.approve',
  LOAN_DISBURSEMENT_PROCESS: 'loan.disbursement.process',
  LOAN_FORECLOSURE_REQUEST: 'loan.foreclosure.request',
  LOAN_FORECLOSURE_PROCESS: 'loan.foreclosure.process',
  LOAN_SCHEDULE_VIEW: 'loan.schedule.view',
  LOAN_SCHEDULE_REGENERATE: 'loan.schedule.regenerate',
  
  // Collection Management
  COLLECTION_PAYMENT_CREATE: 'collection.payment.create',
  COLLECTION_PAYMENT_READ: 'collection.payment.read',
  COLLECTION_PAYMENT_UPDATE: 'collection.payment.update',
  COLLECTION_PAYMENT_DELETE: 'collection.payment.delete',
  COLLECTION_REALIZATION_PROCESS: 'collection.realization.process',
  
  // Configuration
  CONFIG_LOANTYPE_CREATE: 'config.loantype.create',
  CONFIG_LOANTYPE_READ: 'config.loantype.read',
  CONFIG_LOANTYPE_UPDATE: 'config.loantype.update',
  CONFIG_LOANTYPE_DELETE: 'config.loantype.delete',
  CONFIG_REPAYMENTMETHOD_CREATE: 'config.repaymentmethod.create',
  CONFIG_REPAYMENTMETHOD_READ: 'config.repaymentmethod.read',
  CONFIG_REPAYMENTMETHOD_UPDATE: 'config.repaymentmethod.update',
  CONFIG_REPAYMENTMETHOD_DELETE: 'config.repaymentmethod.delete',
  
  // Reports
  REPORT_DASHBOARD_VIEW: 'report.dashboard.view',
  REPORT_BORROWER_GENERATE: 'report.borrower.generate',
  REPORT_LOAN_GENERATE: 'report.loan.generate',
  REPORT_COLLECTION_GENERATE: 'report.collection.generate',
  REPORT_CUSTOM_CREATE: 'report.custom.create',
  REPORT_CUSTOM_VIEW: 'report.custom.view',
  REPORT_DATA_EXPORT: 'report.data.export',
  
  // Audit
  AUDIT_LOG_READ: 'audit.log.read',
  AUDIT_LOG_EXPORT: 'audit.log.export',
  AUDIT_STATS_VIEW: 'audit.stats.view',
  AUDIT_ACTIVITY_MONITOR: 'audit.activity.monitor'
} as const;

export type PermissionCode = typeof P[keyof typeof P];

// ═══════════════════════════════════════════════════════════════════════════════
// ROLE DEFINITIONS (MIRROR OF BACKEND)
// ═══════════════════════════════════════════════════════════════════════════════

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff'
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

/**
 * Role-to-permission mapping - MUST match backend/security/roles.js exactly
 */
export const ROLE_PERMISSIONS: Record<Role, PermissionCode[]> = {
  admin: [
    // Admin gets all permissions
    P.ADMIN_SYSTEM_ALL,
    P.USER_ACCOUNT_CREATE, P.USER_ACCOUNT_READ, P.USER_ACCOUNT_UPDATE, 
    P.USER_ACCOUNT_DELETE, P.USER_ACCOUNT_LIST, P.USER_PASSWORD_RESET,
    P.USER_PASSWORD_CHANGE_OWN, P.USER_AUTH_LOGIN, P.USER_AUTH_LOGOUT,
    P.USER_ROLE_ASSIGN, P.USER_ROLE_REVOKE, P.USER_STATUS_ACTIVATE,
    P.USER_STATUS_DEACTIVATE, P.USER_PROFILE_VIEW_OWN,
    P.BORROWER_PROFILE_CREATE, P.BORROWER_PROFILE_READ, P.BORROWER_PROFILE_UPDATE,
    P.BORROWER_PROFILE_DELETE, P.BORROWER_STATUS_MODIFY,
    P.LOAN_APPLICATION_CREATE, P.LOAN_APPLICATION_READ, P.LOAN_APPLICATION_UPDATE,
    P.LOAN_APPLICATION_DELETE, P.LOAN_APPLICATION_APPROVE, P.LOAN_DISBURSEMENT_PROCESS,
    P.LOAN_FORECLOSURE_REQUEST, P.LOAN_FORECLOSURE_PROCESS, P.LOAN_SCHEDULE_VIEW,
    P.LOAN_SCHEDULE_REGENERATE,
    P.COLLECTION_PAYMENT_CREATE, P.COLLECTION_PAYMENT_READ, P.COLLECTION_PAYMENT_UPDATE,
    P.COLLECTION_PAYMENT_DELETE, P.COLLECTION_REALIZATION_PROCESS,
    P.CONFIG_LOANTYPE_CREATE, P.CONFIG_LOANTYPE_READ, P.CONFIG_LOANTYPE_UPDATE,
    P.CONFIG_LOANTYPE_DELETE, P.CONFIG_REPAYMENTMETHOD_CREATE, P.CONFIG_REPAYMENTMETHOD_READ,
    P.CONFIG_REPAYMENTMETHOD_UPDATE, P.CONFIG_REPAYMENTMETHOD_DELETE,
    P.REPORT_DASHBOARD_VIEW, P.REPORT_BORROWER_GENERATE, P.REPORT_LOAN_GENERATE,
    P.REPORT_COLLECTION_GENERATE, P.REPORT_CUSTOM_CREATE, P.REPORT_CUSTOM_VIEW,
    P.REPORT_DATA_EXPORT,
    P.AUDIT_LOG_READ, P.AUDIT_LOG_EXPORT, P.AUDIT_STATS_VIEW, P.AUDIT_ACTIVITY_MONITOR
  ],
  manager: [
    // Manager - operational permissions, no user management
    P.USER_PASSWORD_CHANGE_OWN, P.USER_AUTH_LOGIN, P.USER_AUTH_LOGOUT,
    P.USER_PROFILE_VIEW_OWN, P.USER_ACCOUNT_LIST, P.USER_ACCOUNT_READ,
    P.BORROWER_PROFILE_CREATE, P.BORROWER_PROFILE_READ, P.BORROWER_PROFILE_UPDATE,
    P.BORROWER_PROFILE_DELETE, P.BORROWER_STATUS_MODIFY,
    P.LOAN_APPLICATION_CREATE, P.LOAN_APPLICATION_READ, P.LOAN_APPLICATION_UPDATE,
    P.LOAN_APPLICATION_DELETE, P.LOAN_APPLICATION_APPROVE, P.LOAN_DISBURSEMENT_PROCESS,
    P.LOAN_FORECLOSURE_REQUEST, P.LOAN_FORECLOSURE_PROCESS, P.LOAN_SCHEDULE_VIEW,
    P.LOAN_SCHEDULE_REGENERATE,
    P.COLLECTION_PAYMENT_CREATE, P.COLLECTION_PAYMENT_READ, P.COLLECTION_PAYMENT_UPDATE,
    P.COLLECTION_PAYMENT_DELETE, P.COLLECTION_REALIZATION_PROCESS,
    P.CONFIG_LOANTYPE_CREATE, P.CONFIG_LOANTYPE_READ, P.CONFIG_LOANTYPE_UPDATE,
    P.CONFIG_REPAYMENTMETHOD_CREATE, P.CONFIG_REPAYMENTMETHOD_READ,
    P.CONFIG_REPAYMENTMETHOD_UPDATE,
    P.REPORT_DASHBOARD_VIEW, P.REPORT_BORROWER_GENERATE, P.REPORT_LOAN_GENERATE,
    P.REPORT_COLLECTION_GENERATE, P.REPORT_CUSTOM_VIEW, P.REPORT_DATA_EXPORT,
    P.AUDIT_STATS_VIEW
  ],
  staff: [
    // Staff - read + create only, no delete, no sensitive operations
    P.USER_PASSWORD_CHANGE_OWN, P.USER_AUTH_LOGIN, P.USER_AUTH_LOGOUT,
    P.USER_PROFILE_VIEW_OWN,
    P.BORROWER_PROFILE_CREATE, P.BORROWER_PROFILE_READ, P.BORROWER_PROFILE_UPDATE,
    P.LOAN_APPLICATION_CREATE, P.LOAN_APPLICATION_READ,
    P.LOAN_SCHEDULE_VIEW, P.LOAN_FORECLOSURE_REQUEST,
    P.COLLECTION_PAYMENT_CREATE, P.COLLECTION_PAYMENT_READ,
    P.CONFIG_LOANTYPE_READ, P.CONFIG_REPAYMENTMETHOD_READ,
    P.REPORT_DASHBOARD_VIEW, P.REPORT_BORROWER_GENERATE, P.REPORT_LOAN_GENERATE,
    P.REPORT_COLLECTION_GENERATE
  ]
};

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION CONTEXT
// ═══════════════════════════════════════════════════════════════════════════════

interface User {
  id: number;
  username: string;
  role: Role;
  status: string;
}

interface PermissionContextType {
  user: User | null;
  permissions: PermissionCode[];
  can: (permission: PermissionCode) => boolean;
  canAll: (permissions: PermissionCode[]) => boolean;
  canAny: (permissions: PermissionCode[]) => boolean;
  isAdmin: () => boolean;
  isManager: () => boolean;
  isStaff: () => boolean;
  isSelf: (userId: number) => boolean;
  canAccessSelfOrAdmin: (userId: number) => boolean;
}

const PermissionContext = createContext<PermissionContextType | null>(null);

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION PROVIDER
// ═══════════════════════════════════════════════════════════════════════════════

interface PermissionProviderProps {
  children: ReactNode;
  user: User | null;
}

export function PermissionProvider({ children, user }: PermissionProviderProps) {
  // Get permissions for current user's role
  const permissions = useMemo<PermissionCode[]>(() => {
    if (!user || !user.role) return [];
    return ROLE_PERMISSIONS[user.role] || [];
  }, [user]);
  
  // Check single permission
  const can = useCallback((permission: PermissionCode): boolean => {
    if (!user || user.status !== 'active') return false;
    
    // Admin override - admin.system.all grants everything
    if (permissions.includes(P.ADMIN_SYSTEM_ALL)) return true;
    
    return permissions.includes(permission);
  }, [user, permissions]);
  
  // Check ALL permissions (AND logic)
  const canAll = useCallback((perms: PermissionCode[]): boolean => {
    return perms.every(p => can(p));
  }, [can]);
  
  // Check ANY permission (OR logic)
  const canAny = useCallback((perms: PermissionCode[]): boolean => {
    return perms.some(p => can(p));
  }, [can]);
  
  // Role checks
  const isAdmin = useCallback((): boolean => {
    return user?.role === ROLES.ADMIN;
  }, [user]);
  
  const isManager = useCallback((): boolean => {
    return user?.role === ROLES.MANAGER;
  }, [user]);
  
  const isStaff = useCallback((): boolean => {
    return user?.role === ROLES.STAFF;
  }, [user]);
  
  // Self check
  const isSelf = useCallback((userId: number): boolean => {
    return user?.id === userId;
  }, [user]);
  
  // Self or admin check
  const canAccessSelfOrAdmin = useCallback((userId: number): boolean => {
    return isSelf(userId) || isAdmin();
  }, [isSelf, isAdmin]);
  
  const value: PermissionContextType = {
    user,
    permissions,
    can,
    canAll,
    canAny,
    isAdmin,
    isManager,
    isStaff,
    isSelf,
    canAccessSelfOrAdmin
  };
  
  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOOK
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Main hook for accessing permission utilities
 * 
 * Usage:
 *   const { can, canAll, isAdmin } = usePermissions();
 *   
 *   // Single permission check
 *   if (can(P.BORROWER_PROFILE_CREATE)) { ... }
 *   
 *   // Multiple permissions (all required)
 *   if (canAll([P.LOAN_APPLICATION_CREATE, P.LOAN_APPLICATION_APPROVE])) { ... }
 *   
 *   // Multiple permissions (any required)
 *   if (canAny([P.USER_ACCOUNT_CREATE, P.USER_ACCOUNT_UPDATE])) { ... }
 */
export function usePermissions(): PermissionContextType {
  const context = useContext(PermissionContext);
  
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  
  return context;
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

interface CanProps {
  permission: PermissionCode;
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component for conditional rendering based on single permission
 * 
 * Usage:
 *   <Can permission={P.BORROWER_PROFILE_CREATE}>
 *     <CreateButton />
 *   </Can>
 */
export function Can({ permission, children, fallback = null }: CanProps) {
  const { can } = usePermissions();
  return can(permission) ? <>{children}</> : <>{fallback}</>;
}

interface CanAllProps {
  permissions: PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component for conditional rendering based on multiple permissions (all required)
 */
export function CanAll({ permissions, children, fallback = null }: CanAllProps) {
  const { canAll } = usePermissions();
  return canAll(permissions) ? <>{children}</> : <>{fallback}</>;
}

interface CanAnyProps {
  permissions: PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component for conditional rendering based on multiple permissions (any required)
 */
export function CanAny({ permissions, children, fallback = null }: CanAnyProps) {
  const { canAny } = usePermissions();
  return canAny(permissions) ? <>{children}</> : <>{fallback}</>;
}

interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component for admin-only content
 */
export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  const { isAdmin } = usePermissions();
  return isAdmin() ? <>{children}</> : <>{fallback}</>;
}

interface ManagerOrAboveProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component for manager or admin content
 */
export function ManagerOrAbove({ children, fallback = null }: ManagerOrAboveProps) {
  const { isAdmin, isManager } = usePermissions();
  return (isAdmin() || isManager()) ? <>{children}</> : <>{fallback}</>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  P,
  ROLES,
  ROLE_PERMISSIONS,
  PermissionProvider,
  usePermissions,
  Can,
  CanAll,
  CanAny,
  AdminOnly,
  ManagerOrAbove
};
