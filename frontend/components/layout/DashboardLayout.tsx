import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from './Sidebar';
import { Sparkles, User, LogOut, KeyRound, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { authApi } from '@/lib/api';

export function DashboardLayout() {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleChangePassword = async () => {
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (currentPassword === newPassword) {
      toast.error('New password must be different from current password');
      return;
    }

    setIsChangingPassword(true);
    try {
      await authApi.changePassword(user?.id || '', currentPassword, newPassword);
      toast.success('Password changed successfully');
      setChangePasswordOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to change password';
      toast.error(message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-white to-amber-100">
        <div className="flex flex-col items-center gap-8">
          {/* Gold Coin Logo with Premium Animation */}
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl flex items-center justify-center bg-gradient-to-br from-amber-400 to-amber-600 shadow-[0_8px_32px_-4px_hsl(38_80%_50%/0.4)] animate-pulse">
              <img
                src="/logo-circular.png"
                alt="Loading"
                className="w-20 h-20 object-contain rounded-xl"
              />
            </div>
            {/* Spinning ring around logo */}
            <div className="absolute -inset-2 rounded-2xl border-4 border-amber-400 border-t-transparent animate-spin" />
            {/* Glow effect */}
            <div className="absolute inset-0 rounded-2xl bg-amber-500/30 blur-xl -z-10 animate-pulse" />
          </div>

          {/* Loading text */}
          <div className="text-center space-y-2">
            <p className="text-xl font-bold text-amber-900 flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
              Smart Small Finance
              <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
            </p>
            <p className="text-sm text-amber-700 font-medium">Loading your dashboard...</p>
          </div>

          {/* Premium Loading dots */}
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 animate-bounce shadow-md" style={{ animationDelay: '0ms' }} />
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 animate-bounce shadow-md" style={{ animationDelay: '150ms' }} />
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-600 to-amber-700 animate-bounce shadow-md" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-amber-50/30 via-white to-amber-50/20">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-400 ${sidebarCollapsed ? 'ml-[72px]' : 'ml-72'}`}>
        {/* Top Header Bar with User Greeting */}
        <header className="h-16 border-b border-amber-200/50 bg-white/80 backdrop-blur-xl flex items-center justify-end px-6 shrink-0 shadow-sm sticky top-0 z-30">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 hover:bg-amber-50 rounded-xl px-4 py-2.5 transition-all duration-300 cursor-pointer outline-none border border-transparent hover:border-amber-200/50">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-md">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">
                    Hello, {user?.fullName || 'User'}
                  </p>
                  <p className="text-xs text-amber-600 font-medium">
                    <span className="capitalize">{user?.role || 'Unknown'}</span>
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-amber-500" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-xl border-amber-200/50 shadow-xl">
              <DropdownMenuItem onClick={() => setChangePasswordOpen(true)} className="cursor-pointer rounded-lg py-2.5 focus:bg-amber-50">
                <KeyRound className="h-4 w-4 mr-2 text-amber-600" />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-amber-200/50" />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 rounded-lg py-2.5">
                <LogOut className="h-4 w-4 mr-2" />
                Log Off
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 overflow-auto bg-gradient-to-br from-amber-50/20 via-transparent to-amber-50/10">
          <Outlet />
        </main>
      </div>

      {/* Change Password Dialog */}
      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter your current password and a new password to change it.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 6 characters)"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setChangePasswordOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleChangePassword} disabled={isChangingPassword}>
              {isChangingPassword ? 'Changing...' : 'Change Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
