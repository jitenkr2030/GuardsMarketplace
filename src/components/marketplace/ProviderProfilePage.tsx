'use client';

import { useState, useEffect } from 'react';
import {
  useAppStore,
  type ProviderData,
  type ServiceData,
  type ReviewData,
} from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import BookingDialog from '@/components/marketplace/BookingDialog';
import ReviewDialog from '@/components/marketplace/ReviewDialog';
import {
  Star,
  MapPin,
  Clock,
  CheckCircle,
  Shield,
  Sparkles,
  Heart,
  MessageSquare,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  Award,
  Globe,
  AlertCircle,
  ChevronLeft,
  Users,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getInitials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function parseJSONField<T>(field: string | undefined | null): T | null {
  if (!field) return null;
  if (typeof field !== 'string') return field as T;
  try {
    return JSON.parse(field) as T;
  } catch {
    return null;
  }
}

function formatPriceUnit(unit: string) {
  switch (unit) {
    case 'hourly':
      return '/hr';
    case 'daily':
      return '/day';
    case 'monthly':
      return '/mo';
    case 'per_service':
      return '/service';
    default:
      return `/${unit}`;
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getCategoryBadge(category: string) {
  if (category.toLowerCase().includes('security')) {
    return { icon: Shield, label: 'Security' };
  }
  if (category.toLowerCase().includes('housekeep')) {
    return { icon: Sparkles, label: 'Housekeeping' };
  }
  return { icon: Briefcase, label: category };
}

function renderStars(rating: number, size = 'size-4') {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`${size} ${
            s <= Math.round(rating)
              ? 'fill-yellow-400 text-yellow-400'
              : 'fill-transparent text-gray-300'
          }`}
        />
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ProviderProfilePage() {
  const {
    selectedProviderId,
    navigate,
    isAuthenticated,
    user,
    setAuthModalOpen,
  } = useAppStore();

  const [provider, setProvider] = useState<ProviderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking dialog
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preSelectedService, setPreSelectedService] =
    useState<ServiceData | null>(null);

  // Review dialog
  const [reviewOpen, setReviewOpen] = useState(false);
  const [canWriteReview, setCanWriteReview] = useState(false);

  // Favorite
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // ----- Fetch provider -----
  useEffect(() => {
    if (!selectedProviderId) return;

    let cancelled = false;

    async function fetchProvider() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/providers/${selectedProviderId}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? 'Failed to load provider');
        }
        const data = await res.json();
        if (cancelled) return;

        const parsed: ProviderData = {
          ...data,
          services: parseJSONField<ServiceData[]>(data.services),
          reviews: parseJSONField<ReviewData[]>(data.reviews),
        };
        setProvider(parsed);
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Something went wrong');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProvider();
    return () => {
      cancelled = true;
    };
  }, [selectedProviderId]);

  // ----- Check if already favorited -----
  useEffect(() => {
    if (!isAuthenticated || !user || !selectedProviderId) {
      setIsFavorited(false);
      return;
    }

    async function checkFavorite() {
      try {
        const res = await fetch(
          `/api/favorites?userId=${user.id}`
        );
        if (res.ok) {
          const data = await res.json();
          const favList = Array.isArray(data) ? data : [];
          setIsFavorited(favList.some((f: {providerId: string}) => f.providerId === selectedProviderId));
        }
      } catch {
        // silent
      }
    }

    checkFavorite();
  }, [isAuthenticated, user, selectedProviderId]);

  // ----- Check if user can write review -----
  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'seeker' || !selectedProviderId) {
      setCanWriteReview(false);
      return;
    }

    async function checkCanReview() {
      try {
        const res = await fetch(
          `/api/bookings?seekerId=${user.id}&providerId=${selectedProviderId}&status=completed&limit=1`
        );
        if (res.ok) {
          const data = await res.json();
          const bookings = data.bookings ?? data ?? [];
          setCanWriteReview(bookings.length > 0);
        }
      } catch {
        setCanWriteReview(false);
      }
    }

    checkCanReview();
  }, [isAuthenticated, user, selectedProviderId]);

  // ----- Handlers -----
  const handleToggleFavorite = async () => {
    if (!isAuthenticated || !user || !provider) {
      setAuthModalOpen('login');
      return;
    }
    setFavoriteLoading(true);
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          providerId: provider.id,
        }),
      });
      setIsFavorited((prev) => !prev);
    } catch {
      // silent
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleOpenBooking = (service?: ServiceData) => {
    if (!isAuthenticated) {
      setAuthModalOpen('login');
      return;
    }
    setPreSelectedService(service ?? null);
    setBookingOpen(true);
  };

  const handleOpenReview = () => {
    if (!isAuthenticated) {
      setAuthModalOpen('login');
      return;
    }
    setReviewOpen(true);
  };

  const handleMessage = () => {
    if (!isAuthenticated) {
      setAuthModalOpen('login');
      return;
    }
    if (provider) {
      navigate('messages', { userId: provider.userId });
    }
  };

  // ----- Derived data -----
  const languages: string[] = parseJSONField<string[]>(provider?.languages) ?? [];
  const certifications: string[] =
    parseJSONField<string[]>(provider?.certifications) ?? [];
  const skills: string[] = parseJSONField<string[]>(provider?.skills) ?? [];
  const workingHours = parseJSONField<Record<string, string>>(
    (provider as Record<string, unknown> | null)?.workingHours as string | undefined
  );
  const services: ServiceData[] = provider?.services ?? [];
  const reviews: ReviewData[] = provider?.reviews ?? [];

  const categoryBadge = provider
    ? getCategoryBadge(provider.category)
    : { icon: Briefcase, label: '' };
  const CategoryIcon = categoryBadge.icon;

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : provider?.rating ?? 0;

  // ----- Render -----
  if (!selectedProviderId) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-4 sm:p-6 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-4 w-40 rounded bg-gray-200" />
          <div className="rounded-2xl border bg-white p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-full bg-gray-200" />
              <div className="space-y-2 flex-1">
                <div className="h-6 w-48 rounded bg-gray-200" />
                <div className="h-4 w-32 rounded bg-gray-200" />
                <div className="h-4 w-56 rounded bg-gray-200" />
              </div>
            </div>
          </div>
          <div className="h-24 rounded-xl bg-gray-200" />
          <div className="h-64 rounded-xl bg-gray-200" />
        </div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-4 sm:p-6 max-w-5xl mx-auto">
        <button
          onClick={() => navigate('browse')}
          className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-800 font-medium mb-6"
        >
          <ChevronLeft className="size-4" />
          Back to Browse
        </button>
        <Card className="p-8 text-center">
          <AlertCircle className="size-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-foreground mb-2">
            {error ?? 'Provider not found'}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            The provider you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <Button
            onClick={() => navigate('browse')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <ChevronLeft className="size-4 mr-2" />
            Back to Browse
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* ---- Back Button ---- */}
        <button
          onClick={() => navigate('browse')}
          className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-800 font-medium transition-colors"
        >
          <ChevronLeft className="size-4" />
          Back to Browse
        </button>

        {/* ================================================================
            PROFILE HEADER
        ================================================================ */}
        <Card className="overflow-hidden border-0 shadow-sm">
          <CardContent className="p-0">
            {/* Top emerald accent bar */}
            <div className="h-2 bg-gradient-to-r from-emerald-500 to-emerald-600" />

            <div className="p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                {/* ---- Left Column: Identity ---- */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 min-w-0">
                  <Avatar className="h-20 w-20 shrink-0 ring-4 ring-emerald-100">
                    <AvatarFallback className="bg-emerald-600 text-white font-bold text-2xl">
                      {getInitials(provider.businessName || provider.user.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl sm:text-2xl font-bold text-foreground truncate">
                        {provider.businessName || provider.user.name}
                      </h1>
                      {provider.isVerified && (
                        <CheckCircle className="size-5 text-emerald-600 shrink-0" />
                      )}
                    </div>

                    {provider.businessName && (
                      <p className="text-sm text-muted-foreground">
                        by {provider.user.name}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="gap-1 bg-emerald-50 text-emerald-700 border-emerald-200"
                      >
                        <CategoryIcon className="size-3" />
                        {categoryBadge.label}
                      </Badge>
                      {provider.isVerified && (
                        <Badge className="gap-1 bg-emerald-600 text-white border-emerald-600">
                          <Shield className="size-3" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5 text-emerald-500" />
                        {provider.location}
                      </span>
                      {provider.responseTime && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5 text-emerald-500" />
                          {provider.responseTime}
                        </span>
                      )}
                      {languages.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Globe className="size-3.5 text-emerald-500" />
                          {languages.join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* ---- Right Column: Stats + Actions ---- */}
                <div className="flex flex-row lg:flex-col items-center lg:items-end gap-4 lg:gap-3 shrink-0 lg:min-w-[180px]">
                  {/* Rating */}
                  <div className="text-center lg:text-right">
                    <div className="flex items-center justify-center lg:justify-end gap-1.5">
                      <Star className="size-6 fill-yellow-400 text-yellow-400" />
                      <span className="text-3xl font-bold text-foreground">
                        {averageRating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {provider.reviewCount} review
                      {provider.reviewCount !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {/* Stats row */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="size-3.5" />
                      {provider.completedJobs} jobs
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3.5" />
                      {reviews.length} reviews
                    </span>
                  </div>

                  {/* Hourly Rate */}
                  <div className="text-center lg:text-right">
                    <span className="text-3xl font-bold text-emerald-600">
                      ${Math.round(provider.hourlyRate)}
                    </span>
                    <span className="text-sm font-normal text-muted-foreground">/hr</span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                      onClick={handleToggleFavorite}
                      disabled={favoriteLoading}
                      aria-label={
                        isFavorited ? 'Remove from favorites' : 'Add to favorites'
                      }
                    >
                      <Heart
                        className={`size-4 ${
                          isFavorited
                            ? 'fill-red-500 text-red-500'
                            : 'text-muted-foreground'
                        }`}
                      />
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                      onClick={() => handleOpenBooking()}
                    >
                      <Calendar className="size-4 mr-1.5" />
                      Book Now
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 shrink-0"
                      onClick={handleMessage}
                    >
                      <MessageSquare className="size-4 mr-1.5" />
                      <span className="hidden sm:inline">Message</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ================================================================
            ABOUT SECTION
        ================================================================ */}
        {provider.bio && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="size-5 text-emerald-600" />
                About
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {provider.bio}
              </p>
            </CardContent>
          </Card>
        )}

        {/* ================================================================
            TABS: Services | Reviews | Details
        ================================================================ */}
        <Tabs defaultValue="services" className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-emerald-50 h-auto p-1">
            <TabsTrigger
              value="services"
              className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white text-sm py-2.5"
            >
              <Briefcase className="size-4 mr-1.5 hidden sm:inline" />
              Services ({services.length})
            </TabsTrigger>
            <TabsTrigger
              value="reviews"
              className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white text-sm py-2.5"
            >
              <Star className="size-4 mr-1.5 hidden sm:inline" />
              Reviews ({reviews.length})
            </TabsTrigger>
            <TabsTrigger
              value="details"
              className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white text-sm py-2.5"
            >
              <Award className="size-4 mr-1.5 hidden sm:inline" />
              Details
            </TabsTrigger>
          </TabsList>

          {/* ---- SERVICES TAB ---- */}
          <TabsContent value="services" className="mt-4">
            {services.length === 0 ? (
              <Card className="p-8 text-center">
                <Briefcase className="size-10 text-emerald-300 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  No services listed yet.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((service) => (
                  <Card
                    key={service.id}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-foreground leading-tight">
                          {service.title}
                        </h3>
                        <Badge
                          variant="secondary"
                          className="shrink-0 bg-emerald-50 text-emerald-700 border-emerald-200 text-xs"
                        >
                          {service.category}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {service.description}
                      </p>

                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-bold text-emerald-600">
                          ${Math.round(service.basePrice)}
                          {formatPriceUnit(service.priceUnit)}
                        </span>
                        {service.duration && (
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <Clock className="size-3.5" />
                            {service.duration}
                          </span>
                        )}
                      </div>

                      <Button
                        size="sm"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => handleOpenBooking(service)}
                      >
                        <Calendar className="size-4 mr-1.5" />
                        Book
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ---- REVIEWS TAB ---- */}
          <TabsContent value="reviews" className="mt-4 space-y-4">
            {/* Summary */}
            <Card>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl font-bold text-foreground">
                      {averageRating.toFixed(1)}
                    </span>
                    <div>
                      {renderStars(averageRating, 'size-5')}
                      <p className="text-sm text-muted-foreground mt-1">
                        Based on {reviews.length} review
                        {reviews.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>

                  {/* Rating breakdown bars */}
                  <div className="flex-1 w-full sm:max-w-xs space-y-1.5 sm:ml-auto">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviews.filter(
                        (r) => Math.round(r.rating) === star
                      ).length;
                      const pct =
                        reviews.length > 0
                          ? (count / reviews.length) * 100
                          : 0;
                      return (
                        <div
                          key={star}
                          className="flex items-center gap-2 text-sm"
                        >
                          <span className="w-3 text-right text-muted-foreground">
                            {star}
                          </span>
                          <Star className="size-3 fill-yellow-400 text-yellow-400" />
                          <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-6 text-right text-xs text-muted-foreground">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Write a Review button */}
            {isAuthenticated && user?.role === 'seeker' && canWriteReview && (
              <Button
                variant="outline"
                className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                onClick={handleOpenReview}
              >
                <MessageSquare className="size-4 mr-2" />
                Write a Review
              </Button>
            )}

            {/* Review list */}
            {reviews.length === 0 ? (
              <Card className="p-8 text-center">
                <Star className="size-10 text-emerald-300 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  No reviews yet. Be the first to leave one!
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-semibold">
                            {getInitials(review.reviewer.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <span className="font-medium text-foreground text-sm truncate">
                              {review.reviewer.name}
                            </span>
                            <span className="text-xs text-muted-foreground shrink-0">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          <div className="mt-0.5">
                            {renderStars(review.rating, 'size-3.5')}
                          </div>
                          {review.comment && (
                            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                              {review.comment}
                            </p>
                          )}
                          {review.response && (
                            <div className="mt-3 rounded-lg bg-emerald-50 border border-emerald-100 p-3">
                              <p className="text-xs font-medium text-emerald-700 mb-1">
                                Provider Response
                              </p>
                              <p className="text-sm text-emerald-800 leading-relaxed">
                                {review.response}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ---- DETAILS TAB ---- */}
          <TabsContent value="details" className="mt-4">
            <Card>
              <CardContent className="p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Experience */}
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5 shrink-0">
                      <Briefcase className="size-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Experience
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {provider.experience} year{provider.experience !== 1 ? 's' : ''} in
                        the industry
                      </p>
                    </div>
                  </div>

                  {/* Certifications */}
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5 shrink-0">
                      <Award className="size-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Certifications
                      </p>
                      {certifications.length > 0 ? (
                        <ul className="text-sm text-muted-foreground mt-0.5 space-y-0.5">
                          {certifications.map((cert) => (
                            <li
                              key={cert}
                              className="flex items-center gap-1.5"
                            >
                              <CheckCircle className="size-3 text-emerald-500 shrink-0" />
                              {cert}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-0.5">
                          None listed
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5 shrink-0">
                      <Sparkles className="size-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Skills
                      </p>
                      {skills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {skills.map((skill) => (
                            <Badge
                              key={skill}
                              variant="outline"
                              className="text-xs font-normal border-emerald-200 text-emerald-700"
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-0.5">
                          None listed
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Emergency Available */}
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5 shrink-0">
                      <AlertCircle className="size-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Emergency Available
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {provider.emergencyAvailable ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                            <CheckCircle className="size-3.5" />
                            Yes — available for emergency requests
                          </span>
                        ) : (
                          <span>Not available for emergencies</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Working Hours */}
                  <div className="flex items-start gap-3 sm:col-span-2">
                    <div className="rounded-lg bg-emerald-50 p-2.5 shrink-0">
                      <Clock className="size-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Working Hours
                      </p>
                      {workingHours && Object.keys(workingHours).length > 0 ? (
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                          {Object.entries(workingHours).map(([day, hours]) => (
                            <div
                              key={day}
                              className="flex items-center justify-between text-sm py-1 border-b border-gray-100 last:border-0"
                            >
                              <span className="font-medium text-foreground capitalize">
                                {day}
                              </span>
                              <span className="text-muted-foreground">
                                {hours || 'Closed'}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Not specified — contact for availability
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Contact info */}
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5 shrink-0">
                      <Mail className="size-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Email
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5 truncate">
                        {provider.user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5 shrink-0">
                      <Phone className="size-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Phone
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {provider.user.phone || 'Not provided'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* ================================================================
          DIALOGS
      ================================================================ */}
      {provider && (
        <BookingDialog
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          service={preSelectedService || undefined}
          providerId={provider.id}
          providerName={provider.businessName || provider.user.name}
          providerRate={provider.hourlyRate}
          priceUnit={preSelectedService?.priceUnit || 'hourly'}
        />
      )}

      {provider && (
        <ReviewDialog
          open={reviewOpen}
          onOpenChange={setReviewOpen}
          providerId={provider.id}
          providerName={provider.businessName || provider.user.name}
        />
      )}
    </div>
  );
}