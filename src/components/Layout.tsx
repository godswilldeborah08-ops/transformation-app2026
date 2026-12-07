import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  Check,
  Home,
  MessageSquare,
  Monitor,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sprout,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrimaryNav } from '../types/transformation';
import { BrandLogo, ActionButton } from './ui/Primitives';
import { OfflineIndicator } from './PWAStatusUI';

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    state,
    setState,
    primaryNav,
    navigateTo,
    toastMessage,
    notify,
    appearanceMode,
    setAppearanceMode,
  } = useApp();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifCategory, setNotifCategory] = useState<string>('All');

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const navItems: { id: PrimaryNav; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'planner', label: 'Planner', icon: CalendarCheck },
    { id: 'growth', label: 'Growth', icon: Sprout },
    { id: 'library', label: 'Library', icon: BookOpen },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const cycleAppearance = () => {
    const order = ['light', 'dark', 'system'] as const;
    const next = order[(order.indexOf(appearanceMode) + 1) % order.length];
    setAppearanceMode(next);
  };

  const AppearanceIcon =
    appearanceMode === 'dark' ? Moon : appearanceMode === 'light' ? Sun : Monitor;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { title: string; subtitle: string; primary: PrimaryNav; sub?: string }[] = [];

    state.tasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q)) {
        results.push({ title: t.title, subtitle: `Task · ${t.category}`, primary: 'planner', sub: 'tasks' });
      }
    });
    state.notes.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) {
        results.push({ title: n.title, subtitle: `Note · ${n.notebook}`, primary: 'planner', sub: 'notepad' });
      }
    });
    state.events.forEach((e) => {
      if (e.title.toLowerCase().includes(q)) {
        results.push({ title: e.title, subtitle: `Event · ${e.date} ${e.startTime}`, primary: 'planner', sub: 'calendar' });
      }
    });
    state.assignments.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.courseCode.toLowerCase().includes(q)) {
        results.push({ title: a.title, subtitle: `Assignment · ${a.courseCode}`, primary: 'planner', sub: 'student' });
      }
    });
    state.episodes.forEach((ep) => {
      if (ep.title.toLowerCase().includes(q) || ep.description.toLowerCase().includes(q)) {
        results.push({ title: ep.title, subtitle: `Daily Transformation Ep. ${ep.episodeNumber}`, primary: 'library', sub: 'podcast' });
      }
    });
    state.ebooks.forEach((eb) => {
      if (eb.title.toLowerCase().includes(q) || eb.author.toLowerCase().includes(q)) {
        results.push({ title: eb.title, subtitle: `Ebook · ${eb.category}`, primary: 'library', sub: 'ebooks' });
      }
    });
    state.legacyResources.forEach((lr) => {
      if (lr.title.toLowerCase().includes(q) || lr.summary.toLowerCase().includes(q)) {
        results.push({ title: lr.title, subtitle: `The Legacy Centre · ${lr.type}`, primary: 'profile', sub: 'legacy' });
      }
    });
    if ('website protection focus shield block'.includes(q)) {
      results.push({
        title: 'Website Protection',
        subtitle: `Personal Development · ${state.websiteProtection.status}`,
        primary: 'growth',
        sub: 'website_protection',
      });
    }
    state.websiteProtection.websites.forEach((w) => {
      if (w.domain.toLowerCase().includes(q) || (w.label || '').toLowerCase().includes(q)) {
        results.push({
          title: w.domain,
          subtitle: `Website Protection · ${w.category}`,
          primary: 'growth',
          sub: 'website_protection',
        });
      }
    });
    if ('neco network youtube channel media videos'.includes(q)) {
      results.push({
        title: 'NECO Network Media Library',
        subtitle: 'Knowledge & Media · YouTube Channel & Videos',
        primary: 'library',
        sub: 'neco_network',
      });
    }
    state.necoLibraryResources.forEach((res) => {
      if (
        res.title.toLowerCase().includes(q) ||
        res.category.toLowerCase().includes(q) ||
        res.externalUrl.toLowerCase().includes(q)
      ) {
        results.push({
          title: res.title,
          subtitle: `NECO Network · ${res.sourcePlatform}`,
          primary: 'library',
          sub: 'neco_network',
        });
      }
    });

    return results.slice(0, 12);
  }, [searchQuery, state]);

  const filteredNotifications = state.notifications.filter(
    (n) => notifCategory === 'All' || n.category === notifCategory
  );

  const markAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    notify('All notifications marked as read');
  };

  const toggleRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: !n.read } : n
      ),
    }));
  };

  return (
    <div className="min-h-screen bg-[#FFFBEA] dark:bg-[#111A14] text-[#263229] dark:text-[#F5F7F2] flex flex-col lg:flex-row transition-colors duration-200">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white dark:bg-[#19251C] border-r border-[#263229]/10 dark:border-[#354439] z-30 transition-colors">
        <div className="px-5 py-5 border-b border-[#263229]/10 dark:border-[#354439] flex items-center gap-3">
          <BrandLogo size={38} />
          <div className="min-w-0">
            <span className="font-display font-semibold text-base tracking-tight text-[#174B24] dark:text-[#F5F7F2] block truncate">
              Transformation
            </span>
            <span className="text-[11px] text-[#263229]/60 dark:text-[#89988B] block truncate">
              Intentional Living
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = primaryNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#F5F7F2]'
                    : 'text-[#263229]/75 dark:text-[#B5C1B5] hover:bg-[#FFFBEA] dark:hover:bg-[#223027] hover:text-[#174B24] dark:hover:text-[#F5F7F2]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? 'text-[#398B18] dark:text-[#A5D977]'
                      : 'text-[#263229]/60 dark:text-[#89988B]'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#263229]/10 dark:border-[#354439] space-y-1">
            <button
              type="button"
              onClick={() => navigateTo('tguide')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                primaryNav === 'tguide'
                  ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                  : 'bg-[#EEF5E7]/70 dark:bg-[#223027] text-[#174B24] dark:text-[#A5D977] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30]'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>T-Guide AI</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('admin')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                primaryNav === 'admin'
                  ? 'bg-[#174B24] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                  : 'text-[#263229]/70 dark:text-[#B5C1B5] hover:bg-[#FFFBEA] dark:hover:bg-[#223027] hover:text-[#174B24] dark:hover:text-[#F5F7F2]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin Console</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-[#263229]/10 dark:border-[#354439] bg-[#FFFBEA]/50 dark:bg-[#111A14]/50">
          <button
            type="button"
            onClick={() => navigateTo('profile', 'account')}
            className="w-full flex items-center gap-3 text-left rounded-xl p-1.5 hover:bg-white dark:hover:bg-[#223027] transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#174B24] dark:bg-[#70B92C] text-white dark:text-[#111A14] text-xs font-semibold flex items-center justify-center shrink-0">
              {state.user.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-[#174B24] dark:text-[#F5F7F2] truncate">
                {state.user.fullName}
              </div>
              <div className="text-xs text-[#263229]/60 dark:text-[#89988B] truncate">
                {state.user.email}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 min-w-0 w-full lg:pl-64 flex flex-col min-h-screen">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 w-full min-h-14 t-top-toolbar bg-[#FFFBEA]/95 dark:bg-[#111A14]/95 backdrop-blur-md border-b border-[#263229]/10 dark:border-[#354439] flex items-center justify-between gap-2 sm:gap-4 transition-colors">
          <div className="flex items-center gap-2 sm:gap-2.5 lg:hidden min-w-0 flex-1">
            <BrandLogo size={32} />
            <span className="font-display font-semibold text-sm sm:text-base text-[#174B24] dark:text-[#F5F7F2] truncate">
              Transformation
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-[#263229]/65 dark:text-[#89988B] min-w-0 flex-1">
            <span className="font-medium text-[#174B24] dark:text-[#F5F7F2] capitalize whitespace-nowrap shrink-0">
              {primaryNav === 'tguide' ? 'T-Guide AI' : primaryNav}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">A unified environment for intentional living</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Transformation"
              className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl border border-[#263229]/10 dark:border-[#354439] bg-white dark:bg-[#223027] text-xs font-medium text-[#263229]/75 dark:text-[#B5C1B5] hover:border-[#398B18]/40 dark:hover:border-[#70B92C]/60 hover:text-[#174B24] dark:hover:text-[#F5F7F2] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">Search</span>
            </button>

            <button
              type="button"
              onClick={cycleAppearance}
              aria-label={`Switch appearance mode (currently ${appearanceMode})`}
              title={`Theme: ${appearanceMode === 'system' ? 'System Default' : appearanceMode === 'dark' ? 'Dark Mode' : 'Light Mode'}`}
              className="min-h-[40px] min-w-[40px] px-2 sm:px-2.5 rounded-xl border border-[#263229]/10 dark:border-[#354439] bg-white dark:bg-[#223027] text-[#263229]/80 dark:text-[#B5C1B5] hover:border-[#398B18]/40 dark:hover:border-[#70B92C]/60 hover:text-[#174B24] dark:hover:text-[#F5F7F2] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AppearanceIcon className="w-4 h-4 shrink-0 text-[#398B18] dark:text-[#A5D977]" />
              <span className="hidden xl:inline text-xs font-medium capitalize whitespace-nowrap">{appearanceMode}</span>
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Open notifications"
              className="relative min-h-[40px] min-w-[40px] rounded-xl border border-[#263229]/10 dark:border-[#354439] bg-white dark:bg-[#223027] text-[#263229]/80 dark:text-[#B5C1B5] hover:border-[#398B18]/40 dark:hover:border-[#70B92C]/60 hover:text-[#174B24] dark:hover:text-[#F5F7F2] flex items-center justify-center cursor-pointer"
            >
              <Bell className="w-4 h-4 shrink-0" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('tguide')}
              aria-label="Open T-Guide AI"
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#A5D977] flex items-center justify-center cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('profile', 'preferences')}
              aria-label="Settings"
              className="hidden sm:flex min-h-[40px] min-w-[40px] rounded-xl border border-[#263229]/10 dark:border-[#354439] bg-white dark:bg-[#223027] text-[#263229]/80 dark:text-[#B5C1B5] hover:border-[#398B18]/40 dark:hover:border-[#70B92C]/60 hover:text-[#174B24] dark:hover:text-[#F5F7F2] items-center justify-center cursor-pointer"
            >
              <Settings className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 min-w-0 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 t-main-scroll">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 min-h-16 t-bottom-nav bg-white/95 dark:bg-[#19251C]/95 backdrop-blur-md border-t border-[#263229]/10 dark:border-[#354439] grid grid-cols-5 items-center transition-colors"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = primaryNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => navigateTo(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
                active
                  ? 'text-[#398B18] dark:text-[#A5D977]'
                  : 'text-[#263229]/65 dark:text-[#89988B]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
              <span className="text-[11px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#263229]/45 dark:bg-black/65 backdrop-blur-[2px] flex items-start justify-center px-4 t-modal-safe"
          role="dialog"
          aria-modal="true"
          aria-label="Global Search"
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#223027] rounded-2xl border border-[#263229]/15 dark:border-[#354439] shadow-xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#263229]/10 dark:border-[#354439]">
              <Search className="w-4 h-4 text-[#263229]/50 dark:text-[#89988B] shrink-0" />
              <input
                type="text"
                autoFocus
                aria-label="Search across Transformation"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks, notes, calendar, courses, ebooks, episodes, or Legacy..."
                className="flex-1 text-sm bg-transparent text-[#263229] dark:text-[#F5F7F2] placeholder:text-[#263229]/45 dark:placeholder:text-[#89988B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#263229]/60 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {!searchQuery.trim() ? (
                <div className="p-6 text-center text-xs text-[#263229]/60 dark:text-[#89988B]">
                  Type to search across all eight divisions of Transformation.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#263229]/60 dark:text-[#89988B]">
                  No matching items found for “{searchQuery}”.
                </div>
              ) : (
                <div className="divide-y divide-[#263229]/8 dark:divide-[#354439]">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.title}-${idx}`}
                      type="button"
                      onClick={() => {
                        navigateTo(res.primary, res.sub);
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF5E7]/70 dark:hover:bg-[#2B3A30] transition-colors cursor-pointer"
                    >
                      <div className="text-sm font-medium text-[#174B24] dark:text-[#F5F7F2]">{res.title}</div>
                      <div className="text-xs text-[#263229]/60 dark:text-[#89988B]">{res.subtitle}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notification Centre Drawer */}
      {notificationsOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#263229]/40 dark:bg-black/65 backdrop-blur-[2px] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Notification Centre"
        >
          <div className="w-full max-w-md bg-[#FFFBEA] dark:bg-[#111A14] h-full flex flex-col border-l border-[#263229]/15 dark:border-[#354439] shadow-2xl">
            <div className="t-drawer-header bg-white dark:bg-[#19251C] border-b border-[#263229]/10 dark:border-[#354439] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">Notification Centre</h2>
                <p className="text-xs text-[#263229]/60 dark:text-[#89988B]">
                  {unreadCount} unread · {state.notifications.length} total
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {unreadCount > 0 && (
                  <ActionButton variant="secondary" size="sm" onClick={markAllRead}>
                    <Check className="w-3.5 h-3.5" />
                    Mark all read
                  </ActionButton>
                )}
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#263229]/70 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-4 py-2.5 bg-white dark:bg-[#19251C] border-b border-[#263229]/10 dark:border-[#354439] flex items-center gap-1.5 t-tab-strip">
              {['All', 'Appointments', 'Tasks', 'Academic', 'Water', 'Habits', 'Media', 'Spiritual', 'Announcements'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNotifCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    notifCategory === cat
                      ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                      : 'bg-[#EEF5E7]/70 dark:bg-[#223027] text-[#263229]/75 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-12 text-sm text-[#263229]/60 dark:text-[#89988B]">
                  No notifications in this category.
                </div>
              ) : (
                filteredNotifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 transition-colors ${
                      item.read
                        ? 'bg-white dark:bg-[#223027] border-[#263229]/10 dark:border-[#354439]'
                        : 'bg-[#EEF5E7]/85 dark:bg-[#2B3A30] border-[#398B18]/25 dark:border-[#70B92C]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs text-[#263229]/60 dark:text-[#89988B]">
                        {item.category} · {item.timestamp}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRead(item.id)}
                        className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                      >
                        {item.read ? 'Mark unread' : 'Mark read'}
                      </button>
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{item.title}</h3>
                    <p className="mt-1 text-xs text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed">{item.message}</p>
                    {item.targetNav && (
                      <button
                        type="button"
                        onClick={() => {
                          navigateTo(item.targetNav!.primary, item.targetNav!.sub);
                          setNotificationsOpen(false);
                        }}
                        className="mt-2.5 text-xs font-semibold text-[#398B18] dark:text-[#A5D977] hover:text-[#174B24] dark:hover:text-[#8BCB56] cursor-pointer"
                      >
                        Open module →
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="t-drawer-footer bg-white dark:bg-[#19251C] border-t border-[#263229]/10 dark:border-[#354439]">
              <ActionButton
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setNotificationsOpen(false);
                  navigateTo('profile', 'notifications');
                }}
              >
                Manage Notification Preferences
              </ActionButton>
            </div>
          </div>
        </div>
      )}

      {/* Offline Status Indicator */}
      <OfflineIndicator />

      {/* Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed t-floating-bottom right-4 sm:right-6 z-50 bg-[#174B24] dark:bg-[#2B3A30] text-white dark:text-[#F5F7F2] border border-transparent dark:border-[#354439] px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm"
        >
          <Check className="w-4 h-4 text-[#70B92C] dark:text-[#A5D977] shrink-0" />
          <span>{toastMessage.text}</span>
        </div>
      )}
    </div>
  );
}
