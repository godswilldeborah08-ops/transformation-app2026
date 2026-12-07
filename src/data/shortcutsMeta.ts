import {
  BookOpen,
  Calendar,
  Compass,
  Droplets,
  Dumbbell,
  FileText,
  GraduationCap,
  Headphones,
  MessageSquare,
  Timer,
  Utensils,
  Wallet,
} from 'lucide-react';
import { ShortcutId } from '../types/transformation';

export interface ShortcutMeta {
  id: ShortcutId;
  label: string;
  shortLabel: string;
  division: string;
  icon: typeof Calendar;
}

export const ALL_SHORTCUTS: ShortcutMeta[] = [
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', division: 'Life Management', icon: Calendar },
  { id: 'water', label: 'Water Intake', shortLabel: 'Water', division: 'Health & Wellness', icon: Droplets },
  { id: 'food', label: 'Food & Calories', shortLabel: 'Food', division: 'Health & Wellness', icon: Utensils },
  { id: 'notepad', label: 'Notepad', shortLabel: 'Notes', division: 'Life Management', icon: FileText },
  { id: 'student', label: 'Student Planner', shortLabel: 'Student', division: 'Academic', icon: GraduationCap },
  { id: 'finance', label: 'Financial Tracker', shortLabel: 'Finance', division: 'Financial', icon: Wallet },
  { id: 'bible', label: 'Bible Reader', shortLabel: 'Bible', division: 'Spiritual', icon: BookOpen },
  { id: 'fitness', label: 'Fitness Tracker', shortLabel: 'Fitness', division: 'Health & Wellness', icon: Dumbbell },
  { id: 'podcast', label: 'Daily Transformation', shortLabel: 'Podcast', division: 'Knowledge & Media', icon: Headphones },
  { id: 'focus', label: 'Focus Timer', shortLabel: 'Focus', division: 'Personal Dev', icon: Timer },
  { id: 'maps', label: 'Maps & Places', shortLabel: 'Maps', division: 'Location Services', icon: Compass },
  { id: 'tguide', label: 'T-Guide AI', shortLabel: 'T-Guide', division: 'Assistant', icon: MessageSquare },
];
