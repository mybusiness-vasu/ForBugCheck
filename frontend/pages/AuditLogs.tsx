import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { 
  History, 
  Search, 
  Filter, 
  Eye, 
  ChevronLeft, 
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Calendar,
  User,
  Activity,
  Database,
  RefreshCw,
  Download,
  X,
  Clock,
  UserCircle,
  FileText
} from 'lucide-react';
import { auditLogsApi } from '@/lib/api';
import { AuditLog, AuditLogFilters, AuditLogStats } from '@/types';
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

// Human-readable action labels for non-technical users
const ACTION_LABELS: Record<string, string> = {
  CREATE: 'Created',
  UPDATE: 'Modified',
  DELETE: 'Removed',
  VIEW: 'Viewed',
  LOGIN: 'Logged In',
  LOGOUT: 'Logged Out',
  EXPORT: 'Exported',
  PRINT: 'Printed',
};

const ACTION_COLORS: Record<string, string> = {
  CREATE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  UPDATE: 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200',
  DELETE: 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200',
  VIEW: 'bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200',
  LOGIN: 'bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200',
  LOGOUT: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  EXPORT: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
};

const ENTITY_LABELS: Record<string, string> = {
  borrower: 'Borrower',
  loan: 'Loan',
  collection: 'Payment Collection',
  staff: 'Staff Member',
  loan_type: 'Loan Type',
  repayment_method: 'Repayment Method',
  report: 'Report',
  system: 'System',
};

// Format field name from snake_case to readable format with entity-specific mappings
const formatFieldName = (field: string, entityType?: string): string => {
  // Entity-specific mappings for special fields
  const entityFieldMappings: Record<string, Record<string, string>> = {
    'borrower': {
      'code': 'Borrower ID',
    },
    'loan': {
      'borrower_id': 'Borrower ID',
      'borrowerid': 'Borrower ID',
      'loan_type_id': 'Loan Type ID',
      'loantypeid': 'Loan Type ID',
    },
    'collection': {
      'borrower_id': 'Borrower ID',
      'borrowerid': 'Borrower ID',
    },
    'repayment_method': {
      'code': 'Method ID',
    },
    'loan_type': {
      'code': 'Loan Type ID',
    },
    'staff': {
      'employee_code': 'Employee Code',
      'employeecode': 'Employee Code',
    },
  };

  // Check entity-specific mapping first
  if (entityType && entityFieldMappings[entityType]?.[field.toLowerCase()]) {
    return entityFieldMappings[entityType][field.toLowerCase()];
  }

  return field
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
};

// Format value for display
const formatValue = (value: any): string => {
  if (value === null || value === undefined || value === '') return '(empty)';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditLogStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  
  const defaultFilters: AuditLogFilters = {
    page: 1,
    limit: 20,
    sortBy: 'created_at',
    sortOrder: 'DESC',
  };
  
  const [filters, setFilters] = useState<AuditLogFilters>(defaultFilters);
  const [isRecordsExpanded, setIsRecordsExpanded] = useState(true);
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Check if any filter is active
  const hasActiveFilters = () => {
    return filters.entityType || filters.action || filters.startDate || filters.endDate || filters.entityId;
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters(defaultFilters);
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await auditLogsApi.getAll(filters);
      const data = response.data.data;
      setLogs(data.logs || []);
      setPagination(data.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 });
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await auditLogsApi.getStats();
      // API response is wrapped in { success, data, message }
      setStats((response.data as any).data);
    } catch (error) {
      console.error('Error fetching audit stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filters]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleFilterChange = (key: keyof AuditLogFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? undefined : value,
      page: 1, // Reset to first page on filter change
    }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const formatDate = (date: Date | string) => {
    try {
      const d = new Date(date);
      if (isToday(d)) {
        return `Today at ${format(d, 'h:mm a')}`;
      }
      if (isYesterday(d)) {
        return `Yesterday at ${format(d, 'h:mm a')}`;
      }
      return format(d, 'dd MMM yyyy, h:mm a');
    } catch {
      return String(date);
    }
  };

  // Format relative time
  const formatRelativeTime = (date: Date | string) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return '';
    }
  };

  const renderChanges = (changes: Record<string, { old: any; new: any }> | null, entityType?: string) => {
    if (!changes) return <span className="text-muted-foreground italic">No changes recorded</span>;
    
    return (
      <div className="space-y-3">
        {Object.entries(changes).map(([field, { old: oldVal, new: newVal }]) => (
          <div key={field} className="border rounded-lg p-3 bg-muted/30">
            <div className="font-medium text-sm mb-2">{formatFieldName(field, entityType)}</div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground uppercase tracking-wide">Previous Value</div>
                <div className="text-sm bg-rose-50 dark:bg-rose-950 p-2 rounded border border-rose-200 dark:border-rose-800">
                  {formatValue(oldVal)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground uppercase tracking-wide">New Value</div>
                <div className="text-sm bg-emerald-50 dark:bg-emerald-950 p-2 rounded border border-emerald-200 dark:border-emerald-800">
                  {formatValue(newVal)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render values (for CREATE/DELETE) in readable format
  const renderValues = (values: Record<string, any> | null, type: 'created' | 'deleted', entityType?: string) => {
    if (!values) return <span className="text-muted-foreground italic">No data recorded</span>;
    
    const bgColor = type === 'created' ? 'bg-emerald-50 dark:bg-emerald-950' : 'bg-rose-50 dark:bg-rose-950';
    const borderColor = type === 'created' ? 'border-emerald-200 dark:border-emerald-800' : 'border-rose-200 dark:border-rose-800';
    
    // Filter out internal fields
    const displayFields = Object.entries(values).filter(([key]) => 
      !['id', 'created_at', 'updated_at', 'password', 'password_hash'].includes(key)
    );
    
    return (
      <div className={`rounded-lg p-4 ${bgColor} border ${borderColor}`}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {displayFields.map(([key, value]) => (
            <div key={key} className="text-sm">
              <span className="text-muted-foreground">{formatFieldName(key, entityType)}:</span>{' '}
              <span className="font-medium">{formatValue(value)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <History className="h-8 w-8 text-primary" />
            Activity Log
          </h1>
          <p className="text-muted-foreground mt-1">
            Complete record of all system activities and changes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={() => {
              const exportUrl = auditLogsApi.exportCsv(filters);
              window.open(exportUrl, '_blank');
            }} 
            variant="outline" 
            size="sm"
          >
            <Download className="h-4 w-4 mr-2" />
            Export to CSV
          </Button>
          <Button onClick={() => { fetchLogs(); fetchStats(); }} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalLogs?.toLocaleString() || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Activity</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                {stats?.recentActivity?.find(a => 
                  new Date(a.date).toDateString() === new Date().toDateString()
                )?.count || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Most Active Area</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-7 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {ENTITY_LABELS[stats?.byEntityType?.[0]?.entityType] || '-'}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Most Common Action</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                {ACTION_LABELS[stats?.byAction?.[0]?.action] || '-'}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5" />
              Search & Filter
            </CardTitle>
            {hasActiveFilters() && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4 mr-1" />
                Clear All Filters
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label>Record Type</Label>
              <Select
                value={filters.entityType || 'all'}
                onValueChange={(v) => handleFilterChange('entityType', v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Record Types</SelectItem>
                  <SelectItem value="borrower">Borrowers</SelectItem>
                  <SelectItem value="loan">Loans</SelectItem>
                  <SelectItem value="collection">Payment Collections</SelectItem>
                  <SelectItem value="staff">Staff Members</SelectItem>
                  <SelectItem value="loan_type">Loan Types</SelectItem>
                  <SelectItem value="repayment_method">Repayment Methods</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Action Type</Label>
              <Select
                value={filters.action || 'all'}
                onValueChange={(v) => handleFilterChange('action', v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="CREATE">Created Records</SelectItem>
                  <SelectItem value="UPDATE">Modified Records</SelectItem>
                  <SelectItem value="DELETE">Removed Records</SelectItem>
                  <SelectItem value="LOGIN">User Logins</SelectItem>
                  <SelectItem value="LOGOUT">User Logouts</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>From Date</Label>
              <Input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>To Date</Label>
              <Input
                type="date"
                value={filters.endDate || ''}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Record ID</Label>
              <Input
                type="text"
                placeholder="Search by ID"
                value={filters.entityId || ''}
                onChange={(e) => handleFilterChange('entityId', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Activity Records
                <Badge variant="secondary" className="ml-2">
                  {pagination.total.toLocaleString()}
                </Badge>
              </CardTitle>
              <CardDescription>
                Showing {logs.length} of {pagination.total.toLocaleString()} records
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRecordsExpanded(!isRecordsExpanded)}
              className="flex items-center gap-2"
            >
              {isRecordsExpanded ? (
                <>
                  <ChevronUp className="h-4 w-4" />
                  Collapse
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  Expand
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        {isRecordsExpanded && (
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">No activity records found</p>
              <p className="text-sm mt-1">Try adjusting your search filters</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[180px]">When</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Record Type</TableHead>
                    <TableHead>Record Name</TableHead>
                    <TableHead>Performed By</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">{formatDate(log.createdAt)}</span>
                          <span className="text-xs text-muted-foreground">{formatRelativeTime(log.createdAt)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={ACTION_COLORS[log.action] || 'bg-gray-100'}>
                          {ACTION_LABELS[log.action] || log.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {ENTITY_LABELS[log.entityType] || log.entityType}
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <span className="truncate block" title={log.entityName || ''}>
                          {log.entityName || (log.entityId ? `ID: ${log.entityId}` : '-')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{log.userName || 'System'}</span>
                          {log.userRole && (
                            <span className="text-xs text-muted-foreground">{log.userRole}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedLog(log)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[85vh]">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2 text-xl">
                                <Badge className={ACTION_COLORS[log.action]}>
                                  {ACTION_LABELS[log.action] || log.action}
                                </Badge>
                                {ENTITY_LABELS[log.entityType] || log.entityType}
                              </DialogTitle>
                              <DialogDescription className="text-base">
                                {log.entityName || `Record ID: ${log.entityId}`}
                              </DialogDescription>
                            </DialogHeader>
                            <ScrollArea className="max-h-[65vh] pr-4">
                              <div className="space-y-6">
                                {/* When & Who */}
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                      <Clock className="h-4 w-4" />
                                      When
                                    </div>
                                    <div className="font-medium">{formatDate(log.createdAt)}</div>
                                    <div className="text-sm text-muted-foreground">{formatRelativeTime(log.createdAt)}</div>
                                  </div>
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                      <UserCircle className="h-4 w-4" />
                                      Performed By
                                    </div>
                                    <div className="font-medium">{log.userName || 'System'}</div>
                                    {log.userRole && (
                                      <div className="text-sm text-muted-foreground">Role: {log.userRole}</div>
                                    )}
                                  </div>
                                </div>

                                <Separator />

                                {/* Changes Section */}
                                {log.action === 'UPDATE' && (
                                  <div>
                                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                                      <FileText className="h-4 w-4" />
                                      What Changed
                                    </h4>
                                    {renderChanges(log.changes, log.entityType)}
                                  </div>
                                )}

                                {/* Created Data */}
                                {log.action === 'CREATE' && log.newValues && (
                                  <div>
                                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                                      <FileText className="h-4 w-4" />
                                      Created Record Details
                                    </h4>
                                    {renderValues(log.newValues, 'created', log.entityType)}
                                  </div>
                                )}

                                {/* Deleted Data */}
                                {log.action === 'DELETE' && log.oldValues && (
                                  <div>
                                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                                      <FileText className="h-4 w-4" />
                                      Removed Record Details
                                    </h4>
                                    {renderValues(log.oldValues, 'deleted', log.entityType)}
                                  </div>
                                )}

                                {/* Notes */}
                                {log.notes && (
                                  <>
                                    <Separator />
                                    <div>
                                      <h4 className="font-semibold mb-2">Notes</h4>
                                      <p className="text-sm">{log.notes}</p>
                                    </div>
                                  </>
                                )}

                                {/* Technical Details (collapsed by default for lawyers) */}
                                <Separator />
                                <details className="text-sm">
                                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                                    Technical Details
                                  </summary>
                                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs bg-muted/50 rounded-lg p-3">
                                    <div>
                                      <span className="text-muted-foreground">IP Address:</span>{' '}
                                      {log.ipAddress || '-'}
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">Request:</span>{' '}
                                      {log.requestMethod} {log.requestPath || '-'}
                                    </div>
                                    {log.userAgent && (
                                      <div className="col-span-2">
                                        <span className="text-muted-foreground">Browser:</span>{' '}
                                        <span className="break-all">{log.userAgent}</span>
                                      </div>
                                    )}
                                  </div>
                                </details>
                              </div>
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
        )}
      </Card>
    </div>
  );
}
