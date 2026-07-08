# StaffGuard - Security Guards & Housekeeping Staff Marketplace

<p align="center">
  <strong>A full-featured marketplace platform to discover, compare, and book verified security guards and housekeeping professionals.</strong>
</p>

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Demo Accounts](#demo-accounts)
- [Environment Variables](#environment-variables)
- [Screenshots](#screenshots)
- [License](#license)

---

## Overview

**StaffGuard** is a modern, responsive marketplace web application designed to connect individuals and businesses with professional security guards and housekeeping staff. The platform provides a seamless experience for both **service seekers** (clients who need security or cleaning services) and **service providers** (professionals offering their expertise).

Users can browse provider profiles, compare ratings and prices, book services with real-time status tracking, communicate through an in-app messaging system, leave reviews, and manage their entire workflow from a unified dashboard.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 |
| **UI Components** | shadcn/ui (Radix UI primitives) |
| **State Management** | Zustand (with `persist` middleware) |
| **Database** | SQLite via Prisma ORM |
| **Authentication** | Custom auth with bcryptjs (email + password) |
| **Date Utilities** | date-fns |
| **Icons** | Lucide React |
| **Package Manager** | Bun |
| **Deployment** | Node.js standalone server |

---

## Features

### For Service Seekers
- **Browse Providers** - Search and filter security guards and housekeeping staff by category, city, rating, price range, and availability
- **Provider Profiles** - View detailed profiles with skills, certifications, experience, services, and reviews
- **Booking System** - Book services with date/time selection, address input, dynamic price calculation, and real-time status tracking (Pending → Confirmed → In Progress → Completed)
- **Reviews & Ratings** - Leave star ratings and written feedback after service completion
- **Favorites / Wishlist** - Save preferred providers for quick access later
- **In-App Messaging** - Real-time chat with providers before, during, or after bookings
- **User Dashboard** - Track spending, active bookings, and notifications at a glance

### For Service Providers
- **Provider Registration** - Multi-step profile setup with business details, skills, certifications, working hours, and service listings
- **Service Management** - Create, edit, and toggle service offerings with flexible pricing (hourly, daily, monthly, per-service)
- **Booking Management** - Accept, decline, start, and complete bookings with status workflow
- **My Services Page** - Full CRUD for service listings
- **Earnings Dashboard** - Track total earnings, active bookings, average rating, and completed jobs
- **Reviews Management** - View and respond to client reviews
- **In-App Messaging** - Communicate directly with clients

### Platform Features
- **Real-Time Notifications** - Bell icon with unread count for booking updates, messages, and reviews
- **Responsive Design** - Fully responsive layout with mobile hamburger menu and adaptive grids
- **Error Boundaries** - Per-page error handling with retry and home navigation
- **Auto-Seeding** - Database automatically populates with demo data on first load
- **Persistent Auth** - Login sessions persist across page refreshes via localStorage

---

## Architecture

StaffGuard uses a **client-side SPA-like routing pattern** within Next.js App Router:

- A single `page.tsx` reads `currentPage` from the Zustand store and renders the corresponding component
- Navigation is handled via `useAppStore().navigate('page-name')` instead of file-based routing
- API routes follow RESTful conventions under `/api/[resource]` and `/api/[resource]/[id]`
- JSON array fields (skills, certifications, languages, subCategories, workingHours) are stored as strings in SQLite and parsed at the application layer
- Authentication uses bcryptjs for password hashing with a custom token-less session (user ID stored in Zustand + localStorage)

### Data Flow

```
User Action → Zustand Store → API Route (Next.js) → Prisma ORM → SQLite
                                                      ↓
UI Update ← Zustand Store ← JSON Response ← API Route ←┘
```

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx                    # Root layout with fonts and Toaster
│   ├── page.tsx                      # Main SPA router (renders pages based on Zustand state)
│   ├── globals.css                   # Tailwind CSS 4 global styles
│   └── api/
│       ├── auth/route.ts             # POST register, PUT login
│       ├── providers/
│       │   ├── route.ts              # GET (filtered list), POST (create profile)
│       │   └── [id]/route.ts         # GET single, PUT update
│       ├── services/
│       │   └── route.ts              # GET (filtered list), POST create
│       ├── bookings/
│       │   ├── route.ts              # GET (filtered list), POST create
│       │   └── [id]/route.ts         # PUT update status, DELETE cancel
│       ├── reviews/route.ts          # GET by provider, POST create
│       ├── messages/route.ts         # GET (conversation list or thread), POST send
│       ├── favorites/route.ts        # GET list, POST toggle
│       ├── notifications/route.ts    # GET list, PUT mark all read
│       └── seed/route.ts             # POST seed demo data
├── components/
│   ├── marketplace/
│   │   ├── Header.tsx                # Sticky header, nav, auth modals, user dropdown
│   │   ├── Footer.tsx                # 4-column footer
│   │   ├── HomePage.tsx              # Hero, search, stats, categories, featured
│   │   ├── BrowsePage.tsx            # Filter sidebar, provider grid, pagination
│   │   ├── ProviderCard.tsx          # Provider preview card with favorite toggle
│   │   ├── ProviderProfilePage.tsx   # Full profile with tabs (services/reviews/details)
│   │   ├── BookingDialog.tsx         # Booking form with calendar, time, price calc
│   │   ├── ReviewDialog.tsx          # Star rating and comment form
│   │   ├── DashboardPage.tsx         # Stats, recent bookings, notifications
│   │   ├── BookingsPage.tsx          # Tab-filtered booking list with status actions
│   │   ├── MessagesPage.tsx          # Split-view chat with conversation list
│   │   ├── FavoritesPage.tsx         # Saved providers list
│   │   ├── BecomeProviderPage.tsx    # Provider registration form
│   │   └── MyServicesPage.tsx        # Service listing CRUD for providers
│   └── ui/                           # shadcn/ui components (40+ components)
├── stores/
│   └── useAppStore.ts                # Zustand store (auth, navigation, filters, chat)
├── hooks/
│   ├── use-mobile.ts                 # Mobile viewport detection hook
│   └── use-toast.ts                  # Toast notification hook
└── lib/
    ├── db.ts                         # Prisma client singleton
    └── utils.ts                      # cn() utility (clsx + tailwind-merge)

prisma/
└── schema.prisma                     # Database schema (8 models)
```

---

## Database Schema

The application uses **8 interconnected models**:

| Model | Description |
|-------|-------------|
| **User** | Accounts with email, password (bcrypt), role (seeker/provider), avatar |
| **ProviderProfile** | Business details, category, skills, rating, availability, verification |
| **Service** | Service listings with title, description, pricing, and duration |
| **Booking** | Booking records with status workflow, dates, amounts, and payment status |
| **Review** | Star ratings (1-5) with comments and optional provider responses |
| **Message** | Direct messages between users with read status tracking |
| **Favorite** | User-bookmarked providers (unique constraint on userId + providerId) |
| **Notification** | In-app notifications with type classification and read status |

### Key Relationships
- User ↔ ProviderProfile (one-to-one)
- ProviderProfile ↔ Service (one-to-many)
- User ↔ Booking (many-to-many via seeker/provider roles)
- ProviderProfile ↔ Review (one-to-many)
- User ↔ Message (many-to-many via sender/receiver)
- User ↔ Favorite (one-to-many)
- User ↔ Notification (one-to-many)

---

## API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth` | Register new user (email, password, name, role) |
| `PUT` | `/api/auth` | Login (email, password) → returns user data |

### Providers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/providers` | List providers with filters (category, city, minRating, minPrice, maxPrice, availability, search, featured, sort, limit, offset) |
| `POST` | `/api/providers` | Create provider profile |
| `GET` | `/api/providers/:id` | Get single provider with user, services, and reviews |
| `PUT` | `/api/providers/:id` | Update provider profile |

### Services
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/services` | List services (filterable by providerId, category) |
| `POST` | `/api/services` | Create a new service listing |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/bookings` | List bookings (filterable by userId, role, status) |
| `POST` | `/api/bookings` | Create a new booking (auto-creates notification) |
| `PUT` | `/api/bookings/:id` | Update booking status (auto-increments completedJobs on completion) |
| `DELETE` | `/api/bookings/:id` | Cancel a booking (soft delete via status change) |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/reviews?providerId=` | Get reviews for a provider |
| `POST` | `/api/reviews` | Create a review (prevents duplicate per booking, auto-recalculates avg rating) |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/messages?userId=&user2Id=` | Get conversation with a specific user (auto-marks as read) |
| `GET` | `/api/messages?userId=` | Get all conversation summaries (grouped by participant) |
| `POST` | `/api/messages` | Send a message (auto-creates notification) |

### Favorites
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/favorites?userId=` | Get user's favorited providers |
| `POST` | `/api/favorites` | Toggle favorite (creates if not exists, deletes if exists) |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/notifications?userId=` | Get user's notifications |
| `PUT` | `/api/notifications` | Mark all notifications as read |

### Seed
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/seed` | Seed database with demo data (13 users, 10 providers, 15 services, 15 reviews, 5 bookings, 6 messages) |

---

## Getting Started

### Prerequisites

- **Bun** (recommended) or Node.js 18+
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/jitenkr2030/GuardsMarketplace.git
cd GuardsMarketplace

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your database URL (see Environment Variables section)

# Generate Prisma client and push schema to database
bun run db:generate
bun run db:push

# Start the development server
bun run dev
```

The app will be available at **http://localhost:3000**. The database will be automatically seeded with demo data on the first page load.

### Production Build

```bash
bun run build
bun run start
```

---

## Demo Accounts

The seed script creates these demo accounts you can use to explore the platform:

#### Seeker Accounts (Clients)

| Email | Password | Name |
|-------|----------|------|
| `rahul@example.com` | `password123` | Rahul Sharma |
| `priya@example.com` | `password123` | Priya Patel |
| `amit@example.com` | `password123` | Amit Kumar |

#### Provider Accounts (Professionals)

| Email | Password | Name | Category |
|-------|----------|------|----------|
| `vikram@security.com` | `password123` | Vikram Singh | Security Guard |
| `suresh@security.com` | `password123` | Suresh Reddy | Security Guard |
| `rajesh@security.com` | `password123` | Rajesh Kumar | Security Guard |
| `mohan@security.com` | `password123` | Mohan Das | Security Guard |
| `arjun@security.com` | `password123` | Arjun Mehta | Security Guard |
| `sunita@clean.com` | `password123` | Sunita Devi | Housekeeping |
| `meena@clean.com` | `password123` | Meena Kumari | Housekeeping |
| `lakshmi@clean.com` | `password123` | Lakshmi Iyer | Housekeeping |
| `geeta@clean.com` | `password123` | Geeta Sharma | Housekeeping |
| `pooja@clean.com` | `password123` | Pooja Nair | Housekeeping |

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
# Database connection (SQLite)
DATABASE_URL="file:./db/custom.db"
```

That's the only required variable. The app uses SQLite for zero-configuration local development.

---

## Screenshots

### Home Page
- Hero section with search bar and call-to-action
- Platform statistics (providers, bookings, reviews, cities)
- Category cards (Security Guard, Housekeeping)
- Featured providers grid with ratings, prices, and availability
- "How It Works" step-by-step guide

### Browse Providers
- Sidebar filters: Category, City, Minimum Rating, Price Range, Availability, Sort Order
- Responsive provider card grid with loading skeletons
- Pagination support

### Provider Profile
- Full profile header with avatar, rating, experience, and verified badge
- Tabbed content: Services, Reviews, Details
- Skills and certifications badges
- Working hours and emergency availability
- Book Now and Message buttons

### Booking System
- Calendar date picker for scheduling
- Start/end time selection
- Address and city input
- Dynamic price calculation (hourly rate x hours)
- Booking confirmation with success state

### Dashboard
- Stats cards (Earnings/Spent, Active Bookings, Rating, Total)
- Recent bookings table
- Notifications feed

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with Next.js, Tailwind CSS, shadcn/ui, Prisma, and Zustand
</p>