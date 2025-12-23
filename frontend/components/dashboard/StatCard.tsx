import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; positive: boolean };
  variant?: 'default' | 'primary' | 'accent' | 'success' | 'warning' | 'destructive';
  className?: string;
}

const variantStyles = {
  default: 'bg-gradient-to-br from-white to-amber-50/30 border-amber-100/50',
  primary: 'bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200/50',
  accent: 'bg-gradient-to-br from-orange-50 to-orange-100/40 border-orange-200/50',
  success: 'bg-gradient-to-br from-emerald-50 to-emerald-100/40 border-emerald-200/50',
  warning: 'bg-gradient-to-br from-yellow-50 to-amber-100/40 border-yellow-200/50',
  destructive: 'bg-gradient-to-br from-red-50 to-red-100/40 border-red-200/50',
};

const iconStyles = {
  default: 'bg-gradient-to-br from-amber-100 to-amber-200/70 text-amber-700',
  primary: 'bg-gradient-to-br from-amber-200 to-amber-300/70 text-amber-800',
  accent: 'bg-gradient-to-br from-orange-200 to-orange-300/70 text-orange-700',
  success: 'bg-gradient-to-br from-emerald-200 to-emerald-300/70 text-emerald-700',
  warning: 'bg-gradient-to-br from-yellow-200 to-amber-300/70 text-amber-700',
  destructive: 'bg-gradient-to-br from-red-200 to-red-300/70 text-red-700',
};

export function StatCard({ title, value, icon: Icon, trend, variant = 'default', className }: StatCardProps) {
  return (
    <div
      className={cn(
        'relative p-6 rounded-2xl border overflow-hidden',
        'transition-all duration-400 ease-out',
        'hover:shadow-[0_12px_28px_-8px_hsl(38_60%_45%/0.15)]',
        'hover:-translate-y-1',
        variantStyles[variant],
        className
      )}
    >
      {/* Premium top highlight */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
      
      {/* Subtle shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_3s_infinite] opacity-0 hover:opacity-100 transition-opacity" />
      
      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground tracking-wide">{title}</p>
          <p className="text-3xl font-bold text-foreground tracking-tight">{value}</p>
          {trend && (
            <p className={cn(
              'text-xs font-semibold flex items-center gap-1',
              trend.positive ? 'text-emerald-600' : 'text-red-600'
            )}>
              <span className={cn(
                'inline-block w-0 h-0 border-l-[4px] border-r-[4px] border-transparent',
                trend.positive 
                  ? 'border-b-[6px] border-b-emerald-600' 
                  : 'border-t-[6px] border-t-red-600'
              )} />
              {trend.positive ? '+' : ''}{trend.value}% from last month
            </p>
          )}
        </div>
        <div className={cn(
          'p-3.5 rounded-xl shadow-sm',
          'transition-transform duration-300 hover:scale-110',
          iconStyles[variant]
        )}>
          <Icon className="h-5 w-5" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}
