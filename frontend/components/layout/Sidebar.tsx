import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Wallet,
  Receipt,
  UserCog,
  FileText,
  ChevronDown,
  ChevronLeft,
  LogOut,
  Building2,
  Menu,
  History,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface NavItemProps {
  to: string;
  icon: React.ElementType;
  label: string;
  collapsed: boolean;
}

const NavItem = ({ to, icon: Icon, label, collapsed }: NavItemProps) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <NavLink
      to={to}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ease-out',
        'text-sidebar-foreground/80 hover:text-sidebar-foreground',
        'hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-amber-600/5',
        isActive && 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-[0_4px_12px_-2px_hsl(38_80%_50%/0.4)]',
        collapsed && 'justify-center px-3'
      )}
    >
      <Icon className={cn('h-5 w-5 flex-shrink-0 transition-transform duration-300', isActive && 'scale-110')} strokeWidth={isActive ? 2.5 : 2} />
      {!collapsed && (
        <span className={cn('text-sm font-medium transition-all duration-300', isActive && 'font-semibold')}>
          {label}
        </span>
      )}
    </NavLink>
  );
};

interface NavGroupProps {
  label: string;
  icon: React.ElementType;
  items: { to: string; label: string }[];
  collapsed: boolean;
}

const NavGroup = ({ label, icon: Icon, items, collapsed }: NavGroupProps) => {
  const location = useLocation();
  const isAnyActive = items.some((item) => location.pathname === item.to);
  const [isOpen, setIsOpen] = useState(isAnyActive);

  if (collapsed) {
    return (
      <div className="relative group">
        <button
          className={cn(
            'flex items-center justify-center w-full px-3 py-3 rounded-xl transition-all duration-300',
            'text-sidebar-foreground/80 hover:text-sidebar-foreground',
            'hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-amber-600/5',
            isAnyActive && 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-400'
          )}
        >
          <Icon className="h-5 w-5" />
        </button>
        <div className="absolute left-full top-0 ml-3 hidden group-hover:block z-50">
          <div className="bg-[hsl(30_15%_14%)] rounded-xl shadow-2xl border border-amber-500/10 p-2 min-w-[180px] backdrop-blur-xl">
            <p className="text-xs font-semibold text-amber-400/70 px-3 pb-2 uppercase tracking-wider">{label}</p>
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  'block px-4 py-2.5 rounded-lg text-sm transition-all duration-200',
                  'text-sidebar-foreground/80 hover:text-white',
                  'hover:bg-gradient-to-r hover:from-amber-500/15 hover:to-amber-600/10',
                  location.pathname === item.to && 'bg-gradient-to-r from-amber-500 to-amber-600 text-white'
                )}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all duration-300',
          'text-sidebar-foreground/80 hover:text-sidebar-foreground',
          'hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-amber-600/5',
          isAnyActive && 'bg-amber-500/10 text-amber-400'
        )}
      >
        <div className="flex items-center gap-3">
          <Icon className="h-5 w-5" />
          <span className="text-sm font-medium">{label}</span>
        </div>
        <ChevronDown
          className={cn('h-4 w-4 transition-transform duration-300 ease-out', isOpen && 'rotate-180')}
        />
      </button>
      <div
        className={cn(
          'overflow-hidden transition-all duration-400 ease-out',
          isOpen ? 'max-h-56 mt-1 opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="pl-4 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-300',
                'text-sidebar-foreground/70 hover:text-sidebar-foreground',
                'hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-transparent',
                location.pathname === item.to &&
                'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm'
              )}
            >
              <span className={cn(
                'w-1.5 h-1.5 rounded-full transition-all duration-300',
                location.pathname === item.to ? 'bg-white scale-125' : 'bg-amber-500/50'
              )} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
};

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user, logout } = useAuth();

  return (
    <aside
      className={cn(
        'h-screen flex flex-col transition-all duration-400 ease-out',
        'bg-gradient-to-b from-[hsl(30_18%_14%)] via-[hsl(30_15%_12%)] to-[hsl(30_12%_10%)]',
        'border-r border-amber-500/10',
        collapsed ? 'w-[72px]' : 'w-72'
      )}
    >
      {/* Header */}
      <div className={cn(
        'flex items-center gap-4 p-5 border-b border-amber-500/10',
        collapsed && 'justify-center p-4'
      )}>
        <div className="relative">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg bg-gradient-to-br from-amber-400 to-amber-600 p-0.5">
            <img
              src="/logo-circular.png"
              alt="Smart Small Finance"
              className="w-full h-full object-contain rounded-[10px]"
            />
          </div>
          {/* Glow effect */}
          <div className="absolute inset-0 rounded-xl bg-amber-500/20 blur-md -z-10" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <h1 className="text-base font-bold text-white leading-tight tracking-tight">Smart Small Finance</h1>
            <p className="text-xs text-amber-400/80 font-medium">Loan Manager</p>
          </div>
        )}
      </div>

      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggle}
        className="absolute -right-3.5 top-7 w-7 h-7 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 border-2 border-[hsl(30_18%_14%)] text-white hover:from-amber-400 hover:to-amber-500 shadow-lg transition-all duration-300 hover:scale-110"
      >
        {collapsed ? <Menu className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </Button>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-2 overflow-y-auto">
        <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" collapsed={collapsed} />

        <NavGroup
          label="Master Data"
          icon={Building2}
          collapsed={collapsed}
          items={[
            { to: '/borrowers', label: 'Borrowers' },
            { to: '/loan-types', label: 'Loan Types' },
          ]}
        />

        <NavGroup
          label="Finance"
          icon={Wallet}
          collapsed={collapsed}
          items={[
            { to: '/loans', label: 'All Loans' },
            { to: '/loans/new', label: 'New Loan' },
            { to: '/collections', label: 'All Collections' },
            { to: '/collections/new', label: 'New Collection' },
          ]}
        />

        <NavGroup
          label="Repayments"
          icon={Receipt}
          collapsed={collapsed}
          items={[
            { to: '/repayment-schedule', label: 'Repayment Schedule' },
            { to: '/repayment-methods', label: 'Repayment Methods' },
          ]}
        />

        <NavItem to="/staff" icon={UserCog} label="Staff" collapsed={collapsed} />
        
        {/* Admin only: User Management */}
        {user?.role === 'admin' && (
          <NavItem to="/user-management" icon={Shield} label="User Management" collapsed={collapsed} />
        )}
        
        <NavGroup
          label="Reports"
          icon={FileText}
          collapsed={collapsed}
          items={[
            { to: '/reports', label: 'Standard Reports' },
            { to: '/custom-reports', label: 'Custom Reports' },
          ]}
        />

        <NavItem to="/audit-logs" icon={History} label="Audit Logs" collapsed={collapsed} />
      </nav>

      {/* User Section */}
      <div className={cn('p-4 border-t border-amber-500/10', collapsed && 'px-3')}>
        <div
          className={cn(
            'flex items-center gap-3 p-3 rounded-xl',
            'bg-gradient-to-r from-amber-500/10 to-amber-600/5',
            'border border-amber-500/10',
            collapsed && 'justify-center p-2'
          )}
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
              <p className="text-xs text-amber-400/70 capitalize font-medium">{user?.role}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className={cn(
              'text-amber-400/70 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-300',
              collapsed && 'p-2'
            )}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
