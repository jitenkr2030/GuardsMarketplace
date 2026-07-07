'use client';

import { useState, useEffect } from 'react';
import { useAppStore, BookingData } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  CheckCircle2,
  XCircle,
  Eye,
  MessageSquare,
  Star,
  Filter,
} from 'lucide-react';

const statusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'confirmed':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'in_progress':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'completed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'cancelled':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return '';
  }
};

const paymentStatusColor = (status: string) => {
  switch (status) {
    case 'paid':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'refunded':
      return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'failed':
      return 'bg-red-100 text-red-700 border-red-200';
    default:
      return '';
  }
};

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-36" />
            </div>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-9 w-36 rounded-md" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState({ tab }: { tab: string }) {
  const messages: Record<string, { icon: React.ReactNode; title: string; description: string }> = {
    all: {
      icon: <Filter className="h-12 w-12 text-muted-foreground/30" />,
      title: 'No bookings found',
      description: "You don't have any bookings yet. Browse providers to get started.",
    },
    pending: {
      icon: <Clock className="h-12 w-12 text-yellow-300/50" />,
      title: 'No pending bookings',
      description: 'There are no bookings waiting for action right now.',
    },
    active: {
      icon: <Calendar className="h-12 w-12 text-blue-300/50" />,
      title: 'No active bookings',
      description: 'You have no confirmed or in-progress bookings at the moment.',
    },
    completed: {
      icon: <CheckCircle2 className="h-12 w-12 text-green-300/50" />,
      title: 'No completed bookings',
      description: 'Completed bookings will appear here.',
    },
    cancelled: {
      icon: <XCircle className="h-12 w-12 text-red-300/50" />,
      title: 'No cancelled bookings',
      description: 'Cancelled bookings will appear here.',
    },
  };

  const { icon, title, description } = messages[tab] || messages.all;

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon}
      <h3 className="mt-4 text-lg font-semibold text-muted-foreground">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground/70 max-w-sm">{description}</p>
    </div>
  );
}

export default function BookingsPage() {
  const { user, navigate } = useAppStore();
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  const fetchBookings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings?userId=${user.id}&role=${user.role}`);
      const data = await res.json();
      setBookings(data.error ? [] : data);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const updateBookingStatus = async (bookingId: string, status: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchBookings();
      }
    } catch {
      // silently handle
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 text-center">
        <Eye className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Please sign in to view your bookings</h2>
        <p className="text-muted-foreground mb-4">Access your bookings and manage appointments.</p>
        <Button onClick={() => navigate('home')} className="bg-emerald-600 hover:bg-emerald-700">
          Go Home
        </Button>
      </div>
    );
  }

  const isProvider = user.role === 'provider';

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const activeBookings = bookings.filter((b) =>
    ['confirmed', 'in_progress'].includes(b.status)
  );
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  const getFilteredBookings = (tab: string): BookingData[] => {
    switch (tab) {
      case 'pending':
        return pendingBookings;
      case 'active':
        return activeBookings;
      case 'completed':
        return completedBookings;
      case 'cancelled':
        return cancelledBookings;
      default:
        return bookings;
    }
  };

  const filteredBookings = getFilteredBookings(activeTab);

  const getOtherParty = (booking: BookingData) => {
    if (isProvider) {
      return booking.seeker;
    }
    return booking.provider;
  };

  const getOtherPartyId = (booking: BookingData) => {
    if (isProvider) {
      return booking.seekerId;
    }
    return booking.providerId;
  };

  const renderBookingCard = (booking: BookingData) => {
    const otherParty = getOtherParty(booking);
    const otherPartyId = getOtherPartyId(booking);
    const displayName = isProvider
      ? otherParty?.name || 'Client'
      : booking.service?.provider?.user?.name || otherParty?.name || 'Provider';

    return (
      <Card
        key={booking.id}
        className="hover:shadow-md transition-shadow"
      >
        <CardContent className="p-5">
          {/* Top row: title + status */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm font-medium">
                  {displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h3 className="font-semibold text-sm sm:text-base truncate">
                  {booking.service?.title || 'Service Booking'}
                </h3>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {displayName}
                </p>
              </div>
            </div>
            <Badge variant="outline" className={`shrink-0 text-xs ${statusColor(booking.status)}`}>
              {booking.status.replace('_', ' ')}
            </Badge>
          </div>

          {/* Details row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground mb-3 ml-[52px]">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-emerald-500" />
              {new Date(booking.startDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-emerald-500" />
              {new Date(booking.startDate).toLocaleTimeString(undefined, {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-emerald-500" />
              {booking.city}{booking.address ? `, ${booking.address}` : ''}
            </span>
          </div>

          {/* Bottom row: price, payment status, actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 ml-[52px]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 font-semibold text-sm">
                <DollarSign className="h-4 w-4 text-emerald-600" />
                {booking.totalAmount.toLocaleString()}
              </span>
              <Badge variant="outline" className={`text-xs ${paymentStatusColor(booking.paymentStatus)}`}>
                {booking.paymentStatus}
              </Badge>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Provider actions for pending bookings */}
              {isProvider && booking.status === 'pending' && (
                <>
                  <Button
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Decline
                  </Button>
                </>
              )}

              {/* Provider actions for confirmed bookings */}
              {isProvider && booking.status === 'confirmed' && (
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => updateBookingStatus(booking.id, 'in_progress')}
                >
                  <Clock className="h-4 w-4 mr-1" />
                  Start
                </Button>
              )}

              {/* Provider actions for in_progress bookings */}
              {isProvider && booking.status === 'in_progress' && (
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => updateBookingStatus(booking.id, 'completed')}
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Complete
                </Button>
              )}

              {/* Leave review button for completed bookings without a review */}
              {booking.status === 'completed' && !booking.rating && (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-amber-200 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                  onClick={() => navigate('provider-profile', { providerId: booking.providerId })}
                >
                  <Star className="h-4 w-4 mr-1" />
                  Leave Review
                </Button>
              )}

              {/* Review already given indicator */}
              {booking.status === 'completed' && booking.rating && (
                <div className="flex items-center gap-1 text-amber-500 text-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{booking.rating}</span>
                </div>
              )}

              {/* Message button */}
              <Button
                size="sm"
                variant="outline"
                className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                onClick={() => navigate('messages', { userId: otherPartyId })}
              >
                <MessageSquare className="h-4 w-4 mr-1" />
                Message
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const tabCounts = {
    all: bookings.length,
    pending: pendingBookings.length,
    active: activeBookings.length,
    completed: completedBookings.length,
    cancelled: cancelledBookings.length,
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground mt-1">
          {isProvider
            ? 'Manage incoming and ongoing service bookings'
            : 'Track your service appointments and history'}
        </p>
      </div>

      {/* Tabs with count badges */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="w-full flex h-auto flex-wrap gap-1 bg-muted/50 p-1">
          {[
            { value: 'all', label: 'All' },
            { value: 'pending', label: 'Pending' },
            { value: 'active', label: 'Active' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="flex items-center gap-1.5 data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-sm text-sm px-3 py-1.5"
            >
              {tab.label}
              {tabCounts[tab.value as keyof typeof tabCounts] > 0 && (
                <span
                  className={`ml-0.5 inline-flex items-center justify-center h-5 min-w-[20px] px-1 rounded-full text-xs font-medium ${
                    activeTab === tab.value
                      ? 'bg-emerald-500/30 text-white'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {tabCounts[tab.value as keyof typeof tabCounts]}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* All Tabs share the same content area — rendered once based on activeTab */}
        <TabsContent value={activeTab} className="mt-0">
          {loading ? (
            <LoadingSkeleton />
          ) : filteredBookings.length === 0 ? (
            <EmptyState tab={activeTab} />
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => renderBookingCard(booking))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}