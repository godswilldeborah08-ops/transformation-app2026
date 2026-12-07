import React from 'react';
import { useApp } from '../../context/AppContext';
import { PlannerSection } from '../../types/transformation';
import {
  CalendarView,
  DailyPlannerView,
  NotepadView,
  RemindersView,
  TasksView,
} from '../life/LifeManagementViews';
import { StudentPlannerView } from '../academic/StudentPlannerView';
import { FinancialTrackerView } from '../finance/FinancialTrackerView';
import { MapsView } from '../maps/MapsView';

const PLANNER_TABS: { id: PlannerSection; label: string }[] = [
  { id: 'daily', label: 'Daily Planner' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'reminders', label: 'Alarms & Reminders' },
  { id: 'notepad', label: 'Notepad' },
  { id: 'student', label: 'Student Planner' },
  { id: 'finance', label: 'Financial Tracker' },
  { id: 'maps', label: 'Maps & Places' },
];

export function PlannerHub() {
  const { plannerSection, setPlannerSection } = useApp();

  return (
    <div className="space-y-6 min-w-0">
      <div className="border-b border-[#263229]/10 dark:border-[#354439] pb-3 min-w-0">
        <div className="flex items-center gap-1.5 t-tab-strip pb-1">
          {PLANNER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPlannerSection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                plannerSection === tab.id
                  ? 'bg-[#174B24] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                  : 'bg-white dark:bg-[#223027] border border-[#263229]/10 dark:border-[#354439] text-[#263229]/75 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] hover:text-[#174B24] dark:hover:text-[#F5F7F2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {plannerSection === 'daily' && <DailyPlannerView />}
      {plannerSection === 'calendar' && <CalendarView />}
      {plannerSection === 'tasks' && <TasksView />}
      {plannerSection === 'reminders' && <RemindersView />}
      {plannerSection === 'notepad' && <NotepadView />}
      {plannerSection === 'student' && <StudentPlannerView />}
      {plannerSection === 'finance' && <FinancialTrackerView />}
      {plannerSection === 'maps' && <MapsView />}
    </div>
  );
}
