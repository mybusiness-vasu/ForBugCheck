import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Wallet, CreditCard, Building2, Smartphone, Plus, MapPin, Hash, Power, Eye, History, PowerOff } from 'lucide-react';
import { toast } from 'sonner';
import { RepaymentMethod } from '@/types';
import { AuditHistoryDialog } from '@/components/common/AuditHistoryDialog';

export default function RepaymentMethods() {
    const { repaymentMethods, updateRepaymentMethod } = useData();
    const navigate = useNavigate();
    const [showInactive, setShowInactive] = useState(false);
    const [historyMethod, setHistoryMethod] = useState<RepaymentMethod | null>(null);
    const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);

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

    const handleToggleStatus = async (method: RepaymentMethod) => {
        const newStatus = !method.isActive;
        const actionText = newStatus ? 'enable' : 'disable';
        
        if (window.confirm(`Are you sure you want to ${actionText} "${method.name}" (${method.code})?`)) {
            try {
                await updateRepaymentMethod(method.id, { isActive: newStatus });
                toast.success(`Repayment method ${newStatus ? 'enabled' : 'disabled'} successfully`);
            } catch (error) {
                toast.error(`Failed to ${actionText} repayment method`);
            }
        }
    };

    const openHistoryDialog = (method: RepaymentMethod) => {
        setHistoryMethod(method);
        setIsHistoryDialogOpen(true);
    };

    // Filter methods based on toggle
    const filteredMethods = showInactive 
        ? repaymentMethods 
        : repaymentMethods.filter(m => m.isActive);

    const activeCount = repaymentMethods.filter(m => m.isActive).length;
    const inactiveCount = repaymentMethods.filter(m => !m.isActive).length;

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

            {/* Toggle for showing inactive methods */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <Badge variant="outline" className="text-sm">
                        {activeCount} Active
                    </Badge>
                    {inactiveCount > 0 && (
                        <Badge variant="secondary" className="text-sm">
                            {inactiveCount} Inactive
                        </Badge>
                    )}
                </div>
                <div className="flex items-center space-x-2">
                    <Switch
                        id="show-inactive"
                        checked={showInactive}
                        onCheckedChange={setShowInactive}
                    />
                    <Label htmlFor="show-inactive" className="text-sm text-muted-foreground cursor-pointer">
                        Show inactive methods
                    </Label>
                </div>
            </div>

            {/* Configured Repayment Methods */}
            {filteredMethods.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredMethods.map((method) => {
                        const Icon = getIconForType(method.type);
                        const colors = getColorForType(method.type);
                        const isInactive = !method.isActive;
                        
                        return (
                            <Card 
                                key={method.id} 
                                className={`hover:shadow-lg transition-shadow ${isInactive ? 'opacity-60 bg-muted/30' : ''}`}
                            >
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3 flex-1">
                                            <div className={`p-2 rounded-lg ${colors.bgColor} ${isInactive ? 'opacity-50' : ''}`}>
                                                <Icon className={`h-5 w-5 ${colors.color}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <CardTitle className={`text-base truncate ${isInactive ? 'text-muted-foreground' : ''}`}>
                                                        {method.name}
                                                    </CardTitle>
                                                    {isInactive && (
                                                        <Badge variant="destructive" className="text-xs">
                                                            Inactive
                                                        </Badge>
                                                    )}
                                                </div>
                                                <CardDescription className="text-xs">
                                                    <span className="font-mono font-semibold text-primary">{method.code}</span>
                                                    <span className="mx-1">•</span>
                                                    <span className="capitalize">{method.type.replace('_', ' ')}</span>
                                                </CardDescription>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Badge variant="outline" className="text-xs whitespace-nowrap">
                                                {method.expectedRealizationDays === 0 ? 'Immediate' : `+${method.expectedRealizationDays}d`}
                                            </Badge>
                                        </div>
                                    </div>
                                </CardHeader>
                                {(method.receivingBank || method.accountNumber || method.branchLocation) && (
                                    <CardContent className="pt-0">
                                        <div className="space-y-2 text-sm">
                                            {method.receivingBank && (
                                                <div className="flex items-center gap-2">
                                                    <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                                    <span className={`font-medium truncate ${isInactive ? 'text-muted-foreground' : ''}`}>
                                                        {method.receivingBank}
                                                    </span>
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
                                {/* Action Buttons */}
                                <CardContent className="pt-0 border-t">
                                    <div className="flex items-center justify-end gap-1 pt-3">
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
                                            onClick={() => openHistoryDialog(method)}
                                            className="h-8 w-8 p-0 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                                            title="Activity History"
                                        >
                                            <History className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleToggleStatus(method)}
                                            className={`h-8 w-8 p-0 ${
                                                method.isActive 
                                                    ? 'text-destructive hover:text-destructive hover:bg-destructive/10' 
                                                    : 'text-green-600 hover:text-green-700 hover:bg-green-50'
                                            }`}
                                            title={method.isActive ? 'Disable method' : 'Enable method'}
                                        >
                                            {method.isActive ? (
                                                <PowerOff className="h-4 w-4" />
                                            ) : (
                                                <Power className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">
                            {showInactive ? 'No Repayment Methods' : 'No Active Repayment Methods'}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
                            {showInactive 
                                ? 'Create custom repayment methods with bank details to track collections and reconcile with bank accounts.'
                                : 'No active repayment methods found. Enable the toggle above to view inactive methods, or create a new one.'
                            }
                        </p>
                        <Button onClick={() => navigate('/repayment-methods/new')}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Your First Method
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Audit History Dialog */}
            <AuditHistoryDialog
                open={isHistoryDialogOpen}
                onOpenChange={setIsHistoryDialogOpen}
                entityType="repayment_method"
                entityId={historyMethod?.id || ''}
                entityName={historyMethod ? `Method ID: ${historyMethod.code} - ${historyMethod.name}` : ''}
            />
        </div>
    );
}
