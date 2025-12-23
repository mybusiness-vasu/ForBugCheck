import React, { useState, useEffect } from 'react';
import { useData } from '@/contexts/DataContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { DataTable } from '@/components/common/DataTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users,
  CreditCard,
  Wallet,
  TrendingUp,
  Receipt,
  AlertTriangle,
  IndianRupee,
  CalendarCheck,
  Clock,
  History,
} from 'lucide-react';
import { format } from 'date-fns';
import { auditLogsApi } from '@/lib/api';
import { AuditLog } from '@/types';

interface RecentActivityItem {
  id: string;
  userId: string | null;
  userName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  entityName: string | null;
  createdAt: string;
}

export default function Dashboard() {
  const { getStats, loans, collections } = useData();
  const stats = getStats();
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const response = await auditLogsApi.getRecentActivity(8);
        setRecentActivity(response.data.data || []);
      } catch (error) {
        console.error('Failed to fetch recent activity:', error);
      } finally {
        setActivityLoading(false);
      }
    };
    fetchActivity();
  }, []);

  const ACTION_COLORS: Record<string, string> = {
    CREATE: 'bg-green-100 text-green-800',
    UPDATE: 'bg-blue-100 text-blue-800',
    DELETE: 'bg-red-100 text-red-800',
    LOGIN: 'bg-purple-100 text-purple-800',
    LOGOUT: 'bg-yellow-100 text-yellow-800',
  };

  const formatCurrency = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value.toFixed(0)}`;
  };

  const recentLoans = loans.slice(0, 5);
  const recentCollections = collections.slice(-5).reverse();

  return (
    <div className="p-6">
      <PageHeader
        title="Dashboard"
        description="Welcome to Smart Small Finance Loan Manager - Your loan management overview"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Borrowers"
          value={stats.totalBorrowers}
          icon={Users}
          variant="primary"
        />
        <StatCard
          title="Active Loans"
          value={stats.activeLoans}
          icon={CreditCard}
          variant="accent"
        />
        <StatCard
          title="Total Disbursed"
          value={formatCurrency(stats.totalDisbursed)}
          icon={Wallet}
          variant="success"
        />
        <StatCard
          title="Total Collected"
          value={formatCurrency(stats.totalCollected)}
          icon={IndianRupee}
          variant="primary"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard
          title="Today's Collection"
          value={formatCurrency(stats.todayCollection)}
          icon={CalendarCheck}
          variant="success"
        />
        <StatCard
          title="Unrealized Money"
          value={formatCurrency(stats.unrealizedAmount)}
          icon={Clock}
          variant="warning"
        />
        <StatCard
          title="Unrecoverable Loans"
          value={`${stats.unrecoverableLoans} (${formatCurrency(stats.unrecoverableAmount)})`}
          icon={AlertTriangle}
          variant="destructive"
        />
        <StatCard
          title="Pending EMIs"
          value={stats.pendingInstallments}
          icon={Receipt}
          variant="warning"
        />
        <StatCard
          title="Overdue Amount"
          value={formatCurrency(stats.overdueAmount)}
          icon={AlertTriangle}
          variant="destructive"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Loans */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Recent Loans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              data={recentLoans}
              keyExtractor={(item) => item.id}
              columns={[
                { key: 'loanNumber', header: 'Loan #' },
                { key: 'borrowerName', header: 'Borrower' },
                {
                  key: 'principalAmount',
                  header: 'Amount',
                  render: (item) => `₹${item.principalAmount.toLocaleString()}`,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (item) => (
                    <Badge
                      variant={item.status === 'active' ? 'default' : item.status === 'closed' ? 'secondary' : 'destructive'}
                    >
                      {item.status}
                    </Badge>
                  ),
                },
              ]}
              pageSize={5}
              emptyMessage="No loans yet"
            />
          </CardContent>
        </Card>

        {/* Recent Collections */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Receipt className="h-5 w-5 text-success" />
              Recent Collections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              data={recentCollections}
              keyExtractor={(item) => item.id}
              columns={[
                { key: 'collectionNumber', header: 'Collection #' },
                { key: 'borrowerName', header: 'Borrower' },
                {
                  key: 'collectedAmount',
                  header: 'Amount',
                  render: (item) => `₹${item.collectedAmount.toLocaleString()}`,
                },
                {
                  key: 'collectionDate',
                  header: 'Date',
                  render: (item) => format(new Date(item.collectionDate), 'dd/MM/yyyy'),
                },
              ]}
              pageSize={5}
              emptyMessage="No collections yet"
            />
          </CardContent>
        </Card>
      </div>

      {/* Recent System Activity */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <History className="h-5 w-5 text-orange-500" />
            Recent System Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 text-sm">
                  <Badge className={ACTION_COLORS[activity.action] || 'bg-gray-100'}>
                    {activity.action}
                  </Badge>
                  <span className="text-muted-foreground capitalize min-w-[80px]">
                    {activity.entityType.replace('_', ' ')}
                  </span>
                  <span className="font-medium flex-1 truncate" title={activity.entityName || ''}>
                    {activity.entityName || `#${activity.entityId}`}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {activity.userName || 'System'}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {format(new Date(activity.createdAt), 'MMM dd, HH:mm')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
