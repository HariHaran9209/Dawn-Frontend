import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  Download,
  Edit3,
  Laptop,
  MapPin,
  Pause,
  Pin,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  Watch,
  Wifi,
} from 'lucide-react';
import {
  formatDurationHms,
  formatIsoDate,
  formatMinutesReadable,
} from '../domain/dayOrderEngine';
import { haversineMeters } from '../data/locationService';
import {
  ExpenseCategory,
  ExpenseConfig,
  FollowUpAppData,
  FoodHealthTag,
  FoodItem,
  JOURNAL_MOODS,
  JournalEntry,
  JournalMood,
  MealSlot,
  NoteDevice,
  SharedNote,
  TASK_LOCATIONS,
  TIME_CATEGORIES,
  TODO_CATEGORIES,
  TaskLocation,
  TaskPriority,
  TimeCategory,
  TodoCategory,
} from '../types/planner';
import { FoodTrackerPanel } from './FoodTrackerPanel';
import { WaterTrackerPanel } from './WaterTrackerPanel';
import { WorkoutsPanel } from './WorkoutsPanel';
import { ExpenseManagerPanel } from './ExpenseManagerPanel';
import { QuestionBankPanel } from './QuestionBankPanel';
import type { QuestionBankItem } from '../types/planner';

export type HubSubTab =
  | 'TODOS'
  | 'WORKOUTS'
  | 'FOOD'
  | 'WATER'
  | 'EXPENSES'
  | 'TIME'
  | 'SYLLABUS'
  | 'QUESTION_BANK'
  | 'NOTES'
  | 'JOURNAL';
export type SyllabusTrackerMode = 'COLLEGE' | 'PERSONAL';

interface HubTabProps {
  data: FollowUpAppData;
  subTab: HubSubTab;
  onSelectSubTab: (t: HubSubTab) => void;
  activeTimerElapsedSeconds: number;
  lastGpsCoords: { latitude: number; longitude: number; speed: number | null; source?: string } | null;
  isOnLeaveToday: boolean;
  // Todos & Location
  onAddTodo: (
    title: string,
    details: string,
    location: TaskLocation,
    category: TodoCategory,
    priority: TaskPriority,
    subjectId: string | null
  ) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onToggleDailyHabit: (id: string) => void;
  onAddDailyHabit: (title: string, subtitle: string, location: TaskLocation) => void;
  onDeleteDailyHabit: (id: string) => void;
  // Food Tracker
  onAddFoodCatalogItem: (
    name: string,
    calories: number,
    proteinGrams: number,
    servingLabel: string,
    healthTag: FoodHealthTag,
    isCommonlyEaten: boolean
  ) => void;
  onToggleFoodCommon: (foodId: string) => void;
  onDeleteFoodCatalogItem: (foodId: string) => void;
  onLogFoodItem: (food: FoodItem, mealSlot: MealSlot, servings: number) => void;
  onToggleSkipMeal: (mealSlot: MealSlot) => void;
  onDeleteFoodLog: (logId: string) => void;
  // Water Tracker
  onAddWaterBottle: (amountMl?: number, label?: string) => void;
  onUndoLastWater: () => void;
  onDeleteWaterLog: (id: string) => void;
  onUpdateWaterGoal: (dailyGoalWaterMl: number, waterBottleSizeMl: number) => void;
  // Expense Manager
  onAddExpense: (
    amount: number,
    title: string,
    category: ExpenseCategory,
    moneySource: string,
    dateIso: string,
    note: string
  ) => void;
  onAddIncome: (
    amount: number,
    moneySource: string,
    title: string,
    dateIso: string,
    note: string
  ) => void;
  onUpdateExpenseConfig: (config: Partial<ExpenseConfig>) => void;
  onDeleteExpenseEntry: (id: string) => void;
  // Question Bank
  onToggleQuestionBankItem: (id: string) => void;
  onSaveQuestionBankItem: (
    existingId: string | null,
    subjectId: string,
    unitNumber: number,
    marks: number,
    question: string,
    btLevel: string,
    notes: string
  ) => void;
  onBulkAddQuestionBankItems: (items: QuestionBankItem[]) => void;
  onDeleteQuestionBankItem: (id: string) => void;
  onRestoreDefaultQuestionBank: (defaults: QuestionBankItem[]) => void;
  // Home Workouts
  onToggleWorkoutExercise: (exerciseId: string) => void;
  onCompleteWorkoutSession: () => void;
  onAddWorkoutExercise: (
    name: string,
    targetSpec: string,
    notes: string,
    isTimerBased: boolean,
    defaultSeconds: number
  ) => void;
  onDeleteWorkoutExercise: (exerciseId: string) => void;
  onSelectLocation: (loc: TaskLocation) => void;
  onToggleGps: (enabled: boolean) => void;
  onSendLocationReminder: () => void;
  onSaveZoneFromCurrentGps: (location: TaskLocation, radiusMeters: number) => void;
  onSaveZoneManual: (
    location: TaskLocation,
    latitude: number,
    longitude: number,
    radiusMeters: number
  ) => void;
  onClearZone: (location: TaskLocation) => void;
  onFetchWatchGps: () => void;
  // Time
  onSelectTimerCategory: (cat: TimeCategory) => void;
  onToggleTimerRunning: () => void;
  onResetTimer: () => void;
  onSaveTimerSession: () => void;
  onAddManualTimeLog: (cat: TimeCategory, label: string, minutes: number) => void;
  // Syllabus
  onToggleSyllabusTopic: (
    subjectId: string,
    unitId: string,
    topicId: string,
    mode: SyllabusTrackerMode
  ) => void;
  onAddSyllabusTopic: (
    subjectId: string,
    unitId: string,
    title: string,
    examTag: string,
    estimatedMinutes: number
  ) => void;
  // Shared Notes
  onSaveSharedNote: (
    existingId: string | null,
    title: string,
    content: string,
    subjectTag: string,
    isPinned: boolean
  ) => void;
  onTogglePinNote: (id: string) => void;
  onDeleteSharedNote: (id: string) => void;
  onUpdateBackendConfig: (backendUrl: string, appSecret: string) => void;
  onTestBackendConnection: () => void;
  onSyncNotesWithBackend: () => void;
  onCopySuccess: (msg: string) => void;
  // Journal
  onSaveJournalEntry: (
    existingId: string | null,
    dateIso: string,
    title: string,
    mood: JournalMood,
    highlights: string,
    gratitude: string,
    tomorrowFocus: string,
    body: string
  ) => void;
  onDeleteJournalEntry: (id: string) => void;
}

export const HubTab: React.FC<HubTabProps> = ({
  data,
  subTab,
  onSelectSubTab,
  activeTimerElapsedSeconds,
  lastGpsCoords,
  isOnLeaveToday,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onToggleDailyHabit,
  onAddDailyHabit,
  onDeleteDailyHabit,
  onAddFoodCatalogItem,
  onToggleFoodCommon,
  onDeleteFoodCatalogItem,
  onLogFoodItem,
  onToggleSkipMeal,
  onDeleteFoodLog,
  onAddWaterBottle,
  onUndoLastWater,
  onDeleteWaterLog,
  onUpdateWaterGoal,
  onAddExpense,
  onAddIncome,
  onUpdateExpenseConfig,
  onDeleteExpenseEntry,
  onToggleQuestionBankItem,
  onSaveQuestionBankItem,
  onBulkAddQuestionBankItems,
  onDeleteQuestionBankItem,
  onRestoreDefaultQuestionBank,
  onToggleWorkoutExercise,
  onCompleteWorkoutSession,
  onAddWorkoutExercise,
  onDeleteWorkoutExercise,
  onSelectLocation,
  onToggleGps,
  onSendLocationReminder,
  onSaveZoneFromCurrentGps,
  onSaveZoneManual,
  onClearZone,
  onFetchWatchGps,
  onSelectTimerCategory,
  onToggleTimerRunning,
  onResetTimer,
  onSaveTimerSession,
  onAddManualTimeLog,
  onToggleSyllabusTopic,
  onAddSyllabusTopic,
  onSaveSharedNote,
  onTogglePinNote,
  onDeleteSharedNote,
  onUpdateBackendConfig,
  onTestBackendConnection,
  onSyncNotesWithBackend,
  onCopySuccess,
  onSaveJournalEntry,
  onDeleteJournalEntry,
}) => {
  const todayIso = formatIsoDate(new Date());
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));

  // Todo filters & modal
  const [locFilter, setLocFilter] = useState<TaskLocation | null>(null);
  const [catFilter, setCatFilter] = useState<TodoCategory | null>(null);
  const [showZoneSetup, setShowZoneSetup] = useState(false);
  const [showWatchInfo, setShowWatchInfo] = useState(false);
  const [editingZoneLoc, setEditingZoneLoc] = useState<TaskLocation | null>(null);
  const [zoneLatInput, setZoneLatInput] = useState('');
  const [zoneLngInput, setZoneLngInput] = useState('');
  const [zoneRadiusInput, setZoneRadiusInput] = useState('300');

  const [showTodoModal, setShowTodoModal] = useState(false);
  const [todoTitle, setTodoTitle] = useState('');
  const [todoDetails, setTodoDetails] = useState('');
  const [todoLoc, setTodoLoc] = useState<TaskLocation>('COLLEGE');
  const [todoCat, setTodoCat] = useState<TodoCategory>('ACADEMIC');
  const [todoPriority, setTodoPriority] = useState<TaskPriority>('MEDIUM');
  const [todoSubject, setTodoSubject] = useState<string | null>(null);
  const [showHabitModal, setShowHabitModal] = useState(false);
  const [habitTitle, setHabitTitle] = useState('');
  const [habitSubtitle, setHabitSubtitle] = useState('');
  const [habitLoc, setHabitLoc] = useState<TaskLocation>('HOME');

  // Time modal
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [timeCat, setTimeCat] = useState<TimeCategory>('SLEEP');
  const [timeLabel, setTimeLabel] = useState('Night Sleep');
  const [timeMins, setTimeMins] = useState('450');

  // Syllabus state: 2 separate trackers + Course -> Unit -> Concept 2-dropdown hierarchy
  const [syllabusMode, setSyllabusMode] = useState<SyllabusTrackerMode>('PERSONAL');
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [expandedUnitId, setExpandedUnitId] = useState<string | null>(null);
  const [topicTarget, setTopicTarget] = useState<{
    subjectId: string;
    unitId: string;
  } | null>(null);
  const [topicTitle, setTopicTitle] = useState('');
  const [topicTag, setTopicTag] = useState('');
  const [topicMins, setTopicMins] = useState('45');

  // Notes state
  const [noteQuery, setNoteQuery] = useState('');
  const [noteDeviceFilter, setNoteDeviceFilter] = useState<NoteDevice | null>(null);
  const [showBackendCfg, setShowBackendCfg] = useState(false);
  const [editingNote, setEditingNote] = useState<SharedNote | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteTag, setNoteTag] = useState('General');
  const [noteContent, setNoteContent] = useState('');
  const [notePinned, setNotePinned] = useState(false);

  // Journal state
  const [moodFilter, setMoodFilter] = useState<JournalMood | null>(null);
  const [editingJournal, setEditingJournal] = useState<JournalEntry | null>(null);
  const [showJournalModal, setShowJournalModal] = useState(false);
  const [jDate, setJDate] = useState(todayIso);
  const [jTitle, setJTitle] = useState('');
  const [jMood, setJMood] = useState<JournalMood>('FOCUSED');
  const [jHighlights, setJHighlights] = useState('');
  const [jBody, setJBody] = useState('');
  const [jGratitude, setJGratitude] = useState('');
  const [jFocus, setJFocus] = useState('');

  const openNoteEditor = (note: SharedNote | null) => {
    setEditingNote(note);
    setNoteTitle(note?.title ?? '');
    setNoteTag(note?.subjectTag ?? 'General');
    setNoteContent(note?.content ?? '');
    setNotePinned(note?.isPinned ?? false);
    setShowNoteModal(true);
  };

  const openJournalEditor = (entry: JournalEntry | null) => {
    setEditingJournal(entry);
    setJDate(entry?.dateIso ?? todayIso);
    setJTitle(entry?.title ?? '');
    setJMood(entry?.mood ?? 'FOCUSED');
    setJHighlights(entry?.highlights ?? '');
    setJBody(entry?.body ?? '');
    setJGratitude(entry?.gratitude ?? '');
    setJFocus(entry?.tomorrowFocus ?? '');
    setShowJournalModal(true);
  };

  const totalTopics = data.syllabi.reduce(
    (s, sub) => s + sub.units.reduce((us, u) => us + u.topics.length, 0),
    0
  );
  const collegeDone = data.syllabi.reduce(
    (s, sub) =>
      s + sub.units.reduce((us, u) => us + u.topics.filter((t) => t.isCollegeCompleted).length, 0),
    0
  );
  const personalDone = data.syllabi.reduce(
    (s, sub) =>
      s + sub.units.reduce((us, u) => us + u.topics.filter((t) => t.isPersonalCompleted).length, 0),
    0
  );
  const activeDone = syllabusMode === 'COLLEGE' ? collegeDone : personalDone;
  const activeSyllabusPct = totalTopics === 0 ? 0 : (activeDone * 100) / totalTopics;

  const todayLogs = data.timeLogs.filter((l) => l.dateIso === todayIso);
  const configuredCount = data.zonePoints.filter((z) => z.isConfigured && z.location !== 'BUS').length;
  const activeLocationMeta = TASK_LOCATIONS.find((l) => l.value === data.activeLocation);

  return (
    <>
      <div className="subtabs">
        {(
          [
            ['TODOS', 'To-Do & GPS'],
            ['WORKOUTS', 'Workouts'],
            ['FOOD', 'Food'],
            ['WATER', 'Water'],
            ['EXPENSES', 'Expenses'],
            ['TIME', 'Time Tracker'],
            ['SYLLABUS', 'Syllabus'],
            ['QUESTION_BANK', 'Q-Bank'],
            ['NOTES', 'Shared Notes'],
            ['JOURNAL', 'Journal Diary'],
          ] as [HubSubTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`subtab ${subTab === key ? 'active' : ''}`}
            onClick={() => onSelectSubTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'WORKOUTS' && (
        <WorkoutsPanel
          data={data}
          onToggleExercise={onToggleWorkoutExercise}
          onCompleteWorkoutSession={onCompleteWorkoutSession}
          onAddExercise={onAddWorkoutExercise}
          onDeleteExercise={onDeleteWorkoutExercise}
        />
      )}

      {subTab === 'FOOD' && (
        <FoodTrackerPanel
          data={data}
          onAddFoodCatalogItem={onAddFoodCatalogItem}
          onToggleFoodCommon={onToggleFoodCommon}
          onDeleteFoodCatalogItem={onDeleteFoodCatalogItem}
          onLogFoodItem={onLogFoodItem}
          onToggleSkipMeal={onToggleSkipMeal}
          onDeleteFoodLog={onDeleteFoodLog}
        />
      )}

      {subTab === 'WATER' && (
        <WaterTrackerPanel
          data={data}
          onAddWaterBottle={onAddWaterBottle}
          onUndoLastWater={onUndoLastWater}
          onDeleteWaterLog={onDeleteWaterLog}
          onUpdateWaterGoal={onUpdateWaterGoal}
        />
      )}

      {subTab === 'EXPENSES' && (
        <ExpenseManagerPanel
          data={data}
          onAddExpense={onAddExpense}
          onAddIncome={onAddIncome}
          onUpdateExpenseConfig={onUpdateExpenseConfig}
          onDeleteExpenseEntry={onDeleteExpenseEntry}
        />
      )}

      {subTab === 'QUESTION_BANK' && (
        <QuestionBankPanel
          data={data}
          onToggleQuestion={onToggleQuestionBankItem}
          onSaveQuestion={onSaveQuestionBankItem}
          onBulkAddQuestions={onBulkAddQuestionBankItems}
          onDeleteQuestion={onDeleteQuestionBankItem}
          onRestoreBundled={onRestoreDefaultQuestionBank}
          onNotify={onCopySuccess}
        />
      )}

      {/* 1. TO-DO & LOCATION REMINDERS */}
      {subTab === 'TODOS' && (
        <>
          <div className="card card-variant">
            <div className="section-header">
              <div>
                <h3 className="section-title">
                  Location Tracker ({activeLocationMeta?.reminderTitle ?? data.activeLocation})
                </h3>
                <p className="section-subtitle">
                  {isOnLeaveToday
                    ? 'On leave today — location tracking is automatically paused'
                    : `${configuredCount}/2 area coordinates saved (Home & College) • Time-window + Smartwatch GPS supported`}
                </p>
              </div>
              <div className="chip-row">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowZoneSetup((v) => !v)}
                >
                  <MapPin size={15} />
                  {showZoneSetup ? 'Hide Coordinates' : `Set Coordinates (${configuredCount}/2)`}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowWatchInfo((v) => !v)}
                >
                  <Watch size={15} />
                  Smartwatch GPS
                </button>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem' }}>
                  <input
                    type="checkbox"
                    checked={data.gpsAutoTrackingEnabled}
                    disabled={isOnLeaveToday}
                    onChange={(e) => onToggleGps(e.target.checked)}
                  />
                  GPS Auto
                </label>
              </div>
            </div>

            {lastGpsCoords && (
              <div style={{ fontSize: '0.78rem', color: 'var(--mint)' }}>
                Latest GPS ({lastGpsCoords.source ?? 'DEVICE'}): {lastGpsCoords.latitude.toFixed(5)},{' '}
                {lastGpsCoords.longitude.toFixed(5)}
                {lastGpsCoords.speed !== null
                  ? ` • Speed ${(lastGpsCoords.speed * 3.6).toFixed(1)} km/h`
                  : ''}
              </div>
            )}

            {showWatchInfo && (
              <div
                style={{
                  background: 'var(--surface)',
                  borderRadius: 14,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                  How Smart Location + Smartwatch GPS Export Works
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  <li>
                    <strong>{data.locationTimeWindows.homeEveningStart}–{data.locationTimeWindows.homeMorningEnd}</strong>: Inside Home coordinates → <strong>Home</strong> reminders; outside Home coordinates → <strong>Outside</strong> reminders.
                  </li>
                  <li>
                    <strong>{data.locationTimeWindows.morningBusStart}–{data.locationTimeWindows.morningBusEnd}</strong> &amp; <strong>{data.locationTimeWindows.eveningBusStart}–{data.locationTimeWindows.eveningBusEnd}</strong>: Commute / moving → <strong>Bus</strong> reminders.
                  </li>
                  <li>
                    <strong>{data.locationTimeWindows.collegeStart}–{data.locationTimeWindows.collegeEnd}</strong>: Inside College coordinates → <strong>College</strong> reminders.
                  </li>
                  <li>
                    <strong>Leave days</strong>: Tracking is paused automatically so battery &amp; privacy are preserved.
                  </li>
                </ul>
                <div style={{ color: 'var(--text-muted)' }}>
                  To export live GPS from a smartwatch (WearOS / OwnTracks / Tasker / HTTP shortcut) without draining phone battery, send <code>POST {data.backendUrl}/location</code> with header <code>x-app-secret</code> and JSON{' '}
                  <code>{'{"lat": 11.44, "lon": 78.16, "vel": 0.5, "source": "WATCH"}'}</code>.
                </div>
                <div className="chip-row">
                  <button type="button" className="btn btn-primary" onClick={onFetchWatchGps}>
                    <Watch size={15} /> Pull Latest Watch GPS from Backend
                  </button>
                </div>
              </div>
            )}

            {showZoneSetup && (
              <div
                style={{
                  background: 'var(--surface)',
                  borderRadius: 14,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Save your <strong>Home Area</strong> and <strong>College Campus</strong> coordinates (and radius covering your entire house/campus area).
                </div>
                {data.zonePoints.map((zone) => {
                  const distMeters =
                    zone.isConfigured && lastGpsCoords
                      ? Math.round(
                          haversineMeters(
                            lastGpsCoords.latitude,
                            lastGpsCoords.longitude,
                            zone.latitude,
                            zone.longitude
                          )
                        )
                      : null;
                  return (
                    <div
                      key={zone.location}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        flexWrap: 'wrap',
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: 'var(--surface-variant)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                          {zone.name}{' '}
                          <span className={`pill ${zone.isConfigured ? 'pill-mint' : 'pill-amber'}`}>
                            {zone.isConfigured
                              ? 'Saved'
                              : zone.location === 'BUS'
                                ? 'Auto Time/Speed'
                                : 'Not Set'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {zone.isConfigured
                            ? `${zone.latitude.toFixed(5)}, ${zone.longitude.toFixed(5)} • ${zone.radiusMeters}m radius${
                                distMeters !== null ? ` • ${distMeters}m away` : ''
                              }`
                            : zone.location === 'BUS'
                              ? 'Triggers in 08:00–09:00 & 16:30–19:00 or when speed ≥ 18 km/h'
                              : 'No coordinates saved yet'}
                        </div>
                      </div>
                      {zone.location !== 'BUS' && (
                        <div className="chip-row">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() =>
                              onSaveZoneFromCurrentGps(zone.location, zone.radiusMeters || 300)
                            }
                          >
                            Use Current GPS
                          </button>
                          <button
                            type="button"
                            className="btn"
                            onClick={() => {
                              setEditingZoneLoc(zone.location);
                              setZoneLatInput(zone.isConfigured ? String(zone.latitude) : '');
                              setZoneLngInput(zone.isConfigured ? String(zone.longitude) : '');
                              setZoneRadiusInput(String(zone.radiusMeters || 300));
                            }}
                          >
                            Manual
                          </button>
                          {zone.isConfigured && (
                            <button
                              type="button"
                              className="btn btn-ghost"
                              onClick={() => onClearZone(zone.location)}
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="chip-row">
              {TASK_LOCATIONS.filter((l) => l.value !== 'ANYWHERE').map((loc) => (
                <button
                  key={loc.value}
                  type="button"
                  className={`chip ${data.activeLocation === loc.value ? 'active' : ''}`}
                  onClick={() => onSelectLocation(loc.value)}
                >
                  {loc.label}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onSendLocationReminder}
              >
                <Bell size={15} /> Notify Now
              </button>
            </div>
          </div>

          {/* Constant Daily To-Dos (Habits) */}
          <div className="card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Constant Daily To-Dos</h3>
                <p className="section-subtitle">
                  {data.dailyHabits.filter((h) => h.completedDateIso === todayIso).length}/
                  {data.dailyHabits.length} done today • Auto-resets daily
                </p>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => setShowHabitModal(true)}
              >
                <Plus size={15} /> Add Constant
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data.dailyHabits.map((habit) => {
                const isDone = habit.completedDateIso === todayIso;
                return (
                  <div
                    key={habit.id}
                    className="card card-variant"
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      cursor: 'pointer',
                    }}
                    onClick={() => onToggleDailyHabit(habit.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                      {isDone ? (
                        <CheckCircle2 size={18} color="var(--text-muted)" />
                      ) : (
                        <Circle size={18} color="var(--accent)" />
                      )}
                      <div>
                        <div
                          style={{
                            fontWeight: 600,
                            textDecoration: isDone ? 'line-through' : 'none',
                            color: isDone ? 'var(--text-muted)' : 'var(--text)',
                          }}
                        >
                          {habit.title}
                        </div>
                        {habit.subtitle && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {habit.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="chip-row" onClick={(e) => e.stopPropagation()}>
                      <span className="pill">Daily • {habit.location}</span>
                      {habit.linkedFeature === 'WORKOUT' && (
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => onSelectSubTab('WORKOUTS')}
                        >
                          Open
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => onDeleteDailyHabit(habit.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="section-header">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="chip-row">
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Location:</span>
                <button
                  type="button"
                  className={`chip ${locFilter === null ? 'active' : ''}`}
                  onClick={() => setLocFilter(null)}
                >
                  All ({data.todos.length})
                </button>
                {TASK_LOCATIONS.map((loc) => (
                  <button
                    key={loc.value}
                    type="button"
                    className={`chip ${locFilter === loc.value ? 'active' : ''}`}
                    onClick={() => setLocFilter(loc.value)}
                  >
                    {loc.label} ({data.todos.filter((t) => t.location === loc.value).length})
                  </button>
                ))}
              </div>
              <div className="chip-row">
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Category:</span>
                <button
                  type="button"
                  className={`chip ${catFilter === null ? 'active' : ''}`}
                  onClick={() => setCatFilter(null)}
                >
                  All Categories
                </button>
                {TODO_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    className={`chip ${catFilter === cat.value ? 'active' : ''}`}
                    onClick={() => setCatFilter(cat.value)}
                  >
                    {cat.label} ({data.todos.filter((t) => t.category === cat.value).length})
                  </button>
                ))}
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setShowTodoModal(true)}>
              <Plus size={15} /> New To-Do
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.todos
              .filter(
                (t) =>
                  (locFilter === null || t.location === locFilter) &&
                  (catFilter === null || t.category === catFilter)
              )
              .map((todo) => {
                const subj = todo.subjectId ? subjectMap.get(todo.subjectId) : null;
                const catLabel =
                  TODO_CATEGORIES.find((c) => c.value === todo.category)?.label ?? 'Miscellaneous';
                const activeMatch = !todo.isCompleted && todo.location === data.activeLocation;
                return (
                  <div
                    key={todo.id}
                    className="card"
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderColor: activeMatch ? 'var(--primary)' : 'var(--outline)',
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, cursor: 'pointer' }}
                      onClick={() => onToggleTodo(todo.id)}
                    >
                      {todo.isCompleted ? (
                        <CheckCircle2 size={20} color="var(--mint)" />
                      ) : (
                        <Circle size={20} color="var(--primary)" />
                      )}
                      <div>
                        <div
                          style={{
                            fontWeight: 600,
                            textDecoration: todo.isCompleted ? 'line-through' : 'none',
                            color: todo.isCompleted ? 'var(--text-muted)' : 'var(--text)',
                          }}
                        >
                          {todo.title}
                        </div>
                        {todo.details && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {todo.details}
                          </div>
                        )}
                        <div className="chip-row" style={{ marginTop: 4 }}>
                          <span className={`pill ${activeMatch ? 'pill-primary' : ''}`}>
                            {todo.location}
                          </span>
                          <span className="pill pill-purple">{catLabel}</span>
                          <span
                            className={`pill ${
                              todo.priority === 'HIGH'
                                ? 'pill-coral'
                                : todo.priority === 'MEDIUM'
                                  ? 'pill-amber'
                                  : ''
                            }`}
                          >
                            {todo.priority}
                          </span>
                          {subj && <span className="pill">{subj.shortName}</span>}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onDeleteTodo(todo.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
          </div>
        </>
      )}

      {/* 2. TIME MANAGEMENT */}
      {subTab === 'TIME' && (
        <>
          <div className="grid-2">
            <div className="card card-variant" style={{ alignItems: 'center', textAlign: 'center' }}>
              <div className="section-header" style={{ width: '100%' }}>
                <div>
                  <h3 className="section-title">Live Activity Stopwatch</h3>
                  <p className="section-subtitle">Sleep, study, commute, coding &amp; everything</p>
                </div>
              </div>
              <div className="chip-row" style={{ justifyContent: 'center' }}>
                {(Object.keys(TIME_CATEGORIES) as TimeCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${data.activeTimer.category === cat ? 'active' : ''}`}
                    onClick={() => onSelectTimerCategory(cat)}
                  >
                    {TIME_CATEGORIES[cat].label}
                  </button>
                ))}
              </div>
              <div
                style={{
                  fontSize: '2.4rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-mono)',
                  fontVariantNumeric: 'tabular-nums',
                  color: 'var(--text)',
                }}
              >
                {formatDurationHms(activeTimerElapsedSeconds)}
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {data.activeTimer.label}
              </div>
              <div className="chip-row">
                <button type="button" className="btn btn-primary" onClick={onToggleTimerRunning}>
                  {data.activeTimer.isRunning ? <Pause size={15} /> : <Play size={15} />}
                  {data.activeTimer.isRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={activeTimerElapsedSeconds === 0}
                  onClick={onSaveTimerSession}
                >
                  <Save size={15} /> Log
                </button>
                <button type="button" className="btn" onClick={onResetTimer}>
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>

            <div className="card">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Today&apos;s Time Breakdown</h3>
                  <p className="section-subtitle">
                    Total today:{' '}
                    {formatMinutesReadable(
                      todayLogs.reduce((s, l) => s + l.durationMinutes, 0)
                    )}
                  </p>
                </div>
                <button type="button" className="btn" onClick={() => setShowTimeModal(true)}>
                  <Plus size={15} /> Manual Log
                </button>
              </div>
              {(Object.keys(TIME_CATEGORIES) as TimeCategory[]).map((cat) => {
                const meta = TIME_CATEGORIES[cat];
                const mins = todayLogs
                  .filter((l) => l.category === cat)
                  .reduce((s, l) => s + l.durationMinutes, 0);
                const pct = Math.min(100, Math.round((mins / meta.dailyGoalMinutes) * 100));
                return (
                  <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.82rem',
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{meta.label}</span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {formatMinutesReadable(mins)} /{' '}
                        {formatMinutesReadable(meta.dailyGoalMinutes)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%`, background: 'var(--accent)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3 className="section-title">Recent Activity Logs</h3>
            {data.timeLogs.slice(0, 15).map((entry) => {
              const meta = TIME_CATEGORIES[entry.category];
              return (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: 'var(--surface-variant)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{entry.label}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {entry.dateIso} • {meta.label}
                    </div>
                  </div>
                  <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>
                    {formatMinutesReadable(entry.durationMinutes)}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* 3. SYLLABUS STRUCTURE (2 SEPARATE TRACKERS + COURSES -> UNITS -> CONCEPTS) */}
      {subTab === 'SYLLABUS' && (
        <>
          <div className="card card-variant">
            <div className="section-header">
              <div>
                <h3 className="section-title">
                  {syllabusMode === 'COLLEGE'
                    ? 'College Completed Syllabus Tracker'
                    : 'Personally Completed Syllabus Tracker'}
                </h3>
                <p className="section-subtitle">
                  {activeDone} of {totalTopics} concepts ({activeSyllabusPct.toFixed(1)}%) •
                  College {collegeDone}/{totalTopics} • Personal {personalDone}/{totalTopics}
                </p>
              </div>
              <div className="chip-row">
                <button
                  type="button"
                  className={`chip ${syllabusMode === 'COLLEGE' ? 'active' : ''}`}
                  onClick={() => setSyllabusMode('COLLEGE')}
                >
                  College Completed
                </button>
                <button
                  type="button"
                  className={`chip ${syllabusMode === 'PERSONAL' ? 'active' : ''}`}
                  onClick={() => setSyllabusMode('PERSONAL')}
                >
                  Personally Completed
                </button>
              </div>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${activeSyllabusPct}%`,
                  background: syllabusMode === 'COLLEGE' ? 'var(--primary)' : 'var(--mint)',
                }}
              />
            </div>
          </div>

          {/* Level 1: List all Courses first */}
          {data.syllabi.map((syl) => {
            const subj = subjectMap.get(syl.subjectId);
            const courseName = syl.courseTitle || subj?.name || syl.subjectId;
            const sTotal = syl.units.reduce((s, u) => s + u.topics.length, 0);
            const sDone = syl.units.reduce(
              (s, u) =>
                s +
                u.topics.filter((t) =>
                  syllabusMode === 'COLLEGE' ? t.isCollegeCompleted : t.isPersonalCompleted
                ).length,
              0
            );
            const pct = sTotal === 0 ? 0 : Math.round((sDone * 100) / sTotal);
            const courseExpanded = expandedCourseId === syl.subjectId;

            return (
              <div key={syl.subjectId} className="card">
                <div
                  className="section-header"
                  style={{ cursor: 'pointer', alignItems: 'center' }}
                  onClick={() => {
                    setExpandedCourseId(courseExpanded ? null : syl.subjectId);
                    setExpandedUnitId(null);
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{courseName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {syl.totalPeriods ? `${syl.totalPeriods} periods • ` : 'Periods: TBA (edit in Settings) • '}
                      {sTotal > 0 ? `${sDone}/${sTotal} concepts (${pct}%)` : 'No units entered yet'}
                    </div>
                  </div>
                  {courseExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${pct}%`,
                      background: 'var(--accent)',
                    }}
                  />
                </div>

                {/* Level 2: 1st Dropdown = Units */}
                {courseExpanded && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {syl.units.length === 0 ? (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        No syllabus units added yet for {courseName}. Add units &amp; periods in Settings.
                      </div>
                    ) : (
                      syl.units.map((unit) => {
                        const uDone = unit.topics.filter((t) =>
                          syllabusMode === 'COLLEGE' ? t.isCollegeCompleted : t.isPersonalCompleted
                        ).length;
                        const unitExpanded = expandedUnitId === unit.id;
                        const unitHeading = unit.title.trim()
                          ? `Unit ${unit.unitNumber}: ${unit.title}`
                          : `Unit ${unit.unitNumber}`;

                        return (
                          <div
                            key={unit.id}
                            style={{
                              background: 'var(--surface-variant)',
                              border: '1px solid var(--outline)',
                              borderRadius: 'var(--radius-sm)',
                              padding: 12,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 8,
                            }}
                          >
                            <div
                              className="section-header"
                              style={{ alignItems: 'center', cursor: 'pointer' }}
                              onClick={() => setExpandedUnitId(unitExpanded ? null : unit.id)}
                            >
                              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                {unitHeading} ({uDone}/{unit.topics.length})
                              </span>
                              <div className="chip-row" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  className="btn btn-ghost"
                                  onClick={() =>
                                    setTopicTarget({ subjectId: syl.subjectId, unitId: unit.id })
                                  }
                                >
                                  + Concept
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost"
                                  onClick={() =>
                                    setExpandedUnitId(unitExpanded ? null : unit.id)
                                  }
                                >
                                  {unitExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                </button>
                              </div>
                            </div>

                            {/* Level 3: 2nd Dropdown = Concepts */}
                            {unitExpanded &&
                              unit.topics.map((topic) => {
                                const checked =
                                  syllabusMode === 'COLLEGE'
                                    ? topic.isCollegeCompleted
                                    : topic.isPersonalCompleted;
                                return (
                                  <label
                                    key={topic.id}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 10,
                                      cursor: 'pointer',
                                      fontSize: '0.86rem',
                                      padding: '6px 8px',
                                      borderRadius: 'var(--radius-xs)',
                                      background: 'var(--surface)',
                                      border: '1px solid var(--outline)',
                                    }}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() =>
                                        onToggleSyllabusTopic(
                                          syl.subjectId,
                                          unit.id,
                                          topic.id,
                                          syllabusMode
                                        )
                                      }
                                    />
                                    <span
                                      style={{
                                        flex: 1,
                                        textDecoration: checked ? 'line-through' : 'none',
                                        color: checked ? 'var(--text-muted)' : 'var(--text)',
                                      }}
                                    >
                                      {topic.title}
                                    </span>
                                  </label>
                                );
                              })}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}

      {/* 4. SHARED NOTES (CLOUD / RENDER SYNC) */}
      {subTab === 'NOTES' && (
        <>
          <div className="card card-variant">
            <div className="section-header">
              <div>
                <h3 className="section-title">Cloud Sync & Shared Notes</h3>
                <p className="section-subtitle">{data.lastSyncedLabel}</p>
              </div>
              <div className="chip-row">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowBackendCfg((v) => !v)}
                >
                  {showBackendCfg ? 'Hide Config' : 'Cloud Config'}
                </button>
                <button type="button" className="btn" onClick={onTestBackendConnection}>
                  <Wifi size={15} /> Test Server
                </button>
                <button type="button" className="btn btn-primary" onClick={onSyncNotesWithBackend}>
                  <RefreshCw size={15} /> Sync All Now
                </button>
              </div>
            </div>
            {showBackendCfg && (
              <>
                <div className="grid-2">
                  <input
                    className="input"
                    placeholder="Cloud / Render URL (e.g. https://dawn-backend.onrender.com)"
                    value={data.backendUrl}
                    onChange={(e) => onUpdateBackendConfig(e.target.value, data.appSecret)}
                  />
                  <input
                    className="input"
                    placeholder="App Secret (APP_SECRET)"
                    value={data.appSecret}
                    onChange={(e) => onUpdateBackendConfig(data.backendUrl, e.target.value)}
                  />
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Deploy <code>backend/</code> on Render with <code>MONGODB_URI</code> and <code>APP_SECRET</code>, then set that same URL on both Phone &amp; Web. Your shared notes stay synced 24/7 even when your laptop is off.
                </div>
              </>
            )}
          </div>

          <div className="section-header">
            <div className="chip-row" style={{ flex: 1 }}>
              <input
                className="input"
                style={{ maxWidth: 280 }}
                placeholder="Search notes or subjects..."
                value={noteQuery}
                onChange={(e) => setNoteQuery(e.target.value)}
              />
              <button
                type="button"
                className={`chip ${noteDeviceFilter === null ? 'active' : ''}`}
                onClick={() => setNoteDeviceFilter(null)}
              >
                All
              </button>
              <button
                type="button"
                className={`chip ${noteDeviceFilter === 'LAPTOP' ? 'active' : ''}`}
                onClick={() => setNoteDeviceFilter('LAPTOP')}
              >
                <Laptop size={14} /> Web
              </button>
              <button
                type="button"
                className={`chip ${noteDeviceFilter === 'PHONE' ? 'active' : ''}`}
                onClick={() => setNoteDeviceFilter('PHONE')}
              >
                <Smartphone size={14} /> Phone
              </button>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => openNoteEditor(null)}>
              <Plus size={15} /> New Note
            </button>
          </div>

          <div className="grid-auto">
            {data.sharedNotes
              .filter(
                (n) =>
                  (noteDeviceFilter === null || n.sourceDevice === noteDeviceFilter) &&
                  (!noteQuery.trim() ||
                    n.title.toLowerCase().includes(noteQuery.toLowerCase()) ||
                    n.content.toLowerCase().includes(noteQuery.toLowerCase()) ||
                    n.subjectTag.toLowerCase().includes(noteQuery.toLowerCase()))
              )
              .slice()
              .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
              .map((note) => (
                <div
                  key={note.id}
                  className="card"
                  style={{
                    borderColor: note.isPinned ? 'var(--accent)' : 'var(--outline)',
                  }}
                >
                  <div className="section-header">
                    <div>
                      <div style={{ fontWeight: 700 }}>{note.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {note.updatedAtLabel} • {note.subjectTag}
                      </div>
                    </div>
                    <span
                      className={`pill ${
                        note.syncStatus === 'SYNCED' ? 'pill-mint' : 'pill-amber'
                      }`}
                    >
                      {note.syncStatus === 'SYNCED' ? 'Synced' : 'Pending'}
                    </span>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'inherit',
                      fontSize: '0.84rem',
                      color: 'var(--text-muted)',
                      lineHeight: 1.45,
                    }}
                  >
                    {note.content}
                  </pre>
                  <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onTogglePinNote(note.id)}
                      title="Pin"
                    >
                      <Pin size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        navigator.clipboard?.writeText(`# ${note.title}\n\n${note.content}`);
                        onCopySuccess(`Copied "${note.title}" to clipboard`);
                      }}
                      title="Copy Markdown"
                    >
                      <Copy size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        const blob = new Blob([`# ${note.title}\n\n${note.content}`], {
                          type: 'text/markdown',
                        });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${note.title.replace(/[^a-z0-9]+/gi, '_').toLowerCase()}.md`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      title="Download .md"
                    >
                      <Download size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => openNoteEditor(note)}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onDeleteSharedNote(note.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}

      {/* 5. JOURNAL DIARY */}
      {subTab === 'JOURNAL' && (
        <>
          <div className="card card-variant">
            <div className="section-header">
              <div>
                <h3 className="section-title">Journal &amp; Daily Diary</h3>
                <p className="section-subtitle">{data.journalEntries.length} reflections logged</p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openJournalEditor(null)}
              >
                <Plus size={15} /> Write Entry
              </button>
            </div>
            <div className="chip-row">
              <button
                type="button"
                className={`chip ${moodFilter === null ? 'active' : ''}`}
                onClick={() => setMoodFilter(null)}
              >
                All Moods
              </button>
              {(Object.keys(JOURNAL_MOODS) as JournalMood[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`chip ${moodFilter === m ? 'active' : ''}`}
                  onClick={() => setMoodFilter(m)}
                >
                  {JOURNAL_MOODS[m].emoji} {JOURNAL_MOODS[m].label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-auto">
            {data.journalEntries
              .filter((e) => moodFilter === null || e.mood === moodFilter)
              .map((entry) => {
                const m = JOURNAL_MOODS[entry.mood];
                return (
                  <div key={entry.id} className="card">
                    <div className="section-header">
                      <div>
                        <div style={{ fontWeight: 700 }}>
                          {m.emoji} {entry.title}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--primary)' }}>
                          {entry.dateIso} • {m.label}
                        </div>
                      </div>
                      <div className="chip-row">
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => openJournalEditor(entry)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => onDeleteJournalEntry(entry.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    {entry.highlights && (
                      <div style={{ fontSize: '0.84rem', color: 'var(--mint)', fontWeight: 600 }}>
                        Win: {entry.highlights}
                      </div>
                    )}
                    {entry.body && (
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                        {entry.body}
                      </div>
                    )}
                    {entry.gratitude && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Grateful for: {entry.gratitude}
                      </div>
                    )}
                    {entry.tomorrowFocus && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                        Tomorrow&apos;s Focus: {entry.tomorrowFocus}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </>
      )}

      {/* Modals */}
      {editingZoneLoc && (
        <div className="modal-backdrop" onClick={() => setEditingZoneLoc(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Set GPS Coordinates ({editingZoneLoc})</h3>
            <div className="grid-2">
              <input
                className="input"
                placeholder="Latitude (e.g. 11.4412)"
                value={zoneLatInput}
                onChange={(e) => setZoneLatInput(e.target.value)}
              />
              <input
                className="input"
                placeholder="Longitude (e.g. 78.1654)"
                value={zoneLngInput}
                onChange={(e) => setZoneLngInput(e.target.value)}
              />
            </div>
            <input
              className="input"
              type="number"
              placeholder="Area Radius (meters, e.g. 300)"
              value={zoneRadiusInput}
              onChange={(e) => setZoneRadiusInput(e.target.value)}
            />
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setEditingZoneLoc(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const lat = Number(zoneLatInput);
                  const lng = Number(zoneLngInput);
                  const rad = Number(zoneRadiusInput) || 300;
                  if (Number.isFinite(lat) && Number.isFinite(lng)) {
                    onSaveZoneManual(editingZoneLoc, lat, lng, rad);
                    setEditingZoneLoc(null);
                  }
                }}
              >
                Save Coordinates
              </button>
            </div>
          </div>
        </div>
      )}

      {showHabitModal && (
        <div className="modal-backdrop" onClick={() => setShowHabitModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">New Constant Daily To-Do</h3>
            <input
              className="input"
              placeholder="Habit / To-Do title (e.g. Medications)"
              value={habitTitle}
              onChange={(e) => setHabitTitle(e.target.value)}
            />
            <input
              className="input"
              placeholder="Subtitle / note (optional)"
              value={habitSubtitle}
              onChange={(e) => setHabitSubtitle(e.target.value)}
            />
            <div className="chip-row">
              {(['HOME', 'COLLEGE', 'ANYWHERE'] as TaskLocation[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  className={`chip ${habitLoc === loc ? 'active' : ''}`}
                  onClick={() => setHabitLoc(loc)}
                >
                  {loc}
                </button>
              ))}
            </div>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowHabitModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!habitTitle.trim()}
                onClick={() => {
                  onAddDailyHabit(habitTitle, habitSubtitle, habitLoc);
                  setHabitTitle('');
                  setHabitSubtitle('');
                  setShowHabitModal(false);
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {showTodoModal && (
        <div className="modal-backdrop" onClick={() => setShowTodoModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">New Location-Aware To-Do</h3>
            <input
              className="input"
              placeholder="Task title"
              value={todoTitle}
              onChange={(e) => setTodoTitle(e.target.value)}
            />
            <input
              className="input"
              placeholder="Details (optional)"
              value={todoDetails}
              onChange={(e) => setTodoDetails(e.target.value)}
            />
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Category</div>
            <div className="chip-row">
              {TODO_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  className={`chip ${todoCat === cat.value ? 'active' : ''}`}
                  onClick={() => setTodoCat(cat.value)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Where should this remind you?
            </div>
            <div className="chip-row">
              {TASK_LOCATIONS.map((loc) => (
                <button
                  key={loc.value}
                  type="button"
                  className={`chip ${todoLoc === loc.value ? 'active' : ''}`}
                  onClick={() => setTodoLoc(loc.value)}
                >
                  {loc.label}
                </button>
              ))}
            </div>
            <div className="chip-row">
              {(['HIGH', 'MEDIUM', 'LOW'] as TaskPriority[]).map((pri) => (
                <button
                  key={pri}
                  type="button"
                  className={`chip ${todoPriority === pri ? 'active' : ''}`}
                  onClick={() => setTodoPriority(pri)}
                >
                  {pri}
                </button>
              ))}
            </div>
            <div className="chip-row">
              {data.subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip ${todoSubject === s.id ? 'active' : ''}`}
                  onClick={() => setTodoSubject(todoSubject === s.id ? null : s.id)}
                >
                  {s.shortName}
                </button>
              ))}
            </div>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowTodoModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!todoTitle.trim()}
                onClick={() => {
                  onAddTodo(todoTitle, todoDetails, todoLoc, todoCat, todoPriority, todoSubject);
                  setTodoTitle('');
                  setTodoDetails('');
                  setShowTodoModal(false);
                }}
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}

      {showTimeModal && (
        <div className="modal-backdrop" onClick={() => setShowTimeModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Log Time Manually</h3>
            <div className="chip-row">
              {(Object.keys(TIME_CATEGORIES) as TimeCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${timeCat === cat ? 'active' : ''}`}
                  onClick={() => {
                    setTimeCat(cat);
                    setTimeLabel(TIME_CATEGORIES[cat].label);
                  }}
                >
                  {TIME_CATEGORIES[cat].label}
                </button>
              ))}
            </div>
            <input className="input" value={timeLabel} onChange={(e) => setTimeLabel(e.target.value)} />
            <input
              className="input"
              type="number"
              value={timeMins}
              onChange={(e) => setTimeMins(e.target.value)}
              placeholder="Duration (minutes)"
            />
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowTimeModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onAddManualTimeLog(timeCat, timeLabel, Number(timeMins) || 30);
                  setShowTimeModal(false);
                }}
              >
                Save Log
              </button>
            </div>
          </div>
        </div>
      )}

      {topicTarget && (
        <div className="modal-backdrop" onClick={() => setTopicTarget(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Concept</h3>
            <input
              className="input"
              placeholder="Concept title"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
            />
            <input
              className="input"
              placeholder="Exam tag (optional)"
              value={topicTag}
              onChange={(e) => setTopicTag(e.target.value)}
            />
            <input
              className="input"
              type="number"
              placeholder="Estimated minutes"
              value={topicMins}
              onChange={(e) => setTopicMins(e.target.value)}
            />
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setTopicTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!topicTitle.trim()}
                onClick={() => {
                  onAddSyllabusTopic(
                    topicTarget.subjectId,
                    topicTarget.unitId,
                    topicTitle,
                    topicTag,
                    Number(topicMins) || 45
                  );
                  setTopicTitle('');
                  setTopicTarget(null);
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {showNoteModal && (
        <div className="modal-backdrop" onClick={() => setShowNoteModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">{editingNote ? 'Edit Shared Note' : 'New Shared Note'}</h3>
            <input
              className="input"
              placeholder="Title"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
            />
            <input
              className="input"
              placeholder="Subject / Tag"
              value={noteTag}
              onChange={(e) => setNoteTag(e.target.value)}
            />
            <textarea
              className="textarea"
              rows={6}
              placeholder="Markdown content..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={notePinned}
                onChange={(e) => setNotePinned(e.target.checked)}
              />
              Pin note
            </label>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowNoteModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onSaveSharedNote(
                    editingNote?.id ?? null,
                    noteTitle,
                    noteContent,
                    noteTag,
                    notePinned
                  );
                  setShowNoteModal(false);
                }}
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {showJournalModal && (
        <div className="modal-backdrop" onClick={() => setShowJournalModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">
              {editingJournal ? 'Edit Journal Entry' : 'Write Journal Entry'}
            </h3>
            <input
              className="input"
              placeholder="Title"
              value={jTitle}
              onChange={(e) => setJTitle(e.target.value)}
            />
            <input
              className="input"
              type="date"
              value={jDate}
              onChange={(e) => setJDate(e.target.value)}
            />
            <div className="chip-row">
              {(Object.keys(JOURNAL_MOODS) as JournalMood[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`chip ${jMood === m ? 'active' : ''}`}
                  onClick={() => setJMood(m)}
                >
                  {JOURNAL_MOODS[m].emoji} {JOURNAL_MOODS[m].label}
                </button>
              ))}
            </div>
            <input
              className="input"
              placeholder="Today's Win / Highlight"
              value={jHighlights}
              onChange={(e) => setJHighlights(e.target.value)}
            />
            <textarea
              className="textarea"
              rows={4}
              placeholder="Thoughts / Reflection"
              value={jBody}
              onChange={(e) => setJBody(e.target.value)}
            />
            <input
              className="input"
              placeholder="Grateful for"
              value={jGratitude}
              onChange={(e) => setJGratitude(e.target.value)}
            />
            <input
              className="input"
              placeholder="Tomorrow's #1 Focus"
              value={jFocus}
              onChange={(e) => setJFocus(e.target.value)}
            />
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowJournalModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onSaveJournalEntry(
                    editingJournal?.id ?? null,
                    jDate,
                    jTitle,
                    jMood,
                    jHighlights,
                    jGratitude,
                    jFocus,
                    jBody
                  );
                  setShowJournalModal(false);
                }}
              >
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
