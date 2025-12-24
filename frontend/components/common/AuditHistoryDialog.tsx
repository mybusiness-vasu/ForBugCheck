import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { History, User, Calendar, ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { auditLogsApi } from '@/lib/api';
import { AuditLog } from '@/types';

interface AuditHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: string;
  entityId: string;
  entityName?: string;
  // For loans, we can pass additional info
  primaryBorrower?: string;
}

// Human-readable action labels
const ACTION_LABELS: Record<string, string> = {
  CREATE: 'Created',
  UPDATE: 'Modified',
  DELETE: 'Removed',
  VIEW: 'Viewed',
  LOGIN: 'Logged In',
  LOGOUT: 'Logged Out',
};

// Entity type labels
const ENTITY_LABELS: Record<string, string> = {
  loan: 'Loan',
  borrower: 'Borrower',
  collection: 'Payment Collection',
  staff: 'Staff Member',
  loan_type: 'Loan Type',
  repayment_method: 'Repayment Method',
};

export function AuditHistoryDialog({
  open,
  onOpenChange,
  entityType,
  entityId,
  entityName,
  primaryBorrower,
}: AuditHistoryDialogProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open && entityType && entityId) {
      fetchHistory();
      setExpandedItems(new Set()); // Reset expanded state when opening
    }
  }, [open, entityType, entityId]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await auditLogsApi.getEntityHistory(entityType, entityId);
      setLogs((response.data as any).data || []);
    } catch (error) {
      console.error('Error fetching audit history:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  // Format date in IST 12-hour format
  const formatDateIST = (date: Date | string) => {
    try {
      const d = new Date(date);
      // Convert to IST (UTC+5:30)
      const istOptions: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      };
      return new Intl.DateTimeFormat('en-IN', istOptions).format(d) + ' IST';
    } catch {
      return String(date);
    }
  };

  // Toggle expanded state for an item
  const toggleExpanded = (logId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(logId)) {
      newExpanded.delete(logId);
    } else {
      newExpanded.add(logId);
    }
    setExpandedItems(newExpanded);
  };

  const renderChanges = (changes: Record<string, { old: any; new: any }> | null) => {
    if (!changes || Object.keys(changes).length === 0) {
      return <span className="text-muted-foreground text-sm italic">No field changes recorded</span>;
    }

    return (
      <div className="space-y-3 mt-2">
        {Object.entries(changes).map(([field, { old: oldVal, new: newVal }]) => (
          <div key={field} className="border rounded-lg p-3 bg-muted/30">
            <div className="font-medium text-sm mb-2">{formatFieldName(field, entityType)}</div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground uppercase tracking-wide">Old Value</div>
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

  // Render created/deleted values in readable format
  const renderValues = (values: Record<string, any> | null, type: 'created' | 'deleted') => {
    if (!values) return <span className="text-muted-foreground italic">No data recorded</span>;
    
    const bgColor = type === 'created' ? 'bg-emerald-50 dark:bg-emerald-950' : 'bg-rose-50 dark:bg-rose-950';
    const borderColor = type === 'created' ? 'border-emerald-200 dark:border-emerald-800' : 'border-rose-200 dark:border-rose-800';
    
    // Filter out internal fields
    const displayFields = Object.entries(values).filter(([key]) => 
      !['id', 'created_at', 'updated_at', 'password', 'password_hash'].includes(key)
    );
    
    return (
      <div className={`rounded-lg p-3 ${bgColor} border ${borderColor} mt-2`}>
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

  // Get activity description in plain English
  const getActivityDescription = (log: AuditLog) => {
    const action = ACTION_LABELS[log.action] || log.action;
    const entity = ENTITY_LABELS[entityType] || entityType;
    return `${action} this ${entity}`;
  };

  const formatFieldName = (field: string, currentEntityType?: string): string => {
    // Entity-specific mappings
    const entityFieldMappings: Record<string, Record<string, string>> = {
      'borrower': {
        'code': 'Borrower ID',
      },
      'loan': {
        'borrower_id': 'Borrower ID',
        'borrowerId': 'Borrower ID',
        'loan_type_id': 'Loan Type ID',
        'loanTypeId': 'Loan Type ID',
      },
      'collection': {
        'borrower_id': 'Borrower ID',
        'borrowerId': 'Borrower ID',
      },
      'repayment_method': {
        'code': 'Method ID',
      },
      'loan_type': {
        'code': 'Loan Type ID',
      },
      'staff': {
        'employee_code': 'Employee Code',
        'employeeCode': 'Employee Code',
      },
    };
    
    // General mappings
    const fieldMappings: Record<string, string> = {
      'pan': 'Pan',
      'gst_number': 'Gst Number',
      'govt_id': 'Govt Id',
      'pin_code': 'Pin Code',
    };
    
    // Check entity-specific mapping first
    const entity = currentEntityType || entityType;
    if (entityFieldMappings[entity]?.[field.toLowerCase()]) {
      return entityFieldMappings[entity][field.toLowerCase()];
    }
    
    if (fieldMappings[field.toLowerCase()]) {
      return fieldMappings[field.toLowerCase()];
    }
    
    return field
      .replace(/([A-Z])/g, ' $1')
      .replace(/_/g, ' ')
      .replace(/^\w/, c => c.toUpperCase())
      .trim();
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '(empty)';
    if (value === '') return '(empty)';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  // Generate the title based on entity type
  const getDialogTitle = () => {
    if (entityType === 'loan') {
      // For loans, extract loan number from entityName (format: "L0001 - BorrowerName")
      const loanNumber = entityName?.split(' - ')[0] || entityId;
      return `History for Loan : ${loanNumber}`;
    }
    return `History for ${ENTITY_LABELS[entityType] || entityType}`;
  };

  // Generate subtitle for loans showing primary borrower
  const getDialogSubtitle = () => {
    if (entityType === 'loan') {
      // Extract borrower name from entityName (format: "L0001 - BorrowerName")
      const borrowerName = entityName?.split(' - ').slice(1).join(' - ') || primaryBorrower;
      if (borrowerName) {
        return `Primary Borrower : ${borrowerName}`;
      }
    }
    return entityName || `#${entityId}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            {getDialogTitle()}
          </DialogTitle>
          <DialogDescription className="text-base">
            {getDialogSubtitle()}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[65vh] pr-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border rounded-lg p-4">
                  <Skeleton className="h-5 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No activity history found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => {
                const isExpanded = expandedItems.has(log.id);
                const hasDetails = log.action === 'UPDATE' && log.changes && Object.keys(log.changes).length > 0;
                const hasCreatedData = log.action === 'CREATE' && log.newValues;
                const hasDeletedData = log.action === 'DELETE' && log.oldValues;
                const canExpand = hasDetails || hasCreatedData || hasDeletedData;
                
                return (
                  <div
                    key={log.id}
                    className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
                  >
                    {/* Main activity line in plain English */}
                    <div className="text-sm leading-relaxed">
                      <span className="text-muted-foreground">Performed on </span>
                      <span className="font-medium">{formatDateIST(log.createdAt)}</span>
                      <span className="text-muted-foreground">, Performed by </span>
                      <span className="font-medium">{log.userName || 'System'}</span>
                      {log.userRole && (
                        <>
                          <span className="text-muted-foreground"> : </span>
                          <span className="font-medium">{log.userRole}</span>
                        </>
                      )}
                      <span className="text-muted-foreground">, </span>
                      <span className="font-semibold text-primary">{getActivityDescription(log)}</span>
                    </div>

                    {/* Collapsible details */}
                    {canExpand && (
                      <Collapsible open={isExpanded} onOpenChange={() => toggleExpanded(log.id)}>
                        <CollapsibleTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mt-2 h-7 px-2 text-xs"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-3 w-3 mr-1" />
                            ) : (
                              <ChevronRight className="h-3 w-3 mr-1" />
                            )}
                            {isExpanded ? 'Hide Details' : 'Show Details'}
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="mt-2">
                          {/* Changes for UPDATE */}
                          {log.action === 'UPDATE' && log.changes && (
                            <div>
                              <h4 className="text-sm font-semibold mb-1">What Changed:</h4>
                              {renderChanges(log.changes)}
                            </div>
                          )}
                          
                          {/* Data for CREATE */}
                          {log.action === 'CREATE' && log.newValues && (
                            <div>
                              <h4 className="text-sm font-semibold mb-1">Created Record Details:</h4>
                              {renderValues(log.newValues, 'created')}
                            </div>
                          )}
                          
                          {/* Data for DELETE */}
                          {log.action === 'DELETE' && log.oldValues && (
                            <div>
                              <h4 className="text-sm font-semibold mb-1">Deleted Record Details:</h4>
                              {renderValues(log.oldValues, 'deleted')}
                            </div>
                          )}

                          {/* Technical details */}
                          {log.ipAddress && (
                            <p className="text-xs text-muted-foreground mt-3">
                              IP Address: {log.ipAddress}
                            </p>
                          )}
                        </CollapsibleContent>
                      </Collapsible>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
