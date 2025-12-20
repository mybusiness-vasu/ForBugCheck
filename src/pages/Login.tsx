import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, LogIn, Sparkles, CheckCircle2, XCircle } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginStatus, setLoginStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      toast({
        title: 'Error',
        description: 'Please enter both username and password',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setLoginStatus('idle');

    const success = await login(username, password);
    setIsLoading(false);

    if (success) {
      setLoginStatus('success');
      toast({
        title: 'Welcome!',
        description: 'You have successfully logged in',
      });
      // Delay navigation to show success animation
      setTimeout(() => {
        navigate('/dashboard');
      }, 800);
    } else {
      setLoginStatus('error');
      toast({
        title: 'Login Failed',
        description: 'Invalid username or password',
        variant: 'destructive',
      });
      // Reset error state after animation
      setTimeout(() => {
        setLoginStatus('idle');
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Full Screen Background - Premium Gold Coins */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-600 via-yellow-500 to-amber-700">
        {/* Animated Gold Coins Background - Full Screen */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{
            backgroundImage: 'url(/gold-coins-bg.png)',
            animation: 'float 20s ease-in-out infinite',
          }}
        />

        {/* Overlay Pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-amber-900/50 via-transparent to-amber-900/30" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 w-full flex">
        {/* Left Panel - Branding */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 text-white">
          {/* Logo */}
          <div className="mb-8 flex items-center gap-4 animate-fade-in">
            <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-2xl">
              <img
                src="/logo-circular.png"
                alt="Goddess Mahalakshmi Gold Coin"
                className="w-20 h-20 object-contain drop-shadow-2xl rounded-full"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-5 w-5 text-amber-200" />
                <span className="text-sm font-medium text-amber-200 tracking-wider uppercase">Premium Finance</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight">Smart Small Finance</h1>
            </div>
          </div>

          <h2 className="text-4xl font-bold mb-4 leading-tight animate-slide-in">
            Loan Manager
          </h2>
          <p className="text-lg text-white/90 max-w-md leading-relaxed animate-slide-in" style={{ animationDelay: '0.1s' }}>
            Complete loan management solution for microfinance institutions. Manage borrowers, track loans, and streamline collections with divine prosperity.
          </p>

          {/* Stats Grid */}
          <div className="mt-12 grid grid-cols-2 gap-6">
            {[
              { value: '500+', label: 'Active Loans', delay: '0.2s' },
              { value: '₹2.5Cr', label: 'Total Disbursed', delay: '0.3s' },
              { value: '98%', label: 'Collection Rate', delay: '0.4s' },
              { value: '15', label: 'Team Members', delay: '0.5s' },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-all animate-scale-in"
                style={{ animationDelay: stat.delay }}
              >
                <p className="text-3xl font-bold text-amber-100">{stat.value}</p>
                <p className="text-sm text-white/80 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Prosperity Message */}
          <div className="mt-8 p-4 rounded-lg bg-amber-900/30 backdrop-blur-sm border border-amber-400/20 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <p className="text-sm text-amber-100 italic flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Blessed by Goddess Mahalakshmi for prosperity and success
            </p>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="flex-1 flex items-center justify-center p-8 bg-background/95 backdrop-blur-sm">
          <Card className={`w-full max-w-md border-0 shadow-2xl transition-all duration-500 ${loginStatus === 'success' ? 'scale-105 ring-4 ring-green-500' :
              loginStatus === 'error' ? 'animate-shake ring-4 ring-red-500' :
                ''
            }`}>
            <CardHeader className="text-center pb-2">
              {/* Logo for mobile/right panel */}
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center shadow-lg animate-scale-in">
                <img
                  src="/logo-circular.png"
                  alt="Goddess Mahalakshmi"
                  className="w-16 h-16 object-contain rounded-full"
                />
              </div>

              {/* Status Icons */}
              {loginStatus === 'success' && (
                <div className="mb-4 animate-scale-in">
                  <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
                  <p className="text-green-600 font-medium mt-2">Login Successful!</p>
                </div>
              )}
              {loginStatus === 'error' && (
                <div className="mb-4 animate-shake">
                  <XCircle className="h-16 w-16 text-red-500 mx-auto" />
                  <p className="text-red-600 font-medium mt-2">Login Failed!</p>
                </div>
              )}

              {loginStatus === 'idle' && (
                <>
                  <CardTitle className="text-2xl bg-gradient-to-r from-amber-600 to-amber-800 bg-clip-text text-transparent">
                    Welcome Back
                  </CardTitle>
                  <CardDescription>Sign in to access your dashboard</CardDescription>
                </>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="h-11 focus:ring-amber-500 focus:border-amber-500"
                    disabled={isLoading || loginStatus === 'success'}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 pr-10 focus:ring-amber-500 focus:border-amber-500"
                      disabled={isLoading || loginStatus === 'success'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      disabled={isLoading || loginStatus === 'success'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 mt-6 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-lg transition-all"
                  disabled={isLoading || loginStatus === 'success'}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Signing in...
                    </span>
                  ) : loginStatus === 'success' ? (
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Success! Redirecting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </span>
                  )}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-sm font-medium text-amber-900 dark:text-amber-100 mb-2">Demo Credentials:</p>
                <div className="space-y-1 text-xs text-amber-800 dark:text-amber-200">
                  <p><span className="font-medium">Admin:</span> admin / admin123</p>
                  <p><span className="font-medium">Staff:</span> staff1 / staff123</p>
                  <p><span className="font-medium">Agent:</span> agent1 / agent123</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-20px) scale(1.05);
          }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
          20%, 40%, 60%, 80% { transform: translateX(10px); }
        }
        
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
