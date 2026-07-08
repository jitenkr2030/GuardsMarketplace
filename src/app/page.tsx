'use client';

import { Component, useEffect } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import Header from '@/components/marketplace/Header';
import Footer from '@/components/marketplace/Footer';
import HomePage from '@/components/marketplace/HomePage';
import BrowsePage from '@/components/marketplace/BrowsePage';
import ProviderProfilePage from '@/components/marketplace/ProviderProfilePage';
import DashboardPage from '@/components/marketplace/DashboardPage';
import BookingsPage from '@/components/marketplace/BookingsPage';
import MessagesPage from '@/components/marketplace/MessagesPage';
import FavoritesPage from '@/components/marketplace/FavoritesPage';
import BecomeProviderPage from '@/components/marketplace/BecomeProviderPage';
import MyServicesPage from '@/components/marketplace/MyServicesPage';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  currentPage: string;
}
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class PageErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.currentPage !== this.props.currentPage && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <AlertCircle className="h-16 w-16 mx-auto text-red-400 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-6">{this.state.error?.message || 'An unexpected error occurred.'}</p>
          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" onClick={() => this.setState({ hasError: false, error: null })} className="gap-2">
              <RefreshCw className="h-4 w-4" /> Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} className="bg-emerald-600 hover:bg-emerald-700 gap-2">
              <Home className="h-4 w-4" /> Go Home
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Page() {
  const { currentPage } = useAppStore();

  // Seed database on first load
  useEffect(() => {
    fetch('/api/seed', { method: 'POST' }).catch(() => {});
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'browse':
        return <BrowsePage />;
      case 'provider-profile':
        return <ProviderProfilePage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'bookings':
        return <BookingsPage />;
      case 'messages':
        return <MessagesPage />;
      case 'favorites':
        return <FavoritesPage />;
      case 'become-provider':
        return <BecomeProviderPage />;
      case 'my-services':
        return <MyServicesPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <PageErrorBoundary key={currentPage} currentPage={currentPage}>
          {renderPage()}
        </PageErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}