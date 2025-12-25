import axios from 'axios';
import { Borrower, LoanType, Loan, Collection, Staff, RepaymentMethod, DashboardStats, AuditLog, AuditLogFilters, AuditLogStats } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include user info in headers for audit logging
api.interceptors.request.use((config) => {
  const storedUser = localStorage.getItem('microfinance_user');
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      config.headers['X-User-Id'] = user.id;
      config.headers['X-User-Name'] = user.fullName;
      config.headers['X-User-Role'] = user.role || 'Staff';
    } catch {
      // Ignore parse errors
    }
  }
  return config;
});

// Borrowers
export const borrowersApi = {
  getAll: () => api.get<Borrower[]>('/borrowers'),
  create: (data: Omit<Borrower, 'id' | 'code' | 'createdAt'>) => api.post<Borrower>('/borrowers', data),
  update: (id: string, data: Partial<Borrower>) => api.put<Borrower>(`/borrowers/${id}`, data),
  delete: (id: string) => api.delete(`/borrowers/${id}`),
};

// Loan Types
export const loanTypesApi = {
  getAll: () => api.get<LoanType[]>('/loan-types'),
  create: (data: Omit<LoanType, 'id' | 'createdAt'>) => api.post<LoanType>('/loan-types', data),
  update: (id: string, data: Partial<LoanType>) => api.put<LoanType>(`/loan-types/${id}`, data),
  delete: (id: string) => api.delete(`/loan-types/${id}`),
};

// Loans
export const loansApi = {
  getAll: () => api.get<Loan[]>('/loans'),
  create: (data: any) => api.post<Loan>('/loans', data),
  update: (id: string, data: Partial<Loan>) => api.put<Loan>(`/loans/${id}`, data),
};

// Collections
export const collectionsApi = {
  getAll: () => api.get<Collection[]>('/collections'),
  create: (data: any) => api.post<Collection>('/collections', data),
  update: (id: string, data: Partial<Collection>) => api.put<Collection>(`/collections/${id}`, data),
};

// Staff
export const staffApi = {
  getAll: () => api.get<Staff[]>('/staff'),
  create: (data: Omit<Staff, 'id' | 'employeeCode'>) => api.post<Staff>('/staff', data),
  update: (id: string, data: Partial<Staff>) => api.put<Staff>(`/staff/${id}`, data),
  delete: (id: string) => api.delete(`/staff/${id}`),
  resetPassword: (id: string, newPassword: string) => api.put(`/staff/${id}/reset-password`, { newPassword }),
};

// Repayment Methods
export const repaymentMethodsApi = {
  getAll: () => api.get<RepaymentMethod[]>('/repayment-methods'),
  create: (data: Omit<RepaymentMethod, 'id' | 'code' | 'createdAt' | 'createdBy'>) => api.post<RepaymentMethod>('/repayment-methods', data),
  update: (id: string, data: Partial<RepaymentMethod>) => api.put<RepaymentMethod>(`/repayment-methods/${id}`, data),
  delete: (id: string) => api.delete(`/repayment-methods/${id}`),
};

// Stats
export const statsApi = {
  get: () => api.get<DashboardStats>('/stats'),
};

// Audit Logs
export const auditLogsApi = {
  getAll: (filters?: AuditLogFilters) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    return api.get(`/audit-logs?${params.toString()}`);
  },
  getEntityHistory: (entityType: string, entityId: string) => 
    api.get<AuditLog[]>(`/audit-logs/${entityType}/${entityId}`),
  getStats: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return api.get<AuditLogStats>(`/audit-logs/summary/stats?${params.toString()}`);
  },
  getRecentActivity: (limit = 10) => 
    api.get(`/audit-logs/recent/activity?limit=${limit}`),
  exportCsv: (filters?: AuditLogFilters) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    return `${API_BASE_URL}/audit-logs/export/csv?${params.toString()}`;
  },
  trackLogin: (userId: string, userName: string) => 
    api.post('/audit-logs/auth/login', { userId, userName }),
  trackLogout: (userId: string, userName: string) => 
    api.post('/audit-logs/auth/logout', { userId, userName }),
};

// Authentication API
export const authApi = {
  login: (username: string, password: string) => 
    api.post('/auth/login', { username, password }),
  changePassword: (userId: string, currentPassword: string, newPassword: string) => 
    api.put('/auth/change-password', { userId, currentPassword, newPassword }),
  getCurrentUser: () => 
    api.get('/auth/me'),
};

// User Management API (RBAC Protected)
export const usersApi = {
  // Get all users (admin: all, others: self only)
  getAll: () => api.get('/users'),
  
  // Get user by ID
  getById: (id: string) => api.get(`/users/${id}`),
  
  // Create new user (admin only)
  create: (data: {
    username: string;
    password: string;
    fullName: string;
    role: 'admin' | 'manager' | 'staff';
    phone: string;
    landline?: string;
    email?: string;
    city?: string;
    address?: string;
    joiningDate: string;
  }) => api.post('/users', data),
  
  // Update user (admin: all fields, others: limited fields on self)
  update: (id: string, data: Partial<{
    username: string;
    fullName: string;
    role: 'admin' | 'manager' | 'staff';
    phone: string;
    landline?: string;
    email?: string;
    city?: string;
    address?: string;
    joiningDate: string;
    status: 'active' | 'inactive';
  }>) => api.put(`/users/${id}`, data),
  
  // Delete user (admin only, cannot delete last admin)
  delete: (id: string) => api.delete(`/users/${id}`),
  
  // Reset password (admin only)
  resetPassword: (userId: string, newPassword: string) => 
    api.post(`/users/${userId}/reset-password`, { newPassword }),
  
  // Toggle user status (admin only)
  toggleStatus: (id: string) => api.post(`/users/${id}/toggle-status`),
  
  // Get current user's permissions
  getMyPermissions: () => api.get('/users/me/permissions'),
  
  // Change own password (requires current password)
  changePassword: (currentPassword: string, newPassword: string) => 
    api.post('/users/change-password', { currentPassword, newPassword }),
};

export default api;
