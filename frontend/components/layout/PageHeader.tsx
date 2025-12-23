import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, children, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8', className)}>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground tracking-tight bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 bg-clip-text text-transparent">
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground text-sm leading-relaxed max-w-xl">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex items-center gap-3 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
}
