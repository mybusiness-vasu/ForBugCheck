import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, History } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { AuditHistoryDialog } from '@/components/common/AuditHistoryDialog';
import { Collection } from '@/types';
import { formatIndianCurrency } from '@/lib/utils';

export default function Collections() {
  const { collections } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [historyCollection, setHistoryCollection] = useState<Collection | null>(null);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);

  const filteredCollections = collections.filter(
    (c) =>
      c.collectionNumber.toLowerCase().includes(search.toLowerCase()) ||
      c.borrowerName.toLowerCase().includes(search.toLowerCase()) ||
      c.loanNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">
      <PageHeader title="Collections" description="Track all loan repayments">
        <Button onClick={() => navigate('/collections/new')}>
          <Plus className="h-4 w-4 mr-2" />
          New Collection
        </Button>
      </PageHeader>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search collections..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      <DataTable
        data={filteredCollections}
        keyExtractor={(item) => item.id}
        columns={[
          { key: 'collectionNumber', header: 'Collection #' },
          { key: 'loanNumber', header: 'Loan #' },
          { key: 'borrowerName', header: 'Borrower' },
          { key: 'borrowerPhone', header: 'Phone' },
          { key: 'collectionDate', header: 'Collection Date', render: (item) => format(new Date(item.collectionDate), 'dd/MM/yyyy') },
          { key: 'expectedAmount', header: 'Expected', render: (item) => formatIndianCurrency(item.expectedAmount) },
          { key: 'collectedAmount', header: 'Collected', render: (item) => formatIndianCurrency(item.collectedAmount) },
          {
            key: 'paymentMode',
            header: 'Payment Mode',
            render: (item) => (
              <div>
                <Badge variant="outline">{item.paymentMode}</Badge>
                {item.transactionId && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.paymentMode === 'upi' ? 'UPI: ' :
                      item.paymentMode === 'cheque' ? 'Cheque: ' :
                        'Ref: '}
                    {item.transactionId}
                  </p>
                )}
              </div>
            )
          },
          {
            key: 'realizationDate',
            header: 'Realization Date',
            render: (item) => (
              item.realizationDate ? (
                <div>
                  <p className="font-medium">{format(new Date(item.realizationDate), 'dd/MM/yyyy')}</p>
                  {item.paymentMode !== 'cash' && item.paymentMode !== 'upi' && (
                    <p className="text-xs text-muted-foreground">
                      {item.paymentMode === 'bank_transfer' ? 'Bank' : 'Cheque'}
                    </p>
                  )}
                </div>
              ) : (
                <span className="text-muted-foreground">-</span>
              )
            )
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (item) => (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setHistoryCollection(item);
                  setIsHistoryDialogOpen(true);
                }}
                className="text-orange-600 hover:text-orange-700"
                title="Activity History"
              >
                <History className="h-4 w-4" />
              </Button>
            ),
          },
        ]}
      />

      {/* Audit History Dialog */}
      <AuditHistoryDialog
        open={isHistoryDialogOpen}
        onOpenChange={setIsHistoryDialogOpen}
        entityType="collection"
        entityId={historyCollection?.id || ''}
        entityName={historyCollection ? `${historyCollection.collectionNumber} - ${historyCollection.borrowerName}` : ''}
      />
    </div>
  );
}
