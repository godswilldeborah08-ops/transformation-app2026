export type PrimaryNav = 'home' | 'planner' | 'growth' | 'library' | 'profile' | 'tguide' | 'admin';

export type PlannerSection =
  | 'calendar'
  | 'reminders'
  | 'tasks'
  | 'notepad'
  | 'daily'
  | 'student'
  | 'finance'
  | 'maps';

export type GrowthSection =
  | 'water'
  | 'food'
  | 'fitness'
  | 'sleep'
  | 'health_journal'
  | 'habits'
  | 'goals'
  | 'focus'
  | 'wellbeing'
  | 'website_protection'
  | 'reflection'
  | 'bible'
  | 'spiritual_daily'
  | 'prayer'
  | 'devotionals';

export type LibrarySection = 'neco_network' | 'podcast' | 'ebooks' | 'bible' | 'devotionals';

export type ProfileSection = 'account' | 'preferences' | 'notifications' | 'privacy' | 'widgets' | 'legacy';

export type DivisionId =
  | 'life'
  | 'health'
  | 'academic'
  | 'financial'
  | 'spiritual'
  | 'personal'
  | 'knowledge'
  | 'legacy';

export type ShortcutId =
  | 'calendar'
  | 'water'
  | 'food'
  | 'notepad'
  | 'student'
  | 'finance'
  | 'bible'
  | 'fitness'
  | 'podcast'
  | 'focus'
  | 'maps'
  | 'tguide';

export type DashboardSectionId =
  | 'quick_access'
  | 'today_overview'
  | 'personal_progress'
  | 'spiritual_daily'
  | 'featured_media'
  | 'tguide_entry'
  | 'academic_progress'
  | 'financial_overview'
  | 'recent_notes'
  | 'reading_progress';

export type TextSizeOption = 'small' | 'default' | 'large' | 'xlarge';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  roleTitle: string;
  bio: string;
  avatarInitials: string;
  interests: string[];
  preferredDivisions: DivisionId[];
  enabledShortcuts: ShortcutId[];
  dashboardSections: DashboardSectionId[];
  onboardingCompleted: boolean;
  preferences: {
    waterUnit: 'ml' | 'oz';
    waterTargetMl: number;
    calorieTarget: number;
    sleepTargetHours: number;
    currencySymbol: string;
    focusMinutesDefault: number;
    compactDensity: boolean;
    textSize: TextSizeOption;
    reducedMotion: boolean;
  };
  notificationSettings: {
    appointments: boolean;
    tasks: boolean;
    habits: boolean;
    water: boolean;
    healthWellness: boolean;
    academic: boolean;
    financial: boolean;
    personalDev: boolean;
    media: boolean;
    spiritual: boolean;
    tguide: boolean;
    announcements: boolean;
    medicationReminders: boolean;
    digestTime: string;
    quietHoursEnabled: boolean;
    quietStart: string;
    quietEnd: string;
  };
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;
  category: 'Personal' | 'Work' | 'Academic' | 'Health' | 'Spiritual';
  location?: string;
  recurrence: 'None' | 'Daily' | 'Weekly' | 'Monthly';
  isImportant?: boolean;
  notes?: string;
}

export interface ReminderAlarm {
  id: string;
  title: string;
  time: string;
  type: 'Alarm' | 'Task' | 'Appointment' | 'Medication' | 'Routine';
  days: string[];
  enabled: boolean;
  notes?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  category: 'Personal' | 'Work' | 'Academic' | 'Health' | 'Finance' | 'Spiritual';
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  recurrence: 'None' | 'Daily' | 'Weekly' | 'Monthly';
  completed: boolean;
  notes?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  notebook: 'General' | 'Study' | 'Ideas' | 'Journal';
  pinned: boolean;
  updatedAt: string;
  reminderDate?: string;
}

export interface DailyPlan {
  date: string;
  topPriorities: string[];
  scheduledBlocks: { id: string; time: string; activity: string; done: boolean }[];
  routines: { id: string; label: string; period: 'Morning' | 'Evening'; done: boolean }[];
  reflection: string;
  endOfDayRating: number;
}

export interface WaterLog {
  id: string;
  date: string;
  amountMl: number;
  time: string;
}

export interface FoodEntry {
  id: string;
  date: string;
  meal: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  name: string;
  portion: string;
  caloriesEst: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface FitnessLog {
  id: string;
  date: string;
  activity: string;
  durationMin: number;
  intensity: 'Light' | 'Moderate' | 'Vigorous';
  caloriesEst: number;
  notes?: string;
}

export interface SleepLog {
  id: string;
  date: string;
  bedtime: string;
  wakeTime: string;
  durationHours: number;
  quality: 'Restful' | 'Fair' | 'Light';
  routineCompleted: boolean;
}

export interface HealthJournalEntry {
  id: string;
  date: string;
  title: string;
  type: 'Wellness Note' | 'Observation' | 'Appointment Note' | 'Record';
  content: string;
}

export interface CourseItem {
  id: string;
  code: string;
  name: string;
  instructor: string;
  credits: number;
  grade?: string;
  resourceNote?: string;
}

export interface ClassTimetableSlot {
  id: string;
  courseCode: string;
  courseName: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
  startTime: string;
  endTime: string;
  room: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  courseCode: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Submitted';
}

export interface ExamItem {
  id: string;
  courseCode: string;
  title: string;
  date: string;
  time: string;
  venue: string;
}

export interface StudyReadingItem {
  id: string;
  title: string;
  courseCode: string;
  pagesRead: number;
  totalPages: number;
}

export interface FinancialTransaction {
  id: string;
  date: string;
  type: 'Income' | 'Expense';
  category: 'Salary & Stipend' | 'Freelance' | 'Housing' | 'Groceries' | 'Transport' | 'Education' | 'Giving' | 'Utilities' | 'Other';
  description: string;
  amount: number;
}

export interface BudgetCategory {
  category: string;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
}

export interface BillReminder {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  recurring: 'Monthly' | 'Weekly' | 'One-Time';
  paid: boolean;
}

export interface BibleVerseEntry {
  id: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
  note?: string;
}

export interface DailySpiritualFeed {
  verseText: string;
  verseReference: string;
  verseReflection: string;
  confessionTitle: string;
  confessionText: string;
  affirmationText: string;
}

export interface PrayerEntry {
  id: string;
  date: string;
  title: string;
  category: 'Gratitude' | 'Guidance' | 'Family' | 'Purpose' | 'Intercession';
  request: string;
  reflection?: string;
  answered: boolean;
  testimony?: string;
}

export interface DevotionalItem {
  id: string;
  title: string;
  theme: string;
  scripture: string;
  author: string;
  readTime: string;
  body: string;
  completed: boolean;
}

export interface HabitItem {
  id: string;
  title: string;
  category: 'Health' | 'Productivity' | 'Spiritual' | 'Learning';
  reminderTime: string;
  completedDates: string[];
}

export interface GoalItem {
  id: string;
  title: string;
  division: 'Personal' | 'Academic' | 'Health' | 'Financial' | 'Spiritual';
  targetDate: string;
  progress: number;
  milestones: { id: string; label: string; done: boolean }[];
}

export interface FocusSessionLog {
  id: string;
  date: string;
  label: string;
  durationMin: number;
  mode: 'Focus' | 'Study' | 'Break';
}

export interface DigitalWellbeingRule {
  id: string;
  target: string;
  schedule: string;
  active: boolean;
  note: string;
}

export interface ReflectionEntry {
  id: string;
  date: string;
  gratitudes: string[];
  reflection: string;
  milestoneHighlight?: string;
}

export interface PodcastEpisode {
  id: string;
  episodeNumber: number;
  title: string;
  description: string;
  publishedAt: string;
  duration: string;
  category: string;
  youtubeIdPlaceholder?: string;
  saved: boolean;
  watched: boolean;
}

export interface EbookItem {
  id: string;
  title: string;
  author: string;
  category: 'Personal Development' | 'Educational' | 'Spiritual' | 'Guides';
  pages: number;
  progressPercent: number;
  bookmarked: boolean;
  inReadingList: boolean;
  summary: string;
  sampleExcerpt: string;
}

export type WebsiteProtectionStatus = 'Active' | 'Paused' | 'Not Set Up';

export type WeekdayCode = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface ProtectedWebsite {
  id: string;
  domain: string;
  label?: string;
  category: 'Social Media Feeds' | 'Video Streaming' | 'News & Forums' | 'Shopping & Entertainment' | 'Other Distractions';
  addedAt: string;
  isDemo?: boolean;
}

export interface ProtectionSchedule {
  enabled: boolean;
  configured: boolean;
  startTime: string;
  endTime: string;
  days: WeekdayCode[];
}

export interface ProtectionActivityEntry {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  kind: 'preference_change' | 'schedule_event' | 'sample_demo';
}

export interface WebsiteProtectionState {
  status: WebsiteProtectionStatus;
  websites: ProtectedWebsite[];
  schedule: ProtectionSchedule;
  activityLog: ProtectionActivityEntry[];
}

export type MediaResourceType =
  | 'video_teaching'
  | 'ebook'
  | 'pdf_document'
  | 'audio_message'
  | 'article'
  | 'study_material'
  | 'curated_playlist';

export interface LibraryResourceItem {
  id: string;
  resourceType: MediaResourceType;
  title: string;
  defaultTitle: string;
  category: string;
  description?: string;
  sourcePlatform: 'YouTube' | 'Internal';
  externalUrl: string;
  youtubeId?: string;
  thumbnailUrl?: string;
  isLiveStream?: boolean;
  featured: boolean;
  addedOrder: number;
  saved: boolean;
  watched: boolean;
  userNotes?: string;
}

export interface LegacyMilestone {
  id: string;
  year: string;
  title: string;
  category: 'Background' | 'Leadership' | 'Ministry' | 'Publication';
  description: string;
}

export interface LegacyResource {
  id: string;
  title: string;
  type: 'Teaching' | 'Publication' | 'Interview' | 'Video' | 'Audio' | 'Photograph' | 'Historical';
  year: string;
  summary: string;
  durationOrPages?: string;
  featured?: boolean;
}

export interface LegacyAnnouncement {
  id: string;
  date: string;
  title: string;
  category: string;
  body: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: 'Appointments' | 'Tasks' | 'Habits' | 'Water' | 'Academic' | 'Media' | 'Spiritual' | 'Announcements';
  timestamp: string;
  read: boolean;
  targetNav?: { primary: PrimaryNav; sub?: string };
}

export interface WidgetConfig {
  activeSize: 'small' | 'medium' | 'large';
  shortcuts: ShortcutId[];
  showLargeProgress: boolean;
}

export interface SavedLocation {
  id: string;
  name: string;
  address: string;
  category: 'Study' | 'Work' | 'Wellness' | 'Community';
  reminderRule?: string;
  reminderEnabled: boolean;
}

export interface TGuideMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface TGuideConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: TGuideMessage[];
}

export interface TGuidePermissions {
  tasks: boolean;
  calendar: boolean;
  health: boolean;
  academic: boolean;
  finance: boolean;
  spiritual: boolean;
  notes: boolean;
  habitsAndGoals: boolean;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Content Editor' | 'Legacy Curator' | 'Member';
  status: 'Active' | 'Invited' | 'Suspended';
  lastActive: string;
}

export interface TransformationState {
  isAuthenticated: boolean;
  showWelcomeFlow: boolean;
  user: UserProfile;
  events: CalendarEvent[];
  alarms: ReminderAlarm[];
  tasks: TaskItem[];
  notes: NoteItem[];
  dailyPlan: DailyPlan;
  waterLogs: WaterLog[];
  foodEntries: FoodEntry[];
  fitnessLogs: FitnessLog[];
  sleepLogs: SleepLog[];
  healthJournal: HealthJournalEntry[];
  courses: CourseItem[];
  timetable: ClassTimetableSlot[];
  assignments: AssignmentItem[];
  exams: ExamItem[];
  studyReadings: StudyReadingItem[];
  studyMinutesTotal: number;
  transactions: FinancialTransaction[];
  budgets: BudgetCategory[];
  savingsGoals: SavingsGoal[];
  bills: BillReminder[];
  savedVerses: BibleVerseEntry[];
  bibleBookmarks: string[];
  bibleHistory: string[];
  readingPlanDays: number[];
  dailySpiritual: DailySpiritualFeed;
  savedConfessions: string[];
  customAffirmations: string[];
  savedAffirmations: string[];
  prayers: PrayerEntry[];
  devotionals: DevotionalItem[];
  habits: HabitItem[];
  goals: GoalItem[];
  focusHistory: FocusSessionLog[];
  wellbeingRules: DigitalWellbeingRule[];
  reflections: ReflectionEntry[];
  episodes: PodcastEpisode[];
  podcastAlertsEnabled: boolean;
  ebooks: EbookItem[];
  websiteProtection: WebsiteProtectionState;
  necoLibraryResources: LibraryResourceItem[];
  legacyBio: {
    name: string;
    subtitle: string;
    overview: string;
    leadershipJourney: string;
    ministryJourney: string;
    visionPhilosophy: string;
  };
  legacyMilestones: LegacyMilestone[];
  legacyResources: LegacyResource[];
  legacyAnnouncements: LegacyAnnouncement[];
  notifications: AppNotification[];
  widgetConfig: WidgetConfig;
  savedLocations: SavedLocation[];
  tguideConversations: TGuideConversation[];
  tguidePermissions: TGuidePermissions;
  adminUsers: AdminUserRecord[];
  activeAdminRole: 'Super Admin' | 'Content Editor' | 'Legacy Curator' | 'Moderator';
}
