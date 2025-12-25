import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/common/DataTable';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, TrendingUp, IndianRupee } from 'lucide-react';
import { format, subDays, differenceInMonths, startOfMonth } from 'date-fns';
import { formatIndianCurrency } from '@/lib/utils';

export default function ViewRepaymentMethod() {
    const { id } = useParams<{ id: string }>();
    const { repaymentMethods, collections, loans, borrowers } = useData();
    const navigate = useNavigate();

    const method = repaymentMethods.find(m => m.id === id);

    // Default: From 1st of current month till today
    const today = new Date();
    const firstOfMonth = startOfMonth(today);

    const [startDate, setStartDate] = useState(format(firstOfMonth, 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(today, 'yyyy-MM-dd'));
    const [dateError, setDateError] = useState('');

    // Validate date range
    const validateDates = (start: string, end: string) => {
        const startDateObj = new Date(start);
        const endDateObj = new Date(end);

        if (startDateObj > endDateObj) {
            setDateError('Start date must be before end date');
            return false;
        }

        const monthsDiff = differenceInMonths(endDateObj, startDateObj);
        if (monthsDiff > 6) {
            setDateError('Date range cannot exceed 6 months');
            return false;
        }

        setDateError('');
        return true;
    };

    const handleStartDateChange = (value: string) => {
        setStartDate(value);
        validateDates(value, endDate);
    };

    const handleEndDateChange = (value: string) => {
        setEndDate(value);
        validateDates(startDate, value);
    };

    // Filter collections by method and date range
    const filteredCollections = useMemo(() => {
        if (!method || dateError) return [];

        const startDateObj = new Date(startDate);
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999); // Include entire end date

        return collections.filter(c => {
            const collectionDate = new Date(c.collectionDate);
            const isInDateRange = collectionDate >= startDateObj && collectionDate <= endDateObj;

            // For cash payments, match by payment mode
            if (method.type === 'cash') {
                return isInDateRange && c.paymentMode === 'cash';
            }

            // For non-cash payments, match by repaymentMethodId if available, otherwise fall back to payment mode
            const methodMatch = c.repaymentMethodId 
                ? c.repaymentMethodId === method.id
                : (c.paymentMode === method.type || (method.type === 'custom' && c.paymentMode));

            return isInDateRange && methodMatch;
        });
    }, [method, collections, startDate, endDate, dateError]);

    // Calculate statistics
    const stats = useMemo(() => {
        const totalCollections = filteredCollections.length;
        const totalAmount = filteredCollections.reduce((sum, c) => sum + c.collectedAmount, 0);
        const avgAmount = totalCollections > 0 ? totalAmount / totalCollections : 0;

        return {
            totalCollections,
            totalAmount,
            avgAmount,
        };
    }, [filteredCollections]);

    if (!method) {
        return (
            <div className="p-6">
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <p className="text-lg text-muted-foreground">Repayment method not found</p>
                        <Button onClick={() => navigate('/repayment-methods')} className="mt-4">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Repayment Methods
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-6">
            <PageHeader
                title={method.name}
                description={`Collections using ${method.type.replace('_', ' ')} payment method`}
            >
                <Button variant="outline" onClick={() => navigate('/repayment-methods')}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
            </PageHeader>

            {/* Method Details */}
            {(method.receivingBank || method.accountNumber || method.branchLocation) && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="text-base">Bank Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            {method.receivingBank && (
                                <div>
                                    <p className="text-muted-foreground text-xs mb-1">Bank</p>
                                    <p className="font-medium">{method.receivingBank}</p>
                                </div>
                            )}
                            {method.accountNumber && (
                                <div>
                                    <p className="text-muted-foreground text-xs mb-1">Account Number</p>
                                    <p className="font-mono">{method.accountNumber}</p>
                                </div>
                            )}
                            {method.branchLocation && (
                                <div>
                                    <p className="text-muted-foreground text-xs mb-1">Branch</p>
                                    <p>{method.branchLocation}</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Date Range Filter */}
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
                                onChange={(e) => handleStartDateChange(e.target.value)}
                                max={endDate}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>To Date</Label>
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => handleEndDateChange(e.target.value)}
                                min={startDate}
                                max={format(new Date(), 'yyyy-MM-dd')}
                            />
                        </div>
                    </div>
                    {dateError && (
                        <p className="text-sm text-destructive mt-2">{dateError}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                        Maximum date range: 6 months
                    </p>
                </CardContent>
            </Card>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Collections</p>
                                <p className="text-2xl font-bold">{stats.totalCollections}</p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-blue-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Amount</p>
                                <p className="text-2xl font-bold">{formatIndianCurrency(stats.totalAmount)}</p>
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
                                <p className="text-2xl font-bold">{formatIndianCurrency(Math.round(stats.avgAmount))}</p>
                            </div>
                            <IndianRupee className="h-8 w-8 text-purple-600" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Collections Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Collections</CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredCollections.length > 0 ? (
                        <DataTable
                            data={filteredCollections}
                            keyExtractor={(item) => item.id}
                            columns={[
                                { key: 'collectionNumber', header: 'Collection #' },
                                { key: 'collectionDate', header: 'Date', render: (item) => format(new Date(item.collectionDate), 'dd/MM/yyyy') },
                                { key: 'borrowerName', header: 'Borrower', render: (item) => {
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
                                {
                                    key: 'collectedAmount',
                                    header: 'Amount',
                                    render: (item) => formatIndianCurrency(item.collectedAmount)
                                },
                                {
                                    key: 'transactionId',
                                    header: 'Transaction ID',
                                    render: (item) => item.transactionId ? (
                                        <span className="font-mono text-xs">{item.transactionId}</span>
                                    ) : (
                                        <span className="text-muted-foreground">-</span>
                                    )
                                },
                                {
                                    key: 'realizationDate',
                                    header: 'Realization Date',
                                    render: (item) => item.realizationDate ? (
                                        format(new Date(item.realizationDate), 'dd/MM/yyyy')
                                    ) : (
                                        <Badge variant="secondary" className="text-xs">Immediate</Badge>
                                    )
                                },
                            ]}
                            pageSize={10}
                        />
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-muted-foreground">
                                {dateError ? 'Please adjust the date range' : 'No collections found for this period'}
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
