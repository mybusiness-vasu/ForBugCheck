import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/DataContext';
import { Search, Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, differenceInDays } from 'date-fns';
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

      // Calculate installment metrics
      const totalInstallments = loan.tenure;
      const paidInstallments = loanCollections.length;
      
      // Calculate on-time and delayed payments
      let onTimePayments = 0;
      let delayedPayments = 0;
      
      loanCollections.forEach((collection) => {
        const daysDiff = differenceInDays(new Date(collection.payDate), new Date(collection.collectionDate));
        if (daysDiff <= 0) {
          onTimePayments++;
        } else {
          delayedPayments++;
        }
      });

      const futureInstallments = Math.max(0, totalInstallments - paidInstallments);

      return {
        borrowerId: loan.borrowerId,
        borrowerName: loan.borrowerName,
        borrowerCode: borrower?.code || 'N/A',
        loanId: loan.loanNumber,
        status: loan.status === 'active' ? 'Open' : 'Closed',
        statusRaw: loan.status,
        dateOfBorrow: loan.disbursementDate,
        amountBorrowed: loan.principalAmount,
        totalInstallments,
        onTimePayments,
        delayedPayments,
        futureInstallments,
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
          item.borrowerCode.toLowerCase().includes(search) ||
          item.borrowerId.toLowerCase().includes(search) ||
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
      'Borrower Code',
      'Loan ID',
      'Status',
      'Date of Borrow',
      'Amount Borrowed',
      'Total Installments',
      'Payments on Time',
      'Delayed Installments',
      'Future Installments',
      'Expected Closure Date',
      'Co-Borrower',
    ];

    const csvData = [
      headers.join(','),
      ...filteredData.map((row) =>
        [
          `"${row.borrowerName}"`,
          row.borrowerCode,
          row.loanId,
          row.status,
          format(new Date(row.dateOfBorrow), 'dd/MM/yyyy'),
          row.amountBorrowed,
          row.totalInstallments,
          row.onTimePayments,
          row.delayedPayments,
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
                    Borrower Code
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
                  <th className="px-4 py-3 text-center text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Delayed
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
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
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
                        <Link
                          to="/repayment-schedule"
                          state={{ borrowerId: row.borrowerId }}
                          className="text-primary hover:underline"
                        >
                          {row.borrowerName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-muted-foreground">
                        <Link
                          to="/borrowers"
                          state={{ searchTerm: row.borrowerCode }}
                          className="text-primary hover:underline"
                        >
                          {row.borrowerCode}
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
                          variant={row.status === 'Open' ? 'default' : 'secondary'}
                          className={
                            row.status === 'Open'
                              ? 'bg-green-500/10 text-green-700 dark:text-green-400 cursor-pointer hover:bg-green-500/20'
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
                      >
                        <span className="text-orange-600 dark:text-orange-400 font-semibold">
                          {row.delayedPayments}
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
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('onTimePayments', row.onTimePayments, String(row.onTimePayments), true)}
                      >
                        <span className="text-green-600 dark:text-green-400 font-semibold">
                          {row.onTimePayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('delayedPayments', row.delayedPayments, String(row.delayedPayments))}
                      >
                        <span className="text-orange-600 dark:text-orange-400 font-semibold">
                          {row.delayedPayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('futureInstallments', row.futureInstallments, String(row.futureInstallments))}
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
