import React, { useMemo, useState } from 'react';
import {
  AlarmClock,
  Bell,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Edit3,
  Pin,
  Plus,
  Search,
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
import { CalendarEvent, NoteItem, ReminderAlarm, TaskItem } from '../../types/transformation';

const fieldCls =
  'px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-sm text-[#263229] dark:text-[#F5F7F2] focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]';
const compactFieldCls =
  'px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-xs text-[#263229] dark:text-[#F5F7F2] focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]';

export function CalendarView() {
  const { state, setState, notify } = useApp();
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(selectedDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState<CalendarEvent['category']>('Personal');
  const [recurrence, setRecurrence] = useState<CalendarEvent['recurrence']>('None');
  const [location, setLocation] = useState('');
  const [isImportant, setIsImportant] = useState(false);
  const [eventError, setEventError] = useState('');

  const filteredEvents = useMemo(() => {
    return state.events
      .filter((e) => categoryFilter === 'All' || e.category === categoryFilter)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  }, [state.events, categoryFilter]);

  const monthDays = useMemo(() => {
    const base = new Date(selectedDate + 'T00:00:00');
    const year = base.getFullYear();
    const month = base.getMonth();
    const first = new Date(year, month, 1);
    const total = new Date(year, month + 1, 0).getDate();
    const offset = first.getDay();
    const cells: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= total; d++) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push(ds);
    }
    return cells;
  }, [selectedDate]);

  const weekDates = useMemo(() => {
    const base = new Date(selectedDate + 'T00:00:00');
    const day = base.getDay();
    const start = new Date(base);
    start.setDate(base.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d.toISOString().split('T')[0];
    });
  }, [selectedDate]);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    setEventError('');
    if (!title.trim()) {
      setEventError('Please enter an event title.');
      return;
    }
    if (endTime <= startTime) {
      setEventError('End time must be after start time.');
      return;
    }
    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: title.trim(),
      date,
      startTime,
      endTime,
      category,
      recurrence,
      location: location.trim() || undefined,
      isImportant,
    };
    setState((prev) => ({ ...prev, events: [...prev.events, newEvent] }));
    setTitle('');
    setLocation('');
    setModalOpen(false);
    notify('Calendar event added');
  };

  const deleteEvent = (id: string) => {
    setState((prev) => ({ ...prev, events: prev.events.filter((ev) => ev.id !== id) }));
    notify('Event removed');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Calendar"
        subtitle="Manage daily, weekly, and monthly schedules, appointments, recurring commitments, and important dates."
        action={
          <ActionButton
            size="sm"
            onClick={() => {
              setDate(selectedDate);
              setModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            New Event
          </ActionButton>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#EEF5E7] dark:bg-[#19251C] border border-transparent dark:border-[#354439] rounded-xl">
          {(['daily', 'weekly', 'monthly'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                viewMode === mode
                  ? 'bg-white dark:bg-[#2B3A30] text-[#174B24] dark:text-[#F5F7F2] shadow-xs'
                  : 'text-[#263229]/70 dark:text-[#B5C1B5]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label="Select calendar date"
            className={`${compactFieldCls} font-mono-num`}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter events by category"
            className={compactFieldCls}
          >
            {['All', 'Personal', 'Work', 'Academic', 'Health', 'Spiritual'].map((c) => (
              <option key={c} value={c}>{c} Categories</option>
            ))}
          </select>
        </div>
      </div>

      {viewMode === 'monthly' && (
        <SurfaceCard padding="p-4">
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#263229]/60 dark:text-[#89988B] mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {monthDays.map((cell, i) => {
              if (!cell) return <div key={`empty-${i}`} className="min-h-[68px] rounded-xl bg-[#FFFBEA]/40 dark:bg-[#19251C]/40" />;
              const dayEvents = filteredEvents.filter((e) => e.date === cell);
              const isSelected = cell === selectedDate;
              return (
                <button
                  key={cell}
                  type="button"
                  onClick={() => setSelectedDate(cell)}
                  className={`min-h-[68px] p-2 rounded-xl border text-left transition-colors flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] border-[#398B18] dark:border-[#70B92C]'
                      : 'bg-white dark:bg-[#19251C] border-[#263229]/10 dark:border-[#354439] hover:bg-[#FFFBEA] dark:hover:bg-[#223027]'
                  }`}
                >
                  <span className="text-xs font-mono-num font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                    {Number(cell.slice(-2))}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] font-medium text-[#398B18] dark:text-[#A5D977] truncate">
                      {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      )}

      {viewMode === 'weekly' && (
        <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5">
          {weekDates.map((wd) => {
            const dayEvents = filteredEvents.filter((e) => e.date === wd);
            const label = new Date(wd + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'short',
              day: 'numeric',
            });
            return (
              <SurfaceCard key={wd} padding="p-3" tone={wd === selectedDate ? 'sage' : 'white'}>
                <button
                  type="button"
                  onClick={() => setSelectedDate(wd)}
                  className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2 block cursor-pointer"
                >
                  {label}
                </button>
                <div className="space-y-1.5">
                  {dayEvents.length === 0 ? (
                    <div className="text-[11px] text-[#263229]/45 dark:text-[#89988B]">Open</div>
                  ) : (
                    dayEvents.map((ev) => (
                      <div key={ev.id} className="rounded-lg bg-white dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-2 text-[11px]">
                        <div className="font-medium text-[#174B24] dark:text-[#F5F7F2] truncate">{ev.title}</div>
                        <div className="text-[#263229]/60 dark:text-[#89988B] font-mono-num">{ev.startTime}</div>
                      </div>
                    ))
                  )}
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      <SurfaceCard>
        <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
          {viewMode === 'daily' ? `Schedule for ${selectedDate}` : `Upcoming & Selected Events (${selectedDate})`}
        </h3>
        {filteredEvents.filter((e) => (viewMode === 'daily' ? e.date === selectedDate : true)).length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="w-5 h-5" />}
            title="No events scheduled"
            description="Add an appointment, study session, or personal milestone to your calendar."
            action={
              <ActionButton size="sm" onClick={() => setModalOpen(true)}>
                Add Event
              </ActionButton>
            }
          />
        ) : (
          <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
            {filteredEvents
              .filter((e) => (viewMode === 'daily' ? e.date === selectedDate : true))
              .map((ev) => (
                <div key={ev.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
                      <span className="truncate">{ev.title}</span>
                      {ev.isImportant && (
                        <span className="text-[11px] font-medium text-[#398B18] dark:text-[#A5D977]">· Important</span>
                      )}
                    </div>
                    <div className="text-xs text-[#263229]/65 dark:text-[#B5C1B5] mt-0.5 font-mono-num">
                      {ev.date} · {ev.startTime}–{ev.endTime} · {ev.category}
                      {ev.recurrence !== 'None' ? ` · Repeats ${ev.recurrence}` : ''}
                      {ev.location ? ` · ${ev.location}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    aria-label="Delete event"
                    className="p-2 rounded-lg text-[#263229]/50 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
          </div>
        )}
      </SurfaceCard>

      <Modal open={modalOpen} onClose={() => { setEventError(''); setModalOpen(false); }} title="Create Calendar Event">
        <form onSubmit={handleCreateEvent} className="space-y-4">
          {eventError && (
            <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              {eventError}
            </div>
          )}
          <div>
            <label htmlFor="ev-title" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Event Title</label>
            <input
              id="ev-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Faculty Office Hours"
              className={`w-full ${fieldCls}`}
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="ev-date" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Date</label>
              <input
                id="ev-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full ${compactFieldCls} font-mono-num`}
              />
            </div>
            <div>
              <label htmlFor="ev-start" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Start</label>
              <input
                id="ev-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={`w-full ${compactFieldCls} font-mono-num`}
              />
            </div>
            <div>
              <label htmlFor="ev-end" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">End</label>
              <input
                id="ev-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={`w-full ${compactFieldCls} font-mono-num`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ev-category" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Category</label>
              <select
                id="ev-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}
                className={`w-full ${compactFieldCls}`}
              >
                {['Personal', 'Work', 'Academic', 'Health', 'Spiritual'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ev-recurrence" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Recurrence</label>
              <select
                id="ev-recurrence"
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as CalendarEvent['recurrence'])}
                className={`w-full ${compactFieldCls}`}
              >
                {['None', 'Daily', 'Weekly', 'Monthly'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="ev-location" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Location (Optional)</label>
            <input
              id="ev-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Room, building, or video link"
              className={`w-full ${fieldCls}`}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#263229] dark:text-[#B5C1B5] cursor-pointer">
            <input
              type="checkbox"
              checked={isImportant}
              onChange={(e) => setIsImportant(e.target.checked)}
              className="accent-[#398B18] dark:accent-[#70B92C]"
            />
            Mark as Important Date
          </label>
          <ActionButton type="submit" className="w-full">Save Event</ActionButton>
        </form>
      </Modal>
    </div>
  );
}

export function RemindersView() {
  const { state, setState, notify } = useApp();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08:00');
  const [type, setType] = useState<ReminderAlarm['type']>('Alarm');

  const medEnabled = state.user.notificationSettings.medicationReminders;

  const toggleMedicationSetting = () => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        notificationSettings: {
          ...prev.user.notificationSettings,
          medicationReminders: !prev.user.notificationSettings.medicationReminders,
        },
      },
    }));
    notify(medEnabled ? 'Medication reminders disabled' : 'Medication reminders enabled');
  };

  const addAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ReminderAlarm = {
      id: `al-${Date.now()}`,
      title: title.trim(),
      time,
      type,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      enabled: true,
    };
    setState((prev) => ({ ...prev, alarms: [item, ...prev.alarms] }));
    setTitle('');
    notify('Reminder schedule saved');
  };

  const toggleAlarm = (id: string) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    }));
  };

  const deleteAlarm = (id: string) => {
    setState((prev) => ({ ...prev, alarms: prev.alarms.filter((a) => a.id !== id) }));
    notify('Reminder removed');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Alarms & Reminders"
        subtitle="Configure personal alarms, routine alerts, task and appointment reminders, and optional medication schedules."
      />

      <PrototypeNotice>
        Web prototype notice: Reminder schedules are saved locally. Reliable background device alarms and OS lock-screen notifications will be handled by native Android and iOS capabilities.
      </PrototypeNotice>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-5">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Create Alarm or Reminder</h3>
          <form onSubmit={addAlarm} className="space-y-3.5">
            <div>
              <label htmlFor="rem-label" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Reminder Label</label>
              <input
                id="rem-label"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Afternoon Hydration Check"
                className={`w-full ${fieldCls}`}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rem-time" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Time</label>
                <input
                  id="rem-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className={`w-full ${fieldCls} font-mono-num`}
                />
              </div>
              <div>
                <label htmlFor="rem-type" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Type</label>
                <select
                  id="rem-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as ReminderAlarm['type'])}
                  className={`w-full ${fieldCls}`}
                >
                  {['Alarm', 'Task', 'Appointment', 'Routine', ...(medEnabled ? ['Medication'] : [])].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <ActionButton type="submit" className="w-full">
              <Bell className="w-4 h-4" />
              Add Schedule
            </ActionButton>
          </form>

          <div className="mt-5 pt-4 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2]">Optional Medication Reminders</div>
              <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B]">Show personal supplement/medication schedules</div>
            </div>
            <button
              type="button"
              onClick={toggleMedicationSetting}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                medEnabled
                  ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                  : 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#B5C1B5]'
              }`}
            >
              {medEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-7">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Active & Saved Schedules</h3>
          {state.alarms.filter((a) => medEnabled || a.type !== 'Medication').length === 0 ? (
            <EmptyState
              icon={<AlarmClock className="w-5 h-5" />}
              title="No active alarms or reminders"
              description="Create a personal alarm, appointment alert, or routine check-in on the left."
            />
          ) : (
            <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
              {state.alarms
                .filter((a) => medEnabled || a.type !== 'Medication')
                .map((alarm) => (
                  <div key={alarm.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#398B18] dark:text-[#8BCB56] flex items-center justify-center shrink-0">
                        <AlarmClock className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">{alarm.title}</div>
                        <div className="text-xs text-[#263229]/65 dark:text-[#89988B] font-mono-num">
                          {alarm.time} · {alarm.type} · {alarm.days.join(', ')}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleAlarm(alarm.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          alarm.enabled
                            ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                            : 'bg-[#EEF5E7] dark:bg-[#19251C] text-[#263229]/70 dark:text-[#89988B]'
                        }`}
                      >
                        {alarm.enabled ? 'On' : 'Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAlarm(alarm.id)}
                        aria-label="Delete reminder"
                        className="p-2 rounded-lg text-[#263229]/50 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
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

export function TasksView() {
  const { state, setState, notify } = useApp();
  const [filterCat, setFilterCat] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'done'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskItem['category']>('Personal');
  const [priority, setPriority] = useState<TaskItem['priority']>('Medium');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [recurrence, setRecurrence] = useState<TaskItem['recurrence']>('None');

  const openCreate = () => {
    setEditingTask(null);
    setTitle('');
    setCategory('Personal');
    setPriority('Medium');
    setDueDate(new Date().toISOString().split('T')[0]);
    setRecurrence('None');
    setModalOpen(true);
  };

  const openEdit = (t: TaskItem) => {
    setEditingTask(t);
    setTitle(t.title);
    setCategory(t.category);
    setPriority(t.priority);
    setDueDate(t.dueDate);
    setRecurrence(t.recurrence);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingTask) {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === editingTask.id
            ? { ...t, title: title.trim(), category, priority, dueDate, recurrence }
            : t
        ),
      }));
      notify('Task updated');
    } else {
      const created: TaskItem = {
        id: `tk-${Date.now()}`,
        title: title.trim(),
        category,
        priority,
        dueDate,
        recurrence,
        completed: false,
      };
      setState((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
      notify('Task added');
    }
    setModalOpen(false);
  };

  const toggleDone = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
    notify('Task deleted');
  };

  const completedCount = state.tasks.filter((t) => t.completed).length;
  const visibleTasks = state.tasks.filter((t) => {
    if (filterCat !== 'All' && t.category !== filterCat) return false;
    if (statusFilter === 'open' && t.completed) return false;
    if (statusFilter === 'done' && !t.completed) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Task Management"
        subtitle="Organise to-do lists with clear priorities, due dates, recurrence, categories, and completion summaries."
        action={
          <ActionButton size="sm" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            New Task
          </ActionButton>
        }
      />

      <SurfaceCard tone="sage" padding="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
          <span className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">Daily Task Summary</span>
          <span className="text-xs font-mono-num font-semibold text-[#398B18] dark:text-[#A5D977]">
            {completedCount} of {state.tasks.length} completed
          </span>
        </div>
        <ProgressBar value={completedCount} max={Math.max(1, state.tasks.length)} />
      </SurfaceCard>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#EEF5E7] dark:bg-[#19251C] border border-transparent dark:border-[#354439] rounded-xl">
          {(['all', 'open', 'done'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                statusFilter === st
                  ? 'bg-white dark:bg-[#2B3A30] text-[#174B24] dark:text-[#F5F7F2]'
                  : 'text-[#263229]/70 dark:text-[#B5C1B5]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          aria-label="Filter tasks by category"
          className={compactFieldCls}
        >
          {['All', 'Personal', 'Work', 'Academic', 'Health', 'Finance', 'Spiritual'].map((c) => (
            <option key={c} value={c}>{c} Category</option>
          ))}
        </select>
      </div>

      <SurfaceCard padding="p-0">
        {visibleTasks.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<CheckCircle2 className="w-5 h-5" />}
              title="No matching tasks"
              description="Create a new task or adjust your category filter."
              action={<ActionButton size="sm" onClick={openCreate}>Create Task</ActionButton>}
            />
          </div>
        ) : (
          <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
            {visibleTasks.map((task) => (
              <div key={task.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleDone(task.id)}
                  className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#398B18] dark:text-[#70B92C] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#263229]/35 dark:text-[#89988B] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        task.completed
                          ? 'line-through text-[#263229]/45 dark:text-[#89988B]'
                          : 'text-[#174B24] dark:text-[#F5F7F2]'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-xs text-[#263229]/60 dark:text-[#89988B] mt-0.5 font-mono-num">
                      {task.priority} Priority · {task.category} · Due {task.dueDate}
                      {task.recurrence !== 'None' ? ` · ${task.recurrence}` : ''}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(task)}
                    aria-label="Edit task"
                    className="p-2 rounded-lg text-[#263229]/55 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] hover:text-[#174B24] dark:hover:text-[#F5F7F2] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                    className="p-2 rounded-lg text-[#263229]/55 dark:text-[#89988B] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create Task'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="tk-title" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Task Title</label>
            <input
              id="tk-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full ${fieldCls}`}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tk-cat" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Category</label>
              <select
                id="tk-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskItem['category'])}
                className={`w-full ${compactFieldCls}`}
              >
                {['Personal', 'Work', 'Academic', 'Health', 'Finance', 'Spiritual'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tk-priority" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Priority</label>
              <select
                id="tk-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskItem['priority'])}
                className={`w-full ${compactFieldCls}`}
              >
                {['High', 'Medium', 'Low'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tk-due" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Due Date</label>
              <input
                id="tk-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`w-full ${compactFieldCls} font-mono-num`}
              />
            </div>
            <div>
              <label htmlFor="tk-rec" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Recurrence</label>
              <select
                id="tk-rec"
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as TaskItem['recurrence'])}
                className={`w-full ${compactFieldCls}`}
              >
                {['None', 'Daily', 'Weekly', 'Monthly'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <ActionButton type="submit" className="w-full">
            {editingTask ? 'Save Changes' : 'Add Task'}
          </ActionButton>
        </form>
      </Modal>
    </div>
  );
}

export function NotepadView() {
  const { state, setState, notify } = useApp();
  const [notebookFilter, setNotebookFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(state.notes[0]?.id || '');

  const visibleNotes = state.notes
    .filter((n) => (notebookFilter === 'All' || n.notebook === notebookFilter))
    .filter(
      (n) =>
        !search.trim() ||
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const activeNote = state.notes.find((n) => n.id === selectedId) || visibleNotes[0] || null;

  const createNote = () => {
    const newNote: NoteItem = {
      id: `nt-${Date.now()}`,
      title: 'Untitled Note',
      content: '',
      notebook: notebookFilter === 'All' ? 'General' : (notebookFilter as NoteItem['notebook']),
      pinned: false,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, notes: [newNote, ...prev.notes] }));
    setSelectedId(newNote.id);
    notify('New note created');
  };

  const updateNote = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === activeNote.id
          ? { ...n, ...patch, updatedAt: new Date().toISOString().split('T')[0] }
          : n
      ),
    }));
  };

  const deleteNote = (id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
    notify('Note deleted');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Personal Notepad"
        subtitle="Capture quick notes, organise notebooks, pin key thoughts, search, and attach follow-up reminders."
        action={
          <ActionButton size="sm" onClick={createNote}>
            <Plus className="w-4 h-4" />
            New Note
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <SurfaceCard className="lg:col-span-5 space-y-3" padding="p-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#263229]/45 dark:text-[#89988B] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              aria-label="Search notes"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-[#FFFBEA]/40 dark:bg-[#19251C] text-xs text-[#263229] dark:text-[#F5F7F2]"
            />
          </div>

          <div className="flex items-center gap-1 t-tab-strip pb-1">
            {['All', 'General', 'Study', 'Ideas', 'Journal'].map((nb) => (
              <button
                key={nb}
                type="button"
                onClick={() => setNotebookFilter(nb)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                  notebookFilter === nb
                    ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                    : 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#B5C1B5]'
                }`}
              >
                {nb}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#263229]/10 dark:divide-[#354439] max-h-[420px] overflow-y-auto">
            {visibleNotes.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#263229]/60 dark:text-[#89988B]">
                No notes match your search or notebook filter.
              </div>
            ) : (
              visibleNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={`w-full text-left py-3 px-2.5 rounded-xl transition-colors cursor-pointer ${
                    activeNote?.id === n.id
                      ? 'bg-[#EEF5E7] dark:bg-[#2B3A30]'
                      : 'hover:bg-[#FFFBEA] dark:hover:bg-[#19251C]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">{n.title || 'Untitled'}</span>
                    {n.pinned && <Pin className="w-3.5 h-3.5 text-[#398B18] dark:text-[#A5D977] shrink-0" />}
                  </div>
                  <div className="text-xs text-[#263229]/60 dark:text-[#89988B] mt-0.5 truncate">
                    {n.notebook} · Updated {n.updatedAt}
                  </div>
                </button>
              ))
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-7 flex flex-col justify-between" padding="p-5">
          {activeNote ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#263229]/10 dark:border-[#354439]">
                <select
                  value={activeNote.notebook}
                  onChange={(e) => updateNote({ notebook: e.target.value as NoteItem['notebook'] })}
                  aria-label="Note notebook"
                  className="px-3 py-1.5 rounded-lg border border-[#263229]/15 dark:border-[#354439] bg-[#FFFBEA] dark:bg-[#19251C] text-xs font-medium text-[#174B24] dark:text-[#F5F7F2]"
                >
                  {['General', 'Study', 'Ideas', 'Journal'].map((nb) => (
                    <option key={nb} value={nb}>{nb} Notebook</option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateNote({ pinned: !activeNote.pinned })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                      activeNote.pinned
                        ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                        : 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#B5C1B5]'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                    {activeNote.pinned ? 'Pinned' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNote(activeNote.id)}
                    className="p-2 rounded-lg text-[#263229]/60 dark:text-[#89988B] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                    aria-label="Delete note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateNote({ title: e.target.value })}
                aria-label="Note title"
                className="w-full text-xl font-semibold bg-transparent text-[#174B24] dark:text-[#F5F7F2] focus:outline-none"
                placeholder="Note title..."
              />

              <textarea
                rows={9}
                value={activeNote.content}
                onChange={(e) => updateNote({ content: e.target.value })}
                aria-label="Note content"
                placeholder="Write your thoughts, lecture summaries, or reflections..."
                className="w-full text-sm bg-transparent text-[#263229] dark:text-[#B5C1B5] leading-relaxed focus:outline-none resize-y"
              />

              <div className="pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="note-reminder-date" className="text-[#263229]/70 dark:text-[#B5C1B5]">Attach reminder date:</label>
                  <input
                    id="note-reminder-date"
                    type="date"
                    value={activeNote.reminderDate || ''}
                    onChange={(e) => {
                      updateNote({ reminderDate: e.target.value });
                      notify('Reminder attached to note');
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-xs font-mono-num"
                  />
                </div>
                <span className="text-xs text-[#263229]/55 dark:text-[#89988B]">Changes saved automatically</span>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<Edit3 className="w-5 h-5" />}
              title="Select or create a note"
              description="Your notebooks are stored locally so you can keep ideas and study notes organised."
              action={<ActionButton size="sm" onClick={createNote}>New Note</ActionButton>}
            />
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}

export function DailyPlannerView() {
  const { state, setState, notify } = useApp();
  const [newBlockTime, setNewBlockTime] = useState('16:00');
  const [newBlockText, setNewBlockText] = useState('');
  const [newPriority, setNewPriority] = useState('');

  const toggleBlock = (id: string) => {
    setState((prev) => ({
      ...prev,
      dailyPlan: {
        ...prev.dailyPlan,
        scheduledBlocks: prev.dailyPlan.scheduledBlocks.map((b) =>
          b.id === id ? { ...b, done: !b.done } : b
        ),
      },
    }));
  };

  const toggleRoutine = (id: string) => {
    setState((prev) => ({
      ...prev,
      dailyPlan: {
        ...prev.dailyPlan,
        routines: prev.dailyPlan.routines.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
      },
    }));
  };

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockText.trim()) return;
    setState((prev) => ({
      ...prev,
      dailyPlan: {
        ...prev.dailyPlan,
        scheduledBlocks: [
          ...prev.dailyPlan.scheduledBlocks,
          { id: `db-${Date.now()}`, time: newBlockTime, activity: newBlockText.trim(), done: false },
        ].sort((a, b) => a.time.localeCompare(b.time)),
      },
    }));
    setNewBlockText('');
    notify('Activity added to daily plan');
  };

  const addPriority = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPriority.trim()) return;
    setState((prev) => ({
      ...prev,
      dailyPlan: {
        ...prev.dailyPlan,
        topPriorities: [...prev.dailyPlan.topPriorities, newPriority.trim()],
      },
    }));
    setNewPriority('');
    notify('Priority added');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Daily Planner"
        subtitle="Set daily priorities, structure scheduled blocks, check off personal routines, and complete your end-of-day review."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <SurfaceCard tone="sage">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Daily Priorities</h3>
            {state.dailyPlan.topPriorities.length === 0 ? (
              <p className="text-xs text-[#263229]/60 dark:text-[#89988B] mb-3">No top priorities set for today yet.</p>
            ) : (
              <ul className="space-y-2 mb-3">
                {state.dailyPlan.topPriorities.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 bg-white dark:bg-[#19251C] rounded-xl px-3.5 py-2.5 text-sm border border-[#263229]/10 dark:border-[#354439]"
                  >
                    <span className="text-[#263229] dark:text-[#F5F7F2]">
                      <span className="font-mono-num text-[#398B18] dark:text-[#A5D977] font-semibold mr-2">0{i + 1}.</span>
                      {p}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          dailyPlan: {
                            ...prev.dailyPlan,
                            topPriorities: prev.dailyPlan.topPriorities.filter((_, idx) => idx !== i),
                          },
                        }))
                      }
                      className="text-xs text-[#263229]/45 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={addPriority} className="flex gap-2">
              <input
                type="text"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                placeholder="Add priority..."
                aria-label="New daily priority"
                className={`flex-1 ${compactFieldCls}`}
              />
              <ActionButton type="submit" size="sm">Add</ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Personal Routines</h3>
            <div className="space-y-2">
              {state.dailyPlan.routines.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => toggleRoutine(rt.id)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-[#263229]/10 dark:border-[#354439] hover:bg-[#FFFBEA] dark:hover:bg-[#19251C] text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    {rt.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#398B18] dark:text-[#70B92C] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#263229]/35 dark:text-[#89988B] shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        rt.done
                          ? 'line-through text-[#263229]/50 dark:text-[#89988B]'
                          : 'text-[#174B24] dark:text-[#F5F7F2]'
                      }`}
                    >
                      {rt.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#263229]/55 dark:text-[#89988B]">{rt.period}</span>
                </button>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Scheduled Time Blocks</h3>
            {state.dailyPlan.scheduledBlocks.length === 0 ? (
              <div className="mb-4">
                <EmptyState
                  icon={<CalendarIcon className="w-5 h-5" />}
                  title="No time blocks scheduled"
                  description="Allocate your first activity block below to structure today."
                />
              </div>
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439] mb-4">
                {state.dailyPlan.scheduledBlocks.map((b) => (
                  <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleBlock(b.id)}
                      className="flex-1 py-1.5 flex items-center gap-3 text-left hover:bg-[#FFFBEA]/60 dark:hover:bg-[#19251C] px-2 rounded-lg cursor-pointer"
                    >
                      {b.done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#398B18] dark:text-[#70B92C] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#263229]/35 dark:text-[#89988B] shrink-0" />
                      )}
                      <span className="font-mono-num text-xs font-semibold text-[#398B18] dark:text-[#A5D977] w-14 shrink-0">
                        {b.time}
                      </span>
                      <span
                        className={`text-sm ${
                          b.done
                            ? 'line-through text-[#263229]/50 dark:text-[#89988B]'
                            : 'text-[#174B24] dark:text-[#F5F7F2]'
                        }`}
                      >
                        {b.activity}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete scheduled block ${b.activity}`}
                      onClick={() => {
                        setState((prev) => ({
                          ...prev,
                          dailyPlan: {
                            ...prev.dailyPlan,
                            scheduledBlocks: prev.dailyPlan.scheduledBlocks.filter((item) => item.id !== b.id),
                          },
                        }));
                        notify('Scheduled block removed');
                      }}
                      className="p-1.5 rounded-lg text-[#263229]/45 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={addBlock} className="flex flex-wrap gap-2">
              <input
                type="time"
                value={newBlockTime}
                onChange={(e) => setNewBlockTime(e.target.value)}
                aria-label="Scheduled block time"
                className={`${compactFieldCls} font-mono-num`}
              />
              <input
                type="text"
                value={newBlockText}
                onChange={(e) => setNewBlockText(e.target.value)}
                placeholder="Allocate task or activity block..."
                aria-label="Scheduled block activity"
                className={`flex-1 min-w-[180px] ${compactFieldCls}`}
              />
              <ActionButton type="submit" size="sm">Schedule</ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard tone="cream">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">Daily Reflection & End-of-Day Review</h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => {
                      setState((prev) => ({
                        ...prev,
                        dailyPlan: { ...prev.dailyPlan, endOfDayRating: rating },
                      }));
                      notify(`End-of-day alignment rated ${rating}/5`);
                    }}
                    className={`w-7 h-7 rounded-lg text-xs font-mono-num font-semibold cursor-pointer ${
                      state.dailyPlan.endOfDayRating >= rating
                        ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                        : 'bg-white dark:bg-[#223027] text-[#263229]/60 dark:text-[#B5C1B5] border border-[#263229]/10 dark:border-[#354439]'
                    }`}
                  >
                    {rating}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={3}
              value={state.dailyPlan.reflection}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  dailyPlan: { ...prev.dailyPlan, reflection: e.target.value },
                }))
              }
              placeholder="Reflect on what went well today, obstacles navigated, and adjustments for tomorrow..."
              className="w-full rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#223027] text-[#263229] dark:text-[#F5F7F2] p-3 text-sm leading-relaxed focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]"
            />
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
