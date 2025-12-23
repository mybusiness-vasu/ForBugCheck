import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Wallet, CreditCard, Building2, Smartphone, Plus, MapPin, Hash, Trash2, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function RepaymentMethods() {
    const { repaymentMethods, deleteRepaymentMethod } = useData();
    const navigate = useNavigate();
    const { toast } = useToast();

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

    const handleDelete = async (id: string, name: string) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await deleteRepaymentMethod(id);
                // Toast handled by DataContext
            } catch (error) {
                // Error toast already handled by DataContext
            }
        }
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Repayment Methods"
                description="Manage payment methods with bank details for reconciliation"
            >
                <Button onClick={() => navigate('/repayment-methods/new')}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Repayment Method
                </Button>
            </PageHeader>

            {/* Configured Repayment Methods */}
            {repaymentMethods.filter(m => m.isActive).length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {repaymentMethods.filter(m => m.isActive).map((method) => {
                        const Icon = getIconForType(method.type);
                        const colors = getColorForType(method.type);
                        return (
                            <Card key={method.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3 flex-1">
                                            <div className={`p-2 rounded-lg ${colors.bgColor}`}>
                                                <Icon className={`h-5 w-5 ${colors.color}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <CardTitle className="text-base truncate">{method.name}</CardTitle>
                                                <CardDescription className="text-xs capitalize">
                                                    {method.type.replace('_', ' ')}
                                                </CardDescription>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="text-xs whitespace-nowrap">
                                                {method.expectedRealizationDays === 0 ? 'Immediate' : `+${method.expectedRealizationDays}d`}
                                            </Badge>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => navigate(`/repayment-methods/${method.id}`)}
                                                className="h-8 w-8 p-0 text-primary hover:text-primary hover:bg-primary/10"
                                                title="View collections"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(method.id, method.name)}
                                                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                title="Delete method"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                {(method.receivingBank || method.accountNumber || method.branchLocation) && (
                                    <CardContent>
                                        <div className="space-y-2 text-sm">
                                            {method.receivingBank && (
                                                <div className="flex items-center gap-2">
                                                    <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                                    <span className="font-medium truncate">{method.receivingBank}</span>
                                                </div>
                                            )}
                                            {method.accountNumber && (
                                                <div className="flex items-center gap-2">
                                                    <Hash className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                                    <span className="text-muted-foreground font-mono text-xs">{method.accountNumber}</span>
                                                </div>
                                            )}
                                            {method.branchLocation && (
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                                    <span className="text-muted-foreground text-xs truncate">{method.branchLocation}</span>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                )}
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Repayment Methods</h3>
                        <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
                            Create custom repayment methods with bank details to track collections and reconcile with bank accounts.
                        </p>
                        <Button onClick={() => navigate('/repayment-methods/new')}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Your First Method
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
