import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Wallet, CreditCard, Building2, Smartphone, Clock, CheckCircle2, Plus, MapPin, Hash } from 'lucide-react';

export default function RepaymentMethods() {
    const { repaymentMethods } = useData();
    const navigate = useNavigate();

    const defaultPaymentMethods = [
        {
            id: 'cash',
            name: 'Cash',
            icon: Wallet,
            description: 'Physical currency payment',
            realizationTime: 'Immediate',
            realizationDays: 0,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            features: [
                'Instant realization',
                'No transaction fees',
                'Immediate availability',
                'Preferred for daily collections',
            ],
        },
        {
            id: 'upi',
            name: 'UPI',
            icon: Smartphone,
            description: 'Unified Payments Interface',
            realizationTime: 'Same Day',
            realizationDays: 0,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            features: [
                'Same day realization',
                'Digital transaction record',
                'Transaction ID tracking',
                'Instant confirmation',
            ],
        },
        {
            id: 'bank_transfer',
            name: 'Bank Transfer',
            icon: Building2,
            description: 'Direct bank account transfer',
            realizationTime: '+1 Business Day',
            realizationDays: 1,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            features: [
                'Realizes in 1 business day',
                'Transaction reference required',
                'Secure and traceable',
                'Editable realization date',
            ],
        },
        {
            id: 'cheque',
            name: 'Cheque',
            icon: CreditCard,
            description: 'Bank cheque payment',
            realizationTime: '+2 Business Days',
            realizationDays: 2,
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
            features: [
                'Realizes in 2 business days',
                'Cheque number tracking',
                'Subject to clearance',
                'Editable realization date',
            ],
        },
    ];

    const getIconForType = (type: string) => {
        switch (type) {
            case 'cash': return Wallet;
            case 'upi': return Smartphone;
            case 'bank_transfer': return Building2;
            case 'cheque': return CreditCard;
            default: return CreditCard;
        }
    };

    const getColorForType = (type: string) => {
        switch (type) {
            case 'cash': return { color: 'text-green-600', bgColor: 'bg-green-50' };
            case 'upi': return { color: 'text-blue-600', bgColor: 'bg-blue-50' };
            case 'bank_transfer': return { color: 'text-purple-600', bgColor: 'bg-purple-50' };
            case 'cheque': return { color: 'text-orange-600', bgColor: 'bg-orange-50' };
            default: return { color: 'text-gray-600', bgColor: 'bg-gray-50' };
        }
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Repayment Methods"
                description="Overview of available payment methods and their realization timelines"
            >
                <Button onClick={() => navigate('/repayment-methods/new')}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Repayment Method
                </Button>
            </PageHeader>

            {/* Custom Repayment Methods */}
            {repaymentMethods.filter(m => m.isActive).length > 0 && (
                <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4">Configured Repayment Methods</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {repaymentMethods.filter(m => m.isActive).map((method) => {
                            const Icon = getIconForType(method.type);
                            const colors = getColorForType(method.type);
                            return (
                                <Card key={method.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${colors.bgColor}`}>
                                                    <Icon className={`h-5 w-5 ${colors.color}`} />
                                                </div>
                                                <div>
                                                    <CardTitle className="text-base">{method.name}</CardTitle>
                                                    <CardDescription className="text-xs capitalize">{method.type.replace('_', ' ')}</CardDescription>
                                                </div>
                                            </div>
                                            <Badge variant="outline" className="text-xs">
                                                {method.expectedRealizationDays === 0 ? 'Immediate' : `+${method.expectedRealizationDays}d`}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    {(method.receivingBank || method.accountNumber || method.branchLocation) && (
                                        <CardContent>
                                            <div className="space-y-2 text-sm">
                                                {method.receivingBank && (
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="h-4 w-4 text-muted-foreground" />
                                                        <span className="font-medium">{method.receivingBank}</span>
                                                    </div>
                                                )}
                                                {method.accountNumber && (
                                                    <div className="flex items-center gap-2">
                                                        <Hash className="h-4 w-4 text-muted-foreground" />
                                                        <span className="text-muted-foreground">{method.accountNumber}</span>
                                                    </div>
                                                )}
                                                {method.branchLocation && (
                                                    <div className="flex items-center gap-2">
                                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                                        <span className="text-muted-foreground">{method.branchLocation}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    )}
                                </Card>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Default Payment Methods Overview */}
            <h3 className="text-lg font-semibold mb-4">Default Payment Methods</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {defaultPaymentMethods.map((method) => {
                    const Icon = method.icon;
                    return (
                        <Card key={method.id} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-3 rounded-lg ${method.bgColor}`}>
                                            <Icon className={`h-6 w-6 ${method.color}`} />
                                        </div>
                                        <div>
                                            <CardTitle className="text-xl">{method.name}</CardTitle>
                                            <CardDescription>{method.description}</CardDescription>
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                        {method.realizationTime}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-medium">Realization:</span>
                                        <span className="text-muted-foreground">
                                            {method.realizationDays === 0
                                                ? 'Immediate'
                                                : `${method.realizationDays} business day${method.realizationDays > 1 ? 's' : ''}`}
                                        </span>
                                    </div>
                                    <div className="pt-2 border-t">
                                        <p className="text-sm font-medium mb-2">Features:</p>
                                        <ul className="space-y-1.5">
                                            {method.features.map((feature, index) => (
                                                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Understanding Realization Dates</CardTitle>
                    <CardDescription>How payment methods affect cash flow and availability</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-green-600 mt-2" />
                            <div>
                                <p className="font-medium">Immediate Realization (Cash, UPI)</p>
                                <p className="text-sm text-muted-foreground">
                                    Money is available immediately or on the same day. These methods are ideal for daily
                                    collections and provide instant liquidity.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-orange-600 mt-2" />
                            <div>
                                <p className="font-medium">Delayed Realization (Bank Transfer, Cheque)</p>
                                <p className="text-sm text-muted-foreground">
                                    Money takes 1-2 business days to clear and become available. During this period, the
                                    amount is tracked as "Unrealized Money" on the dashboard.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t">
                        <h4 className="font-medium mb-2">Transaction ID Requirements</h4>
                        <p className="text-sm text-muted-foreground">
                            All non-cash payment methods (UPI, Bank Transfer, Cheque) require a transaction ID or
                            reference number for tracking and reconciliation purposes. This ensures proper audit trails
                            and helps in resolving any payment disputes.
                        </p>
                    </div>

                    <div className="pt-4 border-t">
                        <h4 className="font-medium mb-2">Editable Realization Dates</h4>
                        <p className="text-sm text-muted-foreground">
                            For Bank Transfers and Cheques, the realization date is automatically calculated but can be
                            edited if needed. This flexibility allows you to account for holidays, weekends, or other
                            special circumstances that may affect clearance times.
                        </p>
                    </div>

                    <div className="pt-4 border-t">
                        <h4 className="font-medium mb-2">Bank Reconciliation</h4>
                        <p className="text-sm text-muted-foreground">
                            By configuring custom repayment methods with bank details, you can track pending amounts by
                            bank, monitor unrealized collections, and maintain better cash flow management for audit and
                            financial reporting purposes.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
