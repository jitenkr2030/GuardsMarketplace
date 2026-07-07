import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  avatar?: string;
}

export interface ProviderData {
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
  user: { id: string; name: string; email: string; avatar: string | null; phone?: string };
  services?: ServiceData[];
  reviews?: ReviewData[];
}

export interface ServiceData {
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
}

export interface ReviewData {
  id: string;
  providerId: string;
  reviewerId: string;
  bookingId?: string;
  rating: number;
  comment?: string;
  response?: string;
  createdAt: string;
  reviewer: { id: string; name: string; avatar: string | null };
}

export interface BookingData {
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
  createdAt: string;
  service?: ServiceData & { provider?: { user: { name: string; avatar: string | null } } };
  seeker?: { id: string; name: string; email: string; phone: string; avatar: string | null };
  provider?: { id: string; name: string; email: string; phone: string; avatar: string | null };
}

export interface MessageData {
  id: string;
  senderId: string;
  receiverId: string;
  bookingId?: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender: { id: string; name: string; avatar: string | null };
  receiver: { id: string; name: string; avatar: string | null };
}

export type Page =
  | 'home'
  | 'browse'
  | 'provider-profile'
  | 'dashboard'
  | 'bookings'
  | 'messages'
  | 'favorites'
  | 'become-provider'
  | 'my-services';

interface AppState {
  // Navigation
  currentPage: Page;
  selectedProviderId: string | null;
  selectedBookingId: string | null;
  chatWithUserId: string | null;
  navigate: (page: Page, data?: Record<string, string>) => void;

  // Auth
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;

  // Filters
  searchQuery: string;
  filterCategory: string;
  filterCity: string;
  filterMinRating: number;
  filterMinPrice: number;
  filterMaxPrice: number;
  filterAvailability: string;
  filterSort: string;
  setFilters: (filters: Partial<AppState>) => void;
  resetFilters: () => void;

  // Chat
  messages: MessageData[];
  setMessages: (msgs: MessageData[]) => void;
  addMessage: (msg: MessageData) => void;
  conversations: ConversationData[];
  setConversations: (convos: ConversationData[]) => void;

  // UI
  authModalOpen: string | null; // 'login' | 'register' | 'booking' | 'review' | null
  setAuthModalOpen: (modal: string | null) => void;
  notificationCount: number;
  setNotificationCount: (count: number) => void;
}

export interface ConversationData {
  otherUser: { id: string; name: string; avatar: string | null };
  lastMessage: MessageData | null;
  unreadCount: number;
}

const defaultFilters = {
  searchQuery: '',
  filterCategory: 'all',
  filterCity: '',
  filterMinRating: 0,
  filterMinPrice: 0,
  filterMaxPrice: 0,
  filterAvailability: 'all',
  filterSort: 'rating',
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Navigation
      currentPage: 'home',
      selectedProviderId: null,
      selectedBookingId: null,
      chatWithUserId: null,
      navigate: (page, data) =>
        set({
          currentPage: page,
          selectedProviderId: data?.providerId || null,
          selectedBookingId: data?.bookingId || null,
          chatWithUserId: data?.userId || null,
        }),

      // Auth
      user: null,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      isAuthenticated: false,

      // Filters
      ...defaultFilters,
      setFilters: (filters) => set(filters),
      resetFilters: () => set(defaultFilters),

      // Chat
      messages: [],
      setMessages: (msgs) => set({ messages: msgs }),
      addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
      conversations: [],
      setConversations: (convos) => set({ conversations: convos }),

      // UI
      authModalOpen: null,
      setAuthModalOpen: (modal) => set({ authModalOpen: modal }),
      notificationCount: 0,
      setNotificationCount: (count) => set({ notificationCount: count }),
    }),
    {
      name: 'staff-marketplace-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);