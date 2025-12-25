import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/DataContext';
import { Search, Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { calculateLoanInstallmentMetrics } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Filter {
  column: string;
  value: string | number;
  displayValue: string;
  operator?: '=' | '>' | '<' | '>=' | '<=';
  isNumeric?: boolean;
}

const BorrowerReports = () => {
  const { loans, borrowers, collections } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Filter[]>([]);

  const addFilter = (column: string, value: string | number, displayValue: string, isNumeric: boolean = false) => {
    // Check if filter already exists
    const exists = filters.some((f) => f.column === column && f.value === value && f.operator === '=');
    if (!exists) {
      setFilters([...filters, { 
        column, 
        value, 
        displayValue, 
        operator: '=',
        isNumeric 
      }]);
    }
  };

  const updateFilterOperator = (index: number, operator: '=' | '>' | '<' | '>=' | '<=') => {
    const updatedFilters = [...filters];
    updatedFilters[index] = { ...updatedFilters[index], operator };
    setFilters(updatedFilters);
  };

  const removeFilter = (index: number) => {
    setFilters(filters.filter((_, i) => i !== index));
  };

  const clearAllFilters = () => {
    setFilters([]);
  };

  // Calculate loan metrics
  const loanData = useMemo(() => {
    return loans.map((loan) => {
      const borrower = borrowers.find((b) => b.id === loan.borrowerId);
      const loanCollections = collections.filter((c) => c.loanId === loan.id);

      // Use the shared utility function for consistent calculations across all pages
      const metrics = calculateLoanInstallmentMetrics(loan, loanCollections);

      // Map loan status to consistent display values
      const getDisplayStatus = (status: string) => {
        switch (status) {
          case 'active': return 'Active';
          case 'closed': return 'Closed';
          case 'overdue': return 'Overdue';
          case 'defaulted': return 'Defaulted';
          case 'unrecoverable': return 'Unrecoverable';
          default: return status.charAt(0).toUpperCase() + status.slice(1);
        }
      };

      return {
        visibleBorrowerId: borrower?.code || 'N/A',
        borrowerName: loan.borrowerName,
        borrowerStatus: borrower?.foreClosureStatus || 'active',
        internalBorrowerId: loan.borrowerId,
        loanId: loan.loanNumber,
        status: getDisplayStatus(loan.status),
        statusRaw: loan.status,
        dateOfBorrow: loan.disbursementDate,
        amountBorrowed: loan.principalAmount,
        totalInstallments: metrics.totalInstallments,
        onTimePayments: metrics.paidOnTime,
        delayedPayments: metrics.paidLate,       // Paid late (after due date)
        overduePayments: metrics.overdueUnpaid,   // Not paid yet but past due
        futureInstallments: metrics.future,
        expectedClosureDate: loan.endDate,
        coBorrower: 'N/A', // Placeholder - will need to be added to loan structure if needed
      };
    });
  }, [loans, borrowers, collections]);

  // Filter data based on search term and active filters
  const filteredData = useMemo(() => {
    let result = loanData;

    // Apply search term filter
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.borrowerName.toLowerCase().includes(search) ||
          item.visibleBorrowerId.toLowerCase().includes(search) ||
          item.internalBorrowerId.toLowerCase().includes(search) ||
          item.loanId.toLowerCase().includes(search)
      );
    }

    // Apply column filters
    filters.forEach((filter) => {
      result = result.filter((item) => {
        const itemValue = item[filter.column as keyof typeof item];
        
        if (filter.isNumeric && typeof itemValue === 'number' && typeof filter.value === 'number') {
          switch (filter.operator) {
            case '>':
              return itemValue > filter.value;
            case '<':
              return itemValue < filter.value;
            case '>=':
              return itemValue >= filter.value;
            case '<=':
              return itemValue <= filter.value;
            case '=':
            default:
              return itemValue === filter.value;
          }
        }
        
        return itemValue === filter.value;
      });
    });

    return result;
  }, [loanData, searchTerm, filters]);

  const handleExport = () => {
    // Convert data to CSV
    const headers = [
      'Borrower Name',
      'Borrower ID',
      'Loan ID',
      'Status',
      'Date of Borrow',
      'Amount Borrowed',
      'Total Installments',
      'On Time',
      'Delayed (Paid Late)',
      'Overdue (Unpaid)',
      'Future',
      'Expected Closure Date',
      'Co-Borrower',
    ];

    const csvData = [
      headers.join(','),
      ...filteredData.map((row) =>
        [
          `"${row.borrowerName}"`,
          row.visibleBorrowerId,
          row.loanId,
          row.status,
          format(new Date(row.dateOfBorrow), 'dd/MM/yyyy'),
          row.amountBorrowed,
          row.totalInstallments,
          row.onTimePayments,
          row.delayedPayments,
          row.overduePayments,
          row.futureInstallments,
          format(new Date(row.expectedClosureDate), 'dd/MM/yyyy'),
          row.coBorrower,
        ].join(',')
      ),
    ].join('\n');

    // Create download link
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `borrower-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Borrower Reports"
        description="Detailed loan information for all borrowers"
      />

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by Borrower Name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={handleExport} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export to Excel
        </Button>
      </div>

      {/* Active Filters */}
      {filters.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-base font-medium text-muted-foreground">Active Filters:</span>
          {filters.map((filter, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="gap-1 pr-1 hover:bg-secondary/80 text-sm py-1.5"
            >
              <span className="font-semibold text-primary">{filter.column}:</span>
              {filter.isNumeric && (
                <Select
                  value={filter.operator}
                  onValueChange={(value: '=' | '>' | '<' | '>=' | '<=') => updateFilterOperator(index, value)}
                >
                  <SelectTrigger className="h-6 w-20 border-0 bg-transparent p-0 text-sm text-primary font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="=">Equals</SelectItem>
                    <SelectItem value=">">Greater than</SelectItem>
                    <SelectItem value="<">Less than</SelectItem>
                    <SelectItem value=">=">Greater or equal</SelectItem>
                    <SelectItem value="<=">Less or equal</SelectItem>
                  </SelectContent>
                </Select>
              )}
              {' '}<span className="text-foreground">{filter.displayValue}</span>
              <button
                onClick={() => removeFilter(index)}
                className="ml-1 rounded-full hover:bg-destructive/20 p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="h-7 text-xs"
          >
            Clear All
          </Button>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b-2 border-border">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Borrower Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Borrower ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Loan ID
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Date of Borrow
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Amount Borrowed
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Total Installments
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    On Time
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-foreground border-r border-border whitespace-nowrap" title="Paid after due date">
                    Delayed
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-foreground border-r border-border whitespace-nowrap" title="Due date passed, not paid">
                    Overdue
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Future
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Expected Closure
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground whitespace-nowrap">
                    Co-Borrower
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="px-4 py-8 text-center text-muted-foreground">
                      {searchTerm ? 'No matching records found' : 'No loan data available'}
                    </td>
                  </tr>
                ) : (
                  filteredData.map((row, index) => (
                    <tr
                      key={`${row.loanId}-${index}`}
                      className="border-b border-border hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm border-r border-border font-medium">
                        <div className="flex items-center gap-2">
                          <Link
                            to="/repayment-schedule"
                            state={{ borrowerId: row.internalBorrowerId }}
                            className="text-primary hover:underline"
                          >
                            {row.borrowerName}
                          </Link>
                          {row.borrowerStatus && row.borrowerStatus !== 'active' && (
                            <Badge variant="outline" className={`text-xs px-1.5 py-0 capitalize ${
                              row.borrowerStatus === 'deceased' ? 'border-red-300 text-red-700 bg-red-50' :
                              row.borrowerStatus === 'missing' ? 'border-orange-300 text-orange-700 bg-orange-50' :
                              row.borrowerStatus === 'absconded' ? 'border-purple-300 text-purple-700 bg-purple-50' :
                              row.borrowerStatus === 'defaulted' ? 'border-red-300 text-red-700 bg-red-50' :
                              'border-gray-300 text-gray-700 bg-gray-50'
                            }`}>
                              {row.borrowerStatus}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-muted-foreground">
                        <Link
                          to="/borrowers"
                          state={{ searchTerm: row.visibleBorrowerId }}
                          className="text-primary hover:underline"
                        >
                          {row.visibleBorrowerId}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border font-mono">
                        <Link
                          to="/repayment-schedule"
                          state={{ loanId: row.loanId }}
                          className="text-primary hover:underline"
                        >
                          {row.loanId}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-center">
                        <Badge
                          variant={row.status === 'Active' ? 'default' : 'secondary'}
                          className={
                            row.status === 'Active'
                              ? 'bg-green-500/10 text-green-700 dark:text-green-400 cursor-pointer hover:bg-green-500/20'
                              : row.status === 'Closed'
                              ? 'bg-gray-500/10 text-gray-700 dark:text-gray-400 cursor-pointer hover:bg-gray-500/20'
                              : row.status === 'Overdue'
                              ? 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 cursor-pointer hover:bg-yellow-500/20'
                              : row.status === 'Unrecoverable' || row.status === 'Defaulted'
                              ? 'bg-red-500/10 text-red-700 dark:text-red-400 cursor-pointer hover:bg-red-500/20'
                              : 'bg-gray-500/10 text-gray-700 dark:text-gray-400 cursor-pointer hover:bg-gray-500/20'
                          }
                          onClick={() => addFilter('status', row.status, row.status, false)}
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('dateOfBorrow', row.dateOfBorrow, format(new Date(row.dateOfBorrow), 'dd/MM/yyyy'), false)}
                      >
                        {format(new Date(row.dateOfBorrow), 'dd/MM/yyyy')}
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-right font-semibold cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('amountBorrowed', row.amountBorrowed, `₹${row.amountBorrowed.toLocaleString('en-IN')}`, true)}
                      >
                        ₹{row.amountBorrowed.toLocaleString('en-IN')}
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('totalInstallments', row.totalInstallments, String(row.totalInstallments), true)}
                      >
                        {row.totalInstallments}
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('onTimePayments', row.onTimePayments, String(row.onTimePayments), true)}
                      >
                        <span className="text-green-600 dark:text-green-400 font-semibold">
                          {row.onTimePayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('delayedPayments', row.delayedPayments, String(row.delayedPayments), true)}
                        title="Payments made after due date"
                      >
                        <span className="text-orange-600 dark:text-orange-400 font-semibold">
                          {row.delayedPayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('overduePayments', row.overduePayments, String(row.overduePayments), true)}
                        title="Installments past due date but not paid"
                      >
                        <span className={`font-semibold ${row.overduePayments > 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}>
                          {row.overduePayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('futureInstallments', row.futureInstallments, String(row.futureInstallments), true)}
                      >
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">
                          {row.futureInstallments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('expectedClosureDate', row.expectedClosureDate, format(new Date(row.expectedClosureDate), 'dd/MM/yyyy'))}
                      >
                        {format(new Date(row.expectedClosureDate), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {row.coBorrower !== 'N/A' ? (
                          <Link
                            to="/loans"
                            state={{ searchTerm: row.coBorrower }}
                            className="text-primary hover:underline"
                          >
                            {row.coBorrower}
                          </Link>
                        ) : (
                          row.coBorrower
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="text-sm text-muted-foreground">
        Showing {filteredData.length} of {loanData.length} loan records
      </div>
    </div>
  );
};

export default BorrowerReports;
