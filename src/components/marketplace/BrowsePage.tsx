'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppStore, type ProviderData } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import ProviderCard from '@/components/marketplace/ProviderCard';
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  MapPin,
  DollarSign,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';

const CATEGORIES = [
  { value: 'all', label: 'All', icon: Users },
  { value: 'Security Guards', label: 'Security Guards', icon: Shield },
  { value: 'Housekeeping', label: 'Housekeeping', icon: Sparkles },
];

const AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'busy', label: 'Busy' },
];

const SORT_OPTIONS = [
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'experience', label: 'Most Experienced' },
  { value: 'newest', label: 'Newest' },
];

function parseJSONField<T>(field: string | undefined | T): T | null {
  if (field === undefined || field === null) return null;
  if (typeof field !== 'string') return field;
  try {
    return JSON.parse(field) as T;
  } catch {
    return null;
  }
}

function buildQueryParams(filters: {
  searchQuery: string;
  filterCategory: string;
  filterCity: string;
  filterMinRating: number;
  filterMinPrice: number;
  filterMaxPrice: number;
  filterAvailability: string;
  filterSort: string;
  limit: number;
  offset: number;
}): string {
  const params = new URLSearchParams();

  if (filters.searchQuery) params.set('search', filters.searchQuery);
  if (filters.filterCategory && filters.filterCategory !== 'all')
    params.set('category', filters.filterCategory);
  if (filters.filterCity) params.set('city', filters.filterCity);
  if (filters.filterMinRating > 0) params.set('minRating', String(filters.filterMinRating));
  if (filters.filterMinPrice > 0) params.set('minPrice', String(filters.filterMinPrice));
  if (filters.filterMaxPrice > 0) params.set('maxPrice', String(filters.filterMaxPrice));
  if (filters.filterAvailability && filters.filterAvailability !== 'all')
    params.set('availability', filters.filterAvailability);
  if (filters.filterSort) params.set('sort', filters.filterSort);
  params.set('limit', String(filters.limit));
  params.set('offset', String(filters.offset));

  return params.toString();
}

export default function BrowsePage() {
  const {
    searchQuery,
    filterCategory,
    filterCity,
    filterMinRating,
    filterMinPrice,
    filterMaxPrice,
    filterAvailability,
    filterSort,
    setFilters,
    resetFilters,
  } = useAppStore();

  const [providers, setProviders] = useState<ProviderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [limit, setLimit] = useState(9);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchProviders = useCallback(
    async (currentLimit: number) => {
      setLoading(true);
      try {
        const queryParams = buildQueryParams({
          searchQuery,
          filterCategory,
          filterCity,
          filterMinRating,
          filterMinPrice,
          filterMaxPrice,
          filterAvailability,
          filterSort,
          limit: currentLimit,
          offset: 0,
        });

        const res = await fetch(`/api/providers?${queryParams}`);
        if (!res.ok) throw new Error('Failed to fetch providers');

        const data = await res.json();
        const parsed: ProviderData[] = (data.providers ?? data ?? []).map(
          (p: Record<string, unknown>) => ({
            ...p,
            services: parseJSONField(p.services as string | undefined),
            reviews: parseJSONField(p.reviews as string | undefined),
          })
        );

        setProviders(parsed);
        setTotalCount(data.total ?? parsed.length);
      } catch {
        setProviders([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [
      searchQuery,
      filterCategory,
      filterCity,
      filterMinRating,
      filterMinPrice,
      filterMaxPrice,
      filterAvailability,
      filterSort,
    ]
  );

  const debouncedFetch = useCallback(
    (newLimit?: number) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchProviders(newLimit ?? limit);
      }, 300);
    },
    [fetchProviders, limit]
  );

  useEffect(() => {
    debouncedFetch();
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [debouncedFetch]);

  const handleLoadMore = () => {
    const newLimit = limit + 6;
    setLimit(newLimit);
    debouncedFetch(newLimit);
  };

  const handleClearFilters = () => {
    resetFilters();
    setLimit(9);
  };

  // Active filter badges
  const activeFilters: { key: string; label: string }[] = [];
  if (filterCategory !== 'all') {
    activeFilters.push({ key: 'filterCategory', label: filterCategory });
  }
  if (filterCity) {
    activeFilters.push({ key: 'filterCity', label: filterCity });
  }
  if (filterMinRating > 0) {
    activeFilters.push({ key: 'filterMinRating', label: `${filterMinRating}+ stars` });
  }
  if (filterMinPrice > 0) {
    activeFilters.push({ key: 'filterMinPrice', label: `Min $${filterMinPrice}/hr` });
  }
  if (filterMaxPrice > 0) {
    activeFilters.push({ key: 'filterMaxPrice', label: `Max $${filterMaxPrice}/hr` });
  }
  if (filterAvailability !== 'all') {
    activeFilters.push({ key: 'filterAvailability', label: filterAvailability });
  }

  const removeFilter = (key: string) => {
    switch (key) {
      case 'filterCategory':
        setFilters({ filterCategory: 'all' });
        break;
      case 'filterCity':
        setFilters({ filterCity: '' });
        break;
      case 'filterMinRating':
        setFilters({ filterMinRating: 0 });
        break;
      case 'filterMinPrice':
        setFilters({ filterMinPrice: 0 });
        break;
      case 'filterMaxPrice':
        setFilters({ filterMaxPrice: 0 });
        break;
      case 'filterAvailability':
        setFilters({ filterAvailability: 'all' });
        break;
    }
  };

  const hasActiveFilters =
    filterCategory !== 'all' ||
    !!filterCity ||
    filterMinRating > 0 ||
    filterMinPrice > 0 ||
    filterMaxPrice > 0 ||
    filterAvailability !== 'all';

  const filterSidebar = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Category</h3>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = filterCategory === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setFilters({ filterCategory: cat.value })}
                className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <Icon className="size-4" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Location/City */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <MapPin className="size-4 text-emerald-600" />
          Location / City
        </h3>
        <Input
          placeholder="Enter city..."
          value={filterCity}
          onChange={(e) => setFilters({ filterCity: e.target.value })}
          className="border-emerald-200 focus-visible:ring-emerald-500"
        />
      </div>

      {/* Minimum Rating */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Star className="size-4 text-emerald-600" />
          Minimum Rating
        </h3>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() =>
                setFilters({
                  filterMinRating: filterMinRating === star ? 0 : star,
                })
              }
              aria-label={`${star} star${star > 1 ? 's' : ''} minimum`}
              className="p-0.5 transition-transform hover:scale-110"
            >
              <Star
                className={`size-6 transition-colors ${
                  star <= filterMinRating
                    ? 'fill-emerald-500 text-emerald-500'
                    : 'fill-transparent text-gray-300'
                }`}
              />
            </button>
          ))}
          {filterMinRating > 0 && (
            <span className="ml-2 text-xs text-muted-foreground">
              {filterMinRating}+
            </span>
          )}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <DollarSign className="size-4 text-emerald-600" />
          Price Range
        </h3>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Min"
            value={filterMinPrice || ''}
            onChange={(e) =>
              setFilters({ filterMinPrice: Math.max(0, Number(e.target.value)) })
            }
            className="w-full border-emerald-200 focus-visible:ring-emerald-500"
          />
          <span className="text-muted-foreground text-sm">—</span>
          <Input
            type="number"
            min={0}
            placeholder="Max"
            value={filterMaxPrice || ''}
            onChange={(e) =>
              setFilters({ filterMaxPrice: Math.max(0, Number(e.target.value)) })
            }
            className="w-full border-emerald-200 focus-visible:ring-emerald-500"
          />
        </div>
      </div>

      {/* Availability */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Availability</h3>
        <div className="flex flex-wrap gap-2">
          {AVAILABILITY_OPTIONS.map((opt) => {
            const isActive = filterAvailability === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => setFilters({ filterAvailability: opt.value })}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort by */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Sort by</h3>
        <Select value={filterSort} onValueChange={(v) => setFilters({ filterSort: v })}>
          <SelectTrigger className="border-emerald-200 focus:ring-emerald-500">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          onClick={handleClearFilters}
          className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50"
        >
          <X className="size-4 mr-2" />
          Clear Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="relative min-h-screen bg-gray-50/50">
      {/* Mobile filter overlay */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        />
      )}

      {/* Mobile filter drawer */}
      <div
        className={`fixed top-0 left-0 z-50 h-full w-80 max-w-[85vw] bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:hidden overflow-y-auto ${
          mobileFiltersOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-foreground">Filters</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <X className="size-5" />
          </Button>
        </div>
        <div className="p-4">{filterSidebar}</div>
      </div>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 border-r bg-white p-6 sticky top-0 h-screen overflow-y-auto">
          <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
            <SlidersHorizontal className="size-5 text-emerald-600" />
            Filters
          </h2>
          {filterSidebar}
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6">
          {/* Top bar */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            {/* Mobile filter toggle */}
            <Button
              variant="outline"
              className="lg:hidden border-emerald-300 text-emerald-700 hover:bg-emerald-50 shrink-0"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="size-4 mr-2" />
              Filters
            </Button>

            {/* Result count */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground sm:ml-auto">
              <Users className="size-4" />
              {loading ? (
                <span>Searching providers...</span>
              ) : (
                <span>
                  {providers.length} provider{providers.length !== 1 ? 's' : ''} found
                  {totalCount > providers.length && (
                    <span className="text-muted-foreground">
                      {' '}
                      (showing {providers.length} of {totalCount})
                    </span>
                  )}
                </span>
              )}
            </div>

            {/* Search input */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search providers..."
                value={searchQuery}
                onChange={(e) => setFilters({ searchQuery: e.target.value })}
                className="pl-9 border-emerald-200 focus-visible:ring-emerald-500"
              />
            </div>
          </div>

          {/* Active filter badges */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-medium text-muted-foreground">Active:</span>
              {activeFilters.map((f) => (
                <Badge
                  key={f.key}
                  variant="secondary"
                  className="gap-1 bg-emerald-50 text-emerald-700 border-emerald-200 pr-1"
                >
                  {f.label}
                  <button
                    onClick={() => removeFilter(f.key)}
                    className="ml-1 rounded-full p-0.5 hover:bg-emerald-200 transition-colors"
                    aria-label={`Remove ${f.label} filter`}
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
              <button
                onClick={handleClearFilters}
                className="text-xs text-emerald-600 hover:text-emerald-800 font-medium underline"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border p-4 space-y-4">
                  <div className="flex items-start justify-between">
                    <Skeleton className="h-6 w-24 rounded-full" />
                    <Skeleton className="size-8 rounded-full" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-12 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex gap-1.5">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                  <div className="flex items-end justify-between pt-3 border-t">
                    <Skeleton className="h-7 w-20" />
                    <div className="flex gap-2">
                      <Skeleton className="h-9 w-20 rounded-md" />
                      <Skeleton className="h-9 w-24 rounded-md" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && providers.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="size-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                <Search className="size-8 text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No providers found
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm mb-6">
                Try adjusting your filters or search terms to find what you&apos;re looking
                for.
              </p>
              {hasActiveFilters && (
                <Button
                  onClick={handleClearFilters}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          )}

          {/* Provider grid */}
          {!loading && providers.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {providers.map((provider) => (
                  <ProviderCard key={provider.id} provider={provider} />
                ))}
              </div>

              {/* Load More */}
              {providers.length < totalCount && (
                <div className="flex justify-center mt-8">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleLoadMore}
                    className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  >
                    Load More
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}