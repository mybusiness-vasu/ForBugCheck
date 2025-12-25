import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Borrower, LoanType, Loan, Collection, Staff, DashboardStats, RepaymentMethod } from '@/types';
import { borrowersApi, loanTypesApi, loansApi, collectionsApi, staffApi, repaymentMethodsApi, statsApi } from '@/lib/api';
import { toast } from 'sonner';

interface DataContextType {
  borrowers: Borrower[];
  addBorrower: (borrower: Omit<Borrower, 'id' | 'code' | 'createdAt'>) => Promise<Borrower>;
  updateBorrower: (id: string, borrower: Partial<Borrower>) => Promise<void>;
  deleteBorrower: (id: string) => Promise<void>;
  loanTypes: LoanType[];
  addLoanType: (loanType: Omit<LoanType, 'id' | 'createdAt'>) => Promise<void>;
  updateLoanType: (id: string, loanType: Partial<LoanType>) => Promise<void>;
  deleteLoanType: (id: string) => Promise<void>;
  loans: Loan[];
  addLoan: (loan: Omit<Loan, 'id' | 'loanNumber' | 'createdAt' | 'emiAmount' | 'totalInterest' | 'totalAmount' | 'remainingBalance' | 'totalPaid'>) => Promise<Loan>;
  updateLoan: (id: string, loan: Partial<Loan>) => Promise<void>;
  closeLoan: (id: string) => Promise<void>;
  collections: Collection[];
  addCollection: (collection: Omit<Collection, 'id' | 'collectionNumber' | 'createdAt'>) => Promise<void>;
  updateCollection: (id: string, collection: Partial<Collection>) => Promise<void>;
  staff: Staff[];
  addStaff: (staff: Omit<Staff, 'id' | 'employeeCode'>) => Promise<void>;
  updateStaff: (id: string, staff: Partial<Staff>) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;
  repaymentMethods: RepaymentMethod[];
  addRepaymentMethod: (method: Omit<RepaymentMethod, 'id' | 'code' | 'createdAt' | 'createdBy'>) => Promise<void>;
  updateRepaymentMethod: (id: string, method: Partial<RepaymentMethod>) => Promise<void>;
  deleteRepaymentMethod: (id: string) => Promise<void>;
  getStats: () => DashboardStats;
  calculateEMI: (principal: number, rate: number, tenure: number, frequency: 'daily' | 'weekly' | 'monthly') => number;
  loading: boolean;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [loanTypes, setLoanTypes] = useState<LoanType[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [repaymentMethods, setRepaymentMethods] = useState<RepaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);

  const refreshData = async () => {
    try {
      setLoading(true);
      
      // Load all data
      const [borrowersRes, loansRes, collectionsRes, loanTypesRes, staffRes, repaymentMethodsRes] = await Promise.all([
        borrowersApi.getAll(),
        loansApi.getAll(),
        collectionsApi.getAll(),
        loanTypesApi.getAll(),
        staffApi.getAll(),
        repaymentMethodsApi.getAll(),
      ]);

      // Backend now returns standardized responses with {success, message, data}
      setBorrowers(borrowersRes.data.data || borrowersRes.data);
      setLoans(loansRes.data.data || loansRes.data);
      setCollections(collectionsRes.data.data || collectionsRes.data);
      setLoanTypes(loanTypesRes.data.data || loanTypesRes.data);
      setStaff(staffRes.data.data || staffRes.data);
      setRepaymentMethods(repaymentMethodsRes.data.data || repaymentMethodsRes.data);
    } catch (error: any) {
      console.error('Error loading data:', error);
      
      // Handle standardized error responses
      const errorMessage = error.response?.data?.error?.message || 
                          error.response?.data?.message || 
                          'Failed to load data from database';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dataLoaded) return;

    const loadData = async () => {
      await refreshData();
      setDataLoaded(true);
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calculateEMI = (principal: number, annualRate: number, tenure: number, frequency: 'daily' | 'weekly' | 'monthly'): number => {
    let periodsPerYear: number;
    switch (frequency) {
      case 'daily': periodsPerYear = 365; break;
      case 'weekly': periodsPerYear = 52; break;
      case 'monthly': periodsPerYear = 12; break;
    }

    const periodicRate = annualRate / 100 / periodsPerYear;
    const totalPeriods = tenure;

    if (periodicRate === 0) return principal / totalPeriods;

    const emi = (principal * periodicRate * Math.pow(1 + periodicRate, totalPeriods)) /
                (Math.pow(1 + periodicRate, totalPeriods) - 1);

    return Math.round(emi * 100) / 100;
  };

  // Borrowers
  const addBorrower = async (borrowerData: Omit<Borrower, 'id' | 'code' | 'createdAt'>) => {
    try {
      const response = await borrowersApi.create(borrowerData);
      const newBorrower = response.data.data || response.data;
      setBorrowers([newBorrower, ...borrowers]);
      toast.success('Borrower added successfully');
      return newBorrower; // Return the new borrower for navigation
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to add borrower';
      toast.error(errorMsg);
      throw error;
    }
  };

  const updateBorrower = async (id: string, borrowerData: Partial<Borrower>) => {
    try {
      const response = await borrowersApi.update(id, borrowerData);
      const updatedBorrower = response.data.data || response.data;
      setBorrowers(borrowers.map(b => b.id === id ? updatedBorrower : b));
      toast.success('Borrower updated successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to update borrower';
      toast.error(errorMsg);
      throw error;
    }
  };

  const deleteBorrower = async (id: string) => {
    try {
      await borrowersApi.delete(id);
      setBorrowers(borrowers.filter(b => b.id !== id));
      toast.success('Borrower deleted successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to delete borrower';
      toast.error(errorMsg);
      throw error;
    }
  };

  // Loan Types
  const addLoanType = async (loanTypeData: Omit<LoanType, 'id' | 'createdAt'>) => {
    try {
      const response = await loanTypesApi.create(loanTypeData);
      const newLoanType = response.data.data || response.data;
      setLoanTypes([newLoanType, ...loanTypes]);
      toast.success('Loan type added successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to add loan type';
      toast.error(errorMsg);
      throw error;
    }
  };

  const updateLoanType = async (id: string, loanTypeData: Partial<LoanType>) => {
    try {
      const response = await loanTypesApi.update(id, loanTypeData);
      const updatedLoanType = response.data.data || response.data;
      setLoanTypes(loanTypes.map(lt => lt.id === id ? updatedLoanType : lt));
      toast.success('Loan type updated successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to update loan type';
      toast.error(errorMsg);
      throw error;
    }
  };

  const deleteLoanType = async (id: string) => {
    try {
      await loanTypesApi.delete(id);
      setLoanTypes(loanTypes.filter(lt => lt.id !== id));
      toast.success('Loan type deleted successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to delete loan type';
      toast.error(errorMsg);
      throw error;
    }
  };

  // Loans
  const addLoan = async (loanData: Omit<Loan, 'id' | 'loanNumber' | 'createdAt' | 'emiAmount' | 'totalInterest' | 'totalAmount' | 'remainingBalance' | 'totalPaid'>): Promise<Loan> => {
    try {
      // Calculate EMI and totals on backend now
      const response = await loansApi.create(loanData);
      const newLoan = response.data.data || response.data;
      setLoans([newLoan, ...loans]);
      toast.success('Loan created successfully');
      return newLoan;
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to create loan';
      toast.error(errorMsg);
      throw error;
    }
  };

  const updateLoan = async (id: string, loanData: Partial<Loan>) => {
    try {
      const response = await loansApi.update(id, loanData);
      const updatedLoan = response.data.data || response.data;
      setLoans(loans.map(l => l.id === id ? updatedLoan : l));
      toast.success('Loan updated successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to update loan';
      toast.error(errorMsg);
      throw error;
    }
  };

  const closeLoan = async (id: string) => {
    await updateLoan(id, { status: 'closed' });
  };

  // Collections
  const addCollection = async (collectionData: Omit<Collection, 'id' | 'collectionNumber' | 'createdAt'>) => {
    try {
      const response = await collectionsApi.create(collectionData);
      const newCollection = response.data.data || response.data;
      setCollections([newCollection, ...collections]);
      
      // Refresh loans to get updated balance (trigger handles this)
      await refreshData();
      toast.success('Collection recorded successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to record collection';
      toast.error(errorMsg);
      throw error;
    }
  };

  const updateCollection = async (id: string, collectionData: Partial<Collection>) => {
    try {
      const response = await collectionsApi.update(id, collectionData);
      const updatedCollection = response.data.data || response.data;
      setCollections(collections.map(c => c.id === id ? updatedCollection : c));
      
      // Refresh loans to get updated balance
      await refreshData();
      toast.success('Collection updated successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to update collection';
      toast.error(errorMsg);
      throw error;
    }
  };

  // Staff
  const addStaff = async (staffData: Omit<Staff, 'id' | 'employeeCode'>) => {
    try {
      const response = await staffApi.create(staffData);
      const newStaff = response.data.data || response.data;
      setStaff([newStaff, ...staff]);
      toast.success('Staff member added successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to add staff';
      toast.error(errorMsg);
      throw error;
    }
  };

  const updateStaff = async (id: string, staffData: Partial<Staff>) => {
    try {
      const response = await staffApi.update(id, staffData);
      const updatedStaff = response.data.data || response.data;
      setStaff(staff.map(s => s.id === id ? updatedStaff : s));
      toast.success('Staff updated successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to update staff';
      toast.error(errorMsg);
      throw error;
    }
  };

  const deleteStaff = async (id: string) => {
    try {
      await staffApi.delete(id);
      setStaff(staff.filter(s => s.id !== id));
      toast.success('Staff deleted successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to delete staff';
      toast.error(errorMsg);
      throw error;
    }
  };

  // Repayment Methods
  const addRepaymentMethod = async (methodData: Omit<RepaymentMethod, 'id' | 'code' | 'createdAt' | 'createdBy'>) => {
    try {
      const response = await repaymentMethodsApi.create(methodData);
      const newMethod = response.data.data || response.data;
      setRepaymentMethods([newMethod, ...repaymentMethods]);
      toast.success('Repayment method added successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to add repayment method';
      toast.error(errorMsg);
      throw error;
    }
  };

  const updateRepaymentMethod = async (id: string, methodData: Partial<RepaymentMethod>) => {
    try {
      const response = await repaymentMethodsApi.update(id, methodData);
      const updatedMethod = response.data.data || response.data;
      setRepaymentMethods(repaymentMethods.map(rm => rm.id === id ? updatedMethod : rm));
      toast.success('Repayment method updated successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to update repayment method';
      toast.error(errorMsg);
      throw error;
    }
  };

  const deleteRepaymentMethod = async (id: string) => {
    try {
      await repaymentMethodsApi.delete(id);
      setRepaymentMethods(repaymentMethods.filter(rm => rm.id !== id));
      toast.success('Repayment method deleted successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to delete repayment method';
      toast.error(errorMsg);
      throw error;
    }
  };

  // Stats - Computed from in-memory data for performance
  const getStats = (): DashboardStats => {
    const activeLoans = loans.filter((l) => l.status === 'active');
    const overdueLoans = loans.filter((l) => l.status === 'overdue');
    const unrecoverableLoans = loans.filter((l) => l.status === 'unrecoverable');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayCollections = collections.filter((c) => {
      const colDate = new Date(c.collectionDate);
      colDate.setHours(0, 0, 0, 0);
      return colDate.getTime() === today.getTime();
    });

    const unrealizedCollections = collections.filter((c) => {
      if (!c.realizationDate) return false;
      const realizationDate = new Date(c.realizationDate);
      realizationDate.setHours(0, 0, 0, 0);
      return realizationDate.getTime() > today.getTime();
    });

    const totalDisbursed = loans.reduce((sum, l) => sum + l.netDisbursed, 0);
    const totalExpected = loans.reduce((sum, l) => sum + l.totalAmount, 0);
    const totalCollected = collections.reduce((sum, c) => sum + c.collectedAmount, 0);
    const todayCollection = todayCollections.reduce((sum, c) => sum + c.collectedAmount, 0);
    const overdueAmount = overdueLoans.reduce((sum, l) => sum + l.remainingBalance, 0);
    const unrealizedAmount = unrealizedCollections.reduce((sum, c) => sum + c.collectedAmount, 0);
    const unrecoverableAmount = unrecoverableLoans.reduce((sum, l) => sum + l.remainingBalance, 0);

    return {
      totalBorrowers: borrowers.length,
      activeLoans: activeLoans.length,
      totalDisbursed,
      totalCollected,
      todayCollection,
      overdueAmount,
      unrecoverableAmount,
      unrecoverableLoans: unrecoverableLoans.length,
      collectionRate: totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0,
      pendingInstallments: activeLoans.reduce((sum, l) => sum + Math.ceil(l.remainingBalance / l.emiAmount), 0),
      unrealizedAmount,
    };
  };

  const value: DataContextType = {
    borrowers,
    addBorrower,
    updateBorrower,
    deleteBorrower,
    loanTypes,
    addLoanType,
    updateLoanType,
    deleteLoanType,
    loans,
    addLoan,
    updateLoan,
    closeLoan,
    collections,
    addCollection,
    updateCollection,
    staff,
    addStaff,
    updateStaff,
    deleteStaff,
    repaymentMethods,
    addRepaymentMethod,
    updateRepaymentMethod,
    deleteRepaymentMethod,
    getStats,
    calculateEMI,
    loading,
    refreshData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
