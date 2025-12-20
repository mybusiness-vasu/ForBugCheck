import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Save, ArrowLeft } from 'lucide-react';

export default function NewRepaymentMethod() {
    const { addRepaymentMethod } = useData();
    const navigate = useNavigate();
    const { toast } = useToast();

    const [formData, setFormData] = useState({
        name: '',
        type: 'custom' as 'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'custom',
        receivingBank: '',
        accountNumber: '',
        branchLocation: '',
        expectedRealizationDays: '1',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.name || !formData.type) {
            toast({
                title: 'Error',
                description: 'Please fill in all required fields',
                variant: 'destructive',
            });
            return;
        }

        // For bank-related types, require bank details
        if (['bank_transfer', 'cheque', 'custom'].includes(formData.type)) {
            if (!formData.receivingBank || !formData.accountNumber || !formData.branchLocation) {
                toast({
                    title: 'Error',
                    description: 'Bank details are required for this payment type',
                    variant: 'destructive',
                });
                return;
            }
        }

        addRepaymentMethod({
            name: formData.name,
            type: formData.type,
            receivingBank: formData.receivingBank || undefined,
            accountNumber: formData.accountNumber || undefined,
            branchLocation: formData.branchLocation || undefined,
            expectedRealizationDays: parseInt(formData.expectedRealizationDays),
            isActive: true,
        });

        toast({
            title: 'Success',
            description: 'Repayment method added successfully',
        });

        navigate('/repayment-methods');
    };

    const requiresBankDetails = ['bank_transfer', 'cheque', 'custom'].includes(formData.type);

    return (
        <div className="p-6">
            <PageHeader
                title="New Repayment Method"
                description="Add a new repayment method with bank details for reconciliation"
            >
                <Button variant="outline" onClick={() => navigate('/repayment-methods')}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
            </PageHeader>

            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Repayment Method Details</CardTitle>
                    <CardDescription>
                        Configure a new repayment method to track collections and reconcile with bank accounts
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2 space-y-2">
                                <Label>Method Name *</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., HDFC Bank Transfer, ICICI Cheque"
                                />
                            </div>

                            <div className="col-span-2 space-y-2">
                                <Label>Payment Type *</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(v: any) => setFormData({ ...formData, type: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cash">Cash</SelectItem>
                                        <SelectItem value="upi">UPI</SelectItem>
                                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                        <SelectItem value="cheque">Cheque</SelectItem>
                                        <SelectItem value="custom">Custom</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {requiresBankDetails && (
                                <>
                                    <div className="col-span-2 space-y-2">
                                        <Label>Receiving Bank *</Label>
                                        <Input
                                            value={formData.receivingBank}
                                            onChange={(e) => setFormData({ ...formData, receivingBank: e.target.value })}
                                            placeholder="e.g., HDFC Bank, ICICI Bank, State Bank of India"
                                        />
                                    </div>

                                    <div className="col-span-2 space-y-2">
                                        <Label>Account Number *</Label>
                                        <Input
                                            value={formData.accountNumber}
                                            onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                            placeholder="Enter account number"
                                        />
                                    </div>

                                    <div className="col-span-2 space-y-2">
                                        <Label>Home Branch Location *</Label>
                                        <Input
                                            value={formData.branchLocation}
                                            onChange={(e) => setFormData({ ...formData, branchLocation: e.target.value })}
                                            placeholder="e.g., Chennai Main Branch, Madurai Anna Nagar"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="col-span-2 space-y-2">
                                <Label>Expected Realization Days *</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    max="30"
                                    value={formData.expectedRealizationDays}
                                    onChange={(e) =>
                                        setFormData({ ...formData, expectedRealizationDays: e.target.value })
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    Number of business days for funds to be realized (0 for immediate)
                                </p>
                            </div>
                        </div>

                        <div className="p-4 bg-muted rounded-lg">
                            <h4 className="text-sm font-medium mb-2">Why track bank details?</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                                <li>• Track pending amounts by bank for reconciliation</li>
                                <li>• Monitor which banks have unrealized collections</li>
                                <li>• Better cash flow management and forecasting</li>
                                <li>• Easier audit trail and financial reporting</li>
                            </ul>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate('/repayment-methods')}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">
                                <Save className="h-4 w-4 mr-2" />
                                Save Repayment Method
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
