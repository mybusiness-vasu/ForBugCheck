import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Borrower, LoanType, Loan, Collection, Staff, DashboardStats, RepaymentMethod } from '@/types';
import { borrowersApi, loanTypesApi, loansApi, collectionsApi, staffApi, repaymentMethodsApi } from '@/lib/api';
import { toast } from 'sonner';

interface DataContextType {
  borrowers: Borrower[];
  addBorrower: (borrower: Omit<Borrower, 'id' | 'code' | 'createdAt'>) => Promise<void>;
  updateBorrower: (id: string, borrower: Partial<Borrower>) => Promise<void>;
  deleteBorrower: (id: string) => Promise<void>;
  loanTypes: LoanType[];
  addLoanType: (loanType: Omit<LoanType, 'id' | 'createdAt'>) => Promise<void>;
  updateLoanType: (id: string, loanType: Partial<LoanType>) => Promise<void>;
  deleteLoanType: (id: string) => Promise<void>;
  loans: Loan[];
  addLoan: (loan: Omit<Loan, 'id' | 'loanNumber' | 'createdAt' | 'emiAmount' | 'totalInterest' | 'totalAmount' | 'remainingBalance' | 'totalPaid'>) => Promise<void>;
  updateLoan: (id: string, loan: Partial<Loan>) => Promise<void>;
  closeLoan: (id: string) => Promise<void>;
  collections: Collection[];
  addCollection: (collection: Omit<Collection, 'id' | 'collectionNumber' | 'createdAt'>) => Promise<void>;
  staff: Staff[];
  addStaff: (staff: Omit<Staff, 'id' | 'employeeCode'>) => Promise<void>;
  updateStaff: (id: string, staff: Partial<Staff>) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;
  repaymentMethods: RepaymentMethod[];
  addRepaymentMethod: (method: Omit<RepaymentMethod, 'id' | 'createdAt' | 'createdBy'>) => Promise<void>;
  updateRepaymentMethod: (id: string, method: Partial<RepaymentMethod>) => Promise<void>;
  deleteRepaymentMethod: (id: string) => Promise<void>;
  getStats: () => DashboardStats;
  calculateEMI: (principal: number, rate: number, tenure: number, frequency: 'daily' | 'weekly' | 'monthly') => number;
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

  useEffect(() => {
    // Prevent duplicate loads in React StrictMode
    if (dataLoaded) return;

    const loadData = async () => {
      try {
        // Load only essential data initially (Dashboard needs)
        const [borrowersRes, loansRes, collectionsRes] = await Promise.all([
          borrowersApi.getAll(),
          loansApi.getAll(),
          collectionsApi.getAll(),
        ]);

        setBorrowers(borrowersRes.data);
        setLoans(loansRes.data);
        setCollections(collectionsRes.data);
        setDataLoaded(true);

        // Lazy load remaining data in background
        Promise.all([
          loanTypesApi.getAll(),
          staffApi.getAll(),
          repaymentMethodsApi.getAll(),
        ]).then(([loanTypesRes, staffRes, repaymentMethodsRes]) => {
          setLoanTypes(loanTypesRes.data);
          setStaff(staffRes.data);
          setRepaymentMethods(repaymentMethodsRes.data);
        }).catch(error => {
          console.error('Error loading secondary data:', error);
        });
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load data from database. Please ensure PostgreSQL is running.');
      } finally {
        setLoading(false);
      }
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

  const addBorrower = async (borrower: Omit<Borrower, 'id' | 'code' | 'createdAt'>) => {
    try {
      const response = await borrowersApi.create(borrower);
      setBorrowers([...borrowers, response.data]);
      toast.success('Borrower added successfully');
    } catch (error) {
      console.error('Error adding borrower:', error);
      toast.error('Failed to add borrower');
      throw error;
    }
  };

  const updateBorrower = async (id: string, updates: Partial<Borrower>) => {
    try {
      const response = await borrowersApi.update(id, updates);
      setBorrowers(borrowers.map((b) => (b.id === id ? response.data : b)));
      toast.success('Borrower updated successfully');
    } catch (error) {
      console.error('Error updating borrower:', error);
      toast.error('Failed to update borrower');
      throw error;
    }
  };

  const deleteBorrower = async (id: string) => {
    try {
      await borrowersApi.delete(id);
      setBorrowers(borrowers.filter((b) => b.id !== id));
      toast.success('Borrower deleted successfully');
    } catch (error: any) {
      console.error('Error deleting borrower:', error);
      const message = error.response?.data?.error || 'Failed to delete borrower';
      toast.error(message);
      throw new Error(message);
    }
  };

  const addLoanType = async (loanType: Omit<LoanType, 'id' | 'createdAt'>) => {
    try {
      const response = await loanTypesApi.create(loanType);
      setLoanTypes([...loanTypes, response.data]);
      toast.success('Loan type added successfully');
    } catch (error) {
      console.error('Error adding loan type:', error);
      toast.error('Failed to add loan type');
      throw error;
    }
  };

  const updateLoanType = async (id: string, updates: Partial<LoanType>) => {
    try {
      const response = await loanTypesApi.update(id, updates);
      setLoanTypes(loanTypes.map((lt) => (lt.id === id ? response.data : lt)));
      toast.success('Loan type updated successfully');
    } catch (error) {
      console.error('Error updating loan type:', error);
      toast.error('Failed to update loan type');
      throw error;
    }
  };

  const deleteLoanType = async (id: string) => {
    try {
      await loanTypesApi.delete(id);
      setLoanTypes(loanTypes.filter((lt) => lt.id !== id));
      toast.success('Loan type deleted successfully');
    } catch (error) {
      console.error('Error deleting loan type:', error);
      toast.error('Failed to delete loan type');
      throw error;
    }
  };

  const addLoan = async (loanData: Omit<Loan, 'id' | 'loanNumber' | 'createdAt' | 'emiAmount' | 'totalInterest' | 'totalAmount' | 'remainingBalance' | 'totalPaid'>) => {
    try {
      const emi = calculateEMI(loanData.principalAmount, loanData.interestRate, loanData.tenure, loanData.repaymentFrequency);
      const totalAmount = emi * loanData.tenure;
      const totalInterest = totalAmount - loanData.principalAmount;

      const response = await loansApi.create({
        ...loanData,
        emiAmount: emi,
        totalInterest: Math.round(totalInterest * 100) / 100,
        totalAmount: Math.round(totalAmount * 100) / 100,
      });
      
      setLoans([...loans, response.data]);
      toast.success('Loan created successfully');
    } catch (error) {
      console.error('Error adding loan:', error);
      toast.error('Failed to create loan');
      throw error;
    }
  };

  const updateLoan = async (id: string, updates: Partial<Loan>) => {
    try {
      const response = await loansApi.update(id, updates);
      setLoans(loans.map((l) => (l.id === id ? response.data : l)));
    } catch (error) {
      console.error('Error updating loan:', error);
      toast.error('Failed to update loan');
      throw error;
    }
  };

  const closeLoan = async (id: string) => {
    await updateLoan(id, { status: 'closed' });
  };

  const addCollection = async (collectionData: Omit<Collection, 'id' | 'collectionNumber' | 'createdAt'>) => {
    try {
      const response = await collectionsApi.create(collectionData);
      setCollections([...collections, response.data]);
      
      const loansRes = await loansApi.getAll();
      setLoans(loansRes.data);
      
      toast.success('Collection recorded successfully');
    } catch (error) {
      console.error('Error adding collection:', error);
      toast.error('Failed to record collection');
      throw error;
    }
  };

  const addStaff = async (staffData: Omit<Staff, 'id' | 'employeeCode'>) => {
    try {
      const response = await staffApi.create(staffData);
      setStaff([...staff, response.data]);
      toast.success('Staff member added successfully');
    } catch (error) {
      console.error('Error adding staff:', error);
      toast.error('Failed to add staff member');
      throw error;
    }
  };

  const updateStaff = async (id: string, updates: Partial<Staff>) => {
    try {
      const response = await staffApi.update(id, updates);
      setStaff(staff.map((s) => (s.id === id ? response.data : s)));
      toast.success('Staff member updated successfully');
    } catch (error) {
      console.error('Error updating staff:', error);
      toast.error('Failed to update staff member');
      throw error;
    }
  };

  const deleteStaff = async (id: string) => {
    try {
      await staffApi.delete(id);
      setStaff(staff.filter((s) => s.id !== id));
      toast.success('Staff member deleted successfully');
    } catch (error) {
      console.error('Error deleting staff:', error);
      toast.error('Failed to delete staff member');
      throw error;
    }
  };

  const addRepaymentMethod = async (methodData: Omit<RepaymentMethod, 'id' | 'createdAt' | 'createdBy'>) => {
    try {
      const response = await repaymentMethodsApi.create(methodData);
      setRepaymentMethods([...repaymentMethods, response.data]);
      toast.success('Repayment method added successfully');
    } catch (error) {
      console.error('Error adding repayment method:', error);
      toast.error('Failed to add repayment method');
      throw error;
    }
  };

  const updateRepaymentMethod = async (id: string, updates: Partial<RepaymentMethod>) => {
    try {
      const response = await repaymentMethodsApi.update(id, updates);
      setRepaymentMethods(repaymentMethods.map((m) => (m.id === id ? response.data : m)));
      toast.success('Repayment method updated successfully');
    } catch (error) {
      console.error('Error updating repayment method:', error);
      toast.error('Failed to update repayment method');
      throw error;
    }
  };

  const deleteRepaymentMethod = async (id: string) => {
    try {
      await repaymentMethodsApi.delete(id);
      setRepaymentMethods(repaymentMethods.filter((m) => m.id !== id));
      toast.success('Repayment method deleted successfully');
    } catch (error) {
      console.error('Error deleting repayment method:', error);
      toast.error('Failed to delete repayment method');
      throw error;
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading data from database...</p>
        </div>
      </div>
    );
  }

  return (
    <DataContext.Provider
      value={{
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
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
