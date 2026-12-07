import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  Clock,
  Download,
  Eye,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_THEME_TOKENS } from '../../styles/theme';
import {
  ActionButton,
  Modal,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { PWAInstallCard } from '../../components/PWAStatusUI';
import { WidgetDesignerView } from '../widgets/WidgetDesignerView';
import { LegacyCentreView } from '../legacy/LegacyCentreView';
import { AppearanceSettingsCard } from './AppearanceSettingsCard';
import { ProfileSection, TextSizeOption, TGuidePermissions } from '../../types/transformation';

const PROFILE_TABS: { id: ProfileSection; label: string }[] = [
  { id: 'account', label: 'Account & Profile' },
  { id: 'preferences', label: 'Appearance & Preferences' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy & Security' },
  { id: 'widgets', label: 'Widget Designer' },
  { id: 'legacy', label: 'The Legacy Centre' },
];

type NotificationBoolKey =
  | 'appointments'
  | 'tasks'
  | 'habits'
  | 'water'
  | 'healthWellness'
  | 'academic'
  | 'financial'
  | 'personalDev'
  | 'media'
  | 'spiritual'
  | 'tguide'
  | 'announcements'
  | 'medicationReminders';

const NOTIFICATION_ITEMS: {
  key: NotificationBoolKey;
  label: string;
  description: string;
}[] = [
  {
    key: 'appointments',
    label: 'Planner & Calendar Reminders',
    description: 'Upcoming events, recurring schedule alerts, and daily planner prompts.',
  },
  {
    key: 'tasks',
    label: 'Task Reminders & Due Dates',
    description: 'Priority deadlines and incomplete daily task summaries.',
  },
  {
    key: 'habits',
    label: 'Habit Tracker Check-Ins',
    description: 'Daily completion prompts for your active personal habits.',
  },
  {
    key: 'water',
    label: 'Hydration & Water Reminders',
    description: 'Gentle pacing reminders toward your daily water intake goal.',
  },
  {
    key: 'healthWellness',
    label: 'Health, Food, Fitness & Sleep',
    description: 'Activity logs, meal diary checks, and evening wind-down sleep alerts.',
  },
  {
    key: 'academic',
    label: 'Academic & Examination Alerts',
    description: 'Class timetable notices, assignment deadlines, and exam countdowns.',
  },
  {
    key: 'financial',
    label: 'Financial Bills & Budget Check-Ins',
    description: 'Upcoming recurring bill due dates and monthly category budget milestones.',
  },
  {
    key: 'personalDev',
    label: 'Focus Timer & Website Protection',
    description: 'Focus session completions and scheduled distraction-awareness windows.',
  },
  {
    key: 'spiritual',
    label: 'Spiritual Development',
    description: 'Daily scripture, confessions, prayer follow-ups, and reading plan prompts.',
  },
  {
    key: 'media',
    label: 'Knowledge & Media (NECO Network & Podcast)',
    description: 'New Daily Transformation episodes, NECO Network updates, and reading reminders.',
  },
  {
    key: 'tguide',
    label: 'T-Guide AI Suggestions',
    description: 'Optional helpful summaries and planning prompts inside T-Guide AI.',
  },
  {
    key: 'announcements',
    label: 'Announcements & Legacy Centre Updates',
    description: 'Platform notices and newly added Legacy Centre resources.',
  },
  {
    key: 'medicationReminders',
    label: 'Optional Medication Reminders',
    description: 'Personal supplement or medication schedule reminders configured under Alarms.',
  },
];

const TEXT_SIZE_OPTIONS: { id: TextSizeOption; label: string; sample: string }[] = [
  { id: 'small', label: 'Small', sample: '14px' },
  { id: 'default', label: 'Default', sample: '16px' },
  { id: 'large', label: 'Large', sample: '18px' },
  { id: 'xlarge', label: 'Extra Large', sample: '20px' },
];

const PERMISSION_LABELS: { key: keyof TGuidePermissions; label: string }[] = [
  { key: 'tasks', label: 'Tasks & To-Dos' },
  { key: 'calendar', label: 'Calendar & Schedule' },
  { key: 'health', label: 'Health, Water & Food' },
  { key: 'academic', label: 'Academic Planner' },
  { key: 'finance', label: 'Financial Summaries' },
  { key: 'spiritual', label: 'Spiritual & Bible' },
  { key: 'notes', label: 'Personal Notes' },
  { key: 'habitsAndGoals', label: 'Habits & Goals' },
];

export function ProfileHub() {
  const {
    state,
    setState,
    profileSection,
    setProfileSection,
    navigateTo,
    notify,
    themeTokens,
    updateThemeTokens,
    resetDemoData,
    clearLocalWorkspaceData,
    exportUserData,
  } = useApp();

  const [fullName, setFullName] = useState(state.user.fullName);
  const [email, setEmail] = useState(state.user.email);
  const [roleTitle, setRoleTitle] = useState(state.user.roleTitle);
  const [bio, setBio] = useState(state.user.bio);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [privacyPolicyOpen, setPrivacyPolicyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  // Local-only security demo state (never persisted or transmitted)
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [securityFeedback, setSecurityFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    setFullName(state.user.fullName);
    setEmail(state.user.email);
    setRoleTitle(state.user.roleTitle);
    setBio(state.user.bio);
  }, [state.user.fullName, state.user.email, state.user.roleTitle, state.user.bio]);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setProfileError('Please enter your full name before saving.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setProfileError('Please enter a valid email address.');
      return;
    }
    setProfileError(null);
    const initials = trimmedName
      .split(/\s+/)
      .map((p) => p[0]?.toUpperCase() || '')
      .slice(0, 2)
      .join('');
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        fullName: trimmedName,
        email: trimmedEmail,
        roleTitle: roleTitle.trim(),
        bio: bio.trim(),
        avatarInitials: initials || prev.user.avatarInitials,
      },
    }));
    notify('Profile details updated');
  };

  const toggleNotifPref = (key: NotificationBoolKey) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        notificationSettings: {
          ...prev.user.notificationSettings,
          [key]: !prev.user.notificationSettings[key],
        },
      },
    }));
  };

  const setAllNotifications = (enabled: boolean) => {
    setState((prev) => {
      const nextSettings = { ...prev.user.notificationSettings };
      NOTIFICATION_ITEMS.forEach((item) => {
        nextSettings[item.key] = enabled;
      });
      return {
        ...prev,
        user: {
          ...prev.user,
          notificationSettings: nextSettings,
        },
      };
    });
    notify(enabled ? 'All notification categories enabled' : 'All notification categories muted');
  };

  const handlePasswordDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd.trim()) {
      setSecurityFeedback({ type: 'error', text: 'Enter your current demonstration password.' });
      return;
    }
    if (newPwd.length < 8) {
      setSecurityFeedback({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setSecurityFeedback({ type: 'error', text: 'New password confirmation does not match.' });
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setSecurityFeedback({
      type: 'success',
      text: 'Demo validation succeeded. No real password was changed or stored because authentication is pending backend integration.',
    });
    notify('Password form validated (local demo only)');
  };

  const toggleTGuidePerm = (key: keyof TGuidePermissions) => {
    setState((prev) => ({
      ...prev,
      tguidePermissions: {
        ...prev.tguidePermissions,
        [key]: !prev.tguidePermissions[key],
      },
    }));
  };

  const enabledNotifCount = NOTIFICATION_ITEMS.filter(
    (item) => state.user.notificationSettings[item.key]
  ).length;

  return (
    <div className="space-y-6 min-w-0">
      <div className="border-b border-[#263229]/10 dark:border-[#354439] pb-3 min-w-0">
        <div className="flex items-center gap-1.5 t-tab-strip pb-1">
          {PROFILE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setProfileSection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                profileSection === tab.id
                  ? 'bg-[#174B24] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                  : 'bg-white border border-[#263229]/10 text-[#263229]/75 hover:bg-[#EEF5E7] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5] dark:hover:bg-[#2B3A30] dark:hover:text-[#F5F7F2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {profileSection === 'account' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SurfaceCard className="lg:col-span-7">
            <SectionHeader
              title="Personal Information"
              subtitle="Edit your prototype account details, role description, and bio."
            />
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="flex items-center gap-4 pb-3 border-b border-[#263229]/10 dark:border-[#354439]">
                <div className="w-16 h-16 rounded-2xl bg-[#174B24] dark:bg-[#70B92C] text-white dark:text-[#111A14] text-xl font-semibold flex items-center justify-center shrink-0">
                  {state.user.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">{state.user.fullName}</div>
                  <div className="text-xs text-[#263229]/65 dark:text-[#B5C1B5] truncate">{state.user.email}</div>
                </div>
              </div>

              {profileError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-full-name" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Full Name
                  </label>
                  <input
                    id="profile-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (profileError) setProfileError(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="profile-email" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (profileError) setProfileError(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-role" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                  Role / Life Stage
                </label>
                <input
                  id="profile-role"
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                />
              </div>

              <div>
                <label htmlFor="profile-bio" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                  Personal Bio
                </label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                />
              </div>

              <ActionButton type="submit">Save Profile Changes</ActionButton>
            </form>
          </SurfaceCard>

          <div className="lg:col-span-5 space-y-5">
            <SurfaceCard tone="sage">
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Onboarding & Auth Screens</h3>
              <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed mb-4">
                Revisit the Welcome Screen, Login/Registration screens, or run the 4-step Onboarding Wizard to adjust your divisions.
              </p>
              <div className="space-y-2.5">
                <ActionButton
                  variant="secondary"
                  className="w-full bg-white dark:bg-[#19251C]"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      showWelcomeFlow: true,
                      user: { ...prev.user, onboardingCompleted: false },
                    }))
                  }
                >
                  <Sparkles className="w-4 h-4" />
                  Launch Onboarding Wizard
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  className="w-full bg-white dark:bg-[#19251C]"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      showWelcomeFlow: true,
                      user: { ...prev.user, onboardingCompleted: true },
                    }))
                  }
                >
                  <LogOut className="w-4 h-4" />
                  Open Welcome / Sign-In Screens
                </ActionButton>
              </div>
            </SurfaceCard>

            <SurfaceCard>
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Administration Environment</h3>
              <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed mb-4">
                Inspect the separate Administration Console for content publishing, user roles, and Legacy Centre updates.
              </p>
              <ActionButton className="w-full" onClick={() => navigateTo('admin')}>
                <ShieldCheck className="w-4 h-4" />
                Open Administration Dashboard
              </ActionButton>
            </SurfaceCard>
          </div>
        </div>
      )}

      {profileSection === 'preferences' && (
        <div className="space-y-6">
          <AppearanceSettingsCard />

          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  Accessibility & Reading Comfort
                </h3>
                <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
                  Adjust interface text scaling and motion sensitivity without altering layout structure.
                </p>
              </div>
              <span className="text-xs font-mono-num font-semibold text-[#398B18] dark:text-[#A5D977]">
                Active: {TEXT_SIZE_OPTIONS.find((t) => t.id === (state.user.preferences.textSize || 'default'))?.label}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7">
                <div className="text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-2">
                  Interface Text Size
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TEXT_SIZE_OPTIONS.map((opt) => {
                    const active = (state.user.preferences.textSize || 'default') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            user: {
                              ...prev.user,
                              preferences: { ...prev.user.preferences, textSize: opt.id },
                            },
                          }));
                          notify(`Text size set to ${opt.label}`);
                        }}
                        className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#EEF5E7] border-[#398B18] text-[#174B24] dark:bg-[#2B3A30] dark:border-[#70B92C] dark:text-[#F5F7F2]'
                            : 'bg-white border-[#263229]/10 text-[#263229]/75 hover:bg-[#FFFBEA] dark:bg-[#19251C] dark:border-[#354439] dark:text-[#B5C1B5]'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] font-mono-num text-[#263229]/60 dark:text-[#89988B]">{opt.sample} base</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2]">Reduce Motion</div>
                  <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B] mt-0.5">
                    Minimises transitions and smooth scrolling across pages.
                  </div>
                </div>
                <button
                  type="button"
                  aria-pressed={Boolean(state.user.preferences.reducedMotion)}
                  onClick={() => {
                    const nextVal = !state.user.preferences.reducedMotion;
                    setState((prev) => ({
                      ...prev,
                      user: {
                        ...prev.user,
                        preferences: { ...prev.user.preferences, reducedMotion: nextVal },
                      },
                    }));
                    notify(nextVal ? 'Reduced motion enabled' : 'Standard motion restored');
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                    state.user.preferences.reducedMotion
                      ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                      : 'bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#B5C1B5]'
                  }`}
                >
                  {state.user.preferences.reducedMotion ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          </SurfaceCard>

          <PWAInstallCard />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <SurfaceCard className="lg:col-span-6 space-y-4">
              <SectionHeader
                title="App Preferences"
                subtitle="Adjust targets and default measurement preferences across modules."
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pref-water-target" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Daily Water Target (ml)
                  </label>
                  <input
                    id="pref-water-target"
                    type="number"
                    min={500}
                    max={6000}
                    step={250}
                    value={state.user.preferences.waterTargetMl}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        user: {
                          ...prev.user,
                          preferences: { ...prev.user.preferences, waterTargetMl: Math.max(500, Number(e.target.value) || 2500) },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label htmlFor="pref-calorie-target" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Daily Calorie Estimate Goal
                  </label>
                  <input
                    id="pref-calorie-target"
                    type="number"
                    min={800}
                    max={5000}
                    step={50}
                    value={state.user.preferences.calorieTarget}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        user: {
                          ...prev.user,
                          preferences: { ...prev.user.preferences, calorieTarget: Math.max(800, Number(e.target.value) || 2150) },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label htmlFor="pref-sleep-target" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Sleep Target (Hours)
                  </label>
                  <input
                    id="pref-sleep-target"
                    type="number"
                    min={4}
                    max={14}
                    step={0.5}
                    value={state.user.preferences.sleepTargetHours}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        user: {
                          ...prev.user,
                          preferences: { ...prev.user.preferences, sleepTargetHours: Math.max(4, Number(e.target.value) || 8) },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label htmlFor="pref-currency" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Currency Symbol
                  </label>
                  <select
                    id="pref-currency"
                    value={state.user.preferences.currencySymbol}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        user: {
                          ...prev.user,
                          preferences: { ...prev.user.preferences, currencySymbol: e.target.value },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                  >
                    <option value="$">$ (USD)</option>
                    <option value="£">£ (GBP)</option>
                    <option value="€">€ (EUR)</option>
                    <option value="₦">₦ (NGN)</option>
                  </select>
                </div>
              </div>
            </SurfaceCard>

            <SurfaceCard className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                    <Palette className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                    Light Mode Design Tokens
                  </h3>
                  <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
                    Adjust working Transformation light-theme colour references centrally.
                  </p>
                </div>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  onClick={() => updateThemeTokens(DEFAULT_THEME_TOKENS)}
                >
                  Reset Official Palette
                </ActionButton>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(
                  [
                    ['botanicalGreen', 'Botanical Green'],
                    ['deepBotanicalGreen', 'Deep Botanical'],
                    ['freshLeafGreen', 'Fresh Leaf'],
                    ['warmIvory', 'Warm Ivory'],
                    ['paleSage', 'Pale Sage'],
                    ['warmCream', 'Warm Cream'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="rounded-xl border border-[#263229]/10 dark:border-[#354439] p-2.5 flex items-center gap-2.5 text-xs bg-white dark:bg-[#19251C] cursor-pointer">
                    <input
                      type="color"
                      value={themeTokens[key]}
                      onChange={(e) => updateThemeTokens({ ...themeTokens, [key]: e.target.value })}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-[#174B24] dark:text-[#F5F7F2] truncate">{label}</div>
                      <div className="font-mono-num text-[10px] text-[#263229]/60 dark:text-[#89988B]">{themeTokens[key]}</div>
                    </div>
                  </label>
                ))}
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}

      {profileSection === 'notifications' && (
        <div className="space-y-6 max-w-4xl">
          <PrototypeNotice>
            In-App vs Push Notifications: Preferences saved below control in-app reminder preferences stored in your browser. Operating-system push notifications (lock-screen web push, iOS/Android background alerts) are not active until a backend push service and device permissions are connected.
          </PrototypeNotice>

          <SurfaceCard>
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#263229]/10 dark:border-[#354439]">
              <div>
                <h2 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  Global Notification Preferences
                </h2>
                <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5] mt-0.5">
                  {enabledNotifCount} of {NOTIFICATION_ITEMS.length} domains enabled · Saved automatically to local storage
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ActionButton size="sm" variant="secondary" onClick={() => setAllNotifications(true)}>
                  Enable All
                </ActionButton>
                <ActionButton size="sm" variant="ghost" onClick={() => setAllNotifications(false)}>
                  Disable All
                </ActionButton>
              </div>
            </div>

            <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
              {NOTIFICATION_ITEMS.map((item) => {
                const enabled = Boolean(state.user.notificationSettings[item.key]);
                return (
                  <div key={item.key} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm text-[#174B24] dark:text-[#F5F7F2] font-medium">{item.label}</div>
                      <p className="text-xs text-[#263229]/65 dark:text-[#89988B] mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={enabled}
                      onClick={() => toggleNotifPref(item.key)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                        enabled
                          ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                          : 'bg-[#EEF5E7] text-[#263229]/70 dark:bg-[#2B3A30] dark:text-[#B5C1B5]'
                      }`}
                    >
                      {enabled ? 'Enabled' : 'Muted'}
                    </button>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                Timing & Quiet Hours Preferences
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label htmlFor="notif-digest-time" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                  Daily Summary Time
                </label>
                <input
                  id="notif-digest-time"
                  type="time"
                  value={state.user.notificationSettings.digestTime || '07:30'}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      user: {
                        ...prev.user,
                        notificationSettings: {
                          ...prev.user.notificationSettings,
                          digestTime: e.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-mono-num"
                />
              </div>

              <div>
                <label htmlFor="notif-quiet-start" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                  Quiet Hours Start
                </label>
                <input
                  id="notif-quiet-start"
                  type="time"
                  disabled={!state.user.notificationSettings.quietHoursEnabled}
                  value={state.user.notificationSettings.quietStart || '22:00'}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      user: {
                        ...prev.user,
                        notificationSettings: {
                          ...prev.user.notificationSettings,
                          quietStart: e.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-mono-num disabled:opacity-50"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label htmlFor="notif-quiet-end" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Quiet Hours End
                  </label>
                  <input
                    id="notif-quiet-end"
                    type="time"
                    disabled={!state.user.notificationSettings.quietHoursEnabled}
                    value={state.user.notificationSettings.quietEnd || '06:30'}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        user: {
                          ...prev.user,
                          notificationSettings: {
                            ...prev.user.notificationSettings,
                            quietEnd: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-mono-num disabled:opacity-50"
                  />
                </div>
                <button
                  type="button"
                  aria-pressed={Boolean(state.user.notificationSettings.quietHoursEnabled)}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      user: {
                        ...prev.user,
                        notificationSettings: {
                          ...prev.user.notificationSettings,
                          quietHoursEnabled: !prev.user.notificationSettings.quietHoursEnabled,
                        },
                      },
                    }))
                  }
                  className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    state.user.notificationSettings.quietHoursEnabled
                      ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                      : 'bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#B5C1B5]'
                  }`}
                >
                  {state.user.notificationSettings.quietHoursEnabled ? 'Quiet On' : 'Quiet Off'}
                </button>
              </div>
            </div>
          </SurfaceCard>
        </div>
      )}

      {profileSection === 'privacy' && (
        <div className="space-y-6">
          <PrototypeNotice>
            Prototype Security Boundary: All records currently live in your browser’s local storage. Account password changes, multi-factor authentication, and permanent server/cloud data deletion require backend integration and are clearly marked below as demonstration interfaces.
          </PrototypeNotice>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Account & Personal Information Summary */}
            <SurfaceCard className="lg:col-span-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                    Account & Privacy Summary
                  </h3>
                  <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
                    Review how your local workspace information is stored and accessed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileSection('account')}
                  className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                >
                  Edit Info →
                </button>
              </div>

              <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] divide-y divide-[#263229]/10 dark:divide-[#354439] text-xs">
                <div className="px-3.5 py-2.5 flex justify-between gap-3">
                  <span className="text-[#263229]/65 dark:text-[#89988B]">Account Holder</span>
                  <span className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">{state.user.fullName}</span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between gap-3">
                  <span className="text-[#263229]/65 dark:text-[#89988B]">Email Address</span>
                  <span className="font-mono-num text-[#174B24] dark:text-[#F5F7F2]">{state.user.email}</span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between gap-3">
                  <span className="text-[#263229]/65 dark:text-[#89988B]">Data Storage Location</span>
                  <span className="font-medium text-[#398B18] dark:text-[#A5D977]">Browser localStorage (Prototype)</span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between gap-3">
                  <span className="text-[#263229]/65 dark:text-[#89988B]">Website Protection Status</span>
                  <button
                    type="button"
                    onClick={() => navigateTo('growth', 'website_protection')}
                    className="font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                  >
                    {state.websiteProtection.status} (Local List) →
                  </button>
                </div>
              </div>
            </SurfaceCard>

            {/* App & T-Guide Permissions */}
            <SurfaceCard className="lg:col-span-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  App & T-Guide Data Permissions
                </h3>
                <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
                  Control which categories T-Guide AI may reference. Device GPS & camera permissions are not requested by this web prototype.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PERMISSION_LABELS.map((p) => {
                  const allowed = state.tguidePermissions[p.key];
                  return (
                    <button
                      key={p.key}
                      type="button"
                      aria-pressed={allowed}
                      onClick={() => toggleTGuidePerm(p.key)}
                      className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                        allowed
                          ? 'bg-[#EEF5E7] border-[#398B18]/40 text-[#174B24] dark:bg-[#2B3A30] dark:border-[#70B92C]/50 dark:text-[#F5F7F2]'
                          : 'bg-white border-[#263229]/10 text-[#263229]/60 dark:bg-[#19251C] dark:border-[#354439] dark:text-[#89988B]'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span className="text-[11px] font-semibold">
                        {allowed ? 'Allowed' : 'Private'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </SurfaceCard>

            {/* Account Security & Password Demo */}
            <SurfaceCard className="lg:col-span-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  Account Security (Demonstration UI)
                </h3>
                <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
                  Preview password update validation. No credentials are stored or transmitted in the browser prototype.
                </p>
              </div>

              {securityFeedback && (
                <div
                  role={securityFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`rounded-xl px-3.5 py-2.5 text-xs border flex items-start gap-2 ${
                    securityFeedback.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300'
                      : 'bg-[#EEF5E7] border-[#398B18]/30 text-[#174B24] dark:bg-[#2B3A30] dark:border-[#70B92C]/40 dark:text-[#A5D977]'
                  }`}
                >
                  {securityFeedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{securityFeedback.text}</span>
                </div>
              )}

              <form onSubmit={handlePasswordDemoSubmit} className="space-y-3">
                <div>
                  <label htmlFor="sec-current-pwd" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                    Current Password (Demo Validation)
                  </label>
                  <input
                    id="sec-current-pwd"
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    placeholder="Enter any demo password"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sec-new-pwd" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                      New Password
                    </label>
                    <input
                      id="sec-new-pwd"
                      type="password"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="sec-confirm-pwd" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">
                      Confirm New Password
                    </label>
                    <input
                      id="sec-confirm-pwd"
                      type="password"
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                    />
                  </div>
                </div>
                <ActionButton type="submit" size="sm" variant="secondary">
                  Validate Password Change (Demo)
                </ActionButton>
              </form>
            </SurfaceCard>

            {/* Data Export, Legal Policies & Account Deletion */}
            <SurfaceCard className="lg:col-span-6 space-y-5">
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                  Data Management & Legal Documentation
                </h3>
                <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed">
                  Download a complete JSON export of your local workspace, reset to the Alex Morgan sample dataset, or review prototype policy drafts.
                </p>
                <div className="flex flex-wrap gap-2">
                  <ActionButton size="sm" onClick={exportUserData}>
                    <Download className="w-4 h-4" />
                    Export My Data (JSON)
                  </ActionButton>
                  <ActionButton size="sm" variant="secondary" onClick={resetDemoData}>
                    <RefreshCw className="w-4 h-4" />
                    Reset Demo Dataset
                  </ActionButton>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <ActionButton size="sm" variant="ghost" onClick={() => setPrivacyPolicyOpen(true)}>
                    <FileText className="w-4 h-4" />
                    View Privacy Policy
                  </ActionButton>
                  <ActionButton size="sm" variant="ghost" onClick={() => setTermsOpen(true)}>
                    <FileText className="w-4 h-4" />
                    View Terms of Use
                  </ActionButton>
                </div>
              </div>

              <div className="pt-4 border-t border-[#263229]/10 dark:border-[#354439] space-y-2.5">
                <h4 className="text-sm font-semibold text-red-800 dark:text-red-400">
                  Clear Local Prototype Data
                </h4>
                <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed">
                  Clears your local browser storage and returns to the Welcome screen. Server-side cloud erasure will be added when backend accounts are launched.
                </p>
                <ActionButton variant="danger" size="sm" onClick={() => setDeleteModalOpen(true)}>
                  <Trash2 className="w-4 h-4" />
                  Delete Local Account Data
                </ActionButton>
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}

      {profileSection === 'widgets' && <WidgetDesignerView />}
      {profileSection === 'legacy' && <LegacyCentreView />}

      <Modal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Confirm Local Prototype Data Erasure">
        <div className="space-y-4">
          <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5] leading-relaxed">
            This clears your browser’s local Transformation storage keys and returns you to the Welcome screen. No remote cloud account exists in this frontend prototype.
          </p>
          <div className="flex gap-2 justify-end">
            <ActionButton variant="secondary" size="sm" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </ActionButton>
            <ActionButton
              variant="danger"
              size="sm"
              onClick={() => {
                setDeleteModalOpen(false);
                clearLocalWorkspaceData();
              }}
            >
              Clear Local Data
            </ActionButton>
          </div>
        </div>
      </Modal>

      <Modal open={privacyPolicyOpen} onClose={() => setPrivacyPolicyOpen(false)} title="Transformation — Privacy Policy (Prototype Draft)" maxWidth="max-w-2xl">
        <div className="space-y-3 text-xs text-[#263229]/85 dark:text-[#B5C1B5] leading-relaxed">
          <p>
            <strong>1. Prototype Storage Scope:</strong> In this frontend prototype, personal entries (tasks, calendar events, notes, nutrition/fitness estimates, financial logs, prayer entries, and Website Protection lists) are stored locally in your browser’s <code>localStorage</code>.
          </p>
          <p>
            <strong>2. Permissions & AI Context:</strong> You control which workspace categories T-Guide AI may reference under Privacy & Security. No live third-party tracking, ad network, or unrequested GPS/camera tracking is enabled.
          </p>
          <p>
            <strong>3. Data Export & Removal:</strong> You can export your JSON workspace anytime or clear local browser data completely. Before public launch, a formal Privacy Policy and backend erasure pipeline will be published by the platform owner.
          </p>
          <div className="pt-2 flex justify-end">
            <ActionButton size="sm" onClick={() => setPrivacyPolicyOpen(false)}>Close</ActionButton>
          </div>
        </div>
      </Modal>

      <Modal open={termsOpen} onClose={() => setTermsOpen(false)} title="Transformation — Terms of Use (Prototype Draft)" maxWidth="max-w-2xl">
        <div className="space-y-3 text-xs text-[#263229]/85 dark:text-[#B5C1B5] leading-relaxed">
          <p>
            <strong>1. Purpose & Non-Advisory Boundaries:</strong> Transformation is a general personal development and life-management environment. Nutrition/calorie entries are personal estimates (not medical advice), and financial records are personal budgeting tools (not banking or financial advisory services).
          </p>
          <p>
            <strong>2. Prototype Feature Limitations:</strong> Device-level website blocking, native iOS/Android widgets, operating-system push alarms, and licensed scripture/media APIs are demonstration interfaces pending backend and native integration.
          </p>
          <p>
            <strong>3. Content Ownership:</strong> Authorised publications, NECO Network YouTube links, and Legacy Centre materials remain subject to owner rights and distribution permissions.
          </p>
          <div className="pt-2 flex justify-end">
            <ActionButton size="sm" onClick={() => setTermsOpen(false)}>Close</ActionButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
