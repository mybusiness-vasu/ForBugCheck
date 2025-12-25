import React, { useState, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import {
    ArrowLeft,
    Download,
    Printer,
    FileText,
    Users,
    CreditCard,
    IndianRupee,
    TrendingUp,
    PieChart,
    Calendar
} from 'lucide-react';
import { format, subDays } from 'date-fns';
import { formatIndianCurrency } from '@/lib/utils';

export default function ReportDetail() {
    const { reportId } = useParams<{ reportId: string }>();
    const navigate = useNavigate();
    const { borrowers, loans, collections, getStats } = useData();
    const stats = getStats();
    const printRef = useRef<HTMLDivElement>(null);

    // Date range state
    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);
    const [startDate, setStartDate] = useState(format(thirtyDaysAgo, 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(today, 'yyyy-MM-dd'));

    // Report configuration
    const reportConfig: Record<string, any> = {
        'borrower-summary': {
            title: 'Borrower Summary Report',
            icon: Users,
            description: 'Complete list of all registered borrowers',
            showDateFilter: false,
        },
        'loan-portfolio': {
            title: 'Loan Portfolio Report',
            icon: CreditCard,
            description: 'Detailed breakdown of all loans',
            showDateFilter: true,
        },
        'collection-report': {
            title: 'Collection Report',
            icon: IndianRupee,
            description: 'All collections within the selected period',
            showDateFilter: true,
        },
        'collection-rate': {
            title: 'Collection Rate Analysis',
            icon: TrendingUp,
            description: 'Repayment performance metrics',
            showDateFilter: true,
        },
        'outstanding-report': {
            title: 'Outstanding Dues Report',
            icon: PieChart,
            description: 'Pending installments and overdue amounts',
            showDateFilter: false,
        },
    };

    const config = reportConfig[reportId || ''];

    // Filter data based on date range
    const filteredData = useMemo(() => {
        const startDateObj = new Date(startDate);
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999);

        switch (reportId) {
            case 'borrower-summary':
                return borrowers;

            case 'loan-portfolio':
                return loans.filter(loan => {
                    const loanDate = new Date(loan.disbursementDate);
                    return loanDate >= startDateObj && loanDate <= endDateObj;
                });

            case 'collection-report':
                return collections.filter(col => {
                    const colDate = new Date(col.collectionDate);
                    return colDate >= startDateObj && colDate <= endDateObj;
                });

            case 'collection-rate':
                const filteredLoans = loans.filter(loan => {
                    const loanDate = new Date(loan.disbursementDate);
                    return loanDate >= startDateObj && loanDate <= endDateObj;
                });
                return filteredLoans.map(loan => {
                    const loanCollections = collections.filter(c => c.loanId === loan.id);
                    const totalCollected = loanCollections.reduce((sum, c) => sum + c.collectedAmount, 0);
                    const collectionRate = loan.totalAmount > 0 ? (totalCollected / loan.totalAmount) * 100 : 0;
                    return {
                        ...loan,
                        totalCollected,
                        collectionRate: collectionRate.toFixed(2),
                    };
                });

            case 'outstanding-report':
                return loans.filter(loan => loan.status === 'active').map(loan => {
                    const loanCollections = collections.filter(c => c.loanId === loan.id);
                    const totalCollected = loanCollections.reduce((sum, c) => sum + c.collectedAmount, 0);
                    const outstanding = loan.totalAmount - totalCollected;
                    return {
                        ...loan,
                        totalCollected,
                        outstanding,
                    };
                });

            default:
                return [];
        }
    }, [reportId, borrowers, loans, collections, startDate, endDate]);

    // Define columns for each report type
    const getColumns = () => {
        switch (reportId) {
            case 'borrower-summary':
                return [
                    { key: 'name', header: 'Name' },
                    { key: 'phone', header: 'Mobile Phone' },
                    { key: 'address', header: 'Address' },
                    { key: 'aadharNumber', header: 'Govt ID', render: (item: any) => item.aadharNumber || '-' },
                    { key: 'panNumber', header: 'PAN', render: (item: any) => item.panNumber || '-' },
                ];

            case 'loan-portfolio':
                return [
                    { key: 'loanNumber', header: 'Loan #' },
                    { key: 'borrowerName', header: 'Borrower', render: (item: any) => {
                        const borrower = borrowers.find(b => b.id === item.borrowerId);
                        const status = borrower?.foreClosureStatus;
                        return (
                            <div className="flex items-center gap-2">
                                <span>{item.borrowerName}</span>
                                {status && status !== 'active' && (
                                    <Badge variant="outline" className={`text-xs ${
                                        status === 'deceased' ? 'border-red-300 text-red-700 bg-red-50' :
                                        status === 'missing' ? 'border-orange-300 text-orange-700 bg-orange-50' :
                                        status === 'absconded' ? 'border-purple-300 text-purple-700 bg-purple-50' :
                                        status === 'defaulted' ? 'border-red-300 text-red-700 bg-red-50' :
                                        'border-gray-300 text-gray-700 bg-gray-50'
                                    }`}>
                                        {status}
                                    </Badge>
                                )}
                            </div>
                        );
                    }},
                    { key: 'totalAmount', header: 'Amount', render: (item: any) => formatIndianCurrency(item.totalAmount) },
                    { key: 'disbursementDate', header: 'Disbursed', render: (item: any) => format(new Date(item.disbursementDate), 'dd/MM/yyyy') },
                    {
                        key: 'status', header: 'Status', render: (item: any) => (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                                item.status === 'active' ? 'bg-green-100 text-green-800' :
                                item.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                                item.status === 'unrecoverable' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                            }`}>
                                {item.status}
                            </span>
                        )
                    },
                ];

            case 'collection-report':
                return [
                    { key: 'collectionNumber', header: 'Collection #' },
                    { key: 'collectionDate', header: 'Date', render: (item: any) => format(new Date(item.collectionDate), 'dd/MM/yyyy') },
                    { key: 'borrowerName', header: 'Borrower', render: (item: any) => {
                        const loan = loans.find(l => l.id === item.loanId);
                        const borrower = borrowers.find(b => b.id === loan?.borrowerId);
                        const status = borrower?.foreClosureStatus;
                        return (
                            <div className="flex items-center gap-2">
                                <span>{item.borrowerName}</span>
                                {status && status !== 'active' && (
                                    <Badge variant="outline" className={`text-xs ${
                                        status === 'deceased' ? 'border-red-300 text-red-700 bg-red-50' :
                                        status === 'missing' ? 'border-orange-300 text-orange-700 bg-orange-50' :
                                        status === 'absconded' ? 'border-purple-300 text-purple-700 bg-purple-50' :
                                        status === 'defaulted' ? 'border-red-300 text-red-700 bg-red-50' :
                                        'border-gray-300 text-gray-700 bg-gray-50'
                                    }`}>
                                        {status}
                                    </Badge>
                                )}
                            </div>
                        );
                    }},
                    { key: 'loanNumber', header: 'Loan #' },
                    { key: 'collectedAmount', header: 'Amount', render: (item: any) => formatIndianCurrency(item.collectedAmount) },
                    { key: 'paymentMode', header: 'Mode', render: (item: any) => item.paymentMode.replace('_', ' ').toUpperCase() },
                ];

            case 'collection-rate':
                return [
                    { key: 'loanNumber', header: 'Loan #' },
                    { key: 'borrowerName', header: 'Borrower', render: (item: any) => {
                        const borrower = borrowers.find(b => b.id === item.borrowerId);
                        const status = borrower?.foreClosureStatus;
                        return (
                            <div className="flex items-center gap-2">
                                <span>{item.borrowerName}</span>
                                {status && status !== 'active' && (
                                    <Badge variant="outline" className={`text-xs ${
                                        status === 'deceased' ? 'border-red-300 text-red-700 bg-red-50' :
                                        status === 'missing' ? 'border-orange-300 text-orange-700 bg-orange-50' :
                                        status === 'absconded' ? 'border-purple-300 text-purple-700 bg-purple-50' :
                                        status === 'defaulted' ? 'border-red-300 text-red-700 bg-red-50' :
                                        'border-gray-300 text-gray-700 bg-gray-50'
                                    }`}>
                                        {status}
                                    </Badge>
                                )}
                            </div>
                        );
                    }},
                    { key: 'totalAmount', header: 'Loan Amount', render: (item: any) => formatIndianCurrency(item.totalAmount) },
                    { key: 'totalCollected', header: 'Collected', render: (item: any) => formatIndianCurrency(item.totalCollected) },
                    { key: 'collectionRate', header: 'Rate', render: (item: any) => `${item.collectionRate}%` },
                ];

            case 'outstanding-report':
                return [
                    { key: 'loanNumber', header: 'Loan #' },
                    { key: 'borrowerName', header: 'Borrower', render: (item: any) => {
                        const borrower = borrowers.find(b => b.id === item.borrowerId);
                        const status = borrower?.foreClosureStatus;
                        return (
                            <div className="flex items-center gap-2">
                                <span>{item.borrowerName}</span>
                                {status && status !== 'active' && (
                                    <Badge variant="outline" className={`text-xs ${
                                        status === 'deceased' ? 'border-red-300 text-red-700 bg-red-50' :
                                        status === 'missing' ? 'border-orange-300 text-orange-700 bg-orange-50' :
                                        status === 'absconded' ? 'border-purple-300 text-purple-700 bg-purple-50' :
                                        status === 'defaulted' ? 'border-red-300 text-red-700 bg-red-50' :
                                        'border-gray-300 text-gray-700 bg-gray-50'
                                    }`}>
                                        {status}
                                    </Badge>
                                )}
                            </div>
                        );
                    }},
                    { key: 'totalAmount', header: 'Loan Amount', render: (item: any) => formatIndianCurrency(item.totalAmount) },
                    { key: 'totalCollected', header: 'Collected', render: (item: any) => formatIndianCurrency(item.totalCollected) },
                    { key: 'outstanding', header: 'Outstanding', render: (item: any) => formatIndianCurrency(item.outstanding) },
                ];

            default:
                return [];
        }
    };

    // Print handler
    const handlePrint = () => {
        window.print();
    };

    // Export to CSV
    const handleExportCSV = () => {
        const columns = getColumns();
        const headers = columns.map(col => col.header).join(',');
        const rows = filteredData.map((item: any) =>
            columns.map(col => {
                const value = item[col.key];
                return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
            }).join(',')
        );

        const csv = [headers, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportId}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    if (!config) {
        return (
            <div className="p-6">
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <p className="text-lg text-muted-foreground">Report not found</p>
                        <Button onClick={() => navigate('/reports')} className="mt-4">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Reports
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const Icon = config.icon;

    return (
        <div className="p-6">
            <div className="no-print">
                <PageHeader
                    title={config.title}
                    description={config.description}
                >
                    <div className="flex gap-2">
                    <Button variant="outline" onClick={() => navigate('/reports')}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                    <Button variant="outline" onClick={handleExportCSV}>
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                    </Button>
                    <Button variant="outline" onClick={handlePrint}>
                        <Printer className="h-4 w-4 mr-2" />
                        Print
                    </Button>
                </div>
                </PageHeader>
            </div>

            {/* Date Range Filter */}
            <div className="no-print">
            {config.showDateFilter && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            Date Range Filter
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>From Date</Label>
                                <Input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    max={endDate}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>To Date</Label>
                                <Input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    min={startDate}
                                    max={format(new Date(), 'yyyy-MM-dd')}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
            </div>

            {/* Report Content - Printable */}
            <div ref={printRef} className="print-container">
                {/* Print Header */}
                <div className="hidden print:block mb-6">
                    <div className="text-center border-b pb-4">
                        <h1 className="text-2xl font-bold">{config.title}</h1>
                        <p className="text-sm text-muted-foreground mt-1">{config.description}</p>
                        {config.showDateFilter && (
                            <p className="text-xs text-muted-foreground mt-2">
                                Period: {format(new Date(startDate), 'dd/MM/yyyy')} to {format(new Date(endDate), 'dd/MM/yyyy')}
                            </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                            Generated on: {format(new Date(), 'dd/MM/yyyy HH:mm')}
                        </p>
                    </div>
                </div>

                {/* Summary Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 no-print">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Records</p>
                                    <p className="text-2xl font-bold">{filteredData.length}</p>
                                </div>
                                <Icon className="h-8 w-8 text-primary" />
                            </div>
                        </CardContent>
                    </Card>

                    {reportId === 'collection-report' && (
                        <>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Total Amount</p>
                                            <p className="text-2xl font-bold">
                                                {formatIndianCurrency(filteredData.reduce((sum: number, item: any) => sum + item.collectedAmount, 0))}
                                            </p>
                                        </div>
                                        <IndianRupee className="h-8 w-8 text-green-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Average Amount</p>
                                            <p className="text-2xl font-bold">
                                                {filteredData.length > 0
                                                    ? formatIndianCurrency(Math.round(filteredData.reduce((sum: number, item: any) => sum + item.collectedAmount, 0) / filteredData.length))
                                                    : '₹0'
                                                }
                                            </p>
                                        </div>
                                        <TrendingUp className="h-8 w-8 text-purple-600" />
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    )}

                    {reportId === 'loan-portfolio' && (
                        <>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Total Disbursed</p>
                                            <p className="text-2xl font-bold">
                                                {formatIndianCurrency(filteredData.reduce((sum: number, item: any) => sum + item.totalAmount, 0))}
                                            </p>
                                        </div>
                                        <IndianRupee className="h-8 w-8 text-green-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Active Loans</p>
                                            <p className="text-2xl font-bold">
                                                {filteredData.filter((item: any) => item.status === 'active').length}
                                            </p>
                                        </div>
                                        <TrendingUp className="h-8 w-8 text-blue-600" />
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    )}

                    {reportId === 'outstanding-report' && (
                        <>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Total Outstanding</p>
                                            <p className="text-2xl font-bold">
                                                {formatIndianCurrency(filteredData.reduce((sum: number, item: any) => sum + item.outstanding, 0))}
                                            </p>
                                        </div>
                                        <IndianRupee className="h-8 w-8 text-red-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Total Collected</p>
                                            <p className="text-2xl font-bold">
                                                {formatIndianCurrency(filteredData.reduce((sum: number, item: any) => sum + item.totalCollected, 0))}
                                            </p>
                                        </div>
                                        <TrendingUp className="h-8 w-8 text-green-600" />
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    )}
                </div>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Detailed Data</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {filteredData.length > 0 ? (
                            <DataTable
                                data={filteredData}
                                keyExtractor={(item: any) => item.id}
                                columns={getColumns()}
                                pageSize={20}
                            />
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-muted-foreground">No data found for the selected criteria</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
