import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/DataContext';
import { Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, differenceInDays } from 'date-fns';

const BorrowerReports = () => {
  const { loans, borrowers, collections } = useData();
  const [searchTerm, setSearchTerm] = useState('');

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

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return loanData;

    const search = searchTerm.toLowerCase();
    return loanData.filter(
      (item) =>
        item.borrowerName.toLowerCase().includes(search) ||
        item.borrowerCode.toLowerCase().includes(search) ||
        item.borrowerId.toLowerCase().includes(search) ||
        item.loanId.toLowerCase().includes(search)
    );
  }, [loanData, searchTerm]);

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
                              ? 'bg-green-500/10 text-green-700 dark:text-green-400'
                              : 'bg-gray-500/10 text-gray-700 dark:text-gray-400'
                          }
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border">
                        {format(new Date(row.dateOfBorrow), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-right font-semibold">
                        ₹{row.amountBorrowed.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-center">
                        {row.totalInstallments}
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-center">
                        <span className="text-green-600 dark:text-green-400 font-semibold">
                          {row.onTimePayments}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-center">
                        <span className="text-orange-600 dark:text-orange-400 font-semibold">
                          {row.delayedPayments}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border text-center">
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">
                          {row.futureInstallments}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm border-r border-border">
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
