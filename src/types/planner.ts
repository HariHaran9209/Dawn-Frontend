export type CollegeLeaveCycleRule = 'ROTATE_ADVANCE' | 'CARRY_FORWARD';

export type ExamPauseMode = 'NONE' | 'CIA' | 'SEMESTER';

export type LeaveType = 'COLLEGE_LEAVE' | 'UNANNOUNCED_LEAVE' | 'UPCOMING_LEAVE';

export type PeriodAttendanceStatus = 'PRESENT' | 'ABSENT' | 'ON_DUTY' | 'CANCELLED';

export type ExamType = 'CIA_1' | 'CIA_2' | 'MODEL' | 'SEMESTER' | 'LAB';

export type ExamGapMode = 'COACHING_CLASS' | 'REGULAR_CLASS' | 'STUDY_HOLIDAY';

export type CalendarEventCategory =
  | 'PERSONAL'
  | 'FAMILY'
  | 'MOVIE_ENTERTAINMENT'
  | 'REMINDER'
  | 'DEADLINE';

export type TaskLocation = 'HOME' | 'OUTSIDE' | 'BUS' | 'COLLEGE' | 'LIBRARY' | 'ANYWHERE';

export type TodoCategory =
  | 'ACADEMIC'
  | 'LAB_ASSIGNMENT'
  | 'EXAM_PREP'
  | 'PERSONAL'
  | 'MISCELLANEOUS';

export type TaskPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export type TimeCategory =
  | 'SLEEP'
  | 'STUDY'
  | 'CLASS'
  | 'COMMUTE'
  | 'PROJECT'
  | 'EXERCISE'
  | 'LEISURE';

export type NoteDevice = 'LAPTOP' | 'PHONE';

export type NoteSyncStatus = 'SYNCED' | 'PENDING_UPLOAD';

export type JournalMood =
  | 'FOCUSED'
  | 'ENERGIZED'
  | 'CALM'
  | 'TIRED'
  | 'STRESSED'
  | 'GRATEFUL';

export interface DayOrderConfig {
  cycleLength: number;
  anchorDateIso: string;
  anchorDayOrder: number;
  includeSaturday: boolean;
  collegeLeaveRule: CollegeLeaveCycleRule;
  examPauseMode: ExamPauseMode;
  examStartDateIso: string;
  examEndDateIso: string;
  attendanceTargetPercent: number;
  manualAttendancePercent: number;
  semesterTotalHours: number;
}

export interface SubjectInfo {
  id: string;
  code: string;
  name: string;
  shortName: string;
  faculty: string;
  defaultRoom: string;
  credits: number;
  colorHex: string;
  baselineAttended: number;
  baselineTotal: number;
}

export interface ClassPeriod {
  id: string;
  dayOrder: number;
  periodNumber: number;
  subjectId: string;
  startTime: string;
  endTime: string;
  room: string;
  isLab?: boolean;
}

export interface RoutineBlock {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  category: TimeCategory;
  locationHint: string;
}

export interface DayAttendanceRecord {
  dateIso: string;
  leaveType?: LeaveType | null;
  isExamPausedDay?: boolean;
  examNote?: string;
  note?: string;
  periodStatuses: Record<string, PeriodAttendanceStatus>;
}

export interface ExamItem {
  id: string;
  subjectId: string;
  customSubjectName?: string;
  title: string;
  examType: ExamType;
  dateIso: string;
  startTime: string;
  endTime: string;
  hall: string;
  seat: string;
  pausesDayCycle: boolean;
}

export interface ExamGapDay {
  dateIso: string;
  mode: ExamGapMode;
  coachingSubjectId: string;
  coachingSubjectName: string;
}

export interface CalendarNote {
  id: string;
  dateIso: string;
  title: string;
  details: string;
  time: string;
  category: CalendarEventCategory;
  hasReminder: boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  details: string;
  location: TaskLocation;
  category: TodoCategory;
  priority: TaskPriority;
  subjectId?: string | null;
  dueDateIso?: string | null;
  dueTime?: string | null;
  isCompleted: boolean;
  createdAtMillis: number;
}

export interface TimeLogEntry {
  id: string;
  category: TimeCategory;
  label: string;
  dateIso: string;
  durationMinutes: number;
  startTime: string;
  subjectId?: string | null;
}

export interface ActiveTimerState {
  category: TimeCategory;
  label: string;
  subjectId?: string | null;
  isRunning: boolean;
  accumulatedSeconds: number;
  startedAtEpochMillis: number | null;
  targetSeconds?: number;
}

export interface SyllabusTopic {
  id: string;
  title: string;
  isCompleted?: boolean;
  isCollegeCompleted: boolean;
  isPersonalCompleted: boolean;
  examTag: string;
  estimatedMinutes: number;
}

export interface SyllabusUnit {
  id: string;
  unitNumber: number;
  title: string;
  topics: SyllabusTopic[];
}

export interface SubjectSyllabus {
  subjectId: string;
  courseTitle?: string;
  totalPeriods?: number;
  units: SyllabusUnit[];
}

export interface SharedNote {
  id: string;
  title: string;
  content: string;
  subjectTag: string;
  sourceDevice: NoteDevice;
  syncStatus: NoteSyncStatus;
  isPinned: boolean;
  updatedAtLabel: string;
  updatedAtEpochMillis: number;
}

export interface JournalEntry {
  id: string;
  dateIso: string;
  title: string;
  mood: JournalMood;
  highlights: string;
  gratitude: string;
  tomorrowFocus: string;
  body: string;
}

export interface ContactEntry {
  id: string;
  name: string;
  rollNumber: string;
  section: string;
  roleTag: string;
  phone: string;
  email: string;
  commuteOrHostel: string;
  strengths: string;
  notes: string;
}

export type Classmate = ContactEntry;

export interface LocationZonePoint {
  location: TaskLocation;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  isConfigured: boolean;
}

export interface LocationTimeWindows {
  homeEveningStart: string; // 18:30
  homeMorningEnd: string;   // 08:00
  morningBusStart: string;  // 08:00
  morningBusEnd: string;    // 09:00
  collegeStart: string;     // 09:00
  collegeEnd: string;       // 16:30
  eveningBusStart: string;  // 16:30
  eveningBusEnd: string;    // 19:00
}

export interface DailyHabit {
  id: string;
  title: string;
  subtitle: string;
  location: TaskLocation;
  completedDateIso: string;
  linkedFeature?: string;
}

export type FoodHealthTag = 'HEALTHY' | 'UNHEALTHY';

export type MealSlot = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  proteinGrams: number;
  servingLabel: string;
  healthTag: FoodHealthTag;
  isCommonlyEaten: boolean;
}

export interface FoodLogEntry {
  id: string;
  dateIso: string;
  mealSlot: MealSlot;
  foodId: string;
  foodName: string;
  calories: number;
  proteinGrams: number;
  healthTag: FoodHealthTag;
  servings: number;
  isSkipped: boolean;
  timestampEpochMillis: number;
}

export interface WaterLogEntry {
  id: string;
  dateIso: string;
  amountMl: number;
  label: string;
  timestampEpochMillis: number;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  targetSpec: string;
  notes: string;
  isTimerBased?: boolean;
  defaultSeconds?: number;
  completedDateIso: string;
}

export type ExpenseEntryType = 'INCOME' | 'EXPENSE';

export type ExpenseCategory =
  | 'FOOD'
  | 'MOVIES_FUN'
  | 'TRAVEL_BUS'
  | 'COLLEGE_SUPPLIES'
  | 'SHOPPING'
  | 'HEALTH_MEDS'
  | 'BILLS_RECHARGE'
  | 'OTHER';

export interface ExpenseEntry {
  id: string;
  type: ExpenseEntryType;
  amount: number;
  title: string;
  moneySource: string;
  category: ExpenseCategory;
  dateIso: string;
  monthKey: string;
  note: string;
  isConstantMonthly?: boolean;
  createdAtEpochMillis: number;
}

export interface ExpenseConfig {
  monthlyDadAllowance: number;
  dadAllowanceEnabled: boolean;
  creditedMonths: string[];
}

export interface QuestionBankItem {
  id: string;
  subjectId: string;
  unitNumber: number; // 1..5
  marks: number; // typically 2, 8, 16 (supports exact marks like 4, 6, 10, 12)
  question: string;
  btLevel: string;
  isCompleted: boolean;
  notes: string;
  createdAtEpochMillis: number;
  updatedAtEpochMillis: number;
}

export const EXPENSE_CATEGORIES: { value: ExpenseCategory; label: string; emoji: string }[] = [
  { value: 'FOOD', label: 'Food & Snacks', emoji: '🍔' },
  { value: 'MOVIES_FUN', label: 'Movies & Outings', emoji: '🎬' },
  { value: 'TRAVEL_BUS', label: 'Travel / Bus', emoji: '🚌' },
  { value: 'COLLEGE_SUPPLIES', label: 'College / Books', emoji: '📚' },
  { value: 'SHOPPING', label: 'Shopping', emoji: '🛍️' },
  { value: 'HEALTH_MEDS', label: 'Health / Meds', emoji: '💊' },
  { value: 'BILLS_RECHARGE', label: 'Bills / Recharge', emoji: '📱' },
  { value: 'OTHER', label: 'Other', emoji: '💸' },
];

export const INCOME_SOURCE_PRESETS: string[] = [
  'Dad',
  'Mom / Family',
  'Friend',
  'Pocket Cash / Gift',
  'Cashback / Refund',
  'Freelance / Gig',
];

export interface FollowUpAppData {
  config: DayOrderConfig;
  subjects: SubjectInfo[];
  periods: ClassPeriod[];
  routineBlocks: RoutineBlock[];
  attendanceRecords: Record<string, DayAttendanceRecord>;
  exams: ExamItem[];
  examGapSchedules: Record<string, ExamGapDay>;
  calendarNotes: CalendarNote[];
  todos: TodoItem[];
  dailyHabits: DailyHabit[];
  foodCatalog: FoodItem[];
  foodLogs: FoodLogEntry[];
  waterLogs: WaterLogEntry[];
  workoutExercises: WorkoutExercise[];
  workoutHistoryDates: string[];
  expenseEntries: ExpenseEntry[];
  expenseConfig: ExpenseConfig;
  questionBankItems: QuestionBankItem[];
  timeLogs: TimeLogEntry[];
  activeTimer: ActiveTimerState;
  currentWidgetActivity: TimeCategory;
  widgetActivityStartedAtEpochMillis?: number | null;
  autoLogScheduleEnabled?: boolean;
  dailyGoalCalories?: number;
  dailyGoalProtein?: number;
  dailyGoalWaterMl?: number;
  waterBottleSizeMl?: number;
  syllabi: SubjectSyllabus[];
  sharedNotes: SharedNote[];
  journalEntries: JournalEntry[];
  contacts: ContactEntry[];
  activeLocation: TaskLocation;
  gpsAutoTrackingEnabled: boolean;
  backendUrl: string;
  appSecret: string;
  lastSyncedLabel: string;
  zonePoints: LocationZonePoint[];
  locationTimeWindows: LocationTimeWindows;
}

export const WIDGET_ACTIVITIES: { value: TimeCategory; label: string; emoji: string }[] = [
  { value: 'SLEEP', label: 'Sleeping', emoji: '😴' },
  { value: 'STUDY', label: 'Studying', emoji: '📚' },
  { value: 'PROJECT', label: 'Coding', emoji: '💻' },
  { value: 'COMMUTE', label: 'In Bus', emoji: '🚌' },
  { value: 'EXERCISE', label: 'Fitness', emoji: '🏃' },
  { value: 'LEISURE', label: 'Break / Free', emoji: '☕' },
];

export const TASK_LOCATIONS: { value: TaskLocation; label: string; reminderTitle: string }[] = [
  { value: 'HOME', label: 'Home', reminderTitle: 'At Home' },
  { value: 'OUTSIDE', label: 'Outside', reminderTitle: 'Outside' },
  { value: 'BUS', label: 'Bus', reminderTitle: 'In the Bus' },
  { value: 'COLLEGE', label: 'College', reminderTitle: 'At College' },
  { value: 'ANYWHERE', label: 'Anywhere', reminderTitle: 'Anywhere' },
];

export const TODO_CATEGORIES: { value: TodoCategory; label: string }[] = [
  { value: 'ACADEMIC', label: 'Academic' },
  { value: 'LAB_ASSIGNMENT', label: 'Lab / Record' },
  { value: 'EXAM_PREP', label: 'Exam Prep' },
  { value: 'PERSONAL', label: 'Personal' },
  { value: 'MISCELLANEOUS', label: 'Miscellaneous' },
];

export const CALENDAR_EVENT_CATEGORIES: Record<
  CalendarEventCategory,
  { label: string; emoji: string; colorHex: string }
> = {
  PERSONAL: { label: 'Personal', emoji: '⭐', colorHex: '#FFD54F' },
  FAMILY: { label: 'Family / Event', emoji: '🎉', colorHex: '#FF8A65' },
  MOVIE_ENTERTAINMENT: { label: 'Movies / Fun', emoji: '🎬', colorHex: '#CE93D8' },
  REMINDER: { label: 'Reminder', emoji: '🔔', colorHex: '#64B5F6' },
  DEADLINE: { label: 'Deadline', emoji: '📌', colorHex: '#FF7A90' },
};

export const TIME_CATEGORIES: Record<
  TimeCategory,
  { label: string; dailyGoalMinutes: number; colorHex: string }
> = {
  SLEEP: { label: 'Sleep', dailyGoalMinutes: 450, colorHex: '#8C9EFF' },
  STUDY: { label: 'Study', dailyGoalMinutes: 240, colorHex: '#6CE5B1' },
  CLASS: { label: 'Classes', dailyGoalMinutes: 300, colorHex: '#64B5F6' },
  COMMUTE: { label: 'Bus / Commute', dailyGoalMinutes: 90, colorHex: '#FFB86C' },
  PROJECT: { label: 'Coding / Projects', dailyGoalMinutes: 90, colorHex: '#CE93D8' },
  EXERCISE: { label: 'Fitness', dailyGoalMinutes: 45, colorHex: '#FF8A65' },
  LEISURE: { label: 'Personal / Break', dailyGoalMinutes: 120, colorHex: '#80CBC4' },
};

export const JOURNAL_MOODS: Record<JournalMood, { label: string; emoji: string }> = {
  FOCUSED: { label: 'Focused', emoji: '🎯' },
  ENERGIZED: { label: 'Energized', emoji: '⚡' },
  CALM: { label: 'Calm', emoji: '🌿' },
  TIRED: { label: 'Tired', emoji: '😴' },
  STRESSED: { label: 'Stressed', emoji: '🌊' },
  GRATEFUL: { label: 'Grateful', emoji: '✨' },
};

export const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  CIA_1: 'CIA-1',
  CIA_2: 'CIA-2',
  MODEL: 'CIA-3 / Model',
  SEMESTER: 'End Semester',
  LAB: 'Practical / Lab',
};

export const EXAM_GAP_MODE_LABELS: Record<ExamGapMode, string> = {
  COACHING_CLASS: 'Coaching Class',
  REGULAR_CLASS: 'Regular Class',
  STUDY_HOLIDAY: 'Prep / Study Gap',
};
