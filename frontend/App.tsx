import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Borrowers from "./pages/Borrowers";
import LoanTypes from "./pages/LoanTypes";
import Loans from "./pages/Loans";
import NewLoan from "./pages/NewLoan";
import ForeClosure from "./pages/ForeClosure";
import Collections from "./pages/Collections";
import NewCollection from "./pages/NewCollection";
import RepaymentSchedule from "./pages/RepaymentSchedule";
import RepaymentMethods from "./pages/RepaymentMethods";
import NewRepaymentMethod from "./pages/NewRepaymentMethod";
import ViewRepaymentMethod from "./pages/ViewRepaymentMethod";
import Staff from "./pages/Staff";
import UserManagement from "./pages/UserManagement";
import Reports from "./pages/Reports";
import CustomReports from "./pages/CustomReports";
import BorrowerReports from "./pages/BorrowerReports";
import ReportDetail from "./pages/ReportDetail";
import AuditLogs from "./pages/AuditLogs";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <DataProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/borrowers" element={<Borrowers />} />
                <Route path="/loan-types" element={<LoanTypes />} />
                <Route path="/loans" element={<Loans />} />
                <Route path="/loans/new" element={<NewLoan />} />
                <Route path="/loans/foreclosure" element={<ForeClosure />} />
                <Route path="/collections" element={<Collections />} />
                <Route path="/collections/new" element={<NewCollection />} />
                <Route path="/repayment-schedule" element={<RepaymentSchedule />} />
                <Route path="/repayment-methods" element={<RepaymentMethods />} />
                <Route path="/repayment-methods/new" element={<NewRepaymentMethod />} />
                <Route path="/repayment-methods/:id" element={<ViewRepaymentMethod />} />
                <Route path="/staff" element={<Staff />} />
                <Route path="/user-management" element={<UserManagement />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/custom-reports" element={<CustomReports />} />
                <Route path="/custom-reports/borrower-reports" element={<BorrowerReports />} />
                <Route path="/reports/:reportId" element={<ReportDetail />} />
                <Route path="/audit-logs" element={<AuditLogs />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
