'use client';

import { useEffect, useState } from 'react';
import { useAppStore, ProviderData } from '@/stores/useAppStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Heart, MapPin, Star, Clock, Shield, Sparkles, Trash2, Briefcase } from 'lucide-react';

interface FavoriteItem {
  id: string;
  providerId: string;
  createdAt: string;
  provider: ProviderData;
}

export default function FavoritesPage() {
  const { user, setAuthModalOpen, navigate } = useAppStore();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const fetchFavorites = async () => {
      try {
        const res = await fetch(`/api/favorites?userId=${user.id}`);
        const data = await res.json();
        setFavorites(data.error ? [] : data);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetchFavorites();
  }, [user]);

  const removeFavorite = async (providerId: string) => {
    if (!user) return;
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, providerId }),
      });
      setFavorites((prev) => prev.filter((f) => f.providerId !== providerId));
    } catch { /* ignore */ }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center">
        <Heart className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Please sign in to view favorites</h2>
        <p className="text-muted-foreground mb-4">Save providers you like and come back to them later.</p>
        <Button onClick={() => setAuthModalOpen('login')} className="bg-emerald-600 hover:bg-emerald-700">Sign In</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Heart className="h-7 w-7 text-rose-500" /> My Favorites
        </h1>
        <p className="text-muted-foreground mt-1">
          {favorites.length} {favorites.length === 1 ? 'provider' : 'providers'} saved
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="h-16 w-16 mx-auto text-muted-foreground/20 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No favorites yet</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Browse providers and click the heart icon to save your favorites for quick access later.
          </p>
          <Button onClick={() => navigate('browse')} className="bg-emerald-600 hover:bg-emerald-700">
            Browse Providers
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {favorites.map((fav) => {
            const p = fav.provider;
            const skills: string[] = (() => { try { return JSON.parse(p.skills); } catch { return p.skills.split(','); } })();
            return (
              <Card key={fav.id} className="group hover:shadow-lg transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12 ring-2 ring-emerald-100">
                        <AvatarFallback className="bg-emerald-100 text-emerald-700 font-semibold">
                          {p.user?.name?.charAt(0)?.toUpperCase() || 'P'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{p.businessName || p.user?.name}</h3>
                        <p className="text-sm text-muted-foreground truncate">{p.user?.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant="outline" className="gap-1 shrink-0">
                        {p.category === 'security_guard' ? <Shield className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                        {p.category === 'security_guard' ? 'Security' : 'Housekeeping'}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{p.city}</span>
                    <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />{p.rating} ({p.reviewCount})</span>
                    <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{p.experience}yr</span>
                  </div>

                  {p.responseTime && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                      <Clock className="h-3 w-3" /> Responds in {p.responseTime}
                    </span>
                  )}

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {skills.slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-[11px] font-normal">{skill}</Badge>
                    ))}
                    {skills.length > 3 && (
                      <Badge variant="secondary" className="text-[11px] font-normal">+{skills.length - 3} more</Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-emerald-700">${p.hourlyRate}/hr</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost" size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-rose-500"
                        onClick={() => removeFavorite(p.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => navigate('provider-profile', { providerId: p.id })}
                      >
                        View Profile
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}