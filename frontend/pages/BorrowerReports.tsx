import React, { useState, useMemo, useRef } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/DataContext';
import { Search, Download, X, Pencil, Printer } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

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

// Column definitions for print selection
const ALL_COLUMNS = [
  { key: 'borrowerName', label: 'Borrower Name', summaryType: 'count' as const },
  { key: 'visibleBorrowerId', label: 'Borrower ID', summaryType: 'count' as const },
  { key: 'loanId', label: 'Loan ID', summaryType: 'count' as const },
  { key: 'status', label: 'Status', summaryType: 'count' as const },
  { key: 'dateOfBorrow', label: 'Date of Borrow', summaryType: 'none' as const },
  { key: 'amountBorrowed', label: 'Amount Borrowed', summaryType: 'sum' as const },
  { key: 'totalInstallments', label: 'Total Installments', summaryType: 'sum' as const },
  { key: 'onTimePayments', label: 'On Time', summaryType: 'sum' as const },
  { key: 'delayedPayments', label: 'Delayed', summaryType: 'sum' as const },
  { key: 'overduePayments', label: 'Overdue', summaryType: 'sum' as const },
  { key: 'futureInstallments', label: 'Future', summaryType: 'sum' as const },
  { key: 'expectedClosureDate', label: 'Expected Closure', summaryType: 'none' as const },
  { key: 'primaryContact', label: 'Primary Contact', summaryType: 'none' as const },
  { key: 'secondaryContact', label: 'Secondary Contact', summaryType: 'none' as const },
];

const BorrowerReports = () => {
  const { loans, borrowers, collections } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Filter[]>([]);
  const [editingFilterIndex, setEditingFilterIndex] = useState<number | null>(null);
  const [editingFilterValue, setEditingFilterValue] = useState('');
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>(ALL_COLUMNS.map(c => c.key));
  const printRef = useRef<HTMLDivElement>(null);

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
        borrowerName: borrower?.fullName || loan.borrowerName,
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
        // Primary Contact and Secondary Contact from borrower (relevant for business borrowers)
        primaryContact: borrower?.primaryContactName || 'NA',
        secondaryContact: borrower?.primaryContactGovtId || 'NA', // primaryContactGovtId is used as Secondary Contact Name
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
      'Primary Contact',
      'Secondary Contact',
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
          `"${row.primaryContact}"`,
          `"${row.secondaryContact}"`,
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

  // Toggle column selection for print
  const toggleColumn = (columnKey: string) => {
    setSelectedColumns(prev => 
      prev.includes(columnKey) 
        ? prev.filter(k => k !== columnKey)
        : [...prev, columnKey]
    );
  };

  // Select all columns
  const selectAllColumns = () => {
    setSelectedColumns(ALL_COLUMNS.map(c => c.key));
  };

  // Deselect all columns
  const deselectAllColumns = () => {
    setSelectedColumns([]);
  };

  // Calculate summary for selected columns
  const calculateSummary = () => {
    const summary: Record<string, string | number> = {};
    
    selectedColumns.forEach(colKey => {
      const column = ALL_COLUMNS.find(c => c.key === colKey);
      if (!column) return;
      
      if (column.summaryType === 'sum') {
        const sum = filteredData.reduce((acc, row) => {
          const value = row[colKey as keyof typeof row];
          return acc + (typeof value === 'number' ? value : 0);
        }, 0);
        summary[colKey] = sum;
      } else if (column.summaryType === 'count') {
        summary[colKey] = filteredData.length;
      }
    });
    
    return summary;
  };

  // Get cell value formatted for print
  const getCellValue = (row: typeof filteredData[0], colKey: string) => {
    const value = row[colKey as keyof typeof row];
    if (colKey === 'dateOfBorrow' || colKey === 'expectedClosureDate') {
      return format(new Date(value as string), 'dd/MM/yyyy');
    }
    if (colKey === 'amountBorrowed') {
      return `₹${(value as number).toLocaleString('en-IN')}`;
    }
    return value;
  };

  // Handle print
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const summary = calculateSummary();
    const selectedColumnDefs = ALL_COLUMNS.filter(c => selectedColumns.includes(c.key));

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Borrower Report - ${format(new Date(), 'dd/MM/yyyy')}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 11px;
            color: #333;
            padding: 20px;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #0066cc;
          }
          .header h1 {
            font-size: 18px;
            color: #0066cc;
            margin-bottom: 5px;
          }
          .header .subtitle {
            font-size: 12px;
            color: #666;
          }
          .meta-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
            font-size: 10px;
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th {
            background-color: #0066cc;
            color: white;
            padding: 8px 6px;
            text-align: left;
            font-weight: 600;
            font-size: 10px;
            border: 1px solid #0055aa;
          }
          td {
            padding: 6px;
            border: 1px solid #ddd;
            font-size: 10px;
          }
          tr:nth-child(even) {
            background-color: #f8f9fa;
          }
          tr:hover {
            background-color: #e8f4ff;
          }
          .text-right {
            text-align: right;
          }
          .text-center {
            text-align: center;
          }
          .summary-section {
            margin-top: 20px;
            padding: 15px;
            background-color: #f0f7ff;
            border: 1px solid #0066cc;
            border-radius: 4px;
          }
          .summary-section h3 {
            font-size: 14px;
            color: #0066cc;
            margin-bottom: 10px;
            border-bottom: 1px solid #cce0ff;
            padding-bottom: 5px;
          }
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
          }
          .summary-item {
            padding: 8px;
            background: white;
            border-radius: 4px;
            border: 1px solid #ddd;
          }
          .summary-item .label {
            font-size: 9px;
            color: #666;
            text-transform: uppercase;
          }
          .summary-item .value {
            font-size: 14px;
            font-weight: 600;
            color: #0066cc;
          }
          .footer {
            margin-top: 20px;
            padding-top: 10px;
            border-top: 1px solid #ddd;
            font-size: 9px;
            color: #999;
            text-align: center;
          }
          @media print {
            body {
              padding: 10px;
            }
            .summary-section {
              break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Borrower Report</h1>
          <div class="subtitle">Detailed Loan Information</div>
        </div>
        
        <div class="meta-info">
          <div>Generated: ${format(new Date(), 'dd/MM/yyyy HH:mm')}</div>
          <div>Total Records: ${filteredData.length}</div>
          ${filters.length > 0 ? `<div>Active Filters: ${filters.map(f => f.column + ': ' + f.displayValue).join(', ')}</div>` : ''}
        </div>

        <table>
          <thead>
            <tr>
              ${selectedColumnDefs.map(col => `<th>${col.label}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${filteredData.map(row => `
              <tr>
                ${selectedColumnDefs.map(col => {
                  const value = getCellValue(row, col.key);
                  const alignClass = ['amountBorrowed'].includes(col.key) ? 'text-right' : 
                                    ['totalInstallments', 'onTimePayments', 'delayedPayments', 'overduePayments', 'futureInstallments', 'status'].includes(col.key) ? 'text-center' : '';
                  return `<td class="${alignClass}">${value}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="summary-section">
          <h3>Summary</h3>
          <div class="summary-grid">
            <div class="summary-item">
              <div class="label">Total Records</div>
              <div class="value">${filteredData.length}</div>
            </div>
            ${selectedColumns.includes('amountBorrowed') ? `
              <div class="summary-item">
                <div class="label">Total Amount Borrowed</div>
                <div class="value">₹${(summary['amountBorrowed'] as number || 0).toLocaleString('en-IN')}</div>
              </div>
            ` : ''}
            ${selectedColumns.includes('totalInstallments') ? `
              <div class="summary-item">
                <div class="label">Total Installments</div>
                <div class="value">${summary['totalInstallments'] || 0}</div>
              </div>
            ` : ''}
            ${selectedColumns.includes('onTimePayments') ? `
              <div class="summary-item">
                <div class="label">Total On Time</div>
                <div class="value">${summary['onTimePayments'] || 0}</div>
              </div>
            ` : ''}
            ${selectedColumns.includes('delayedPayments') ? `
              <div class="summary-item">
                <div class="label">Total Delayed</div>
                <div class="value">${summary['delayedPayments'] || 0}</div>
              </div>
            ` : ''}
            ${selectedColumns.includes('overduePayments') ? `
              <div class="summary-item">
                <div class="label">Total Overdue</div>
                <div class="value">${summary['overduePayments'] || 0}</div>
              </div>
            ` : ''}
            ${selectedColumns.includes('futureInstallments') ? `
              <div class="summary-item">
                <div class="label">Total Future</div>
                <div class="value">${summary['futureInstallments'] || 0}</div>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="footer">
          Microfinance Management System • Report generated on ${format(new Date(), 'EEEE, MMMM dd, yyyy')}
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
    };
    
    setShowPrintDialog(false);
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
        <Button onClick={() => setShowPrintDialog(true)} variant="outline">
          <Printer className="h-4 w-4 mr-2" />
          Print this view
        </Button>
      </div>

      {/* Print Column Selection Dialog */}
      <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Columns to Print</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex justify-between mb-4">
              <div className="text-sm text-muted-foreground">
                {selectedColumns.length} of {ALL_COLUMNS.length} columns selected
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={selectAllColumns}>
                  Select All
                </Button>
                <Button variant="ghost" size="sm" onClick={deselectAllColumns}>
                  Deselect All
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {ALL_COLUMNS.map((column) => (
                <div 
                  key={column.key}
                  className="flex items-center space-x-2 p-2 rounded-md border hover:bg-muted/50 cursor-pointer"
                  onClick={() => toggleColumn(column.key)}
                >
                  <Checkbox 
                    id={column.key}
                    checked={selectedColumns.includes(column.key)}
                    onCheckedChange={() => toggleColumn(column.key)}
                  />
                  <Label 
                    htmlFor={column.key} 
                    className="flex-1 cursor-pointer text-sm font-medium"
                  >
                    {column.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPrintDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handlePrint}
              disabled={selectedColumns.length === 0}
            >
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                    Primary Contact
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-foreground whitespace-nowrap">
                    Secondary Contact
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
                        onClick={() => addFilter('amountBorrowed', row.amountBorrowed, String(row.amountBorrowed), { isNumeric: true, isEditable: true })}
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
                        {row.primaryContact}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {row.secondaryContact}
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