import React, { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { ViewId } from '../types/structuralab';

interface ShellLayoutProps {
  activeView: ViewId;
  onNavigate: (view: ViewId, refId?: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  sidebarFooterText: string;
  unreadCount: number;
  toast: { message: string; tone: 'success' | 'warning' | 'info' } | null;
  onDismissToast: () => void;
  children: React.ReactNode;
}

const VIEW_HEADERS: Record<ViewId, string> = {
  dashboard: 'Tableau de bord — Espace Transversal',
  profile: 'Profil et Préférences Scientifiques',
  notifications: 'Centre de Notifications',
  history: 'Historique des Expériences & Simulations',
  io: 'Gestion des Imports et Exports Scientifiques',
  validation: 'Centre de Validation Scientifique (V&V)',
  docs: 'Centre de Documentation Technique & Mathématique',
};

const SIDEBAR_ITEMS: { id: ViewId; label: string }[] = [
  { id: 'profile', label: 'Profil & Préférences' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'history', label: 'Historique expériences' },
  { id: 'io', label: 'Imports & Exports' },
  { id: 'validation', label: 'Validation scientifique' },
  { id: 'docs', label: 'Documentation' },
];

const RIBBON_TABS: { id: ViewId; label: string }[] = [
  { id: 'profile', label: 'Profil' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'history', label: 'Historique' },
  { id: 'io', label: 'Imports/Exports' },
  { id: 'validation', label: 'Validation' },
  { id: 'docs', label: 'Documentation' },
];

export const ShellLayout: React.FC<ShellLayoutProps> = ({
  activeView,
  onNavigate,
  isDark,
  onToggleTheme,
  sidebarFooterText,
  unreadCount,
  toast,
  onDismissToast,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectView = (view: ViewId) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden cursor-default"
        />
      )}

      {/* Left Sidebar (exact Stitch architecture) */}
      <aside
        id="app-sidebar"
        className={`${
          mobileMenuOpen ? 'flex fixed inset-y-0 top-12 left-0 z-50 w-64 shadow-2xl' : 'hidden'
        } lg:flex lg:w-64 lg:shrink-0 lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] flex-col justify-between bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant transition-colors`}
      >
        <div className="flex flex-col gap-3 p-4 overflow-y-auto">
          {/* Brand Block */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => handleSelectView('dashboard')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
            >
              <div className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                <Compass className="w-4.5 h-4.5" strokeWidth={2.2} aria-hidden="true" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-[16px] font-bold leading-tight tracking-tight whitespace-nowrap">
                  StructuraLab
                </span>
                <span className="font-mono text-[11px] leading-tight text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  Espace Transversal
                </span>
              </div>
            </button>
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Transversal" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleSelectView('dashboard')}
              aria-current={activeView === 'dashboard' ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded text-[13px] transition-colors whitespace-nowrap text-left cursor-pointer ${
                activeView === 'dashboard'
                  ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-medium'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tableau de bord</span>
            </button>

            <div className="my-1 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50" />

            {SIDEBAR_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded text-[12.5px] transition-colors whitespace-nowrap text-left cursor-pointer ${
                    isActive
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-normal'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-light-primary dark:text-dark-primary">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Contextual Sidebar Footer Strip */}
        <div className="p-4 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-mono text-[12px] leading-4 text-light-on-surface dark:text-dark-on-surface tabular-nums truncate">
          {sidebarFooterText}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 shrink-0 px-4 sm:px-6 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-4 sticky top-12 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Basculer le menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0 cursor-pointer"
            >
              <Menu className="w-4.5 h-4.5" aria-hidden="true" />
            </button>
            <span className="font-title text-[14px] font-semibold truncate">
              {VIEW_HEADERS[activeView]}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center px-2 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
              Données d&apos;exemple illustratives
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-dark-primary" aria-hidden="true" />
                  <span>Clair</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                  <span>Sombre</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Secondary Horizontal Quick-Switch Ribbon (exact Stitch pattern) */}
        <div
          role="tablist"
          aria-label="Raccourcis transversaux"
          className="px-4 sm:px-6 py-2 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2 overflow-x-auto"
        >
          {RIBBON_TABS.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleSelectView(tab.id)}
                className={`px-3 py-1 rounded font-label text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Transient Toast Notification */}
        {toast && (
          <div className="px-4 sm:px-6 pt-4">
            <div
              role="status"
              aria-live="polite"
              className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-md border text-[13px] ${
                toast.tone === 'success'
                  ? 'bg-light-success-container/70 dark:bg-dark-success-container/40 border-light-success/40 dark:border-dark-success/40 text-light-on-success-container dark:text-dark-success'
                  : toast.tone === 'warning'
                  ? 'bg-amber-500/10 border-light-tertiary/40 dark:border-dark-tertiary/40 text-light-tertiary dark:text-dark-tertiary'
                  : 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {toast.tone === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                {toast.tone === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0" />}
                {toast.tone === 'info' && <Info className="w-4 h-4 shrink-0" />}
                <span className="truncate">{toast.message}</span>
              </div>
              <button
                type="button"
                aria-label="Fermer la notification"
                onClick={onDismissToast}
                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-6 min-w-0 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
