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
        ifscCode: '',
        branchLocation: '',
        expectedRealizationDays: '1',
    });

    const handleSubmit = async (e: React.FormEvent) => {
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

        // For non-cash types, require bank/account details
        if (formData.type !== 'cash') {
            // UPI requires account number and location
            if (formData.type === 'upi') {
                if (!formData.accountNumber || !formData.branchLocation) {
                    toast({
                        title: 'Error',
                        description: 'Account number and location are required for UPI',
                        variant: 'destructive',
                    });
                    return;
                }
            }

            // Bank transfer, cheque, custom require all bank details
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

            // All non-cash require IFSC code
            if (!formData.ifscCode) {
                toast({
                    title: 'Error',
                    description: 'IFSC Code is required for non-cash payment methods',
                    variant: 'destructive',
                });
                return;
            }

            // Validate IFSC format (11 characters, alphanumeric)
            const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
            if (!ifscPattern.test(formData.ifscCode.toUpperCase())) {
                toast({
                    title: 'Error',
                    description: 'Invalid IFSC Code format (e.g., HDFC0001234)',
                    variant: 'destructive',
                });
                return;
            }
        }

        try {
            await addRepaymentMethod({
                name: formData.name,
                type: formData.type,
                receivingBank: formData.receivingBank || undefined,
                accountNumber: formData.accountNumber || undefined,
                ifscCode: formData.ifscCode ? formData.ifscCode.toUpperCase() : undefined,
                branchLocation: formData.branchLocation || undefined,
                expectedRealizationDays: parseInt(formData.expectedRealizationDays),
                isActive: true,
            });
            // Toast handled by DataContext
            navigate('/repayment-methods');
        } catch (error) {
            // Error toast already handled by DataContext
        }
    };

    const requiresBankDetails = ['bank_transfer', 'cheque', 'custom'].includes(formData.type);
    const requiresAccountDetails = formData.type === 'upi';
    const requiresIfsc = formData.type !== 'cash';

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
                            <div className="space-y-2">
                                <Label>Method Name *</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., HDFC Bank Transfer, PhonePe UPI"
                                />
                            </div>

                            <div className="space-y-2">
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

                            {/* Bank details for bank_transfer, cheque, custom */}
                            {requiresBankDetails && (
                                <div className="space-y-2">
                                    <Label>Receiving Bank *</Label>
                                    <Input
                                        value={formData.receivingBank}
                                        onChange={(e) => setFormData({ ...formData, receivingBank: e.target.value })}
                                        placeholder="e.g., HDFC Bank, ICICI Bank"
                                    />
                                </div>
                            )}

                            {/* Account details for UPI and bank types */}
                            {(requiresBankDetails || requiresAccountDetails) && (
                                <div className="space-y-2">
                                    <Label>Account Number *</Label>
                                    <Input
                                        value={formData.accountNumber}
                                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                        placeholder="Enter account number"
                                    />
                                </div>
                            )}

                            {/* IFSC Code for all non-cash */}
                            {requiresIfsc && (
                                <div className="space-y-2">
                                    <Label>IFSC Code *</Label>
                                    <Input
                                        value={formData.ifscCode}
                                        onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                                        placeholder="e.g., HDFC0001234"
                                        maxLength={11}
                                        className="font-mono uppercase"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        11-character identifier
                                    </p>
                                </div>
                            )}

                            {/* Location for UPI and bank types */}
                            {(requiresBankDetails || requiresAccountDetails) && (
                                <div className="space-y-2">
                                    <Label>Branch Location *</Label>
                                    <Input
                                        value={formData.branchLocation}
                                        onChange={(e) => setFormData({ ...formData, branchLocation: e.target.value })}
                                        placeholder="e.g., Chennai Main Branch"
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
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
                                    Days for funds realization (0 = immediate)
                                </p>
                            </div>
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
