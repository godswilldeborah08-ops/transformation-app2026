import React, { useMemo, useState } from 'react';
import {
  Activity,
  Droplets,
  HeartPulse,
  Moon,
  Plus,
  Search,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  EmptyState,
  ProgressBar,
  ProgressRing,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { FoodEntry, HealthJournalEntry } from '../../types/transformation';

const SAMPLE_FOOD_CATALOG = [
  { name: 'Grilled Salmon & Steamed Rice', portion: '1 plate (380g)', caloriesEst: 590, proteinG: 39, carbsG: 54, fatG: 22 },
  { name: 'Vegetable Omelette & Wholegrain Toast', portion: '2 eggs + 2 slices', caloriesEst: 390, proteinG: 24, carbsG: 34, fatG: 16 },
  { name: 'Lentil & Spinach Soup', portion: '1 bowl (350ml)', caloriesEst: 310, proteinG: 18, carbsG: 46, fatG: 6 },
  { name: 'Mixed Berry Smoothie', portion: '400ml', caloriesEst: 240, proteinG: 10, carbsG: 42, fatG: 4 },
];

export function WaterTrackerView() {
  const { state, setState, notify } = useApp();
  const [customAmount, setCustomAmount] = useState('300');
  const [waterError, setWaterError] = useState('');
  const todayIso = new Date().toISOString().split('T')[0];

  const unit = state.user.preferences.waterUnit;
  const targetMl = state.user.preferences.waterTargetMl;

  const formatAmount = (ml: number) =>
    unit === 'ml' ? `${ml} ml` : `${(ml / 29.5735).toFixed(1)} oz`;

  const todayLogs = state.waterLogs.filter((w) => w.date === todayIso);
  const todayTotal = todayLogs.reduce((s, w) => s + w.amountMl, 0);
  const pct = Math.round((todayTotal / targetMl) * 100);

  const weeklyBars = useMemo(() => {
    const days: { label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const total = state.waterLogs
        .filter((w) => w.date === iso)
        .reduce((s, w) => s + w.amountMl, 0);
      days.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        total,
      });
    }
    return days;
  }, [state.waterLogs]);

  const logWater = (amountMl: number) => {
    if (!Number.isFinite(amountMl) || amountMl <= 0 || amountMl > 5000) {
      setWaterError('Enter a valid amount between 1 and 5000 ml.');
      return;
    }
    setWaterError('');
    setState((prev) => ({
      ...prev,
      waterLogs: [
        {
          id: `w-${Date.now()}`,
          date: todayIso,
          amountMl,
          time: new Date().toTimeString().slice(0, 5),
        },
        ...prev.waterLogs,
      ],
    }));
    notify(`Logged ${formatAmount(amountMl)} of water`);
  };

  const toggleUnit = () => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        preferences: {
          ...prev.user.preferences,
          waterUnit: prev.user.preferences.waterUnit === 'ml' ? 'oz' : 'ml',
        },
      },
    }));
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Water Intake Tracker"
        subtitle="Track daily hydration, adjust your target, switch measurement units, and review weekly consistency."
        action={
          <ActionButton variant="secondary" size="sm" onClick={toggleUnit}>
            Unit: {unit.toUpperCase()}
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard tone="sage" className="lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center gap-5">
            <ProgressRing percent={pct} size={96} strokeWidth={8} />
            <div>
              <div className="text-xs font-medium text-[#398B18] dark:text-[#A5D977]">Today’s Hydration</div>
              <div className="text-2xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-0.5">
                {formatAmount(todayTotal)}
              </div>
              <div className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] font-mono-num">
                Target: {formatAmount(targetMl)}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Quick Log</div>
            <div className="grid grid-cols-3 gap-2">
              {[250, 500, 750].map((amt) => (
                <ActionButton key={amt} size="sm" onClick={() => logWater(amt)}>
                  <Droplets className="w-3.5 h-3.5" />
                  +{unit === 'ml' ? `${amt}ml` : `${Math.round(amt / 29.5735)}oz`}
                </ActionButton>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="number"
                min={50}
                max={2000}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                aria-label="Custom water amount in ml"
                className="flex-1 px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-mono-num"
              />
              <ActionButton
                variant="secondary"
                size="sm"
                className="bg-white dark:bg-[#2B3A30]"
                onClick={() => logWater(Number(customAmount))}
              >
                Add ml
              </ActionButton>
            </div>
            {waterError && (
              <p role="alert" className="text-[11px] text-red-700 dark:text-red-300 mt-1.5">
                {waterError}
              </p>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between gap-2">
            <label htmlFor="water-daily-target" className="text-xs font-medium text-[#174B24] dark:text-[#F5F7F2]">Daily Target (ml)</label>
            <input
              id="water-daily-target"
              type="number"
              step={250}
              min={1000}
              max={6000}
              value={targetMl}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  user: {
                    ...prev.user,
                    preferences: { ...prev.user.preferences, waterTargetMl: Number(e.target.value) || 2500 },
                  },
                }))
              }
              className="w-28 px-3 py-1.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs font-mono-num"
            />
          </div>
        </SurfaceCard>

        <div className="lg:col-span-7 space-y-5">
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-4">7-Day Hydration Record</h3>
            <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
              {weeklyBars.map((day) => {
                const hPct = Math.min(100, Math.round((day.total / targetMl) * 100));
                return (
                  <div key={day.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                    <span className="text-[10px] font-mono-num text-[#263229]/60 dark:text-[#89988B]">
                      {day.total > 0 ? `${Math.round(day.total / 100) / 10}L` : '0'}
                    </span>
                    <div className="w-full max-w-[34px] bg-[#EEF5E7] dark:bg-[#2B3A30] rounded-lg h-24 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-[#398B18] dark:bg-[#70B92C] rounded-t-lg transition-all"
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[#174B24] dark:text-[#B5C1B5]">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Today’s Log Entries</h3>
            {todayLogs.length === 0 ? (
              <EmptyState
                icon={<Droplets className="w-5 h-5" />}
                title="No water logged today"
                description="Use a Quick Log button on the left to record your hydration."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {todayLogs.map((log) => (
                  <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="font-mono-num text-[#263229]/70 dark:text-[#B5C1B5]">{log.time}</span>
                    <span className="font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num">{formatAmount(log.amountMl)}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          waterLogs: prev.waterLogs.filter((w) => w.id !== log.id),
                        }))
                      }
                      className="text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                      aria-label="Delete water entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}

export function FoodTrackerView() {
  const { state, setState, notify } = useApp();
  const [meal, setMeal] = useState<FoodEntry['meal']>('Dinner');
  const [name, setName] = useState('');
  const [portion, setPortion] = useState('');
  const [calories, setCalories] = useState('');
  const [search, setSearch] = useState('');

  const todayIso = new Date().toISOString().split('T')[0];
  const todayEntries = state.foodEntries.filter((f) => f.date === todayIso);
  const totalCalories = todayEntries.reduce((s, f) => s + f.caloriesEst, 0);
  const totalProtein = todayEntries.reduce((s, f) => s + f.proteinG, 0);
  const totalCarbs = todayEntries.reduce((s, f) => s + f.carbsG, 0);
  const totalFat = todayEntries.reduce((s, f) => s + f.fatG, 0);

  const addFood = (e: React.FormEvent) => {
    e.preventDefault();
    const cal = Number(calories);
    if (!name.trim() || !cal) return;
    const entry: FoodEntry = {
      id: `fd-${Date.now()}`,
      date: todayIso,
      meal,
      name: name.trim(),
      portion: portion.trim() || '1 serving',
      caloriesEst: cal,
      proteinG: Math.round((cal * 0.2) / 4),
      carbsG: Math.round((cal * 0.5) / 4),
      fatG: Math.round((cal * 0.3) / 9),
    };
    setState((prev) => ({ ...prev, foodEntries: [entry, ...prev.foodEntries] }));
    setName('');
    setPortion('');
    setCalories('');
    notify('Food entry recorded');
  };

  const quickAddCatalog = (item: (typeof SAMPLE_FOOD_CATALOG)[number]) => {
    setState((prev) => ({
      ...prev,
      foodEntries: [
        { id: `fd-${Date.now()}`, date: todayIso, meal, ...item },
        ...prev.foodEntries,
      ],
    }));
    notify(`Added ${item.name} to ${meal}`);
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Food & Calorie Tracker"
        subtitle="Log breakfast, lunch, dinner, and snacks with portion sizes and estimated nutrition summaries."
      />

      <PrototypeNotice>
        Nutrition & Calorie Estimate Notice: All calorie and macronutrient figures are displayed as estimates for personal awareness and record-keeping, not medical or clinical assessments.
      </PrototypeNotice>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <SurfaceCard padding="p-4" tone="sage">
          <div className="text-xs text-[#174B24]/75 dark:text-[#B5C1B5]">Estimated Intake</div>
          <div className="text-xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">
            {totalCalories} / {state.user.preferences.calorieTarget} kcal
          </div>
        </SurfaceCard>
        <SurfaceCard padding="p-4">
          <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Est. Protein</div>
          <div className="text-xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">{totalProtein}g</div>
        </SurfaceCard>
        <SurfaceCard padding="p-4">
          <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Est. Carbs</div>
          <div className="text-xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">{totalCarbs}g</div>
        </SurfaceCard>
        <SurfaceCard padding="p-4">
          <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Est. Fat</div>
          <div className="text-xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] mt-1">{totalFat}g</div>
        </SurfaceCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-5 space-y-5">
          <form onSubmit={addFood} className="space-y-3">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">Log Meal or Snack</h3>
            <select
              value={meal}
              onChange={(e) => setMeal(e.target.value as FoodEntry['meal'])}
              aria-label="Meal type"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
            >
              {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Food item or meal description"
              aria-label="Food item description"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={portion}
                onChange={(e) => setPortion(e.target.value)}
                placeholder="Portion (e.g., 1 bowl)"
                aria-label="Food portion"
                className="px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              />
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="Est. kcal"
                aria-label="Estimated calories"
                className="px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                required
              />
            </div>
            <ActionButton type="submit" className="w-full">
              <Utensils className="w-4 h-4" />
              Add Food Entry
            </ActionButton>
          </form>

          <div className="pt-4 border-t border-[#263229]/10 dark:border-[#354439]">
            <h4 className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Sample Food Search & Quick Add</h4>
            <div className="relative mb-2.5">
              <Search className="w-3.5 h-3.5 text-[#263229]/45 dark:text-[#89988B] absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sample foods..."
                aria-label="Search sample foods"
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
              />
            </div>
            <div className="space-y-2">
              {SAMPLE_FOOD_CATALOG.filter((item) =>
                item.name.toLowerCase().includes(search.toLowerCase())
              ).length === 0 ? (
                <p className="text-xs text-[#263229]/55 dark:text-[#89988B]">No sample foods match “{search}”.</p>
              ) : (
                SAMPLE_FOOD_CATALOG.filter((item) =>
                  item.name.toLowerCase().includes(search.toLowerCase())
                ).map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] p-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="font-medium text-[#174B24] dark:text-[#F5F7F2] truncate">{item.name}</div>
                      <div className="text-[#263229]/60 dark:text-[#B5C1B5] font-mono-num">~{item.caloriesEst} kcal · {item.portion}</div>
                    </div>
                    <ActionButton size="sm" variant="secondary" onClick={() => quickAddCatalog(item)}>
                      + Add
                    </ActionButton>
                  </div>
                ))
              )}
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-7">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Daily Food Diary</h3>
          <div className="space-y-4">
            {(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const).map((group) => {
              const items = todayEntries.filter((f) => f.meal === group);
              return (
                <div key={group} className="border-b border-[#263229]/10 dark:border-[#354439] pb-3 last:border-b-0">
                  <div className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977] mb-2">{group}</div>
                  {items.length === 0 ? (
                    <p className="text-xs text-[#263229]/50 dark:text-[#89988B]">No {group.toLowerCase()} entries logged today.</p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                          <div>
                            <div className="font-medium text-[#174B24] dark:text-[#F5F7F2]">{item.name}</div>
                            <div className="text-xs text-[#263229]/60 dark:text-[#B5C1B5] font-mono-num">
                              {item.portion} · Est. P {item.proteinG}g / C {item.carbsG}g / F {item.fatG}g
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono-num text-xs font-semibold text-[#174B24] dark:text-[#A5D977]">
                              ~{item.caloriesEst} kcal
                            </span>
                            <button
                              type="button"
                              aria-label={`Delete ${item.name}`}
                              onClick={() =>
                                setState((prev) => ({
                                  ...prev,
                                  foodEntries: prev.foodEntries.filter((f) => f.id !== item.id),
                                }))
                              }
                              className="p-1 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}

export function FitnessSleepHealthView({
  section,
}: {
  section: 'fitness' | 'sleep' | 'health_journal';
}) {
  const { state, setState, notify } = useApp();
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState('30');
  const [intensity, setIntensity] = useState<'Light' | 'Moderate' | 'Vigorous'>('Moderate');

  const [bedtime, setBedtime] = useState('22:45');
  const [wakeTime, setWakeTime] = useState('06:30');
  const [sleepQuality, setSleepQuality] = useState<'Restful' | 'Fair' | 'Light'>('Restful');

  const [journalTitle, setJournalTitle] = useState('');
  const [journalType, setJournalType] = useState<HealthJournalEntry['type']>('Wellness Note');
  const [journalBody, setJournalBody] = useState('');

  const addFitness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;
    const mins = Number(duration) || 30;
    const mult = intensity === 'Vigorous' ? 8 : intensity === 'Moderate' ? 5 : 3;
    setState((prev) => ({
      ...prev,
      fitnessLogs: [
        {
          id: `fit-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          activity: activity.trim(),
          durationMin: mins,
          intensity,
          caloriesEst: mins * mult,
        },
        ...prev.fitnessLogs,
      ],
    }));
    setActivity('');
    notify('Workout activity logged');
  };

  const addSleep = (e: React.FormEvent) => {
    e.preventDefault();
    const [bh, bm] = bedtime.split(':').map(Number);
    const [wh, wm] = wakeTime.split(':').map(Number);
    let mins = wh * 60 + wm - (bh * 60 + bm);
    if (mins < 0) mins += 24 * 60;
    const hours = Math.round((mins / 60) * 100) / 100;
    setState((prev) => ({
      ...prev,
      sleepLogs: [
        {
          id: `sl-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          bedtime,
          wakeTime,
          durationHours: hours,
          quality: sleepQuality,
          routineCompleted: true,
        },
        ...prev.sleepLogs,
      ],
    }));
    notify(`Sleep record logged (${hours} hrs)`);
  };

  const addJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalTitle.trim() || !journalBody.trim()) return;
    setState((prev) => ({
      ...prev,
      healthJournal: [
        {
          id: `hj-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          title: journalTitle.trim(),
          type: journalType,
          content: journalBody.trim(),
        },
        ...prev.healthJournal,
      ],
    }));
    setJournalTitle('');
    setJournalBody('');
    notify('Health journal entry saved');
  };

  if (section === 'fitness') {
    const totalMins = state.fitnessLogs.reduce((s, f) => s + f.durationMin, 0);
    return (
      <div className="space-y-5">
        <SectionHeader
          title="Fitness Tracker"
          subtitle="Record workouts, physical activity logs, intensity levels, and movement consistency."
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SurfaceCard className="lg:col-span-5">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Log Exercise Activity</h3>
            <form onSubmit={addFitness} className="space-y-3">
              <input
                type="text"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                placeholder="Activity (e.g., Jogging, Strength Circuit)"
                aria-label="Exercise activity name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={5}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Minutes"
                  aria-label="Workout duration in minutes"
                  className="px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                />
                <select
                  value={intensity}
                  onChange={(e) => setIntensity(e.target.value as typeof intensity)}
                  aria-label="Workout intensity"
                  className="px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                >
                  <option value="Light">Light</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Vigorous">Vigorous</option>
                </select>
              </div>
              <ActionButton type="submit" className="w-full">
                <Activity className="w-4 h-4" />
                Save Workout
              </ActionButton>
            </form>
            <div className="mt-5 pt-4 border-t border-[#263229]/10 dark:border-[#354439]">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-[#174B24] dark:text-[#F5F7F2]">Weekly Movement Target (150m)</span>
                <span className="font-mono-num text-[#398B18] dark:text-[#A5D977]">{totalMins}m</span>
              </div>
              <ProgressBar value={totalMins} max={150} />
            </div>
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-7">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Workout History</h3>
            {state.fitnessLogs.length === 0 ? (
              <EmptyState
                icon={<Activity className="w-5 h-5" />}
                title="No workout entries yet"
                description="Log an exercise activity on the left to track movement minutes."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {state.fitnessLogs.map((log) => (
                  <div key={log.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{log.activity}</div>
                      <div className="text-xs text-[#263229]/65 dark:text-[#B5C1B5] font-mono-num">
                        {log.date} · {log.durationMin} min · {log.intensity} · Est. {log.caloriesEst} kcal
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete workout ${log.activity}`}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          fitnessLogs: prev.fitnessLogs.filter((f) => f.id !== log.id),
                        }))
                      }
                      className="p-1.5 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>
    );
  }

  if (section === 'sleep') {
    return (
      <div className="space-y-5">
        <SectionHeader
          title="Sleep Tracker"
          subtitle="Record bedtime and wake-up schedules, track sleep duration, and maintain calm evening routines."
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SurfaceCard className="lg:col-span-5">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Log Sleep Record</h3>
            <form onSubmit={addSleep} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sl-bedtime" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">Bedtime</label>
                  <input
                    id="sl-bedtime"
                    type="time"
                    value={bedtime}
                    onChange={(e) => setBedtime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label htmlFor="sl-waketime" className="block text-xs font-medium text-[#174B24] dark:text-[#B5C1B5] mb-1">Wake-up</label>
                  <input
                    id="sl-waketime"
                    type="time"
                    value={wakeTime}
                    onChange={(e) => setWakeTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm font-mono-num"
                  />
                </div>
              </div>
              <select
                value={sleepQuality}
                onChange={(e) => setSleepQuality(e.target.value as typeof sleepQuality)}
                aria-label="Sleep quality"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              >
                <option value="Restful">Restful</option>
                <option value="Fair">Fair</option>
                <option value="Light">Light</option>
              </select>
              <ActionButton type="submit" className="w-full">
                <Moon className="w-4 h-4" />
                Save Sleep Log
              </ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-7">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Sleep Duration Summaries</h3>
            {state.sleepLogs.length === 0 ? (
              <EmptyState
                icon={<Moon className="w-5 h-5" />}
                title="No sleep records yet"
                description="Log your bedtime and wake-up time on the left to track rest duration."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {state.sleepLogs.map((s) => (
                  <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num">
                        {s.durationHours} hours · {s.quality}
                      </div>
                      <div className="text-xs text-[#263229]/65 dark:text-[#B5C1B5] font-mono-num">
                        {s.date} · {s.bedtime} → {s.wakeTime}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-[#398B18] dark:text-[#A5D977] font-medium">
                        Target {state.user.preferences.sleepTargetHours}h
                      </span>
                      <button
                        type="button"
                        aria-label={`Delete sleep record from ${s.date}`}
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            sleepLogs: prev.sleepLogs.filter((item) => item.id !== s.id),
                          }));
                          notify('Sleep record removed');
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
        title="Health Journal"
        subtitle="Keep personal wellness notes, health observations, appointment notes, and user-entered records."
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-5">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">New Health Record</h3>
          <form onSubmit={addJournal} className="space-y-3">
            <select
              value={journalType}
              onChange={(e) => setJournalType(e.target.value as HealthJournalEntry['type'])}
              aria-label="Health entry category"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
            >
              <option value="Wellness Note">Wellness Note</option>
              <option value="Observation">Observation</option>
              <option value="Appointment Note">Appointment Note</option>
              <option value="Record">Personal Record</option>
            </select>
            <input
              type="text"
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
              placeholder="Entry title"
              aria-label="Health entry title"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              required
            />
            <textarea
              rows={4}
              value={journalBody}
              onChange={(e) => setJournalBody(e.target.value)}
              placeholder="Write wellness notes or appointment details..."
              aria-label="Health entry notes"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              required
            />
            <ActionButton type="submit" className="w-full">
              <HeartPulse className="w-4 h-4" />
              Save Entry
            </ActionButton>
          </form>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-7">
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Saved Health Entries</h3>
          {state.healthJournal.length === 0 ? (
            <EmptyState
              icon={<HeartPulse className="w-5 h-5" />}
              title="No health journal entries yet"
              description="Record wellness observations or appointment notes using the form."
            />
          ) : (
            <div className="space-y-3">
              {state.healthJournal.map((item) => (
                <div key={item.id} className="rounded-xl border border-[#263229]/10 dark:border-[#354439] p-4 bg-[#FFFBEA]/40 dark:bg-[#2B3A30]/70">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#263229]/60 dark:text-[#89988B]">
                    <span>{item.type} · {item.date}</span>
                    <button
                      type="button"
                      aria-label={`Delete health entry ${item.title}`}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          healthJournal: prev.healthJournal.filter((h) => h.id !== item.id),
                        }))
                      }
                      className="hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">{item.title}</h4>
                  <p className="text-xs text-[#263229]/80 dark:text-[#B5C1B5] mt-1 leading-relaxed">{item.content}</p>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}
