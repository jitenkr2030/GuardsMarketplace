'use client';

import { useState } from 'react';
import type { ProviderData } from '@/stores/useAppStore';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAppStore } from '@/stores/useAppStore';
import {
  Star,
  MapPin,
  Clock,
  CheckCircle,
  Heart,
  Shield,
  Sparkles,
  MessageSquare,
  Briefcase,
} from 'lucide-react';

interface ProviderCardProps {
  provider: ProviderData;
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

function getInitials(name: string) {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function parseSkills(skills: string): string[] {
  try {
    const parsed = JSON.parse(skills);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return skills.split(',').map((s) => s.trim()).filter(Boolean);
  }
}

function getAvailabilityStyle(availability: string) {
  switch (availability.toLowerCase()) {
    case 'available':
      return {
        dot: 'bg-emerald-500',
        text: 'Available',
        textColor: 'text-emerald-600',
      };
    case 'busy':
      return {
        dot: 'bg-yellow-500',
        text: 'Busy',
        textColor: 'text-yellow-600',
      };
    case 'offline':
    default:
      return {
        dot: 'bg-gray-400',
        text: 'Offline',
        textColor: 'text-gray-500',
      };
  }
}

export default function ProviderCard({ provider }: ProviderCardProps) {
  const { isAuthenticated, user, navigate, setAuthModalOpen } = useAppStore();
  const [isFavorited, setIsFavorited] = useState(false);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);

  const categoryBadge = getCategoryBadge(provider.category);
  const CategoryIcon = categoryBadge.icon;
  const skills = parseSkills(provider.skills);
  const visibleSkills = skills.slice(0, 4);
  const remainingSkills = skills.length - 4;
  const availabilityInfo = getAvailabilityStyle(provider.availability);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated || !user) return;
    setIsFavoriteLoading(true);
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
      // silently fail
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  const handleViewProfile = () => {
    navigate('provider-profile', { providerId: provider.id });
  };

  const handleMessage = () => {
    if (!isAuthenticated) {
      setAuthModalOpen('login');
      return;
    }
    navigate('messages', { userId: provider.userId });
  };

  return (
    <Card className="p-4 transition-shadow duration-300 hover:shadow-lg">
      <CardContent className="p-0 space-y-4">
        {/* Top section: category badge + favorite */}
        <div className="flex items-start justify-between">
          <Badge
            variant="secondary"
            className="gap-1 bg-emerald-50 text-emerald-700 border-emerald-200"
          >
            <CategoryIcon className="size-3" />
            {categoryBadge.label}
          </Badge>
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={handleToggleFavorite}
              disabled={isFavoriteLoading}
              aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart
                className={`size-4 ${
                  isFavorited
                    ? 'fill-red-500 text-red-500'
                    : 'text-muted-foreground'
                }`}
              />
            </Button>
          )}
        </div>

        {/* Provider info */}
        <div className="flex items-center gap-3">
          <Avatar className="size-12">
            <AvatarFallback className="bg-emerald-600 text-white font-semibold text-sm">
              {getInitials(provider.businessName || provider.user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sm leading-tight truncate">
              {provider.businessName || provider.user.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {provider.businessName ? provider.user.name : provider.category}
            </p>
            <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{provider.location}</span>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
            <span className="font-medium text-foreground">
              {provider.rating.toFixed(1)}
            </span>
            <span>({provider.reviewCount} reviews)</span>
          </div>
          <div className="flex items-center gap-1">
            <Briefcase className="size-3.5" />
            <span>{provider.experience} years</span>
          </div>
          {provider.responseTime && (
            <div className="flex items-center gap-1">
              <Clock className="size-3.5" />
              <span>{provider.responseTime}</span>
            </div>
          )}
        </div>

        {/* Skills */}
        {visibleSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="text-xs font-normal"
              >
                {skill}
              </Badge>
            ))}
            {remainingSkills > 0 && (
              <Badge variant="outline" className="text-xs font-normal">
                +{remainingSkills} more
              </Badge>
            )}
          </div>
        )}

        {/* Verified badge */}
        {provider.isVerified && (
          <Badge className="gap-1 bg-emerald-600 text-white border-emerald-600 w-fit">
            <CheckCircle className="size-3" />
            Verified
          </Badge>
        )}

        {/* Availability indicator */}
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-block size-2 rounded-full ${availabilityInfo.dot}`}
          />
          <span className={`text-xs font-medium ${availabilityInfo.textColor}`}>
            {availabilityInfo.text}
          </span>
        </div>

        {/* Price and actions */}
        <div className="flex items-end justify-between pt-1 border-t">
          <div>
            <p className="text-xl font-bold text-emerald-600">
              ${provider.hourlyRate}
              <span className="text-sm font-normal text-muted-foreground">
                /hr
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              onClick={handleMessage}
            >
              <MessageSquare className="size-4" />
              <span className="hidden sm:inline">Message</span>
            </Button>
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={handleViewProfile}
            >
              View Profile
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}