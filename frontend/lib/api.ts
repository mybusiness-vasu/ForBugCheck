import axios from 'axios';
import { Borrower, LoanType, Loan, Collection, Staff, RepaymentMethod, DashboardStats } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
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
};

// Staff
export const staffApi = {
  getAll: () => api.get<Staff[]>('/staff'),
  create: (data: Omit<Staff, 'id' | 'employeeCode'>) => api.post<Staff>('/staff', data),
  update: (id: string, data: Partial<Staff>) => api.put<Staff>(`/staff/${id}`, data),
  delete: (id: string) => api.delete(`/staff/${id}`),
};

// Repayment Methods
export const repaymentMethodsApi = {
  getAll: () => api.get<RepaymentMethod[]>('/repayment-methods'),
  create: (data: Omit<RepaymentMethod, 'id' | 'createdAt' | 'createdBy'>) => api.post<RepaymentMethod>('/repayment-methods', data),
  update: (id: string, data: Partial<RepaymentMethod>) => api.put<RepaymentMethod>(`/repayment-methods/${id}`, data),
  delete: (id: string) => api.delete(`/repayment-methods/${id}`),
};

// Stats
export const statsApi = {
  get: () => api.get<DashboardStats>('/stats'),
};

export default api;
