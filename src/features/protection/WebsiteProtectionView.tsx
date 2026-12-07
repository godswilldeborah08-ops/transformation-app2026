import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit3,
  Globe,
  Info,
  Loader2,
  Pause,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  EmptyState,
  Modal,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import {
  ProtectedWebsite,
  ProtectionActivityEntry,
  WeekdayCode,
} from '../../types/transformation';

type ProtectionTab = 'dashboard' | 'websites' | 'schedule' | 'activity';

const WEEKDAYS: WeekdayCode[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const WEBSITE_CATEGORIES: ProtectedWebsite['category'][] = [
  'Social Media Feeds',
  'Video Streaming',
  'News & Forums',
  'Shopping & Entertainment',
  'Other Distractions',
];

function formatNowTimestamp(): string {
  const now = new Date();
  const iso = now.toISOString().split('T')[0];
  const hhmm = now.toTimeString().slice(0, 5);
  return `${iso} · ${hhmm}`;
}

function normalizeAndValidateDomain(
  rawInput: string
): { valid: true; domain: string } | { valid: false; error: string } {
  const trimmed = rawInput.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a website domain (for example, social-feed.example).' };
  }
  if (/\s/.test(trimmed)) {
    return { valid: false, error: 'Website domains cannot contain spaces.' };
  }

  let cleaned = trimmed.replace(/^https?:\/\//, '');
  cleaned = cleaned.split('/')[0].split('?')[0].split('#')[0];
  cleaned = cleaned.replace(/^www\./, '');
  cleaned = cleaned.replace(/:\d+$/, '');

  if (!cleaned.includes('.')) {
    return {
      valid: false,
      error: 'Please enter a complete domain including extension (for example, example.com).',
    };
  }

  const domainRegex = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;
  if (!domainRegex.test(cleaned)) {
    return {
      valid: false,
      error: 'Enter a valid domain format such as example.com or news.example.org.',
    };
  }

  return { valid: true, domain: cleaned };
}

function computeScheduleDurationHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(sm) || Number.isNaN(eh) || Number.isNaN(em)) return 0;
  const startMins = sh * 60 + sm;
  let endMins = eh * 60 + em;
  if (endMins <= startMins) {
    endMins += 24 * 60;
  }
  return Number(((endMins - startMins) / 60).toFixed(1));
}

export function WebsiteProtectionView() {
  const { state, setState, notify } = useApp();
  const wp = state.websiteProtection;

  const [activeTab, setActiveTab] = useState<ProtectionTab>('dashboard');
  const [isApplying, setIsApplying] = useState(false);

  // Add website form state
  const [domainInput, setDomainInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<ProtectedWebsite['category']>('Social Media Feeds');
  const [domainError, setDomainError] = useState<string | null>(null);

  // Edit website modal state
  const [editingWebsite, setEditingWebsite] = useState<ProtectedWebsite | null>(null);
  const [editDomain, setEditDomain] = useState('');
  const [editLabel, setEditLabel] = useState('');
  const [editCategory, setEditCategory] = useState<ProtectedWebsite['category']>('Social Media Feeds');
  const [editError, setEditError] = useState<string | null>(null);

  // Confirmation modals
  const [removingWebsite, setRemovingWebsite] = useState<ProtectedWebsite | null>(null);
  const [confirmClearDemoOpen, setConfirmClearDemoOpen] = useState(false);
  const [confirmRemoveScheduleOpen, setConfirmRemoveScheduleOpen] = useState(false);

  // Schedule editor form state
  const [scheduleEnabledDraft, setScheduleEnabledDraft] = useState(wp.schedule.enabled);
  const [startTimeDraft, setStartTimeDraft] = useState(wp.schedule.startTime || '08:00');
  const [endTimeDraft, setEndTimeDraft] = useState(wp.schedule.endTime || '12:00');
  const [daysDraft, setDaysDraft] = useState<WeekdayCode[]>(
    wp.schedule.days.length > 0 ? wp.schedule.days : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  );
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [isEditingSchedule, setIsEditingSchedule] = useState(!wp.schedule.configured);

  const demoCount = wp.websites.filter((w) => w.isDemo).length;

  const runWithBriefFeedback = (fn: () => void) => {
    setIsApplying(true);
    window.setTimeout(() => {
      fn();
      setIsApplying(false);
    }, 180);
  };

  const appendActivity = (
    title: string,
    detail: string,
    kind: ProtectionActivityEntry['kind']
  ): ProtectionActivityEntry => ({
    id: `wpa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: formatNowTimestamp(),
    title,
    detail,
    kind,
  });

  const handleToggleProtection = () => {
    const nextStatus = wp.status === 'Active' ? 'Paused' : 'Active';
    runWithBriefFeedback(() => {
      setState((prev) => ({
        ...prev,
        websiteProtection: {
          ...prev.websiteProtection,
          status: nextStatus,
          activityLog: [
            appendActivity(
              nextStatus === 'Active' ? 'Website Protection Enabled' : 'Website Protection Paused',
              nextStatus === 'Active'
                ? `Protection preferences activated for ${prev.websiteProtection.websites.length} saved website(s).`
                : 'Protection preferences paused by user.',
              'preference_change'
            ),
            ...prev.websiteProtection.activityLog,
          ],
        },
      }));
      notify(nextStatus === 'Active' ? 'Website Protection is now Active' : 'Website Protection paused');
    });
  };

  const handleAddWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    const check = normalizeAndValidateDomain(domainInput);
    if (!check.valid) {
      setDomainError(check.error);
      return;
    }

    const exists = wp.websites.some((w) => w.domain.toLowerCase() === check.domain);
    if (exists) {
      setDomainError(`${check.domain} is already in your protection list.`);
      return;
    }

    setDomainError(null);
    const newSite: ProtectedWebsite = {
      id: `wp-${Date.now()}`,
      domain: check.domain,
      label: labelInput.trim() || undefined,
      category: categoryInput,
      addedAt: new Date().toISOString().split('T')[0],
      isDemo: false,
    };

    runWithBriefFeedback(() => {
      setState((prev) => ({
        ...prev,
        websiteProtection: {
          ...prev.websiteProtection,
          status: prev.websiteProtection.status === 'Not Set Up' ? 'Active' : prev.websiteProtection.status,
          websites: [newSite, ...prev.websiteProtection.websites],
          activityLog: [
            appendActivity(
              `Added Website: ${newSite.domain}`,
              `Added to ${newSite.category} protection list.`,
              'preference_change'
            ),
            ...prev.websiteProtection.activityLog,
          ],
        },
      }));
      setDomainInput('');
      setLabelInput('');
      notify(`Added ${newSite.domain} to protection list`);
    });
  };

  const openEditModal = (site: ProtectedWebsite) => {
    setEditingWebsite(site);
    setEditDomain(site.domain);
    setEditLabel(site.label || '');
    setEditCategory(site.category);
    setEditError(null);
  };

  const handleSaveEditWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWebsite) return;
    const check = normalizeAndValidateDomain(editDomain);
    if (!check.valid) {
      setEditError(check.error);
      return;
    }

    const duplicate = wp.websites.some(
      (w) => w.id !== editingWebsite.id && w.domain.toLowerCase() === check.domain
    );
    if (duplicate) {
      setEditError(`${check.domain} is already listed in another entry.`);
      return;
    }

    runWithBriefFeedback(() => {
      setState((prev) => ({
        ...prev,
        websiteProtection: {
          ...prev.websiteProtection,
          websites: prev.websiteProtection.websites.map((w) =>
            w.id === editingWebsite.id
              ? {
                  ...w,
                  domain: check.domain,
                  label: editLabel.trim() || undefined,
                  category: editCategory,
                  isDemo: false,
                }
              : w
          ),
          activityLog: [
            appendActivity(
              `Updated Website: ${check.domain}`,
              `Updated details for ${check.domain} (${editCategory}).`,
              'preference_change'
            ),
            ...prev.websiteProtection.activityLog,
          ],
        },
      }));
      setEditingWebsite(null);
      notify(`Updated ${check.domain}`);
    });
  };

  const confirmRemoveWebsite = () => {
    if (!removingWebsite) return;
    const target = removingWebsite;
    runWithBriefFeedback(() => {
      setState((prev) => {
        const remaining = prev.websiteProtection.websites.filter((w) => w.id !== target.id);
        const shouldResetStatus =
          remaining.length === 0 && !prev.websiteProtection.schedule.configured;
        return {
          ...prev,
          websiteProtection: {
            ...prev.websiteProtection,
            status: shouldResetStatus ? 'Not Set Up' : prev.websiteProtection.status,
            websites: remaining,
            activityLog: [
              appendActivity(
                `Removed Website: ${target.domain}`,
                `Removed ${target.domain} from your protection list.`,
                'preference_change'
              ),
              ...prev.websiteProtection.activityLog,
            ],
          },
        };
      });
      setRemovingWebsite(null);
      notify(`Removed ${target.domain}`);
    });
  };

  const confirmClearDemoEntries = () => {
    runWithBriefFeedback(() => {
      setState((prev) => {
        const remaining = prev.websiteProtection.websites.filter((w) => !w.isDemo);
        const shouldResetStatus =
          remaining.length === 0 && !prev.websiteProtection.schedule.configured;
        return {
          ...prev,
          websiteProtection: {
            ...prev.websiteProtection,
            status: shouldResetStatus ? 'Not Set Up' : prev.websiteProtection.status,
            websites: remaining,
            activityLog: [
              appendActivity(
                'Cleared Sample Website Entries',
                'Removed all demonstration website entries so you can curate your own list.',
                'preference_change'
              ),
              ...prev.websiteProtection.activityLog,
            ],
          },
        };
      });
      setConfirmClearDemoOpen(false);
      notify('Sample website entries cleared');
    });
  };

  const toggleDraftDay = (day: WeekdayCode) => {
    setDaysDraft((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTimeDraft || !endTimeDraft) {
      setScheduleError('Please select both a start time and an end time.');
      return;
    }
    if (startTimeDraft === endTimeDraft) {
      setScheduleError('Start time and end time cannot be identical.');
      return;
    }
    if (daysDraft.length === 0) {
      setScheduleError('Select at least one day of the week for scheduled protection.');
      return;
    }

    setScheduleError(null);
    const orderedDays = WEEKDAYS.filter((d) => daysDraft.includes(d));

    runWithBriefFeedback(() => {
      setState((prev) => ({
        ...prev,
        websiteProtection: {
          ...prev.websiteProtection,
          status:
            prev.websiteProtection.status === 'Not Set Up'
              ? scheduleEnabledDraft
                ? 'Active'
                : 'Paused'
              : prev.websiteProtection.status,
          schedule: {
            configured: true,
            enabled: scheduleEnabledDraft,
            startTime: startTimeDraft,
            endTime: endTimeDraft,
            days: orderedDays,
          },
          activityLog: [
            appendActivity(
              scheduleEnabledDraft ? 'Saved Protection Schedule' : 'Saved Paused Schedule',
              `${orderedDays.join(', ')} · ${startTimeDraft} – ${endTimeDraft}`,
              'schedule_event'
            ),
            ...prev.websiteProtection.activityLog,
          ],
        },
      }));
      setIsEditingSchedule(false);
      notify('Protection schedule saved');
    });
  };

  const handleToggleScheduleEnabled = () => {
    const nextEnabled = !wp.schedule.enabled;
    setScheduleEnabledDraft(nextEnabled);
    if (!wp.schedule.configured) return;

    runWithBriefFeedback(() => {
      setState((prev) => ({
        ...prev,
        websiteProtection: {
          ...prev.websiteProtection,
          schedule: {
            ...prev.websiteProtection.schedule,
            enabled: nextEnabled,
          },
          activityLog: [
            appendActivity(
              nextEnabled ? 'Scheduled Protection Enabled' : 'Scheduled Protection Disabled',
              `Schedule (${prev.websiteProtection.schedule.startTime}–${prev.websiteProtection.schedule.endTime}) ${
                nextEnabled ? 'turned on' : 'turned off'
              }.`,
              'schedule_event'
            ),
            ...prev.websiteProtection.activityLog,
          ],
        },
      }));
      notify(nextEnabled ? 'Scheduled protection enabled' : 'Scheduled protection disabled');
    });
  };

  const handleRemoveSchedule = () => {
    runWithBriefFeedback(() => {
      setState((prev) => {
        const shouldResetStatus = prev.websiteProtection.websites.length === 0;
        return {
          ...prev,
          websiteProtection: {
            ...prev.websiteProtection,
            status: shouldResetStatus ? 'Not Set Up' : prev.websiteProtection.status,
            schedule: {
              configured: false,
              enabled: false,
              startTime: '08:00',
              endTime: '12:00',
              days: [],
            },
            activityLog: [
              appendActivity(
                'Protection Schedule Removed',
                'Cleared recurring protection schedule.',
                'schedule_event'
              ),
              ...prev.websiteProtection.activityLog,
            ],
          },
        };
      });
      setConfirmRemoveScheduleOpen(false);
      setScheduleEnabledDraft(true);
      setStartTimeDraft('08:00');
      setEndTimeDraft('12:00');
      setDaysDraft(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
      setIsEditingSchedule(true);
      notify('Protection schedule removed');
    });
  };

  const clearDemoActivity = () => {
    setState((prev) => ({
      ...prev,
      websiteProtection: {
        ...prev.websiteProtection,
        activityLog: prev.websiteProtection.activityLog.filter((a) => a.kind !== 'sample_demo'),
      },
    }));
    notify('Sample demonstration activity cleared');
  };

  const weeklyPlannedOverview = useMemo(() => {
    const hoursPerScheduledDay =
      wp.schedule.configured && wp.schedule.enabled
        ? computeScheduleDurationHours(wp.schedule.startTime, wp.schedule.endTime)
        : 0;

    return WEEKDAYS.map((day) => {
      const scheduled =
        wp.status === 'Active' &&
        wp.schedule.configured &&
        wp.schedule.enabled &&
        wp.schedule.days.includes(day);
      return {
        day,
        hours: scheduled ? hoursPerScheduledDay : 0,
        scheduled,
      };
    });
  }, [wp.status, wp.schedule]);

  const maxWeeklyHours = Math.max(8, ...weeklyPlannedOverview.map((d) => d.hours));
  const totalWeeklyHours = weeklyPlannedOverview.reduce((sum, d) => sum + d.hours, 0);

  const scheduleSummaryText = wp.schedule.configured
    ? `${wp.schedule.days.join(', ')} · ${wp.schedule.startTime} – ${wp.schedule.endTime}`
    : 'Not configured yet';

  const statusBadge =
    wp.status === 'Active' ? (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-[#EEF5E7] text-[#174B24] border border-[#398B18]/25 dark:bg-[#2B3A30] dark:text-[#A5D977] dark:border-[#70B92C]/40">
        <ShieldCheck className="w-3.5 h-3.5 text-[#398B18] dark:text-[#70B92C]" />
        Active
      </span>
    ) : wp.status === 'Paused' ? (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800/60">
        <Pause className="w-3.5 h-3.5" />
        Paused
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-[#F7F2DF] text-[#263229]/75 border border-[#263229]/15 dark:bg-[#19251C] dark:text-[#B5C1B5] dark:border-[#354439]">
        <ShieldOff className="w-3.5 h-3.5" />
        Not Set Up
      </span>
    );

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Website Protection"
        subtitle="Cultivate calm, distraction-free study and rest routines by organising distracting websites, planning protection windows, and reviewing your protection preferences."
        action={
          <div className="flex items-center gap-2">
            {isApplying && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#398B18] dark:text-[#A5D977]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving…
              </span>
            )}
            {statusBadge}
          </div>
        }
      />

      {/* Honest Scope Notice */}
      <PrototypeNotice>
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#398B18] dark:text-[#A5D977] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#174B24] dark:text-[#F5F7F2]">Prototype Scope Notice:</strong>{' '}
            Your website list, protection schedule, and preference logs are saved locally in this web prototype. Real device-wide or browser-level website blocking cannot run from a standalone web page and requires future native OS integration (iOS Screen Time / Android Digital Wellbeing) or a dedicated browser extension.
          </div>
        </div>
      </PrototypeNotice>

      {/* Sub-navigation */}
      <div className="flex items-center gap-1.5 t-tab-strip pb-1">
        {(
          [
            { id: 'dashboard', label: 'Overview' },
            { id: 'websites', label: `Protected Websites (${wp.websites.length})` },
            { id: 'schedule', label: 'Protection Schedule' },
            { id: 'activity', label: 'Protection Activity' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                : 'bg-white border border-[#263229]/10 text-[#263229]/75 hover:bg-[#EEF5E7] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5] dark:hover:bg-[#2B3A30] dark:hover:text-[#F5F7F2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-5">
          {/* Primary Enable/Pause Card */}
          <SurfaceCard tone={wp.status === 'Active' ? 'sage' : 'white'} className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    wp.status === 'Active'
                      ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                      : wp.status === 'Paused'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#B5C1B5]'
                  }`}
                >
                  {wp.status === 'Active' ? (
                    <ShieldCheck className="w-6 h-6" />
                  ) : wp.status === 'Paused' ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <ShieldOff className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                      {wp.status === 'Active'
                        ? 'Protection Preferences Are Active'
                        : wp.status === 'Paused'
                        ? 'Protection Preferences Are Paused'
                        : 'Set Up Your Website Protection Plan'}
                    </h3>
                  </div>
                  <p className="text-sm text-[#263229]/75 dark:text-[#B5C1B5] mt-1 max-w-2xl leading-relaxed">
                    {wp.status === 'Active'
                      ? 'Your focus boundaries are enabled. Stay intentional during scheduled study and rest hours—every small habit strengthens clarity.'
                      : wp.status === 'Paused'
                      ? 'Your protection list and schedule remain safely saved. Resume whenever you are ready to return to your focus rhythm.'
                      : 'Add distracting websites you want to step back from and choose a recurring focus schedule to activate your plan.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {wp.status === 'Not Set Up' ? (
                  <>
                    <ActionButton onClick={() => setActiveTab('websites')}>
                      <Plus className="w-4 h-4" />
                      Add Websites
                    </ActionButton>
                    <ActionButton variant="secondary" onClick={() => setActiveTab('schedule')}>
                      <CalendarClock className="w-4 h-4" />
                      Set Schedule
                    </ActionButton>
                  </>
                ) : (
                  <ActionButton
                    onClick={handleToggleProtection}
                    disabled={isApplying}
                    variant={wp.status === 'Active' ? 'secondary' : 'primary'}
                    className={wp.status === 'Active' ? 'bg-white dark:bg-[#223027]' : ''}
                  >
                    {wp.status === 'Active' ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Pause Protection
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Enable Protection
                      </>
                    )}
                  </ActionButton>
                )}
              </div>
            </div>
          </SurfaceCard>

          {/* Summary Stat Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SurfaceCard>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#263229]/65 dark:text-[#89988B]">
                  Protected Websites
                </span>
                <Globe className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
              </div>
              <div className="text-2xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">
                {wp.websites.length}
              </div>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1">
                {demoCount > 0
                  ? `${demoCount} sample ${demoCount === 1 ? 'entry' : 'entries'} included (editable)`
                  : wp.websites.length === 0
                  ? 'No websites added yet'
                  : 'Custom website entries saved'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('websites')}
                className="mt-3 text-xs font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
              >
                Manage Websites →
              </button>
            </SurfaceCard>

            <SurfaceCard>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#263229]/65 dark:text-[#89988B]">
                  Protection Schedule
                </span>
                <CalendarClock className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
              </div>
              <div className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                {wp.schedule.configured
                  ? wp.schedule.enabled
                    ? `${wp.schedule.startTime} – ${wp.schedule.endTime}`
                    : 'Schedule Paused'
                  : 'Not Set Up'}
              </div>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1">
                {wp.schedule.configured
                  ? `${wp.schedule.days.join(', ')}`
                  : 'Choose quiet hours and active days'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('schedule')}
                className="mt-3 text-xs font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
              >
                Configure Schedule →
              </button>
            </SurfaceCard>

            <SurfaceCard>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#263229]/65 dark:text-[#89988B]">
                  Weekly Focus Commitment
                </span>
                <Activity className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
              </div>
              <div className="text-2xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">
                {totalWeeklyHours.toFixed(1)}h
              </div>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1">
                Planned scheduled hours this week
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('activity')}
                className="mt-3 text-xs font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
              >
                View Activity Log →
              </button>
            </SurfaceCard>
          </div>

          {/* Weekly Activity Overview */}
          <SurfaceCard>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                  Weekly Schedule Overview
                </h3>
                <p className="text-xs text-[#263229]/65 dark:text-[#89988B]">
                  Planned protection hours per day based on your active schedule (prototype preference preview — no browser traffic intercepted)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end pt-2">
              {weeklyPlannedOverview.map((d) => {
                const heightPct = d.hours > 0 ? Math.max(18, Math.round((d.hours / maxWeeklyHours) * 100)) : 8;
                return (
                  <div key={d.day} className="flex flex-col items-center gap-2">
                    <span className="text-[11px] font-mono-num text-[#263229]/70 dark:text-[#B5C1B5]">
                      {d.hours > 0 ? `${d.hours}h` : '—'}
                    </span>
                    <div className="w-full h-24 rounded-xl bg-[#EEF5E7]/75 dark:bg-[#19251C] border border-[#263229]/8 dark:border-[#354439] flex items-end p-1">
                      <div
                        className={`w-full rounded-lg transition-all duration-300 ${
                          d.scheduled
                            ? 'bg-[#398B18] dark:bg-[#70B92C]'
                            : 'bg-[#263229]/15 dark:bg-[#354439]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#174B24] dark:text-[#F5F7F2]">
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* 2. PROTECTED WEBSITES MANAGEMENT */}
      {activeTab === 'websites' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <SurfaceCard className="lg:col-span-5">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-1">
              Add Protected Website
            </h3>
            <p className="text-xs text-[#263229]/65 dark:text-[#89988B] mb-4">
              Enter a website domain you want to step away from during focus and rest routines.
            </p>

            <form onSubmit={handleAddWebsite} className="space-y-3" noValidate>
              <div>
                <label
                  htmlFor="wp-domain-input"
                  className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
                >
                  Website Domain
                </label>
                <input
                  id="wp-domain-input"
                  type="text"
                  value={domainInput}
                  onChange={(e) => {
                    setDomainInput(e.target.value);
                    if (domainError) setDomainError(null);
                  }}
                  placeholder="e.g. social-feed.example"
                  aria-invalid={Boolean(domainError)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                />
                {domainError && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-1.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{domainError}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="wp-label-input"
                  className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
                >
                  Friendly Label (Optional)
                </label>
                <input
                  id="wp-label-input"
                  type="text"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  placeholder="e.g. Morning Social Feed"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="wp-category-select"
                  className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
                >
                  Category
                </label>
                <select
                  id="wp-category-select"
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value as ProtectedWebsite['category'])}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
                >
                  {WEBSITE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <ActionButton type="submit" disabled={isApplying} className="w-full">
                <Plus className="w-4 h-4" />
                Add Website
              </ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                  Saved Websites ({wp.websites.length})
                </h3>
                <p className="text-xs text-[#263229]/65 dark:text-[#89988B]">
                  Edit or remove any entry at any time.
                </p>
              </div>
              {demoCount > 0 && (
                <ActionButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmClearDemoOpen(true)}
                >
                  Clear Sample Entries
                </ActionButton>
              )}
            </div>

            {wp.websites.length === 0 ? (
              <EmptyState
                icon={<Globe className="w-5 h-5" />}
                title="No websites in your protection list"
                description="Add a website domain using the form to start organising the sites you want to limit during focus hours."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {wp.websites.map((site) => (
                  <div
                    key={site.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">
                          {site.domain}
                        </span>
                        {site.isDemo && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#F7F2DF] text-[#263229]/75 border border-[#263229]/10 dark:bg-[#19251C] dark:text-[#B5C1B5] dark:border-[#354439]">
                            Sample Entry · Editable
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-0.5">
                        {site.label ? `${site.label} · ` : ''}
                        {site.category} · Added {site.addedAt}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <ActionButton
                        size="sm"
                        variant="secondary"
                        onClick={() => openEditModal(site)}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </ActionButton>
                      <ActionButton
                        size="sm"
                        variant="danger"
                        onClick={() => setRemovingWebsite(site)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </ActionButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}

      {/* 3. PROTECTION SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <SurfaceCard className="lg:col-span-5">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-1">
              Saved Schedule Summary
            </h3>
            <p className="text-xs text-[#263229]/65 dark:text-[#89988B] mb-4">
              Your recurring quiet focus window configuration.
            </p>

            {!wp.schedule.configured ? (
              <EmptyState
                icon={<CalendarClock className="w-5 h-5" />}
                title="No protection schedule saved"
                description="Choose a start time, end time, and active days to define when you prefer distraction-free focus."
              />
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#EEF5E7]/70 dark:bg-[#2B3A30] border border-[#398B18]/20 dark:border-[#354439] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-[#263229]/65 dark:text-[#B5C1B5]">
                        Scheduled Protection
                      </div>
                      <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                        {wp.schedule.enabled ? 'Enabled' : 'Disabled'}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={wp.schedule.enabled}
                      aria-label="Toggle scheduled protection"
                      onClick={handleToggleScheduleEnabled}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                        wp.schedule.enabled
                          ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                          : 'bg-white text-[#174B24] border border-[#263229]/15 dark:bg-[#19251C] dark:text-[#B5C1B5] dark:border-[#354439]'
                      }`}
                    >
                      {wp.schedule.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>

                  <div className="pt-2 border-t border-[#263229]/10 dark:border-[#354439] text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[#263229]/70 dark:text-[#B5C1B5]">Time Window</span>
                      <span className="font-mono-num font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                        {wp.schedule.startTime} – {wp.schedule.endTime} (
                        {computeScheduleDurationHours(wp.schedule.startTime, wp.schedule.endTime)}h)
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#263229]/70 dark:text-[#B5C1B5]">Active Days</span>
                      <span className="font-medium text-[#174B24] dark:text-[#F5F7F2] text-right">
                        {wp.schedule.days.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setScheduleEnabledDraft(wp.schedule.enabled);
                      setStartTimeDraft(wp.schedule.startTime);
                      setEndTimeDraft(wp.schedule.endTime);
                      setDaysDraft(wp.schedule.days);
                      setIsEditingSchedule(true);
                    }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Schedule
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmRemoveScheduleOpen(true)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Schedule
                  </ActionButton>
                </div>
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-7">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                  {wp.schedule.configured && !isEditingSchedule
                    ? 'Modify Schedule Window'
                    : 'Configure Protection Schedule'}
                </h3>
                <p className="text-xs text-[#263229]/65 dark:text-[#89988B]">
                  Choose your preferred time window and active days of the week.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] px-4 py-3">
                <div>
                  <div className="text-sm font-medium text-[#174B24] dark:text-[#F5F7F2]">
                    Enable Scheduled Protection
                  </div>
                  <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">
                    Turn recurring schedule active upon saving
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={scheduleEnabledDraft}
                  aria-label="Enable scheduled protection in draft"
                  onClick={() => setScheduleEnabledDraft((v) => !v)}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                    scheduleEnabledDraft
                      ? 'bg-[#398B18] dark:bg-[#70B92C]'
                      : 'bg-[#263229]/20 dark:bg-[#354439]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      scheduleEnabledDraft ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="wp-start-time"
                    className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
                  >
                    Start Time
                  </label>
                  <input
                    id="wp-start-time"
                    type="time"
                    value={startTimeDraft}
                    onChange={(e) => {
                      setStartTimeDraft(e.target.value);
                      if (scheduleError) setScheduleError(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="wp-end-time"
                    className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
                  >
                    End Time
                  </label>
                  <input
                    id="wp-end-time"
                    type="time"
                    value={endTimeDraft}
                    onChange={(e) => {
                      setEndTimeDraft(e.target.value);
                      if (scheduleError) setScheduleError(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-[#174B24] dark:text-[#F5F7F2]">
                    Days of the Week
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setDaysDraft(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])}
                      className="text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                    >
                      Weekdays
                    </button>
                    <span className="text-[#263229]/30 dark:text-[#354439]">·</span>
                    <button
                      type="button"
                      onClick={() => setDaysDraft([...WEEKDAYS])}
                      className="text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                    >
                      Every Day
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {WEEKDAYS.map((day) => {
                    const selected = daysDraft.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          toggleDraftDay(day);
                          if (scheduleError) setScheduleError(null);
                        }}
                        className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#398B18] text-white border-[#398B18] dark:bg-[#70B92C] dark:text-[#111A14] dark:border-[#70B92C]'
                            : 'bg-[#FFFBEA] text-[#263229]/75 border-[#263229]/15 hover:bg-[#EEF5E7] dark:bg-[#19251C] dark:text-[#B5C1B5] dark:border-[#354439] dark:hover:bg-[#2B3A30]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {scheduleError && (
                <p
                  role="alert"
                  className="text-xs text-red-700 dark:text-red-300 flex items-start gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{scheduleError}</span>
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <ActionButton type="submit" disabled={isApplying}>
                  <CheckCircle2 className="w-4 h-4" />
                  Save Schedule
                </ActionButton>
                {startTimeDraft > endTimeDraft && (
                  <span className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#398B18] dark:text-[#A5D977]" />
                    Overnight wind-down window ({computeScheduleDurationHours(startTimeDraft, endTimeDraft)}h)
                  </span>
                )}
              </div>
            </form>
          </SurfaceCard>
        </div>
      )}

      {/* 4. PROTECTION ACTIVITY */}
      {activeTab === 'activity' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SurfaceCard>
              <div className="text-xs font-medium text-[#263229]/65 dark:text-[#89988B]">
                Current Preferences
              </div>
              <div className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">
                Status: {wp.status}
              </div>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1">
                {wp.websites.length} listed {wp.websites.length === 1 ? 'website' : 'websites'}
              </p>
            </SurfaceCard>

            <SurfaceCard>
              <div className="text-xs font-medium text-[#263229]/65 dark:text-[#89988B]">
                Scheduled Period
              </div>
              <div className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">
                {wp.schedule.configured && wp.schedule.enabled
                  ? `${wp.schedule.startTime} – ${wp.schedule.endTime}`
                  : wp.schedule.configured
                  ? 'Schedule Disabled'
                  : 'None Configured'}
              </div>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1 truncate">
                {scheduleSummaryText}
              </p>
            </SurfaceCard>

            <SurfaceCard>
              <div className="text-xs font-medium text-[#263229]/65 dark:text-[#89988B]">
                Weekly Summary
              </div>
              <div className="text-base font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">
                {totalWeeklyHours.toFixed(1)} hrs scheduled / week
              </div>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1">
                {weeklyPlannedOverview.filter((d) => d.scheduled).length} active focus days
              </p>
            </SurfaceCard>
          </div>

          <SurfaceCard>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                  Preference & Demonstration Activity Log
                </h3>
                <p className="text-xs text-[#263229]/65 dark:text-[#89988B]">
                  Recorded actions reflect your actual changes in this app. Sample entries are clearly marked as demonstration data—no live network blocking occurs in the browser.
                </p>
              </div>
              {wp.activityLog.some((a) => a.kind === 'sample_demo') && (
                <ActionButton size="sm" variant="ghost" onClick={clearDemoActivity}>
                  Clear Sample Logs
                </ActionButton>
              )}
            </div>

            {wp.activityLog.length === 0 ? (
              <EmptyState
                icon={<Activity className="w-5 h-5" />}
                title="No activity recorded yet"
                description="Changes to your protection status, website list, or schedule will appear here automatically."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {wp.activityLog.map((entry) => (
                  <div key={entry.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                          {entry.title}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            entry.kind === 'sample_demo'
                              ? 'bg-[#F7F2DF] text-[#263229]/75 border border-[#263229]/10 dark:bg-[#19251C] dark:text-[#B5C1B5] dark:border-[#354439]'
                              : 'bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#A5D977]'
                          }`}
                        >
                          {entry.kind === 'sample_demo'
                            ? 'Sample Demonstration Activity'
                            : entry.kind === 'schedule_event'
                            ? 'User Schedule Action'
                            : 'User Preference Action'}
                        </span>
                      </div>
                      <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] mt-1">
                        {entry.detail}
                      </p>
                    </div>
                    <span className="text-xs font-mono-num text-[#263229]/55 dark:text-[#89988B] shrink-0">
                      {entry.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}

      {/* Edit Website Modal */}
      <Modal
        open={Boolean(editingWebsite)}
        onClose={() => setEditingWebsite(null)}
        title="Edit Protected Website"
      >
        <form onSubmit={handleSaveEditWebsite} className="space-y-4">
          <div>
            <label
              htmlFor="wp-edit-domain"
              className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
            >
              Website Domain
            </label>
            <input
              id="wp-edit-domain"
              type="text"
              value={editDomain}
              onChange={(e) => {
                setEditDomain(e.target.value);
                if (editError) setEditError(null);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
            />
            {editError && (
              <p role="alert" className="mt-1.5 text-xs text-red-700 dark:text-red-300 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {editError}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="wp-edit-label"
              className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
            >
              Friendly Label (Optional)
            </label>
            <input
              id="wp-edit-label"
              type="text"
              value={editLabel}
              onChange={(e) => setEditLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="wp-edit-category"
              className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
            >
              Category
            </label>
            <select
              id="wp-edit-category"
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value as ProtectedWebsite['category'])}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
            >
              {WEBSITE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <ActionButton variant="ghost" onClick={() => setEditingWebsite(null)}>
              Cancel
            </ActionButton>
            <ActionButton type="submit">Save Changes</ActionButton>
          </div>
        </form>
      </Modal>

      {/* Confirm Remove Website Modal */}
      <Modal
        open={Boolean(removingWebsite)}
        onClose={() => setRemovingWebsite(null)}
        title="Confirm Website Removal"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5]">
            Are you sure you want to remove{' '}
            <strong className="text-[#174B24] dark:text-[#F5F7F2] font-mono-num">
              {removingWebsite?.domain}
            </strong>{' '}
            from your protection list? You can re-add it anytime.
          </p>
          <div className="flex justify-end gap-2">
            <ActionButton variant="ghost" onClick={() => setRemovingWebsite(null)}>
              Cancel
            </ActionButton>
            <ActionButton variant="danger" onClick={confirmRemoveWebsite}>
              Remove Website
            </ActionButton>
          </div>
        </div>
      </Modal>

      {/* Confirm Clear Sample Websites Modal */}
      <Modal
        open={confirmClearDemoOpen}
        onClose={() => setConfirmClearDemoOpen(false)}
        title="Clear Sample Entries"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5]">
            Remove all sample demonstration entries from your protection list? Your custom added websites will remain untouched.
          </p>
          <div className="flex justify-end gap-2">
            <ActionButton variant="ghost" onClick={() => setConfirmClearDemoOpen(false)}>
              Cancel
            </ActionButton>
            <ActionButton variant="danger" onClick={confirmClearDemoEntries}>
              Clear Sample Entries
            </ActionButton>
          </div>
        </div>
      </Modal>

      {/* Confirm Remove Schedule Modal */}
      <Modal
        open={confirmRemoveScheduleOpen}
        onClose={() => setConfirmRemoveScheduleOpen(false)}
        title="Remove Protection Schedule"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 text-sm text-[#263229]/80 dark:text-[#B5C1B5]">
            <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <p>
              Remove your recurring protection schedule ({scheduleSummaryText})? You can set up a new schedule whenever you are ready.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <ActionButton variant="ghost" onClick={() => setConfirmRemoveScheduleOpen(false)}>
              Cancel
            </ActionButton>
            <ActionButton variant="danger" onClick={handleRemoveSchedule}>
              Remove Schedule
            </ActionButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
