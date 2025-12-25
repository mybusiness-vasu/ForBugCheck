import React, { useState, useMemo } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/DataContext';
import { Search, Download, X, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, isAfter, isBefore, isEqual } from 'date-fns';
import { calculateLoanInstallmentMetrics } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Filter operators for different field types
type StringOperator = 'equals' | 'contains';
type DateOperator = 'equals' | 'on_or_after' | 'on_or_before' | 'before' | 'after';
type NumericOperator = '=' | '>' | '<' | '>=' | '<=';

interface Filter {
  column: string;
  value: string | number;
  displayValue: string;
  operator?: NumericOperator | StringOperator | DateOperator;
  isNumeric?: boolean;
  isDate?: boolean;
  isString?: boolean;
  isEditable?: boolean;
}

const BorrowerReports = () => {
  const { loans, borrowers, collections } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Filter[]>([]);
  const [editingFilterIndex, setEditingFilterIndex] = useState<number | null>(null);
  const [editingFilterValue, setEditingFilterValue] = useState('');

  // Add filter with support for different field types
  const addFilter = (
    column: string, 
    value: string | number, 
    displayValue: string, 
    options: { 
      isNumeric?: boolean; 
      isDate?: boolean; 
      isString?: boolean;
      isEditable?: boolean;
      defaultOperator?: StringOperator | DateOperator | NumericOperator;
    } = {}
  ) => {
    const { isNumeric = false, isDate = false, isString = false, isEditable = false, defaultOperator } = options;
    
    // Check if filter already exists for this column
    const existingIndex = filters.findIndex((f) => f.column === column);
    if (existingIndex !== -1) {
      // Update existing filter
      const updatedFilters = [...filters];
      updatedFilters[existingIndex] = {
        column,
        value,
        displayValue,
        operator: defaultOperator || (isNumeric ? '=' : isDate ? 'equals' : isString ? 'contains' : '='),
        isNumeric,
        isDate,
        isString,
        isEditable,
      };
      setFilters(updatedFilters);
    } else {
      setFilters([...filters, { 
        column, 
        value, 
        displayValue, 
        operator: defaultOperator || (isNumeric ? '=' : isDate ? 'equals' : isString ? 'contains' : '='),
        isNumeric,
        isDate,
        isString,
        isEditable,
      }]);
    }
  };

  const updateFilterOperator = (index: number, operator: NumericOperator | StringOperator | DateOperator) => {
    const updatedFilters = [...filters];
    updatedFilters[index] = { ...updatedFilters[index], operator };
    setFilters(updatedFilters);
  };

  const updateFilterValue = (index: number, newValue: string) => {
    const updatedFilters = [...filters];
    updatedFilters[index] = { 
      ...updatedFilters[index], 
      value: newValue,
      displayValue: newValue 
    };
    setFilters(updatedFilters);
    setEditingFilterIndex(null);
    setEditingFilterValue('');
  };

  const startEditingFilter = (index: number) => {
    setEditingFilterIndex(index);
    setEditingFilterValue(String(filters[index].value));
  };

  const cancelEditingFilter = () => {
    setEditingFilterIndex(null);
    setEditingFilterValue('');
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
        // Primary Borrower is the main borrower, Secondary Borrower shows NA if not present
        primaryBorrower: loan.borrowerName,
        secondaryBorrower: 'NA', // No secondary borrower field exists yet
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
        
        // Handle numeric filters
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
        
        // Handle date filters
        if (filter.isDate && itemValue) {
          const itemDate = new Date(itemValue as string);
          const filterDate = new Date(filter.value as string);
          // Normalize dates to midnight for comparison
          itemDate.setHours(0, 0, 0, 0);
          filterDate.setHours(0, 0, 0, 0);
          
          switch (filter.operator) {
            case 'on_or_after':
              return isAfter(itemDate, filterDate) || isEqual(itemDate, filterDate);
            case 'on_or_before':
              return isBefore(itemDate, filterDate) || isEqual(itemDate, filterDate);
            case 'before':
              return isBefore(itemDate, filterDate);
            case 'after':
              return isAfter(itemDate, filterDate);
            case 'equals':
            default:
              return isEqual(itemDate, filterDate);
          }
        }
        
        // Handle string filters (partial matching)
        if (filter.isString && typeof itemValue === 'string') {
          const searchValue = String(filter.value).toLowerCase();
          const fieldValue = itemValue.toLowerCase();
          
          switch (filter.operator) {
            case 'contains':
              return fieldValue.includes(searchValue);
            case 'equals':
            default:
              return fieldValue === searchValue;
          }
        }
        
        // Default exact match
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
      'Primary Borrower',
      'Secondary Borrower',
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
          `"${row.primaryBorrower}"`,
          row.secondaryBorrower,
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
              
              {/* Numeric operator selector */}
              {filter.isNumeric && (
                <Select
                  value={filter.operator as NumericOperator}
                  onValueChange={(value: NumericOperator) => updateFilterOperator(index, value)}
                >
                  <SelectTrigger className="h-6 w-24 border-0 bg-transparent p-0 text-sm text-primary font-medium">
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
              
              {/* Date operator selector */}
              {filter.isDate && (
                <Select
                  value={filter.operator as DateOperator}
                  onValueChange={(value: DateOperator) => updateFilterOperator(index, value)}
                >
                  <SelectTrigger className="h-6 w-28 border-0 bg-transparent p-0 text-sm text-primary font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="on_or_after">On or After</SelectItem>
                    <SelectItem value="on_or_before">On or Before</SelectItem>
                    <SelectItem value="before">Before</SelectItem>
                    <SelectItem value="after">After</SelectItem>
                  </SelectContent>
                </Select>
              )}
              
              {/* String/Status operator selector */}
              {(filter.isString || (!filter.isNumeric && !filter.isDate && filter.isEditable)) && (
                <Select
                  value={filter.operator as StringOperator}
                  onValueChange={(value: StringOperator) => updateFilterOperator(index, value)}
                >
                  <SelectTrigger className="h-6 w-24 border-0 bg-transparent p-0 text-sm text-primary font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="contains">Contains</SelectItem>
                  </SelectContent>
                </Select>
              )}
              
              {/* Editable value field */}
              {filter.isEditable && editingFilterIndex === index ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={editingFilterValue}
                    onChange={(e) => setEditingFilterValue(e.target.value)}
                    className="h-6 w-24 text-sm px-1"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        updateFilterValue(index, editingFilterValue);
                      } else if (e.key === 'Escape') {
                        cancelEditingFilter();
                      }
                    }}
                    onBlur={() => {
                      if (editingFilterValue.trim()) {
                        updateFilterValue(index, editingFilterValue);
                      } else {
                        cancelEditingFilter();
                      }
                    }}
                  />
                </div>
              ) : (
                <span 
                  className={`text-foreground ${filter.isEditable ? 'cursor-pointer hover:underline' : ''}`}
                  onClick={() => filter.isEditable && startEditingFilter(index)}
                >
                  {filter.displayValue}
                  {filter.isEditable && <Pencil className="inline-block h-3 w-3 ml-1 text-muted-foreground" />}
                </span>
              )}
              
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
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground border-r border-border whitespace-nowrap">
                    Primary Borrower
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground whitespace-nowrap">
                    Secondary Borrower
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="px-4 py-8 text-center text-muted-foreground">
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
                          <span
                            className="text-primary hover:underline cursor-pointer"
                            onClick={() => addFilter('borrowerName', row.borrowerName, row.borrowerName, { isString: true, isEditable: true, defaultOperator: 'contains' })}
                          >
                            {row.borrowerName}
                          </span>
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
                      <td 
                        className="px-4 py-3 text-sm border-r border-border text-muted-foreground cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('visibleBorrowerId', row.visibleBorrowerId, row.visibleBorrowerId, { isString: true, isEditable: true, defaultOperator: 'contains' })}
                      >
                        <span className="text-primary hover:underline">
                          {row.visibleBorrowerId}
                        </span>
                      </td>
                      <td 
                        className="px-4 py-3 text-sm border-r border-border font-mono cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('loanId', row.loanId, row.loanId, { isString: true, isEditable: true, defaultOperator: 'contains' })}
                      >
                        <span className="text-primary hover:underline">
                          {row.loanId}
                        </span>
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
                          onClick={() => addFilter('status', row.status, row.status, { isString: true, isEditable: true, defaultOperator: 'equals' })}
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('dateOfBorrow', row.dateOfBorrow, format(new Date(row.dateOfBorrow), 'dd/MM/yyyy'), { isDate: true, defaultOperator: 'on_or_after' })}
                      >
                        {format(new Date(row.dateOfBorrow), 'dd/MM/yyyy')}
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-right font-semibold cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('amountBorrowed', row.amountBorrowed, `₹${row.amountBorrowed.toLocaleString('en-IN')}`, { isNumeric: true })}
                      >
                        ₹{row.amountBorrowed.toLocaleString('en-IN')}
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('totalInstallments', row.totalInstallments, String(row.totalInstallments), { isNumeric: true })}
                      >
                        {row.totalInstallments}
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('onTimePayments', row.onTimePayments, String(row.onTimePayments), { isNumeric: true })}
                      >
                        <span className="text-green-600 dark:text-green-400 font-semibold">
                          {row.onTimePayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('delayedPayments', row.delayedPayments, String(row.delayedPayments), { isNumeric: true })}
                        title="Payments made after due date"
                      >
                        <span className="text-orange-600 dark:text-orange-400 font-semibold">
                          {row.delayedPayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('overduePayments', row.overduePayments, String(row.overduePayments), { isNumeric: true })}
                        title="Installments past due date but not paid"
                      >
                        <span className={`font-semibold ${row.overduePayments > 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}>
                          {row.overduePayments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border text-center cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('futureInstallments', row.futureInstallments, String(row.futureInstallments), { isNumeric: true })}
                      >
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">
                          {row.futureInstallments}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-border cursor-pointer hover:bg-muted/50"
                        onClick={() => addFilter('expectedClosureDate', row.expectedClosureDate, format(new Date(row.expectedClosureDate), 'dd/MM/yyyy'), { isDate: true, defaultOperator: 'on_or_before' })}
                      >
                        {format(new Date(row.expectedClosureDate), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-muted-foreground">
                        {row.primaryBorrower}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {row.secondaryBorrower}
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