import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Search, Eye, IndianRupee, Calendar, TrendingUp, History, AlertTriangle, Skull, UserX, HelpCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Loan } from '@/types';
import { AuditHistoryDialog } from '@/components/common/AuditHistoryDialog';
import { formatIndianCurrency, calculateLoanInstallmentMetrics } from '@/lib/utils';

// Extended loan type with overdue status and borrower foreclosure info
type LoanWithOverdueStatus = Loan & {
  hasOverdueInstallments: boolean;
  overdueCount: number;
  borrowerForeclosureStatus?: string;
};

export default function Loans() {
  const { loans, collections, borrowers } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewingLoan, setViewingLoan] = useState<LoanWithOverdueStatus | null>(null);
  const [historyLoan, setHistoryLoan] = useState<Loan | null>(null);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);

  // Calculate which loans have overdue installments using shared utility
  const loansWithOverdueStatus = useMemo(() => {
    return loans.map((loan) => {
      // Get borrower foreclosure status
      const borrower = borrowers.find(b => b.id === loan.borrowerId);
      const borrowerForeclosureStatus = borrower?.foreClosureStatus;

      // Only check active loans for overdue installments
      if (loan.status !== 'active') {
        return { ...loan, hasOverdueInstallments: false, overdueCount: 0, borrowerForeclosureStatus };
      }

      // Get collections for this loan and use shared utility
      const loanCollections = collections.filter((c) => c.loanId === loan.id);
      const metrics = calculateLoanInstallmentMetrics(loan, loanCollections);

      return { 
        ...loan, 
        hasOverdueInstallments: metrics.overdueUnpaid > 0, 
        overdueCount: metrics.overdueUnpaid,
        borrowerForeclosureStatus 
      };
    });
  }, [loans, collections, borrowers]);

  const filteredLoans = loansWithOverdueStatus.filter((loan) => {
    const matchesSearch =
      loan.loanNumber.toLowerCase().includes(search.toLowerCase()) ||
      loan.borrowerName.toLowerCase().includes(search.toLowerCase());
    
    // For overdue filter, include both loans with status='overdue' AND active loans with overdue installments
    if (statusFilter === 'overdue') {
      return matchesSearch && (loan.status === 'overdue' || loan.hasOverdueInstallments);
    }
    
    const matchesStatus = statusFilter === 'all' || loan.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusText = (status: string, hasOverdueInstallments?: boolean, overdueCount?: number) => {
    const colors: Record<string, string> = {
      active: 'text-green-600',
      closed: 'text-muted-foreground',
      overdue: 'text-orange-600',
      defaulted: 'text-red-600',
      unrecoverable: 'text-red-600',
    };
    
    // Show amber with exclamation for active loans with overdue installments
    if (status === 'active' && hasOverdueInstallments) {
      return (
        <div className="flex items-center gap-1">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <span className="font-medium text-amber-600">
            Active ({overdueCount} overdue)
          </span>
        </div>
      );
    }
    
    return <span className={`font-medium capitalize ${colors[status] || ''}`}>{status}</span>;
  };

  return (
    <div className="p-6">
      <PageHeader title="Loans" description="Manage all loan accounts">
        <Button onClick={() => navigate('/loans/new')}>
          <Plus className="h-4 w-4 mr-2" />
          New Loan
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by loan number or borrower..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'active', 'closed', 'overdue', 'unrecoverable'].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
              className="capitalize"
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      <DataTable
        data={filteredLoans}
        keyExtractor={(item) => item.id}
        rowClassName={(item) => 
          item.hasOverdueInstallments ? 'bg-amber-50 hover:bg-amber-100' : ''
        }
        columns={[
          { key: 'loanNumber', header: 'Loan #' },
          { 
            key: 'borrowerName', 
            header: 'Borrower',
            render: (item) => {
              const getForeclosureIcon = (status?: string) => {
                switch (status) {
                  case 'death':
                    return <Skull className="h-4 w-4 text-red-600" title="Deceased" />;
                  case 'missing':
                    return <UserX className="h-4 w-4 text-orange-600" title="Missing" />;
                  case 'absconded':
                    return <UserX className="h-4 w-4 text-purple-600" title="Absconded" />;
                  case 'defaulted':
                    return <AlertTriangle className="h-4 w-4 text-red-600" title="Defaulted" />;
                  case 'other':
                    return <HelpCircle className="h-4 w-4 text-gray-600" title="Other Issue" />;
                  default:
                    return null;
                }
              };
              
              const foreclosureIcon = getForeclosureIcon(item.borrowerForeclosureStatus);
              
              return (
                <div className="flex items-center gap-2">
                  <span>{item.borrowerName}</span>
                  {foreclosureIcon && item.borrowerForeclosureStatus !== 'active' && (
                    <Badge 
                      variant="outline" 
                      className={`text-xs px-1.5 py-0 flex items-center gap-1 ${
                        item.borrowerForeclosureStatus === 'death' ? 'border-red-300 text-red-700 bg-red-50' :
                        item.borrowerForeclosureStatus === 'missing' ? 'border-orange-300 text-orange-700 bg-orange-50' :
                        item.borrowerForeclosureStatus === 'absconded' ? 'border-purple-300 text-purple-700 bg-purple-50' :
                        item.borrowerForeclosureStatus === 'defaulted' ? 'border-red-300 text-red-700 bg-red-50' :
                        'border-gray-300 text-gray-700 bg-gray-50'
                      }`}
                    >
                      {foreclosureIcon}
                      <span className="capitalize">{item.borrowerForeclosureStatus}</span>
                    </Badge>
                  )}
                </div>
              );
            }
          },
          {
            key: 'loanTypeName',
            header: 'Loan Type',
            render: (item) => (
              <span>
                <span className="font-mono text-xs text-muted-foreground">{item.loanTypeCode}</span>
                {' - '}
                {item.loanTypeName}
              </span>
            ),
          },
          {
            key: 'principalAmount',
            header: 'Principal',
            render: (item) => formatIndianCurrency(item.principalAmount),
          },
          {
            key: 'emiAmount',
            header: 'EMI',
            render: (item) => formatIndianCurrency(item.emiAmount),
          },
          {
            key: 'remainingBalance',
            header: 'Balance',
            render: (item) => formatIndianCurrency(item.remainingBalance),
          },
          {
            key: 'repaymentFrequency',
            header: 'Frequency',
            render: (item) => <span className="capitalize">{item.repaymentFrequency}</span>,
          },
          {
            key: 'status',
            header: 'Status',
            render: (item) => getStatusText(item.status, item.hasOverdueInstallments, item.overdueCount),
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (item) => (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewingLoan(item)}
                  className="text-primary"
                  title="View Details"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setHistoryLoan(item);
                    setIsHistoryDialogOpen(true);
                  }}
                  className="text-orange-600 hover:text-orange-700"
                  title="Activity History"
                >
                  <History className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      {/* Loan Details Dialog */}
      <Dialog open={!!viewingLoan} onOpenChange={() => setViewingLoan(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Loan Details - {viewingLoan?.loanNumber}
              {viewingLoan && getStatusText(viewingLoan.status, viewingLoan.hasOverdueInstallments, viewingLoan.overdueCount)}
            </DialogTitle>
          </DialogHeader>
          {viewingLoan && (
            <div className="space-y-6">
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Repayment Progress</span>
                  <span className="font-medium">
                    {((viewingLoan.totalPaid / viewingLoan.totalAmount) * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress value={(viewingLoan.totalPaid / viewingLoan.totalAmount) * 100} />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Paid: {formatIndianCurrency(viewingLoan.totalPaid)}</span>
                  <span>Total: {formatIndianCurrency(viewingLoan.totalAmount)}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <IndianRupee className="h-4 w-4" />
                      <span className="text-xs">Principal</span>
                    </div>
                    <p className="text-xl font-bold">{formatIndianCurrency(viewingLoan.principalAmount)}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-xs">Interest</span>
                    </div>
                    <p className="text-xl font-bold">{formatIndianCurrency(viewingLoan.totalInterest)}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-xs">EMI Amount</span>
                    </div>
                    <p className="text-xl font-bold">{formatIndianCurrency(viewingLoan.emiAmount)}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Borrower</p>
                  <p className="font-medium">{viewingLoan.borrowerName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Loan Type</p>
                  <p className="font-medium">
                    <span className="font-mono text-xs text-muted-foreground">{viewingLoan.loanTypeCode}</span>
                    {' - '}
                    {viewingLoan.loanTypeName}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Interest Rate</p>
                  <p className="font-medium">{viewingLoan.interestRate}% p.a.</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Tenure</p>
                  <p className="font-medium">{viewingLoan.tenure} {viewingLoan.repaymentFrequency === 'daily' ? 'days' : viewingLoan.repaymentFrequency === 'weekly' ? 'weeks' : 'months'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Disbursement Date</p>
                  <p className="font-medium">{format(new Date(viewingLoan.disbursementDate), 'dd MMM yyyy')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">End Date</p>
                  <p className="font-medium">{format(new Date(viewingLoan.endDate), 'dd MMM yyyy')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Processing Fee</p>
                  <p className="font-medium">{formatIndianCurrency(viewingLoan.processingFee)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Net Disbursed</p>
                  <p className="font-medium">{formatIndianCurrency(viewingLoan.netDisbursed)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Remaining Balance</p>
                  <p className="font-medium text-destructive">{formatIndianCurrency(viewingLoan.remainingBalance)}</p>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setViewingLoan(null)}>
                  Close
                </Button>
                {viewingLoan.status === 'active' && (
                  <Button 
                    variant="destructive" 
                    onClick={() => {
                      setViewingLoan(null);
                      navigate(`/loans/foreclosure?loanId=${viewingLoan.id}`);
                    }}
                  >
                    Fore Close
                  </Button>
                )}
                <Button onClick={() => navigate(`/collections/new?loanId=${viewingLoan.id}`)}>
                  Record Collection
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Audit History Dialog */}
      <AuditHistoryDialog
        open={isHistoryDialogOpen}
        onOpenChange={setIsHistoryDialogOpen}
        entityType="loan"
        entityId={historyLoan?.id || ''}
        entityName={historyLoan ? `${historyLoan.loanNumber} - ${historyLoan.borrowerName}` : ''}
      />
    </div>
  );
}
