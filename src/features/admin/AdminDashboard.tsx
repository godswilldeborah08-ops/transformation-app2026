import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  FileText,
  Headphones,
  Megaphone,
  Monitor,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  BrandLogo,
  PrototypeNotice,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { AdminUserRecord } from '../../types/transformation';

type AdminTab =
  | 'overview'
  | 'users'
  | 'spiritual'
  | 'media'
  | 'legacy'
  | 'settings';

const ROLE_CAPABILITIES: Record<
  'Super Admin' | 'Content Editor' | 'Legacy Curator' | 'Moderator',
  string[]
> = {
  'Super Admin': ['Full platform oversight', 'User role management', 'Spiritual & Media publishing', 'Legacy Centre updates', 'Application settings'],
  'Content Editor': ['Daily Verse & Confession publishing', 'Devotional Library', 'Ebook Library & Podcast sync'],
  'Legacy Curator': ['Pastor Daniel Onuoha biography & timeline', 'Legacy teachings, publications & announcements'],
  Moderator: ['User status review', 'Operational reports', 'Community announcements'],
};

export function AdminDashboard() {
  const { state, setState, navigateTo, notify, appearanceMode, setAppearanceMode } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');

  const cycleAppearance = () => {
    const next = appearanceMode === 'light' ? 'dark' : appearanceMode === 'dark' ? 'system' : 'light';
    setAppearanceMode(next);
  };

  // Spiritual content publishing
  const [verseText, setVerseText] = useState(state.dailySpiritual.verseText);
  const [verseRef, setVerseRef] = useState(state.dailySpiritual.verseReference);
  const [confessionTitle, setConfessionTitle] = useState(state.dailySpiritual.confessionTitle);
  const [confessionText, setConfessionText] = useState(state.dailySpiritual.confessionText);

  useEffect(() => {
    setVerseText(state.dailySpiritual.verseText);
    setVerseRef(state.dailySpiritual.verseReference);
    setConfessionTitle(state.dailySpiritual.confessionTitle);
    setConfessionText(state.dailySpiritual.confessionText);
  }, [
    state.dailySpiritual.verseText,
    state.dailySpiritual.verseReference,
    state.dailySpiritual.confessionTitle,
    state.dailySpiritual.confessionText,
  ]);

  // New devotional
  const [devTitle, setDevTitle] = useState('');
  const [devTheme, setDevTheme] = useState('Intentional Living');
  const [devScripture, setDevScripture] = useState('');
  const [devBody, setDevBody] = useState('');

  // New Legacy announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  // Podcast sync state
  const [lastSyncTime, setLastSyncTime] = useState('2026-12-06 14:20 UTC (Placeholder)');

  const publishDailySpiritual = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      dailySpiritual: {
        ...prev.dailySpiritual,
        verseText: verseText.trim(),
        verseReference: verseRef.trim(),
        confessionTitle: confessionTitle.trim(),
        confessionText: confessionText.trim(),
      },
    }));
    notify('Daily Bible verse and confession published to live Home Dashboard');
  };

  const publishDevotional = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devTitle.trim() || !devBody.trim()) return;
    setState((prev) => ({
      ...prev,
      devotionals: [
        {
          id: `dv-${Date.now()}`,
          title: devTitle.trim(),
          theme: devTheme,
          scripture: devScripture.trim() || 'Proverbs 3:5–6',
          author: 'Published via Admin Console',
          readTime: '4 min read',
          body: devBody.trim(),
          completed: false,
        },
        ...prev.devotionals,
      ],
    }));
    setDevTitle('');
    setDevScripture('');
    setDevBody('');
    notify('Devotional published to Spiritual Development & Library');
  };

  const publishLegacyAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    setState((prev) => ({
      ...prev,
      legacyAnnouncements: [
        {
          id: `la-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          title: annTitle.trim(),
          category: 'Admin Announcement',
          body: annBody.trim(),
        },
        ...prev.legacyAnnouncements,
      ],
    }));
    setAnnTitle('');
    setAnnBody('');
    notify('Legacy Centre announcement published');
  };

  const toggleUserStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      adminUsers: prev.adminUsers.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' }
          : u
      ),
    }));
  };

  const changeUserRole = (id: string, role: AdminUserRecord['role']) => {
    setState((prev) => ({
      ...prev,
      adminUsers: prev.adminUsers.map((u) => (u.id === id ? { ...u, role } : u)),
    }));
    notify('User role updated in prototype table');
  };

  return (
    <div className="min-h-screen bg-[#174B24] dark:bg-[#111A14] text-[#FFFBEA] dark:text-[#F5F7F2] pb-8">
      {/* Distinct Botanical Admin Header */}
      <header className="sticky top-0 z-30 w-full border-b border-white/15 dark:border-[#354439] bg-[#123B1C]/95 dark:bg-[#19251C]/95 backdrop-blur-md t-admin-toolbar flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo size={36} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-base text-white dark:text-[#F5F7F2] truncate">
                Transformation Admin Console
              </span>
            </div>
            <p className="text-xs text-[#EEF5E7]/75 dark:text-[#B5C1B5] truncate">
              Content Operations, Role Management & Legacy Stewardship
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={cycleAppearance}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#174B24] dark:bg-[#223027] border border-white/20 dark:border-[#354439] text-white dark:text-[#F5F7F2] text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:bg-[#1e5c2d] dark:hover:bg-[#2B3A30]"
            title="Cycle theme: Light, Dark, or System"
          >
            {appearanceMode === 'light' && <Sun className="w-3.5 h-3.5" />}
            {appearanceMode === 'dark' && <Moon className="w-3.5 h-3.5 text-[#A5D977]" />}
            {appearanceMode === 'system' && <Monitor className="w-3.5 h-3.5" />}
            <span className="capitalize">{appearanceMode}</span>
          </button>
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="admin-sim-role" className="text-[#EEF5E7]/75 dark:text-[#B5C1B5] whitespace-nowrap">Simulated Role:</label>
            <select
              id="admin-sim-role"
              value={state.activeAdminRole}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  activeAdminRole: e.target.value as typeof prev.activeAdminRole,
                }))
              }
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#174B24] dark:bg-[#223027] border border-white/20 dark:border-[#354439] text-white dark:text-[#F5F7F2] text-xs font-medium"
            >
              <option value="Super Admin">Super Admin</option>
              <option value="Content Editor">Content Editor</option>
              <option value="Legacy Curator">Legacy Curator</option>
              <option value="Moderator">Moderator</option>
            </select>
          </div>
          <ActionButton
            variant="secondary"
            size="sm"
            className="bg-white text-[#174B24] dark:bg-[#2B3A30] dark:text-[#F5F7F2]"
            onClick={() => navigateTo('home')}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to User App
          </ActionButton>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* Distinct Admin Sidebar */}
        <aside className="lg:col-span-3 space-y-1.5">
          {[
            { id: 'overview', label: 'Admin Overview & Reports', icon: ShieldCheck },
            { id: 'users', label: 'User & Role Management', icon: Users },
            { id: 'spiritual', label: 'Verses, Confessions & Devotionals', icon: BookOpen },
            { id: 'media', label: 'Ebooks & Podcast Sync', icon: Headphones },
            { id: 'legacy', label: 'Legacy Centre & Announcements', icon: Megaphone },
            { id: 'settings', label: 'Categories & App Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                    : 'bg-[#123B1C]/70 text-[#EEF5E7]/85 hover:bg-[#123B1C] dark:bg-[#19251C] dark:text-[#B5C1B5] dark:hover:bg-[#223027] dark:border dark:border-[#354439]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="mt-4 rounded-xl bg-[#123B1C] dark:bg-[#19251C] border border-white/15 dark:border-[#354439] p-4 text-xs text-[#EEF5E7]/80 dark:text-[#B5C1B5] space-y-2">
            <div className="font-semibold text-white dark:text-[#F5F7F2]">Active Role Permissions</div>
            <ul className="space-y-1">
              {ROLE_CAPABILITIES[state.activeAdminRole].map((cap) => (
                <li key={cap} className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#70B92C] dark:text-[#A5D977] shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Admin Main Viewport */}
        <div className="lg:col-span-9 bg-[#FFFBEA] dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] rounded-2xl border border-transparent dark:border-[#354439] p-5 sm:p-7 space-y-6">
          <PrototypeNotice>
            Security Architecture Note: This interface demonstrates administrative workflows and role-based permission views. Frontend route hiding is not security; real authentication and RBAC enforcement must be performed server-side before production deployment.
          </PrototypeNotice>

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <SurfaceCard padding="p-4">
                  <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Managed Accounts</div>
                  <div className="text-2xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">
                    {state.adminUsers.length}
                  </div>
                </SurfaceCard>
                <SurfaceCard padding="p-4">
                  <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Ebook Catalogue</div>
                  <div className="text-2xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">
                    {state.ebooks.length}
                  </div>
                </SurfaceCard>
                <SurfaceCard padding="p-4">
                  <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Podcast Episodes</div>
                  <div className="text-2xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">
                    {state.episodes.length}
                  </div>
                </SurfaceCard>
                <SurfaceCard padding="p-4">
                  <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Legacy Records</div>
                  <div className="text-2xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">
                    {state.legacyResources.length}
                  </div>
                </SurfaceCard>
              </div>

              <SurfaceCard>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
                  Integration Readiness & Operational Report
                </h3>
                <div className="divide-y divide-[#263229]/10 dark:divide-[#354439] text-xs">
                  {[
                    { area: 'Authentication & RBAC Backend', status: 'Pending Server Integration', detail: 'Demo state currently uses localStorage' },
                    { area: 'Bible Text Provider Licence', status: 'Sample Placeholder Active', detail: 'Select authorised translation API prior to launch' },
                    { area: 'Daily Transformation YouTube Sync', status: 'Awaiting Official Channel URL', detail: 'Media cards and embedded player structure ready' },
                    { area: 'The Legacy Centre Approvals', status: 'Owner Sign-Off Pending', detail: 'Biography, timeline, and archival images marked as placeholders' },
                    { area: 'Google Maps Platform & T-Guide AI API', status: 'Deferred to Backend Integration', detail: 'Honest placeholder interfaces active' },
                  ].map((row) => (
                    <div key={row.area} className="py-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">{row.area}</div>
                        <div className="text-[#263229]/65 dark:text-[#B5C1B5]">{row.detail}</div>
                      </div>
                      <span className="font-mono-num text-[#398B18] dark:text-[#A5D977] font-medium">{row.status}</span>
                    </div>
                  ))}
                </div>
              </SurfaceCard>
            </div>
          )}

          {tab === 'users' && (
            <SurfaceCard>
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-4">User Account & Role Management</h3>
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {state.adminUsers.map((u) => (
                  <div key={u.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{u.name}</div>
                      <div className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
                        {u.email} · Last active {u.lastActive}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        aria-label={`Change role for ${u.name}`}
                        onChange={(e) => changeUserRole(u.id, e.target.value as AdminUserRecord['role'])}
                        className="px-2.5 py-1.5 rounded-lg border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                      >
                        {['Member', 'Content Editor', 'Legacy Curator', 'Super Admin'].map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          u.status === 'Active'
                            ? 'bg-[#EEF5E7] text-[#398B18] dark:bg-[#2B3A30] dark:text-[#A5D977]'
                            : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                        }`}
                      >
                        {u.status}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </SurfaceCard>
          )}

          {tab === 'spiritual' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SurfaceCard>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
                  Manage Daily Bible Verse & Confession
                </h3>
                <form onSubmit={publishDailySpiritual} className="space-y-3">
                  <div>
                    <label htmlFor="adm-vref" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">Scripture Reference</label>
                    <input
                      id="adm-vref"
                      type="text"
                      value={verseRef}
                      onChange={(e) => setVerseRef(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-vtext" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">Verse Text</label>
                    <textarea
                      id="adm-vtext"
                      rows={3}
                      value={verseText}
                      onChange={(e) => setVerseText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-ctitle" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">Confession Title</label>
                    <input
                      id="adm-ctitle"
                      type="text"
                      value={confessionTitle}
                      onChange={(e) => setConfessionTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-ctext" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">Confession Declaration</label>
                    <textarea
                      id="adm-ctext"
                      rows={3}
                      value={confessionText}
                      onChange={(e) => setConfessionText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                  </div>
                  <ActionButton type="submit" size="sm" className="w-full">
                    Publish to Home & Spiritual Hub
                  </ActionButton>
                </form>
              </SurfaceCard>

              <SurfaceCard>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Publish New Devotional</h3>
                <form onSubmit={publishDevotional} className="space-y-3">
                  <input
                    type="text"
                    value={devTitle}
                    onChange={(e) => setDevTitle(e.target.value)}
                    placeholder="Devotional title"
                    aria-label="Devotional title"
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={devTheme}
                      onChange={(e) => setDevTheme(e.target.value)}
                      placeholder="Theme"
                      aria-label="Devotional theme"
                      className="px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                    <input
                      type="text"
                      value={devScripture}
                      onChange={(e) => setDevScripture(e.target.value)}
                      placeholder="Scripture (e.g., Psalm 23)"
                      aria-label="Devotional scripture"
                      className="px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                  </div>
                  <textarea
                    rows={5}
                    value={devBody}
                    onChange={(e) => setDevBody(e.target.value)}
                    placeholder="Write devotional text..."
                    aria-label="Devotional body text"
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    required
                  />
                  <ActionButton type="submit" size="sm" className="w-full">
                    <Plus className="w-3.5 h-3.5" />
                    Publish Devotional
                  </ActionButton>
                </form>
              </SurfaceCard>
            </div>
          )}

          {tab === 'media' && (
            <div className="space-y-5">
              <SurfaceCard>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                      Podcast Synchronisation Monitor
                    </h3>
                    <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5] mt-0.5">
                      Last check: {lastSyncTime} · {state.episodes.length} episodes indexed
                    </p>
                  </div>
                  <ActionButton
                    size="sm"
                    onClick={() => {
                      setLastSyncTime(new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC (Simulated)');
                      notify('Podcast synchronisation check completed');
                    }}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Run Sync Check
                  </ActionButton>
                </div>
              </SurfaceCard>

              <SurfaceCard>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Ebook Catalogue Management</h3>
                <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                  {state.ebooks.map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">{b.title}</div>
                        <div className="text-[#263229]/65 dark:text-[#B5C1B5]">{b.author} · {b.category} · {b.pages} pages</div>
                      </div>
                      <span className="font-mono-num text-[#398B18] dark:text-[#A5D977]">Sample Active</span>
                    </div>
                  ))}
                </div>
              </SurfaceCard>
            </div>
          )}

          {tab === 'legacy' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SurfaceCard>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
                  Publish Legacy Centre Announcement
                </h3>
                <form onSubmit={publishLegacyAnnouncement} className="space-y-3">
                  <input
                    type="text"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Announcement title"
                    aria-label="Legacy announcement title"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    required
                  />
                  <textarea
                    rows={4}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="Announcement details..."
                    aria-label="Legacy announcement details"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    required
                  />
                  <ActionButton type="submit" size="sm" className="w-full">
                    <FileText className="w-3.5 h-3.5" />
                    Post to Legacy Centre
                  </ActionButton>
                </form>
              </SurfaceCard>

              <SurfaceCard>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
                  Biography & Timeline Records ({state.legacyMilestones.length})
                </h3>
                <div className="space-y-2.5">
                  {state.legacyMilestones.map((m) => (
                    <div key={m.id} className="rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] p-3 text-xs">
                      <div className="font-mono-num font-semibold text-[#398B18] dark:text-[#A5D977]">
                        {m.year} · {m.category}
                      </div>
                      <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-0.5">{m.title}</div>
                    </div>
                  ))}
                </div>
              </SurfaceCard>
            </div>
          )}

          {tab === 'settings' && (
            <SurfaceCard>
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
                Featured Content, Categories & Application Settings
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] p-4">
                  <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-1">Active Platform Categories</div>
                  <p className="text-[#263229]/75 dark:text-[#B5C1B5]">
                    Personal, Work, Academic, Health, Finance, Spiritual, Legacy & Leadership, Knowledge & Media.
                  </p>
                </div>
                <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] p-4">
                  <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-1">Featured Home Episode</div>
                  <p className="text-[#263229]/75 dark:text-[#B5C1B5]">
                    Ep. {state.episodes[0]?.episodeNumber}: {state.episodes[0]?.title}
                  </p>
                </div>
              </div>
            </SurfaceCard>
          )}
        </div>
      </div>
    </div>
  );
}
