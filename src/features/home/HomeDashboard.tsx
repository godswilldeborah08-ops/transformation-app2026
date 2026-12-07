import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Droplets,
  GraduationCap,
  Headphones,
  MessageSquare,
  NotebookPen,
  Play,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wallet,
  Youtube,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_SHORTCUTS } from '../../data/shortcutsMeta';
import {
  ActionButton,
  EmptyState,
  Modal,
  ProgressBar,
  ProgressRing,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { DashboardSectionId, ShortcutId } from '../../types/transformation';

const DASHBOARD_SECTION_META: {
  id: DashboardSectionId;
  label: string;
  description: string;
  colSpan: string;
  optional?: boolean;
}[] = [
  {
    id: 'quick_access',
    label: 'Quick-Access Feature Grid',
    description: '12-shortcut launcher across Transformation divisions',
    colSpan: 'lg:col-span-12',
  },
  {
    id: 'today_overview',
    label: 'Today’s Overview',
    description: 'Top priorities, upcoming events, open tasks, and active reminders',
    colSpan: 'lg:col-span-7',
  },
  {
    id: 'personal_progress',
    label: 'Personal Progress',
    description: 'Water intake, habit rate, study focus, goals, and Website Protection',
    colSpan: 'lg:col-span-5',
  },
  {
    id: 'spiritual_daily',
    label: 'Daily Spiritual Content',
    description: 'Daily scripture, confession, save, and clipboard sharing',
    colSpan: 'lg:col-span-5',
  },
  {
    id: 'featured_media',
    label: 'Featured Daily Transformation Episode',
    description: 'Latest episode highlight with Library & NECO Network shortcuts',
    colSpan: 'lg:col-span-4',
  },
  {
    id: 'tguide_entry',
    label: 'T-Guide AI Entry Card',
    description: 'Direct access to T-Guide AI and The Legacy Centre',
    colSpan: 'lg:col-span-3',
  },
  {
    id: 'academic_progress',
    label: 'Academic Progress (Optional Widget)',
    description: 'Open assignments, next exam countdown, and study minutes',
    colSpan: 'lg:col-span-6',
    optional: true,
  },
  {
    id: 'financial_overview',
    label: 'Financial Overview (Optional Widget)',
    description: 'Available balance, budget utilisation, and unpaid bills count',
    colSpan: 'lg:col-span-6',
    optional: true,
  },
  {
    id: 'recent_notes',
    label: 'Recent Notes (Optional Widget)',
    description: 'Latest pinned and edited personal notepad entries',
    colSpan: 'lg:col-span-6',
    optional: true,
  },
  {
    id: 'reading_progress',
    label: 'Reading & Ebook Progress (Optional Widget)',
    description: 'In-progress Ebooks, study reading pages, and Bible plan progress',
    colSpan: 'lg:col-span-6',
    optional: true,
  },
];

export function HomeDashboard() {
  const { state, setState, navigateTo, openShortcut, notify, restoreDefaultDashboard } = useApp();
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const todayIso = new Date().toISOString().split('T')[0];
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const todayWaterMl = state.waterLogs
    .filter((w) => w.date === todayIso)
    .reduce((sum, w) => sum + w.amountMl, 0);
  const waterPct = Math.round((todayWaterMl / state.user.preferences.waterTargetMl) * 100);

  const habitsDoneToday = state.habits.filter((h) => h.completedDates.includes(todayIso)).length;
  const habitsPct = state.habits.length > 0 ? Math.round((habitsDoneToday / state.habits.length) * 100) : 0;

  const avgGoalPct =
    state.goals.length > 0
      ? Math.round(state.goals.reduce((s, g) => s + g.progress, 0) / state.goals.length)
      : 0;

  const todayEvents = state.events.filter((e) => e.date === todayIso);
  const openTasks = state.tasks.filter((t) => !t.completed).slice(0, 4);
  const activeAlarms = state.alarms.filter((a) => a.enabled).slice(0, 3);
  const latestEpisode = state.episodes[0];

  const isVisible = (id: DashboardSectionId) => state.user.dashboardSections.includes(id);

  const toggleSection = (id: DashboardSectionId) => {
    setState((prev) => {
      const current = prev.user.dashboardSections;
      const next = current.includes(id)
        ? current.filter((s) => s !== id)
        : [...current, id];
      return { ...prev, user: { ...prev.user, dashboardSections: next } };
    });
  };

  const moveSection = (id: DashboardSectionId, direction: -1 | 1) => {
    setState((prev) => {
      const current = [...prev.user.dashboardSections];
      const idx = current.indexOf(id);
      if (idx === -1) return prev;
      const nextIdx = idx + direction;
      if (nextIdx < 0 || nextIdx >= current.length) return prev;
      [current[idx], current[nextIdx]] = [current[nextIdx], current[idx]];
      return { ...prev, user: { ...prev.user, dashboardSections: current } };
    });
  };

  const toggleShortcut = (id: ShortcutId) => {
    setState((prev) => {
      const current = prev.user.enabledShortcuts;
      const next = current.includes(id)
        ? current.filter((s) => s !== id)
        : [...current, id];
      return { ...prev, user: { ...prev.user, enabledShortcuts: next } };
    });
  };

  const quickLogWater = (amountMl: number) => {
    const nowTime = new Date().toTimeString().slice(0, 5);
    setState((prev) => ({
      ...prev,
      waterLogs: [
        ...prev.waterLogs,
        { id: `w-${Date.now()}`, date: todayIso, amountMl, time: nowTime },
      ],
    }));
    notify(`Logged +${amountMl} ml water`);
  };

  const toggleTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const saveDailyVerse = () => {
    const ref = state.dailySpiritual.verseReference;
    const already = state.savedVerses.some((v) => `${v.book} ${v.chapter}:${v.verse}` === ref.split(' ')[0]);
    if (already) {
      notify('Daily verse is already in your Saved Verses');
      return;
    }
    setState((prev) => ({
      ...prev,
      savedVerses: [
        {
          id: `sv-${Date.now()}`,
          book: 'Romans',
          chapter: 12,
          verse: 2,
          text: prev.dailySpiritual.verseText,
          note: 'Saved from Home Daily Spiritual Content',
        },
        ...prev.savedVerses,
      ],
    }));
    notify('Saved daily scripture to Spiritual Development');
  };

  const shareDailyVerse = async () => {
    const text = `"${state.dailySpiritual.verseText}" — ${state.dailySpiritual.verseReference}`;
    try {
      await navigator.clipboard.writeText(text);
      notify('Daily verse copied to clipboard for sharing');
    } catch {
      notify('Share preview ready: ' + state.dailySpiritual.verseReference);
    }
  };

  const displayedShortcuts = ALL_SHORTCUTS.filter((sc) =>
    state.user.enabledShortcuts.includes(sc.id)
  );

  // Derived data for optional compact widgets
  const cur = state.user.preferences.currencySymbol;
  const totalIncome = state.transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = state.transactions.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
  const totalBudget = state.budgets.reduce((s, b) => s + b.limit, 0);
  const budgetPct = totalBudget > 0 ? Math.round((totalExpense / totalBudget) * 100) : 0;
  const pendingBills = state.bills.filter((b) => !b.paid).length;
  const openAssignments = state.assignments.filter((a) => a.status !== 'Submitted');
  const nextExam = state.exams[0];
  const nextExamDays = nextExam
    ? Math.max(0, Math.ceil((new Date(nextExam.date + 'T00:00:00').getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000))
    : null;
  const recentNotes = [...state.notes].sort((a, b) => Number(b.pinned) - Number(a.pinned)).slice(0, 3);
  const readingBooks = state.ebooks.filter((b) => b.inReadingList).slice(0, 2);

  const renderSection = (sectionId: DashboardSectionId) => {
    switch (sectionId) {
      case 'quick_access':
        return (
          <section key="quick_access" className="lg:col-span-12" aria-label="Quick Access Shortcuts">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">Quick Access</h2>
              <button
                type="button"
                onClick={() => navigateTo('profile', 'widgets')}
                className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
              >
                Configure Home-Screen Widgets →
              </button>
            </div>
            {displayedShortcuts.length === 0 ? (
              <SurfaceCard padding="p-4">
                <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5]">
                  No quick-access shortcuts selected. Open Customise Home to turn shortcuts back on.
                </p>
              </SurfaceCard>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {displayedShortcuts.map((sc) => {
                  const Icon = sc.icon;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => openShortcut(sc.id)}
                      className="group bg-white dark:bg-[#223027] rounded-2xl border border-[#263229]/10 dark:border-[#354439] p-3.5 flex flex-col items-start gap-2.5 hover:border-[#398B18]/45 dark:hover:border-[#70B92C]/60 hover:bg-[#EEF5E7]/45 dark:hover:bg-[#2B3A30] transition-colors text-left cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#398B18] dark:text-[#8BCB56] group-hover:bg-[#398B18] dark:group-hover:bg-[#70B92C] group-hover:text-white dark:group-hover:text-[#111A14] transition-colors flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 w-full">
                        <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">{sc.shortLabel}</div>
                        <div className="text-[11px] text-[#263229]/55 dark:text-[#89988B] truncate">{sc.division}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        );

      case 'today_overview':
        return (
          <SurfaceCard key="today_overview" className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2]">Today’s Overview</h2>
                  <p className="text-xs text-[#263229]/65 dark:text-[#89988B]">
                    Priorities, upcoming schedule, open tasks, and active reminders
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('planner', 'tasks')}
                  className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                >
                  All Tasks →
                </button>
              </div>

              <div className="rounded-xl bg-[#EEF5E7]/65 dark:bg-[#2B3A30]/75 p-3.5 mb-4">
                <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Top Priorities</div>
                {state.dailyPlan.topPriorities.length === 0 ? (
                  <p className="text-xs text-[#263229]/60 dark:text-[#89988B]">No priorities set for today.</p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-[#263229]/85 dark:text-[#B5C1B5]">
                    {state.dailyPlan.topPriorities.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono-num text-[#398B18] dark:text-[#A5D977] font-semibold">0{idx + 1}.</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2 flex items-center justify-between">
                    <span>Upcoming Events</span>
                    <button
                      type="button"
                      onClick={() => navigateTo('planner', 'calendar')}
                      className="text-[#398B18] dark:text-[#A5D977] font-medium hover:underline cursor-pointer"
                    >
                      Calendar
                    </button>
                  </div>
                  {todayEvents.length === 0 ? (
                    <p className="text-xs text-[#263229]/60 dark:text-[#89988B] py-2">No events scheduled for today.</p>
                  ) : (
                    <div className="space-y-2">
                      {todayEvents.map((ev) => (
                        <div key={ev.id} className="rounded-xl border border-[#263229]/10 dark:border-[#354439] px-3 py-2 bg-[#FFFBEA]/50 dark:bg-[#19251C]">
                          <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">{ev.title}</div>
                          <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B] font-mono-num mt-0.5">
                            {ev.startTime} – {ev.endTime} · {ev.category}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4">
                    <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-1.5">Active Reminders</div>
                    {activeAlarms.length === 0 ? (
                      <p className="text-xs text-[#263229]/60 dark:text-[#89988B]">No active reminders.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {activeAlarms.map((al) => (
                          <div key={al.id} className="flex items-center justify-between text-xs text-[#263229]/75 dark:text-[#B5C1B5]">
                            <span className="truncate">{al.title}</span>
                            <span className="font-mono-num text-[#398B18] dark:text-[#A5D977] shrink-0 ml-2">{al.time}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Open Tasks</div>
                  <div className="space-y-2">
                    {openTasks.length === 0 ? (
                      <p className="text-xs text-[#263229]/60 dark:text-[#89988B] py-2">All tasks completed.</p>
                    ) : (
                      openTasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          className="w-full text-left flex items-start gap-2.5 rounded-xl border border-[#263229]/10 dark:border-[#354439] px-3 py-2 hover:bg-[#EEF5E7]/50 dark:hover:bg-[#2B3A30] transition-colors cursor-pointer"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#398B18] dark:text-[#70B92C] shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#263229]/35 dark:text-[#89988B] shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] truncate">{task.title}</div>
                            <div className="text-[11px] text-[#263229]/55 dark:text-[#89988B]">
                              {task.priority} · {task.category}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </SurfaceCard>
        );

      case 'personal_progress':
        return (
          <SurfaceCard key="personal_progress" className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2]">Personal Progress</h2>
                  <p className="text-xs text-[#263229]/65 dark:text-[#89988B]">Hydration, daily habits, study, and goals</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('growth', 'habits')}
                  className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                >
                  Details →
                </button>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-[#EEF5E7]/70 dark:bg-[#2B3A30]/75 p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProgressRing percent={waterPct} size={54} strokeWidth={5} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-[#398B18] dark:text-[#8BCB56]" />
                        Water Intake
                      </div>
                      <div className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] font-mono-num mt-0.5">
                        {todayWaterMl} / {state.user.preferences.waterTargetMl} ml
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => quickLogWater(250)}
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#19251C] border border-[#398B18]/25 dark:border-[#354439] text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] hover:bg-[#398B18] dark:hover:bg-[#70B92C] hover:text-white dark:hover:text-[#111A14] transition-colors cursor-pointer"
                    >
                      +250ml
                    </button>
                    <button
                      type="button"
                      onClick={() => quickLogWater(500)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#398B18] dark:bg-[#70B92C] text-xs font-semibold text-white dark:text-[#111A14] hover:bg-[#174B24] dark:hover:bg-[#8BCB56] transition-colors cursor-pointer"
                    >
                      +500ml
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#174B24] dark:text-[#F5F7F2]">Habit Consistency Today</span>
                    <span className="font-mono-num text-[#263229]/75 dark:text-[#B5C1B5]">
                      {habitsDoneToday}/{state.habits.length} ({habitsPct}%)
                    </span>
                  </div>
                  <ProgressBar value={habitsDoneToday} max={Math.max(1, state.habits.length)} />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#174B24] dark:text-[#F5F7F2]">Weekly Study Focus</span>
                    <span className="font-mono-num text-[#263229]/75 dark:text-[#B5C1B5]">
                      {state.studyMinutesTotal} mins logged
                    </span>
                  </div>
                  <ProgressBar value={state.studyMinutesTotal} max={600} color="bg-[#70B92C] dark:bg-[#8BCB56]" />
                </div>

                <div className="pt-2 border-t border-[#263229]/10 dark:border-[#354439]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">
                    <span>Selected Personal Goals</span>
                    <span className="font-mono-num text-[#398B18] dark:text-[#A5D977]">{avgGoalPct}% avg</span>
                  </div>
                  <div className="space-y-2">
                    {state.goals.slice(0, 2).map((g) => (
                      <div key={g.id} className="text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[#263229]/85 dark:text-[#B5C1B5] truncate pr-2">{g.title}</span>
                          <span className="font-mono-num text-[#174B24] dark:text-[#F5F7F2] font-medium shrink-0">{g.progress}%</span>
                        </div>
                        <ProgressBar value={g.progress} height="h-1.5" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">
                        Website Protection · {state.websiteProtection.status}
                      </div>
                      <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B] truncate">
                        {state.websiteProtection.websites.length} listed{' '}
                        {state.websiteProtection.websites.length === 1 ? 'site' : 'sites'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('growth', 'website_protection')}
                    className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline shrink-0 cursor-pointer"
                  >
                    Manage →
                  </button>
                </div>
              </div>
            </div>
          </SurfaceCard>
        );

      case 'spiritual_daily':
        return (
          <SurfaceCard key="spiritual_daily" tone="cream" className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977]">Daily Spiritual Content</span>
                <button
                  type="button"
                  onClick={() => navigateTo('growth', 'spiritual_daily')}
                  className="text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] hover:underline cursor-pointer"
                >
                  Open Hub →
                </button>
              </div>
              <blockquote className="text-sm font-medium text-[#174B24] dark:text-[#F5F7F2] leading-relaxed">
                “{state.dailySpiritual.verseText}”
              </blockquote>
              <p className="mt-1.5 text-xs font-semibold text-[#398B18] dark:text-[#8BCB56]">
                {state.dailySpiritual.verseReference}
              </p>

              <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439]">
                <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                  {state.dailySpiritual.confessionTitle}
                </div>
                <p className="mt-1 text-xs text-[#263229]/80 dark:text-[#B5C1B5] leading-relaxed">
                  {state.dailySpiritual.confessionText}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex items-center gap-2">
              <ActionButton variant="secondary" size="sm" onClick={saveDailyVerse} className="bg-white dark:bg-[#2B3A30]">
                <Bookmark className="w-3.5 h-3.5" />
                Save Verse
              </ActionButton>
              <ActionButton variant="ghost" size="sm" onClick={shareDailyVerse}>
                <Share2 className="w-3.5 h-3.5" />
                Share
              </ActionButton>
            </div>
          </SurfaceCard>
        );

      case 'featured_media':
        return latestEpisode ? (
          <SurfaceCard key="featured_media" className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977]">Daily Transformation with Neco</span>
                <span className="text-xs text-[#263229]/60 dark:text-[#89988B] font-mono-num">Ep. {latestEpisode.episodeNumber}</span>
              </div>

              <div className="rounded-xl bg-[#174B24] dark:bg-[#19251C] border border-transparent dark:border-[#354439] text-white p-4 relative overflow-hidden mb-3">
                <div className="flex items-center justify-between text-[11px] text-[#EEF5E7]/80 dark:text-[#B5C1B5]">
                  <span>{latestEpisode.category}</span>
                  <span className="font-mono-num flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {latestEpisode.duration}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-white leading-snug">
                  {latestEpisode.title}
                </h3>
                <p className="mt-1 text-[11px] text-[#EEF5E7]/75 dark:text-[#89988B]">
                  Published {latestEpisode.publishedAt} · Sample Episode Placeholder
                </p>
              </div>

              <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] line-clamp-2 leading-relaxed">
                {latestEpisode.description}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <ActionButton size="sm" onClick={() => navigateTo('library', 'podcast')} className="flex-1">
                <Play className="w-3.5 h-3.5" />
                Watch Episode
              </ActionButton>
              <ActionButton variant="secondary" size="sm" onClick={() => navigateTo('library', 'neco_network')}>
                <Youtube className="w-3.5 h-3.5" />
                NECO Network
              </ActionButton>
              <ActionButton variant="ghost" size="sm" onClick={() => navigateTo('library', 'ebooks')}>
                <Headphones className="w-3.5 h-3.5" />
                Ebooks
              </ActionButton>
            </div>
          </SurfaceCard>
        ) : null;

      case 'tguide_entry':
        return (
          <SurfaceCard key="tguide_entry" tone="sage" className="lg:col-span-3 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2]">T-Guide AI</h2>
              <p className="mt-1 text-xs text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed">
                Your integrated personal companion for schedules, study plans, habit reflection, budget summaries, and resource discovery.
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <ActionButton className="w-full" size="sm" onClick={() => navigateTo('tguide')}>
                <MessageSquare className="w-3.5 h-3.5" />
                Ask T-Guide AI
              </ActionButton>
              <button
                type="button"
                onClick={() => navigateTo('profile', 'legacy')}
                className="w-full text-center text-xs font-medium text-[#174B24] dark:text-[#A5D977] hover:underline py-1 cursor-pointer"
              >
                Visit The Legacy Centre →
              </button>
            </div>
          </SurfaceCard>
        );

      case 'academic_progress':
        return (
          <SurfaceCard key="academic_progress" className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  Academic Progress
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTo('planner', 'student')}
                  className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                >
                  Student Planner →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5 mb-3">
                <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
                  <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">Open Work</div>
                  <div className="text-lg font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">{openAssignments.length}</div>
                </div>
                <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
                  <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">Next Exam</div>
                  <div className="text-lg font-semibold font-mono-num text-[#398B18] dark:text-[#A5D977]">
                    {nextExamDays !== null ? `${nextExamDays}d` : '—'}
                  </div>
                </div>
                <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
                  <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">Study Time</div>
                  <div className="text-lg font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">{state.studyMinutesTotal}m</div>
                </div>
              </div>
              <div className="space-y-1.5">
                {openAssignments.slice(0, 2).map((a) => (
                  <div key={a.id} className="text-xs flex items-center justify-between gap-2 text-[#263229]/80 dark:text-[#B5C1B5]">
                    <span className="truncate">{a.courseCode} · {a.title}</span>
                    <span className="font-mono-num text-[#398B18] dark:text-[#A5D977] shrink-0">{a.dueDate}</span>
                  </div>
                ))}
              </div>
            </div>
          </SurfaceCard>
        );

      case 'financial_overview':
        return (
          <SurfaceCard key="financial_overview" className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  Financial Overview
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTo('planner', 'finance')}
                  className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                >
                  Open Finance →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5 mb-3">
                <div className="rounded-xl bg-[#EEF5E7]/70 dark:bg-[#2B3A30]/75 p-3">
                  <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">Balance</div>
                  <div className="text-lg font-semibold font-mono-num text-[#398B18] dark:text-[#A5D977]">
                    {cur}{(totalIncome - totalExpense).toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
                  <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">Budget Used</div>
                  <div className="text-lg font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">{budgetPct}%</div>
                </div>
                <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
                  <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">Due Bills</div>
                  <div className="text-lg font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">{pendingBills}</div>
                </div>
              </div>
              <p className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">
                Personal record-keeping summary across {state.transactions.length} transactions and {state.savingsGoals.length} savings goals.
              </p>
            </div>
          </SurfaceCard>
        );

      case 'recent_notes':
        return (
          <SurfaceCard key="recent_notes" className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <NotebookPen className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  Recent Notes
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTo('planner', 'notepad')}
                  className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                >
                  Open Notepad →
                </button>
              </div>
              {recentNotes.length === 0 ? (
                <p className="text-xs text-[#263229]/60 dark:text-[#89988B]">No notes saved yet.</p>
              ) : (
                <div className="space-y-2">
                  {recentNotes.map((note) => (
                    <div key={note.id} className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] px-3 py-2">
                      <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">{note.title}</div>
                      <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B] mt-0.5 truncate">
                        {note.notebook} · Updated {note.updatedAt}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SurfaceCard>
        );

      case 'reading_progress':
        return (
          <SurfaceCard key="reading_progress" className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  Reading Progress
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTo('library', 'ebooks')}
                  className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
                >
                  Ebook Library →
                </button>
              </div>
              <div className="space-y-3">
                {readingBooks.map((book) => (
                  <div key={book.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#174B24] dark:text-[#F5F7F2] truncate pr-2">{book.title}</span>
                      <span className="font-mono-num text-[#398B18] dark:text-[#A5D977] shrink-0">{book.progressPercent}%</span>
                    </div>
                    <ProgressBar value={book.progressPercent} height="h-1.5" />
                  </div>
                ))}
                <div className="pt-2 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between text-xs text-[#263229]/70 dark:text-[#B5C1B5]">
                  <span>7-Day Bible Reading Plan</span>
                  <span className="font-mono-num font-semibold text-[#398B18] dark:text-[#A5D977]">
                    {state.readingPlanDays.length}/7 days complete
                  </span>
                </div>
              </div>
            </div>
          </SurfaceCard>
        );

      default:
        return null;
    }
  };

  // Preserve custom order for visible widgets inside the modal list as well
  const orderedSectionsForModal = [
    ...state.user.dashboardSections
      .map((id) => DASHBOARD_SECTION_META.find((m) => m.id === id))
      .filter((m): m is (typeof DASHBOARD_SECTION_META)[number] => Boolean(m)),
    ...DASHBOARD_SECTION_META.filter((m) => !state.user.dashboardSections.includes(m.id)),
  ];

  return (
    <div className="space-y-6">
      {/* A. Welcome Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <p className="text-xs font-medium text-[#398B18] dark:text-[#A5D977]">{formattedDate}</p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1 text-balance">
            {greeting}, {state.user.fullName.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#263229]/70 dark:text-[#B5C1B5] mt-1">
            {state.user.roleTitle} · Stay intentional across your daily commitments and growth rhythms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setCustomizeOpen(true)}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Customise Home
          </ActionButton>
          <ActionButton
            size="sm"
            onClick={() => navigateTo('planner', 'daily')}
          >
            Open Daily Planner
          </ActionButton>
        </div>
      </section>

      {state.user.dashboardSections.length === 0 ? (
        <SurfaceCard>
          <EmptyState
            icon={<SlidersHorizontal className="w-5 h-5" />}
            title="All Home Dashboard sections are hidden"
            description="Show one or more widgets or restore the default Transformation Home arrangement."
            action={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <ActionButton size="sm" onClick={() => setCustomizeOpen(true)}>
                  Customise Home
                </ActionButton>
                <ActionButton size="sm" variant="secondary" onClick={restoreDefaultDashboard}>
                  Restore Default Layout
                </ActionButton>
              </div>
            }
          />
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {state.user.dashboardSections.map((sectionId) => renderSection(sectionId))}
        </div>
      )}

      {/* Customise Dashboard Modal */}
      <Modal
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        title="Customise Home Dashboard"
      >
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                Dashboard Widgets & Order
              </h3>
              <button
                type="button"
                onClick={restoreDefaultDashboard}
                className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Default Layout
              </button>
            </div>
            <p className="text-xs text-[#263229]/65 dark:text-[#89988B] mb-3">
              Show or hide dashboard sections, reorder active widgets, or enable optional compact summaries.
            </p>
            <div className="space-y-2">
              {orderedSectionsForModal.map((sec) => {
                const active = isVisible(sec.id);
                const idx = state.user.dashboardSections.indexOf(sec.id);
                return (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#223027] border border-[#263229]/10 dark:border-[#354439]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      className="flex-1 text-left flex items-start gap-3 min-w-0 cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          active
                            ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                            : 'border border-[#263229]/25 dark:border-[#354439]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">{sec.label}</div>
                        <div className="text-[11px] text-[#263229]/60 dark:text-[#89988B] truncate">{sec.description}</div>
                      </div>
                    </button>

                    {active && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          aria-label={`Move ${sec.label} up`}
                          onClick={() => moveSection(sec.id, -1)}
                          className="p-1.5 rounded-lg border border-[#263229]/10 dark:border-[#354439] text-[#263229]/75 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === state.user.dashboardSections.length - 1}
                          aria-label={`Move ${sec.label} down`}
                          onClick={() => moveSection(sec.id, 1)}
                          className="p-1.5 rounded-lg border border-[#263229]/10 dark:border-[#354439] text-[#263229]/75 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Quick-Access Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2">
              {ALL_SHORTCUTS.map((sc) => {
                const active = state.user.enabledShortcuts.includes(sc.id);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => toggleShortcut(sc.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] border-[#398B18] dark:border-[#70B92C] text-[#174B24] dark:text-[#F5F7F2]'
                        : 'bg-white dark:bg-[#223027] border-[#263229]/10 dark:border-[#354439] text-[#263229]/65 dark:text-[#89988B]'
                    }`}
                  >
                    <span>{sc.label}</span>
                    {active ? <Check className="w-3.5 h-3.5 text-[#398B18] dark:text-[#A5D977]" /> : <Plus className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <ActionButton className="w-full" onClick={() => setCustomizeOpen(false)}>
            Done
          </ActionButton>
        </div>
      </Modal>
    </div>
  );
}
