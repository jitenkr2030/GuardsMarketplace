'use client';

import { useAppStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import {
  Shield,
  Menu,
  X,
  Search,
  User,
  LogOut,
  LayoutDashboard,
  Heart,
  MessageSquare,
  Calendar,
  Bell,
  PlusCircle,
} from 'lucide-react';

export default function Header() {
  const {
    user, navigate, currentPage, authModalOpen, setAuthModalOpen,
    setUser, notificationCount,
  } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('john@example.com');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerRole, setRegisterRole] = useState('seeker');
  const [registerPhone, setRegisterPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setUser(data);
      setAuthModalOpen(null);
    } catch { setError('Login failed'); }
    finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!registerName || !registerEmail || !registerPassword) { setError('All fields required'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: registerEmail, password: registerPassword, name: registerName, phone: registerPhone, role: registerRole }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setUser(data);
      setAuthModalOpen(null);
      if (registerRole === 'provider') navigate('become-provider');
    } catch { setError('Registration failed'); }
    finally { setLoading(false); }
  };

  const navItems = [
    { label: 'Home', page: 'home' as const, icon: Shield },
    { label: 'Browse', page: 'browse' as const, icon: Search },
  ];

  const isActive = (page: string) => currentPage === page;

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <button onClick={() => navigate('home')} className="flex items-center gap-2 font-bold text-lg">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <span className="hidden sm:inline">StaffGuard</span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Button
                key={item.page}
                variant={isActive(item.page) ? 'default' : 'ghost'}
                size="sm"
                onClick={() => navigate(item.page)}
                className="gap-2"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {user.role === 'seeker' && (
                  <Button variant="ghost" size="sm" onClick={() => navigate('favorites')} className="hidden sm:flex gap-1">
                    <Heart className="h-4 w-4" />
                    <span className="hidden lg:inline">Favorites</span>
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => navigate('messages')} className="relative gap-1">
                  <MessageSquare className="h-4 w-4" />
                  <span className="hidden lg:inline">Messages</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => navigate('bookings')} className="hidden sm:flex gap-1">
                  <Calendar className="h-4 w-4" />
                  <span className="hidden lg:inline">Bookings</span>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="relative gap-1">
                      <Bell className="h-4 w-4" />
                      {notificationCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-[10px] flex items-center justify-center bg-red-500 text-white rounded-full">
                          {notificationCount}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => { navigate('dashboard'); }}>
                      <Bell className="mr-2 h-4 w-4" /> View Notifications
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="ghost" size="sm" onClick={() => navigate('dashboard')} className="gap-1">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden lg:inline">Dashboard</span>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm font-semibold">
                          {user.name?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                      <Badge variant="secondary" className="mt-1 text-[10px]">
                        {user.role === 'provider' ? 'Provider' : 'Seeker'}
                      </Badge>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('dashboard')}>
                      <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('bookings')}>
                      <Calendar className="mr-2 h-4 w-4" /> My Bookings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('messages')}>
                      <MessageSquare className="mr-2 h-4 w-4" /> Messages
                    </DropdownMenuItem>
                    {user.role === 'provider' && (
                      <DropdownMenuItem onClick={() => navigate('my-services')}>
                        <PlusCircle className="mr-2 h-4 w-4" /> My Services
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setUser(null)} className="text-red-600">
                      <LogOut className="mr-2 h-4 w-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setAuthModalOpen('login')}>
                  Sign In
                </Button>
                <Button size="sm" onClick={() => setAuthModalOpen('register')} className="bg-emerald-600 hover:bg-emerald-700">
                  Sign Up
                </Button>
              </div>
            )}
            {/* Mobile menu toggle */}
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-background p-4 space-y-2">
            {navItems.map((item) => (
              <Button
                key={item.page}
                variant={isActive(item.page) ? 'default' : 'ghost'}
                className="w-full justify-start gap-2"
                onClick={() => { navigate(item.page); setMobileMenuOpen(false); }}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
            {user && (
              <>
                <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => { navigate('dashboard'); setMobileMenuOpen(false); }}>
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => { navigate('bookings'); setMobileMenuOpen(false); }}>
                  <Calendar className="h-4 w-4" /> Bookings
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => { navigate('messages'); setMobileMenuOpen(false); }}>
                  <MessageSquare className="h-4 w-4" /> Messages
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2 text-red-600" onClick={() => { setUser(null); setMobileMenuOpen(false); }}>
                  <LogOut className="h-4 w-4" /> Sign Out
                </Button>
              </>
            )}
          </div>
        )}
      </header>

      {/* Login Dialog */}
      <Dialog open={authModalOpen === 'login'} onOpenChange={() => setAuthModalOpen(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-emerald-600" /> Sign In</DialogTitle>
            <DialogDescription>Welcome back! Sign in to your account.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="you@example.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="Password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <p className="text-xs text-muted-foreground">Demo: john@example.com / password123</p>
            <Button onClick={handleLogin} disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700">
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{' '}
              <button onClick={() => setAuthModalOpen('register')} className="text-emerald-600 underline">Sign Up</button>
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Register Dialog */}
      <Dialog open={authModalOpen === 'register'} onOpenChange={() => setAuthModalOpen(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><User className="h-5 w-5 text-emerald-600" /> Create Account</DialogTitle>
            <DialogDescription>Join StaffGuard to find or offer services.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input placeholder="John Doe" value={registerName} onChange={(e) => setRegisterName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="you@example.com" value={registerEmail} onChange={(e) => setRegisterEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Phone (optional)</Label>
              <Input placeholder="+1-555-0000" value={registerPhone} onChange={(e) => setRegisterPhone(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="Min 6 characters" value={registerPassword} onChange={(e) => setRegisterPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>I want to</Label>
              <div className="flex gap-3">
                <Button variant={registerRole === 'seeker' ? 'default' : 'outline'} className="flex-1" onClick={() => setRegisterRole('seeker')}>
                  Hire Staff
                </Button>
                <Button variant={registerRole === 'provider' ? 'default' : 'outline'} className="flex-1" onClick={() => setRegisterRole('provider')}>
                  Offer Services
                </Button>
              </div>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button onClick={handleRegister} disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700">
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <button onClick={() => setAuthModalOpen('login')} className="text-emerald-600 underline">Sign In</button>
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}