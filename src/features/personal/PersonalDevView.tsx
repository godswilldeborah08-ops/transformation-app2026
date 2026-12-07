import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  EmptyState,
  Modal,
  ProgressBar,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { GoalItem, HabitItem } from '../../types/transformation';

export function HabitsView() {
  const { state, setState, notify } = useApp();
  const [view, setView] = useState<'weekly' | 'monthly'>('weekly');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HabitItem['category']>('Health');
  const [reminderTime, setReminderTime] = useState('08:00');

  const todayIso = new Date().toISOString().split('T')[0];

  const recentDates = Array.from({ length: view === 'weekly' ? 7 : 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (view === 'weekly' ? 6 - i : 13 - i));
    return {
      iso: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-US', { weekday: 'narrow', day: 'numeric' }),
    };
  });

  const toggleDate = (habitId: string, dateIso: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateIso);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateIso)
            : [...h.completedDates, dateIso],
        };
      }),
    }));
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: `hb-${Date.now()}`,
          title: title.trim(),
          category,
          reminderTime,
          completedDates: [],
        },
      ],
    }));
    setTitle('');
    notify('New habit created');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Habit Tracker"
        subtitle="Build daily consistency with habit records, weekly and monthly grids, and reminder times."
        action={
          <div className="flex items-center gap-1 p-1 bg-[#EEF5E7] dark:bg-[#2B3A30] rounded-xl">
            {(['weekly', 'monthly'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setView(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                  view === m
                    ? 'bg-white text-[#174B24] dark:bg-[#19251C] dark:text-[#F5F7F2]'
                    : 'text-[#263229]/70 dark:text-[#B5C1B5]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        }
      />

      <SurfaceCard>
        <form onSubmit={addHabit} className="flex flex-wrap gap-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Create a new daily habit..."
            aria-label="New habit title"
            className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as HabitItem['category'])}
            aria-label="Habit category"
            className="px-3 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
          >
            {['Health', 'Productivity', 'Spiritual', 'Learning'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            aria-label="Habit reminder time"
            className="px-3 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-mono-num"
          />
          <ActionButton type="submit" size="sm">
            <Plus className="w-4 h-4" />
            Add Habit
          </ActionButton>
        </form>
      </SurfaceCard>

      {state.habits.length === 0 ? (
        <SurfaceCard>
          <EmptyState
            icon={<Check className="w-5 h-5" />}
            title="No habits tracked yet"
            description="Create a daily habit above to track weekly and 14-day consistency."
          />
        </SurfaceCard>
      ) : (
        <div className="space-y-3">
          {state.habits.map((habit) => {
            const recentHitCount = recentDates.filter((d) => habit.completedDates.includes(d.iso)).length;
            const consistency = Math.round((recentHitCount / recentDates.length) * 100);
            return (
              <SurfaceCard key={habit.id} padding="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{habit.title}</h3>
                    <div className="text-xs text-[#263229]/60 dark:text-[#89988B] font-mono-num">
                      {habit.category} · Reminder {habit.reminderTime} · {Math.min(100, consistency)}% {recentDates.length}-day rate
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ActionButton
                      size="sm"
                      variant={habit.completedDates.includes(todayIso) ? 'primary' : 'secondary'}
                      onClick={() => toggleDate(habit.id, todayIso)}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {habit.completedDates.includes(todayIso) ? 'Done Today' : 'Complete Today'}
                    </ActionButton>
                    <button
                      type="button"
                      aria-label={`Delete habit ${habit.title}`}
                      onClick={() => {
                        setState((prev) => ({
                          ...prev,
                          habits: prev.habits.filter((h) => h.id !== habit.id),
                        }));
                        notify('Habit deleted');
                      }}
                      className="p-2 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {recentDates.map((d) => {
                    const done = habit.completedDates.includes(d.iso);
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => toggleDate(habit.id, d.iso)}
                        className={`py-2 rounded-lg text-[11px] font-mono-num border cursor-pointer ${
                          done
                            ? 'bg-[#398B18] text-white border-[#398B18] dark:bg-[#70B92C] dark:text-[#111A14] dark:border-[#70B92C]'
                            : 'bg-[#FFFBEA] text-[#263229]/70 border-[#263229]/10 dark:bg-[#19251C] dark:text-[#B5C1B5] dark:border-[#354439]'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function GoalsView() {
  const { state, setState, notify } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [division, setDivision] = useState<GoalItem['division']>('Personal');
  const [targetDate, setTargetDate] = useState('2027-05-01');
  const [milestoneText, setMilestoneText] = useState('');

  const updateProgress = (id: string, progress: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, progress } : g)),
    }));
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
        const doneCount = milestones.filter((m) => m.done).length;
        const progress = milestones.length > 0 ? Math.round((doneCount / milestones.length) * 100) : g.progress;
        return { ...g, milestones, progress };
      }),
    }));
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const milestones = milestoneText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((label, idx) => ({ id: `m-${Date.now()}-${idx}`, label, done: false }));

    setState((prev) => ({
      ...prev,
      goals: [
        {
          id: `gl-${Date.now()}`,
          title: title.trim(),
          division,
          targetDate,
          progress: 0,
          milestones,
        },
        ...prev.goals,
      ],
    }));
    setTitle('');
    setMilestoneText('');
    setModalOpen(false);
    notify('Goal created');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Goal Management"
        subtitle="Set personal, academic, health, financial, and spiritual goals with milestones and progress tracking."
        action={
          <ActionButton size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Goal
          </ActionButton>
        }
      />

      {state.goals.length === 0 ? (
        <SurfaceCard>
          <EmptyState
            icon={<Target className="w-5 h-5" />}
            title="No goals created yet"
            description="Define a personal, academic, health, financial, or spiritual goal with clear milestones."
            action={
              <ActionButton size="sm" onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" />
                Create First Goal
              </ActionButton>
            }
          />
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {state.goals.map((goal) => (
            <SurfaceCard key={goal.id}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-xs font-medium text-[#398B18] dark:text-[#A5D977]">
                    {goal.division} · Target {goal.targetDate}
                  </span>
                  <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-0.5">{goal.title}</h3>
                </div>
                <button
                  type="button"
                  aria-label={`Delete goal ${goal.title}`}
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      goals: prev.goals.filter((g) => g.id !== goal.id),
                    }));
                    notify('Goal removed');
                  }}
                  className="p-1.5 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            <div className="flex items-center justify-between text-xs font-mono-num text-[#174B24] dark:text-[#F5F7F2] mb-1.5">
              <span>Progress</span>
              <span>{goal.progress}%</span>
            </div>
            <ProgressBar value={goal.progress} />

            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={goal.progress}
              onChange={(e) => updateProgress(goal.id, Number(e.target.value))}
              className="w-full mt-2 accent-[#398B18] dark:accent-[#70B92C]"
              aria-label={`Adjust progress for ${goal.title}`}
            />

            {goal.milestones.length > 0 && (
              <div className="mt-3 pt-3 border-t border-[#263229]/10 dark:border-[#354439] space-y-1.5">
                {goal.milestones.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMilestone(goal.id, m.id)}
                    className="w-full flex items-center gap-2 text-left text-xs py-1 cursor-pointer"
                  >
                    {m.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#263229]/35 dark:text-[#89988B] shrink-0" />
                    )}
                    <span className={m.done ? 'line-through text-[#263229]/50 dark:text-[#89988B]' : 'text-[#263229] dark:text-[#F5F7F2]'}>
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </SurfaceCard>
        ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Goal">
        <form onSubmit={addGoal} className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Goal title"
            aria-label="Goal title"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={division}
              onChange={(e) => setDivision(e.target.value as GoalItem['division'])}
              aria-label="Goal division"
              className="px-3 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
            >
              {['Personal', 'Academic', 'Health', 'Financial', 'Spiritual'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              aria-label="Goal target date"
              className="px-3 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-mono-num"
            />
          </div>
          <input
            type="text"
            value={milestoneText}
            onChange={(e) => setMilestoneText(e.target.value)}
            placeholder="Milestones (comma-separated, optional)"
            aria-label="Goal milestones"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
          />
          <ActionButton type="submit" className="w-full">
            <Target className="w-4 h-4" />
            Save Goal
          </ActionButton>
        </form>
      </Modal>
    </div>
  );
}

export function FocusTimerView() {
  const { state, setState, notify } = useApp();
  const [mode, setMode] = useState<'Focus' | 'Study' | 'Break'>('Focus');
  const [minutesPreset, setMinutesPreset] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionLabel, setSessionLabel] = useState('Deep Work Session');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          setState((prev) => ({
            ...prev,
            focusHistory: [
              {
                id: `fc-${Date.now()}`,
                date: new Date().toISOString().split('T')[0],
                label: sessionLabel || mode,
                durationMin: minutesPreset,
                mode,
              },
              ...prev.focusHistory,
            ],
          }));
          notify(`${minutesPreset}-minute ${mode} session completed and logged`);
          return minutesPreset * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, minutesPreset, mode, sessionLabel, setState, notify]);

  const selectPreset = (mins: number, nextMode: 'Focus' | 'Study' | 'Break') => {
    setRunning(false);
    setMode(nextMode);
    setMinutesPreset(mins);
    setSecondsLeft(mins * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progressPct = Math.round(((minutesPreset * 60 - secondsLeft) / (minutesPreset * 60)) * 100);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Focus Timer"
        subtitle="Run structured focus, study, or restorative break sessions with live controls and session history."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard tone="sage" className="lg:col-span-6 flex flex-col items-center text-center p-8">
          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-5">
            {[
              { label: 'Focus 25m', mins: 25, m: 'Focus' as const },
              { label: 'Study 50m', mins: 50, m: 'Study' as const },
              { label: 'Break 5m', mins: 5, m: 'Break' as const },
              { label: 'Long Break 15m', mins: 15, m: 'Break' as const },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => selectPreset(p.mins, p.m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  minutesPreset === p.mins && mode === p.m
                    ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                    : 'bg-white text-[#174B24] dark:bg-[#19251C] dark:text-[#F5F7F2] dark:border dark:border-[#354439]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={sessionLabel}
            onChange={(e) => setSessionLabel(e.target.value)}
            aria-label="Focus session label"
            className="w-full max-w-xs text-center px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-medium mb-4"
            placeholder="What are you focusing on?"
          />

          <div className="text-6xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] tracking-tight my-2">
            {mins}:{secs}
          </div>
          <div className="w-full max-w-xs my-4">
            <ProgressBar value={progressPct} />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
            <ActionButton onClick={() => setRunning((r) => !r)}>
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : secondsLeft < minutesPreset * 60 ? 'Resume' : 'Start'}
            </ActionButton>
            <ActionButton
              variant="secondary"
              className="bg-white dark:bg-[#2B3A30]"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(minutesPreset * 60);
              }}
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </ActionButton>
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-6">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Session History</h3>
          {state.focusHistory.length === 0 ? (
            <EmptyState
              icon={<Play className="w-5 h-5" />}
              title="No focus sessions recorded yet"
              description="Complete a focus or study countdown to build your session history."
            />
          ) : (
            <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
              {state.focusHistory.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{item.label}</div>
                    <div className="text-xs text-[#263229]/60 dark:text-[#89988B] font-mono-num">
                      {item.date} · {item.mode}
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-[#398B18] dark:text-[#A5D977]">
                    {item.durationMin} min
                  </span>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}

export function DigitalWellbeingReflectionView({
  section,
}: {
  section: 'wellbeing' | 'reflection';
}) {
  const { state, setState, notify } = useApp();
  const [target, setTarget] = useState('');
  const [schedule, setSchedule] = useState('');

  const [g1, setG1] = useState('');
  const [g2, setG2] = useState('');
  const [g3, setG3] = useState('');
  const [reflectionText, setReflectionText] = useState('');

  const addWellbeingRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target.trim()) return;
    setState((prev) => ({
      ...prev,
      wellbeingRules: [
        ...prev.wellbeingRules,
        {
          id: `wb-${Date.now()}`,
          target: target.trim(),
          schedule: schedule.trim() || '09:00 – 12:00 Focus Period',
          active: true,
          note: 'Personal accountability schedule',
        },
      ],
    }));
    setTarget('');
    setSchedule('');
    notify('Wellbeing schedule added');
  };

  const addReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionText.trim()) return;
    const gratitudes = [g1, g2, g3].map((s) => s.trim()).filter(Boolean);
    setState((prev) => ({
      ...prev,
      reflections: [
        {
          id: `rf-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          gratitudes: gratitudes.length > 0 ? gratitudes : ['Grateful for today’s growth'],
          reflection: reflectionText.trim(),
        },
        ...prev.reflections,
      ],
    }));
    setG1('');
    setG2('');
    setG3('');
    setReflectionText('');
    notify('Personal reflection saved');
  };

  if (section === 'wellbeing') {
    return (
      <div className="space-y-5">
        <SectionHeader
          title="Digital Wellbeing"
          subtitle="Design intentional focus periods, distraction awareness rules, and personal accountability schedules."
        />
        <PrototypeNotice>
          Honest Prototype Scope: This interface demonstrates focus period planning and self-accountability schedules. Native OS-level website or app blocking requires iOS Screen Time or Android Digital Wellbeing system permissions.
        </PrototypeNotice>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SurfaceCard className="lg:col-span-5">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Add Restriction Schedule</h3>
            <form onSubmit={addWellbeingRule} className="space-y-3">
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Website, feed, or distraction category"
                aria-label="Distraction target"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                required
              />
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Focus window (e.g., Weekdays 08:00–12:00)"
                aria-label="Focus window schedule"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              />
              <ActionButton type="submit" className="w-full">
                <Shield className="w-4 h-4" />
                Save Schedule
              </ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-7">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Accountability Focus Schedules</h3>
            {state.wellbeingRules.length === 0 ? (
              <EmptyState
                icon={<Shield className="w-5 h-5" />}
                title="No focus schedules added"
                description="Create an accountability focus window on the left to build distraction awareness."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {state.wellbeingRules.map((rule) => (
                  <div key={rule.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{rule.target}</div>
                      <div className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">{rule.schedule} · {rule.note}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            wellbeingRules: prev.wellbeingRules.map((r) =>
                              r.id === rule.id ? { ...r, active: !r.active } : r
                            ),
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          rule.active
                            ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                            : 'bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#B5C1B5]'
                        }`}
                      >
                        {rule.active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete schedule ${rule.target}`}
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            wellbeingRules: prev.wellbeingRules.filter((r) => r.id !== rule.id),
                          }));
                          notify('Wellbeing schedule removed');
                        }}
                        className="p-1.5 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Personal Reflection & Gratitude"
        subtitle="Capture daily gratitude, thoughtful reflections, and personal growth milestones."
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-5">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Gratitude & Daily Journal</h3>
          <form onSubmit={addReflection} className="space-y-3">
            <input
              type="text"
              value={g1}
              onChange={(e) => setG1(e.target.value)}
              placeholder="Gratitude 1"
              className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
            />
            <input
              type="text"
              value={g2}
              onChange={(e) => setG2(e.target.value)}
              placeholder="Gratitude 2"
              className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
            />
            <input
              type="text"
              value={g3}
              onChange={(e) => setG3(e.target.value)}
              placeholder="Gratitude 3"
              className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
            />
            <textarea
              rows={4}
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder="What did you learn today? Where did you grow?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              required
            />
            <ActionButton type="submit" className="w-full">
              <Sparkles className="w-4 h-4" />
              Save Reflection
            </ActionButton>
          </form>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-7">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Reflection History</h3>
          {state.reflections.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="w-5 h-5" />}
              title="No reflections recorded yet"
              description="Capture your daily gratitude points and lessons learned using the journal form."
            />
          ) : (
            <div className="space-y-4">
              {state.reflections.map((rf) => (
                <div key={rf.id} className="rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="text-xs font-mono-num text-[#398B18] dark:text-[#A5D977] font-semibold">{rf.date}</div>
                    <button
                      type="button"
                      aria-label={`Delete reflection from ${rf.date}`}
                      onClick={() => {
                        setState((prev) => ({
                          ...prev,
                          reflections: prev.reflections.filter((item) => item.id !== rf.id),
                        }));
                        notify('Reflection deleted');
                      }}
                      className="p-1 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <ul className="list-disc list-inside text-xs text-[#263229]/80 dark:text-[#B5C1B5] space-y-1 mb-2.5">
                    {rf.gratitudes.map((g, idx) => (
                      <li key={idx}>{g}</li>
                    ))}
                  </ul>
                  <p className="text-sm text-[#174B24] dark:text-[#F5F7F2] leading-relaxed">{rf.reflection}</p>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}
