import React from 'react';
import { useApp } from '../../context/AppContext';
import { GrowthSection } from '../../types/transformation';
import {
  FitnessSleepHealthView,
  FoodTrackerView,
  WaterTrackerView,
} from '../health/HealthWellnessView';
import {
  DigitalWellbeingReflectionView,
  FocusTimerView,
  GoalsView,
  HabitsView,
} from '../personal/PersonalDevView';
import {
  BibleReaderView,
  PrayerAndDevotionalView,
  SpiritualDailyView,
} from '../spiritual/SpiritualView';
import { WebsiteProtectionView } from '../protection/WebsiteProtectionView';

const GROWTH_TABS: { id: GrowthSection; label: string }[] = [
  { id: 'habits', label: 'Habits' },
  { id: 'goals', label: 'Goals' },
  { id: 'focus', label: 'Focus Timer' },
  { id: 'water', label: 'Water' },
  { id: 'food', label: 'Food & Calories' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'health_journal', label: 'Health Journal' },
  { id: 'wellbeing', label: 'Digital Wellbeing' },
  { id: 'website_protection', label: 'Website Protection' },
  { id: 'reflection', label: 'Reflection' },
  { id: 'spiritual_daily', label: 'Daily Spiritual' },
  { id: 'bible', label: 'Bible' },
  { id: 'prayer', label: 'Prayer Journal' },
  { id: 'devotionals', label: 'Devotionals' },
];

export function GrowthHub() {
  const { growthSection, setGrowthSection } = useApp();

  return (
    <div className="space-y-6 min-w-0">
      <div className="border-b border-[#263229]/10 dark:border-[#354439] pb-3 min-w-0">
        <div className="flex items-center gap-1.5 t-tab-strip pb-1">
          {GROWTH_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGrowthSection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                growthSection === tab.id
                  ? 'bg-[#174B24] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                  : 'bg-white border border-[#263229]/10 text-[#263229]/75 hover:bg-[#EEF5E7] hover:text-[#174B24] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5] dark:hover:bg-[#2B3A30] dark:hover:text-[#F5F7F2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {growthSection === 'water' && <WaterTrackerView />}
      {growthSection === 'food' && <FoodTrackerView />}
      {growthSection === 'fitness' && <FitnessSleepHealthView section="fitness" />}
      {growthSection === 'sleep' && <FitnessSleepHealthView section="sleep" />}
      {growthSection === 'health_journal' && <FitnessSleepHealthView section="health_journal" />}
      {growthSection === 'habits' && <HabitsView />}
      {growthSection === 'goals' && <GoalsView />}
      {growthSection === 'focus' && <FocusTimerView />}
      {growthSection === 'wellbeing' && <DigitalWellbeingReflectionView section="wellbeing" />}
      {growthSection === 'website_protection' && <WebsiteProtectionView />}
      {growthSection === 'reflection' && <DigitalWellbeingReflectionView section="reflection" />}
      {growthSection === 'bible' && <BibleReaderView />}
      {growthSection === 'spiritual_daily' && <SpiritualDailyView />}
      {growthSection === 'prayer' && <PrayerAndDevotionalView mode="prayer" />}
      {growthSection === 'devotionals' && <PrayerAndDevotionalView mode="devotionals" />}
    </div>
  );
}
