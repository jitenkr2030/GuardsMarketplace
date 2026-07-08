'use client';

import { useState, useEffect } from 'react';
import { useAppStore, type ProviderData } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Search,
  Users,
  Calendar,
  Star,
  TrendingUp,
  Shield,
  Sparkles,
  BarChart3,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react';
import ProviderCard from './ProviderCard';

const securitySubcategories = [
  'Residential Security',
  'Commercial Security',
  'Event Security',
  'Personal Protection',
  'Construction Site Security',
  'Overnight Security',
];

const housekeepingSubcategories = [
  'Deep Cleaning',
  'Regular Cleaning',
  'Move-In/Move-Out',
  'Office Cleaning',
  'Cooking',
  'Organization',
];

const stats = [
  { icon: Users, label: '10,000+ Providers', color: 'text-emerald-600' },
  { icon: Calendar, label: '50,000+ Bookings', color: 'text-emerald-600' },
  { icon: Star, label: '4.8 Average Rating', color: 'text-emerald-600' },
  { icon: TrendingUp, label: '98% Satisfaction', color: 'text-emerald-600' },
];

const steps = [
  {
    icon: Search,
    title: 'Search',
    description:
      'Browse our extensive network of verified security guards and housekeeping professionals in your area.',
  },
  {
    icon: BarChart3,
    title: 'Compare',
    description:
      'Review profiles, ratings, experience, and pricing to find the perfect match for your needs.',
  },
  {
    icon: CalendarCheck,
    title: 'Book',
    description:
      'Schedule and book your chosen provider with flexible time slots and transparent pricing.',
  },
  {
    icon: Star,
    title: 'Review',
    description:
      'Share your experience and help others make informed decisions with honest feedback.',
  },
];

export default function HomePage() {
  const navigate = useAppStore((s) => s.navigate);
  const setFilters = useAppStore((s) => s.setFilters);
  const [searchInput, setSearchInput] = useState('');
  const [featuredProviders, setFeaturedProviders] = useState<ProviderData[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch('/api/providers?featured=true&limit=6');
        if (res.ok) {
          const data = await res.json();
          setFeaturedProviders(data.providers ?? data ?? []);
        }
      } catch {
        // Silently handle fetch errors
      } finally {
        setLoadingProviders(false);
      }
    }
    fetchFeatured();
  }, []);

  function handleSearch() {
    const trimmed = searchInput.trim();
    setFilters({ searchQuery: trimmed });
    navigate('browse');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      handleSearch();
    }
  }

  function handleCategoryClick(category: string) {
    setFilters({ filterCategory: category });
    navigate('browse');
  }

  return (
    <div className="flex flex-col">
      {/* ────────────────────── Hero Section ────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50 to-white py-20 md:py-28">
        {/* Decorative background shapes */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-emerald-100/40 blur-3xl" />
          <div className="absolute -right-20 top-40 h-80 w-80 rounded-full bg-emerald-100/30 blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-100/20 blur-3xl" />
          {/* Subtle dot pattern */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.03]">
            <defs>
              <pattern id="hero-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="currentColor" className="text-emerald-800" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-dots)" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Badge
            variant="secondary"
            className="mb-6 border-emerald-200 bg-emerald-100 px-4 py-1.5 text-sm font-medium text-emerald-700"
          >
            Trusted by 50,000+ clients nationwide
          </Badge>

          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
            Find Trusted{' '}
            <span className="text-emerald-600">Security Guards</span> &amp;{' '}
            <span className="text-emerald-600">Housekeeping Staff</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600 md:text-xl">
            Connect with verified professionals for your security and cleaning needs. Browse,
            compare, and book with confidence.
          </p>

          {/* Search bar */}
          <div className="mx-auto mt-10 flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by service, location, or name..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-12 pl-10 text-base shadow-sm"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="h-12 px-8 text-base font-semibold bg-emerald-600 hover:bg-emerald-700"
            >
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </div>

          {/* Quick links */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-gray-500">
            <span>Popular:</span>
            {['Residential Security', 'Deep Cleaning', 'Event Security', 'Office Cleaning'].map(
              (term) => (
                <button
                  key={term}
                  onClick={() => {
                    setSearchInput(term);
                    setFilters({ searchQuery: term });
                    navigate('browse');
                  }}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {term}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* ────────────────────── Stats Bar ────────────────────── */}
      <section className="border-y border-gray-100 bg-white py-10">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 md:gap-8 lg:px-8">
          {stats.map(({ icon: Icon, label, color }) => (
            <div key={label} className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
                <Icon className={`h-6 w-6 ${color}`} />
              </div>
              <span className="text-sm font-semibold text-gray-800">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ────────────────────── Categories Section ────────────────────── */}
      <section className="bg-gray-50/60 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Browse by Category
            </h2>
            <p className="mt-3 text-gray-500">
              Choose from a wide range of professional services tailored to your needs
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Security Guards Card */}
            <Card
              className="group cursor-pointer border-2 border-transparent transition-all hover:border-emerald-200 hover:shadow-lg"
              onClick={() => handleCategoryClick('security')}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                    <Shield className="h-7 w-7" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-gray-900">Security Guards</CardTitle>
                    <p className="mt-0.5 text-sm text-gray-500">
                      Residential, Commercial, Event &amp; Personal Security
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {securitySubcategories.map((sub) => (
                    <Badge
                      key={sub}
                      variant="secondary"
                      className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    >
                      {sub}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Housekeeping Staff Card */}
            <Card
              className="group cursor-pointer border-2 border-transparent transition-all hover:border-emerald-200 hover:shadow-lg"
              onClick={() => handleCategoryClick('housekeeping')}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-gray-900">Housekeeping Staff</CardTitle>
                    <p className="mt-0.5 text-sm text-gray-500">
                      Professional Cleaning &amp; Home Services
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {housekeepingSubcategories.map((sub) => (
                    <Badge
                      key={sub}
                      variant="secondary"
                      className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    >
                      {sub}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ────────────────────── Featured Providers Section ────────────────────── */}
      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Top-Rated Providers
              </h2>
              <p className="mt-2 text-gray-500">
                Handpicked professionals with the highest ratings and reviews
              </p>
            </div>
            <Button
              variant="outline"
              className="border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
              onClick={() => navigate('browse')}
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {loadingProviders ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="flex items-center gap-4 p-6">
                    <div className="h-14 w-14 rounded-full bg-gray-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-gray-200" />
                      <div className="h-3 w-1/2 rounded bg-gray-200" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredProviders.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProviders.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                <Users className="h-8 w-8 text-emerald-400" />
              </div>
              <p className="mt-4 text-lg font-medium text-gray-600">No featured providers yet</p>
              <p className="mt-1 text-sm text-gray-400">Check back soon for top-rated professionals</p>
            </div>
          )}

          {/* View All button (mobile) */}
          <div className="mt-10 text-center sm:hidden">
            <Button
              size="lg"
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => navigate('browse')}
            >
              View All Providers
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ────────────────────── How It Works Section ────────────────────── */}
      <section className="bg-gray-50/60 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-3 text-gray-500">
              Getting started is simple — find, compare, book, and review in four easy steps
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, description }, idx) => (
              <div key={title} className="relative flex flex-col items-center text-center">
                {/* Connector line (hidden on last item and on mobile) */}
                {idx < steps.length - 1 && (
                  <div className="absolute right-0 top-10 hidden h-0.5 w-full translate-x-1/2 bg-emerald-200 lg:block" />
                )}

                <div className="relative z-10 mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <Icon className="h-8 w-8" />
                  <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────── CTA Section ────────────────────── */}
      <section className="bg-emerald-600 py-16 md:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to Find Your Perfect Staff?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-emerald-100">
            Join thousands of satisfied clients who trust StaffGuard for their security and
            housekeeping needs.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              className="bg-white px-8 text-base font-semibold text-emerald-700 shadow-md hover:bg-emerald-50"
              onClick={() => navigate('browse')}
            >
              Browse Providers
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-white/30 bg-transparent px-8 text-base font-semibold text-white hover:bg-white/10 hover:text-white"
              onClick={() => navigate('become-provider')}
            >
              Become a Provider
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}