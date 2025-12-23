import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from './Sidebar';
import { Sparkles } from 'lucide-react';

export function DashboardLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900">
        <div className="flex flex-col items-center gap-6">
          {/* Gold Coin Logo */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full flex items-center justify-center animate-pulse">
              <img
                src="/logo-circular.png"
                alt="Loading"
                className="w-20 h-20 object-contain rounded-full drop-shadow-2xl"
              />
            </div>
            {/* Spinning ring around logo */}
            <div className="absolute inset-0 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
          </div>

          {/* Loading text */}
          <div className="text-center">
            <p className="text-lg font-semibold text-amber-900 dark:text-amber-100 mb-2 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-600 animate-pulse" />
              Loading Smart Small Finance
              <Sparkles className="h-5 w-5 text-amber-600 animate-pulse" />
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-300">Please wait...</p>
          </div>

          {/* Loading dots */}
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-3 h-3 rounded-full bg-amber-600 animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-3 h-3 rounded-full bg-amber-700 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
