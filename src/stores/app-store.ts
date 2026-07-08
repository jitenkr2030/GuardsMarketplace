import { create } from 'zustand';

export type Page = 'home' | 'browse' | 'profile' | 'dashboard' | 'bookings' | 'messages' | 'favorites' | 'become-provider';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'seeker' | 'provider';
  avatar?: string;
}

export interface ProviderProfile {
  id: string;
  userId: string;
  businessName?: string;
  category: string;
  subCategories: string;
  bio?: string;
  experience: number;
  hourlyRate: number;
  location: string;
  address?: string;
  city: string;
  state?: string;
  skills: string;
  certifications?: string;
  languages: string;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  isVerified: boolean;
  isFeatured: boolean;
  responseTime?: string;
  availability: string;
  emergencyAvailable: boolean;
  user: { id: string; name: string; email: string; phone?: string; avatar?: string };
  services?: Service[];
  reviews?: Review[];
}

export interface Service {
  id: string;
  providerId: string;
  title: string;
  description: string;
  category: string;
  subCategory?: string;
  basePrice: number;
  priceUnit: string;
  duration?: string;
  isActive: boolean;
  provider?: { user: { name: string; avatar?: string } };
}

export interface Booking {
  id: string;
  serviceId: string;
  seekerId: string;
  providerId: string;
  status: string;
  startDate: string;
  endDate?: string;
  address: string;
  city: string;
  notes?: string;
  totalAmount: number;
  paymentStatus: string;
  rating?: number;
  review?: string;
  service: Service & { provider: { user: { name: string; avatar?: string } } };
  seeker: { id: string; name: string; email: string; phone?: string; avatar?: string };
  provider: { id: string; name: string; email: string; phone?: string; avatar?: string };
}

export interface Review {
  id: string;
  providerId: string;
  reviewerId: string;
  bookingId?: string;
  rating: number;
  comment?: string;
  response?: string;
  createdAt: string;
  reviewer: { id: string; name: string; avatar?: string };
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  bookingId?: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender: { id: string; name: string; avatar?: string };
  receiver: { id: string; name: string; avatar?: string };
}

export interface Conversation {
  otherUser: { id: string; name: string; avatar?: string } | null;
  lastMessage: Message | null;
  unreadCount: number;
}

interface FilterState {
  category: string;
  city: string;
  search: string;
  minRating: string;
  minPrice: string;
  maxPrice: string;
  availability: string;
  sort: string;
}

interface AppState {
  // Navigation
  currentPage: Page;
  previousPage: Page | null;
  navigate: (page: Page) => void;
  goBack: () => void;

  // Auth
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthOpen: boolean;
  authMode: 'login' | 'register';
  openAuth: (mode: 'login' | 'register') => void;
  closeAuth: () => void;

  // Providers
  selectedProvider: ProviderProfile | null;
  setSelectedProvider: (p: ProviderProfile | null) => void;
  providers: ProviderProfile[];
  setProviders: (p: ProviderProfile[]) => void;
  providerTotal: number;
  setProviderTotal: (n: number) => void;

  // Filters
  filters: FilterState;
  setFilter: (key: keyof FilterState, value: string) => void;
  resetFilters: () => void;

  // Bookings
  bookings: Booking[];
  setBookings: (b: Booking[]) => void;

  // Messages
  conversations: Conversation[];
  setConversations: (c: Conversation[]) => void;
  activeConversation: { userId: string; name: string; avatar?: string } | null;
  setActiveConversation: (c: { userId: string; name: string; avatar?: string } | null) => void;
  messages: Message[];
  setMessages: (m: Message[]) => void;

  // Favorites
  favoriteIds: Set<string>;
  setFavoriteIds: (ids: Set<string>) => void;
  toggleFavorite: (id: string) => void;

  // Notifications
  unreadNotifications: number;
  setUnreadNotifications: (n: number) => void;

  // UI
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

const defaultFilters: FilterState = {
  category: 'all',
  city: '',
  search: '',
  minRating: '',
  minPrice: '',
  maxPrice: '',
  availability: 'all',
  sort: 'rating',
};

export const useAppStore = create<AppState>((set, get) => ({
  // Navigation
  currentPage: 'home',
  previousPage: null,
  navigate: (page) => set((s) => ({ currentPage: page, previousPage: s.currentPage })),
  goBack: () => set((s) => ({ currentPage: s.previousPage || 'home', previousPage: null })),

  // Auth
  user: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('marketplace_user') || 'null') : null,
  setUser: (user) => {
    if (typeof window !== 'undefined') {
      if (user) localStorage.setItem('marketplace_user', JSON.stringify(user));
      else localStorage.removeItem('marketplace_user');
    }
    set({ user });
  },
  isAuthOpen: false,
  authMode: 'login',
  openAuth: (mode) => set({ isAuthOpen: true, authMode: mode }),
  closeAuth: () => set({ isAuthOpen: false }),

  // Providers
  selectedProvider: null,
  setSelectedProvider: (p) => set({ selectedProvider: p }),
  providers: [],
  setProviders: (p) => set({ providers: p }),
  providerTotal: 0,
  setProviderTotal: (n) => set({ providerTotal: n }),

  // Filters
  filters: defaultFilters,
  setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value } })),
  resetFilters: () => set({ filters: defaultFilters }),

  // Bookings
  bookings: [],
  setBookings: (b) => set({ bookings: b }),

  // Messages
  conversations: [],
  setConversations: (c) => set({ conversations: c }),
  activeConversation: null,
  setActiveConversation: (c) => set({ activeConversation: c }),
  messages: [],
  setMessages: (m) => set({ messages: m }),

  // Favorites
  favoriteIds: new Set<string>(),
  setFavoriteIds: (ids) => set({ favoriteIds: ids }),
  toggleFavorite: (id) => set((s) => {
    const newIds = new Set(s.favoriteIds);
    if (newIds.has(id)) newIds.delete(id);
    else newIds.add(id);
    return { favoriteIds: newIds };
  }),

  // Notifications
  unreadNotifications: 0,
  setUnreadNotifications: (n) => set({ unreadNotifications: n }),

  // UI
  isMobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
}));