'use client';

import { useEffect, useState } from 'react';
import { useAppStore, BookingData, MessageData, ProviderData } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Calendar, DollarSign, Star, Users, TrendingUp, Clock, Eye, ArrowUpRight,
  Shield, Sparkles, MessageSquare, Briefcase, CheckCircle2, Bell,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, navigate, chatWithUserId } = useAppStore();
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [notifications, setNotifications] = useState<{id:string;title:string;message:string;type:string;isRead:boolean;createdAt:string}[]>([]);
  const [profile, setProfile] = useState<ProviderData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const role = user.role;
        const [bookingsRes, notifsRes] = await Promise.all([
          fetch(`/api/bookings?userId=${user.id}&role=${role}`),
          fetch(`/api/notifications?userId=${user.id}`),
        ]);
        const [bookingsData, notifsData] = await Promise.all([bookingsRes.json(), notifsRes.json()]);
        setBookings(bookingsData.error ? [] : bookingsData);
        setNotifications(notifsData.error ? [] : notifsData);

        if (role === 'provider') {
          const profRes = await fetch(`/api/providers?city=`).then(r => r.json());
          const myProfile = profRes.providers?.find((p: ProviderData) => p.user.id === user.id);
          if (myProfile) setProfile(myProfile);
        }
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 text-center">
        <Shield className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Please sign in to view your dashboard</h2>
        <p className="text-muted-foreground mb-4">Access your bookings, messages, and account settings.</p>
        <Button onClick={() => navigate('home')} className="bg-emerald-600 hover:bg-emerald-700">Go Home</Button>
      </div>
    );
  }

  const isProvider = user.role === 'provider';
  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const activeBookings = bookings.filter((b) => ['confirmed', 'in_progress'].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const totalEarnings = completedBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const avgRating = profile ? profile.rating : 0;

  const statusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_progress': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return '';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {user.name?.split(' ')[0]}!</h1>
        <p className="text-muted-foreground mt-1">
          {isProvider ? 'Manage your services and bookings' : 'Track your bookings and find providers'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{isProvider ? 'Total Earnings' : 'Total Spent'}</p>
                <p className="text-2xl font-bold mt-1">${totalEarnings.toLocaleString()}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-emerald-600">
              <TrendingUp className="h-3 w-3" />
              <span>{isProvider ? 'From completed jobs' : 'On services'}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Bookings</p>
                <p className="text-2xl font-bold mt-1">{activeBookings.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-blue-600">
              <Clock className="h-3 w-3" />
              <span>{pendingBookings.length} pending approval</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{isProvider ? 'Avg. Rating' : 'Reviews Given'}</p>
                <p className="text-2xl font-bold mt-1">{isProvider ? (avgRating || 'N/A') : completedBookings.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Star className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bookings</p>
                <p className="text-2xl font-bold mt-1">{bookings.length}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="bookings" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid lg:grid-cols-3">
          <TabsTrigger value="bookings" className="gap-1"><Calendar className="h-4 w-4" /><span className="hidden sm:inline">Recent</span> Bookings</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1"><Bell className="h-4 w-4" /> Notifications</TabsTrigger>
          {isProvider && <TabsTrigger value="quick" className="gap-1"><Eye className="h-4 w-4" /> Overview</TabsTrigger>}
        </TabsList>

        <TabsContent value="bookings">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Bookings</CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate('bookings')}>View All</Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground">No bookings yet</p>
                  {!isProvider && (
                    <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('browse')}>Browse Providers</Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9 shrink-0">
                          <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">
                            {(isProvider ? booking.seeker?.name : booking.service?.title)?.charAt(0) || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {isProvider ? (booking.seeker?.name || 'Client') : (booking.service?.title || 'Service')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(booking.startDate).toLocaleDateString()} · {booking.city}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold">${booking.totalAmount}</span>
                        <Badge variant="outline" className={statusColor(booking.status)}>
                          {booking.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
            <CardContent>
              {notifications.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground">No notifications</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className={`p-3 rounded-lg border ${n.isRead ? 'bg-background' : 'bg-emerald-50 border-emerald-200'}`}>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{n.title}</p>
                        {!n.isRead && <div className="h-2 w-2 rounded-full bg-emerald-500" />}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {isProvider && (
          <TabsContent value="quick">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('my-services')}>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <Sparkles className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">My Services</h3>
                    <p className="text-sm text-muted-foreground">Manage your service listings</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-muted-foreground ml-auto" />
                </CardContent>
              </Card>
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('messages')}>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Messages</h3>
                    <p className="text-sm text-muted-foreground">Chat with clients</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-muted-foreground ml-auto" />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}