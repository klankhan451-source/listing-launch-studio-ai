import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StudioLayout } from './components/layout/StudioLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProductManagerPage } from './pages/ProductManagerPage';
import { ListingStudioPage } from './pages/ListingStudioPage';
import { SocialStudioPage } from './pages/SocialStudioPage';
import { ImagePlannerPage } from './pages/ImagePlannerPage';
import { LaunchPlannerPage } from './pages/LaunchPlannerPage';
import { QualityCheckerPage } from './pages/QualityCheckerPage';
import { ContentLibraryPage } from './pages/ContentLibraryPage';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import type { AppRoute } from './types/studio';

const AppRouter: React.FC = () => {
  const { user, loading } = useAuth();
  const [route, setRoute] = useState<AppRoute>('landing');

  useEffect(() => {
    if (!loading) {
      if (user && (route === 'login' || route === 'landing')) {
        // Keep user on landing if they explicitly navigated there, otherwise auto-enter workspace after login
        if (route === 'login') {
          setRoute('dashboard');
        }
      } else if (!user && route !== 'landing' && route !== 'login') {
        setRoute('login');
      }
    }
  }, [user, loading, route]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <img src="/icon.svg" alt="" className="h-10 w-10 rounded-lg mx-auto" />
          <p className="font-display text-sm font-semibold text-slate-700">
            Loading Listing Launch Studio AI...
          </p>
        </div>
      </div>
    );
  }

  if (route === 'landing') {
    return <LandingPage isAuthenticated={!!user} onNavigate={setRoute} />;
  }

  if (!user || route === 'login') {
    return <LoginPage onNavigate={setRoute} />;
  }

  const renderWorkspacePage = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardPage onNavigate={setRoute} />;
      case 'products':
        return <ProductManagerPage onNavigate={setRoute} />;
      case 'listing-studio':
        return <ListingStudioPage onNavigate={setRoute} />;
      case 'social-studio':
        return <SocialStudioPage onNavigate={setRoute} />;
      case 'image-planner':
        return <ImagePlannerPage onNavigate={setRoute} />;
      case 'launch-planner':
        return <LaunchPlannerPage onNavigate={setRoute} />;
      case 'quality-checker':
        return <QualityCheckerPage />;
      case 'content-library':
        return <ContentLibraryPage />;
      case 'settings':
        return <AccountSettingsPage />;
      default:
        return <DashboardPage onNavigate={setRoute} />;
    }
  };

  return (
    <StudioLayout currentRoute={route} onNavigate={setRoute}>
      {renderWorkspacePage()}
    </StudioLayout>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRouter />
        <OfflineIndicator />
      </AuthProvider>
    </ErrorBoundary>
  );
}
