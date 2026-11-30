import React, { useState } from 'react';
import {
  Archive,
  CalendarCheck2,
  Camera,
  CheckSquare,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { PWAInstallButton } from '../PWAInstallButton';
import type { AppRoute } from '../../types/studio';

interface StudioLayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

interface NavItem {
  route: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'products', label: 'Product Manager', icon: FolderKanban },
  { route: 'listing-studio', label: 'Listing Studio', icon: FileText },
  { route: 'social-studio', label: 'Social Studio', icon: Megaphone },
  { route: 'image-planner', label: 'Image Planner', icon: Camera },
  { route: 'launch-planner', label: 'Launch Planner', icon: CalendarCheck2 },
  { route: 'quality-checker', label: 'Quality Checker', icon: CheckSquare },
  { route: 'content-library', label: 'Content Library', icon: Archive },
  { route: 'settings', label: 'Account & Settings', icon: Settings },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  landing: 'Home',
  login: 'Sign In',
  dashboard: 'Dashboard',
  products: 'Product Manager',
  'listing-studio': 'Listing Studio',
  'social-studio': 'Social Studio',
  'image-planner': 'Image Planner',
  'launch-planner': 'Launch Planner',
  'quality-checker': 'Quality Checker',
  'content-library': 'Content Library',
  settings: 'Account & Settings',
};

export const StudioLayout: React.FC<StudioLayoutProps> = ({
  currentRoute,
  onNavigate,
  children,
}) => {
  const { user, profile, activeProduct, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80">
      <div>
        <div className="px-5 py-5 border-b border-slate-100">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/icon.svg"
              alt="Listing Launch Studio AI"
              className="h-8 w-8 rounded-lg shrink-0"
            />
            <span className="font-display text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Listing Launch Studio
            </span>
          </button>
        </div>

        <nav className="p-3 space-y-1" aria-label="Studio Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="px-1">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {profile?.displayName || user?.displayName || 'Creator'}
          </p>
          <p className="text-xs text-slate-500 truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="w-full flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5 text-slate-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F172A] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10 shadow-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-3 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#FAF9F6]/90 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-8 py-3.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="text-slate-400 hidden sm:inline">Workspace</span>
                <span className="text-slate-300 hidden sm:inline">/</span>
                <h1 className="font-display font-bold text-slate-900 truncate">
                  {ROUTE_TITLES[currentRoute]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {activeProduct && (
                <button
                  type="button"
                  onClick={() => handleNav('products')}
                  className="hidden md:inline-flex items-center gap-2 text-xs text-slate-600 hover:text-slate-900 transition-colors max-w-[260px]"
                  title={activeProduct.name}
                >
                  <span className="text-slate-400">Product:</span>
                  <span className="font-medium text-slate-800 truncate">{activeProduct.name}</span>
                </button>
              )}
              <PWAInstallButton variant="header" />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};
