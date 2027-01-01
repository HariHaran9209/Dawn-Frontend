import React from 'react';
import {
  Bell,
  Bus,
  Calendar,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Home,
  MapPin,
  PauseCircle,
  Play,
  School,
  Search,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  AttendanceSummary,
  ClassStatusNow,
  DayScheduleInfo,
  NextExamCountdown,
  diffDaysIso,
  formatDurationHms,
  formatMinutesReadable,
  getShortWeekday,
} from '../domain/dayOrderEngine';
import { computeExpenseSummary, formatRupees } from '../domain/expenseEngine';
import {
  computeExamPrepPlans,
  computeMomentumSummary,
  computeWeeklyInsights,
  resolveNextBestAction,
} from '../domain/productivityEngine';
import {
  CALENDAR_EVENT_CATEGORIES,
  EXAM_TYPE_LABELS,
  ExamPauseMode,
  FollowUpAppData,
  TaskLocation,
  TimeCategory,
  WIDGET_ACTIVITIES,
} from '../types/planner';

interface TodayTabProps {
  data: FollowUpAppData;
  effectiveNow: Date;
  classStatus: ClassStatusNow;
  upcomingRotation: DayScheduleInfo[];
  attendanceSummary: AttendanceSummary;
  nextExam: NextExamCountdown | null;
  isOnLeaveToday: boolean;
  onOpenTodayTimetable: () => void;
  onSelectWidgetActivity: (activity: TimeCategory) => void;
  onSelectLocation: (loc: TaskLocation) => void;
  onToggleGps: (enabled: boolean) => void;
  onSendLocationReminder: () => void;
  onGoGpsSetup: () => void;
  onToggleTodo: (id: string) => void;
  onToggleDailyHabit: (id: string) => void;
  onOpenWorkouts: () => void;
  onOpenFood: () => void;
  onOpenExpenses: () => void;
  onSetExamPauseMode: (mode: ExamPauseMode) => void;
  onMarkTodayPresent: () => void;
  onMarkTodayCollegeLeave: () => void;
  onMarkTodayUnannouncedLeave: () => void;
  onGoAttendance: () => void;
  onGoCalendar: () => void;
  onGoExams: () => void;
  onGoSyllabus: () => void;
  onGoQuestionBank: () => void;
  onGoTimeLog: () => void;
  onOpenCoachWithSummary: () => void;
  onStartFiveMinSpark: (title: string, category: TimeCategory, subjectId: string | null) => void;
  onOpenGlobalSearch: () => void;
}

export const TodayTab: React.FC<TodayTabProps> = ({
  data,
  effectiveNow,
  classStatus,
  upcomingRotation,
  attendanceSummary,
  nextExam,
  isOnLeaveToday,
  onOpenTodayTimetable,
  onSelectWidgetActivity,
  onSelectLocation,
  onToggleGps,
  onSendLocationReminder,
  onGoGpsSetup,
  onToggleTodo,
  onToggleDailyHabit,
  onOpenWorkouts,
  onOpenFood,
  onOpenExpenses,
  onSetExamPauseMode,
  onMarkTodayPresent,
  onMarkTodayCollegeLeave,
  onMarkTodayUnannouncedLeave,
  onGoAttendance,
  onGoCalendar,
  onGoExams,
  onGoSyllabus,
  onGoQuestionBank,
  onGoTimeLog,
  onOpenCoachWithSummary,
  onStartFiveMinSpark,
  onOpenGlobalSearch,
}) => {
  const todayIso = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const effectiveIso = `${effectiveNow.getFullYear()}-${String(effectiveNow.getMonth() + 1).padStart(2, '0')}-${String(effectiveNow.getDate()).padStart(2, '0')}`;
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));

  const todayLogs = data.timeLogs.filter((l) => l.dateIso === todayIso);
  const sleepMins = todayLogs
    .filter((l) => l.category === 'SLEEP')
    .reduce((s, l) => s + l.durationMinutes, 0);
  const studyMins = todayLogs
    .filter((l) => l.category === 'STUDY')
    .reduce((s, l) => s + l.durationMinutes, 0);

  const todayFoodLogs = data.foodLogs.filter((l) => l.dateIso === todayIso);
  const todayCalories = todayFoodLogs
    .filter((l) => !l.isSkipped)
    .reduce((s, l) => s + l.calories, 0);
  const todayHealthyCalories = todayFoodLogs
    .filter((l) => !l.isSkipped && l.healthTag === 'HEALTHY')
    .reduce((s, l) => s + l.calories, 0);
  const todaySkippedMeals = todayFoodLogs.filter((l) => l.isSkipped).length;
  const workoutDoneCount = data.workoutExercises.filter((e) => e.completedDateIso === todayIso).length;
  const workoutTotalCount = data.workoutExercises.length;
  const habitsDoneCount = data.dailyHabits.filter((h) => h.completedDateIso === todayIso).length;
  const expenseSummary = computeExpenseSummary(
    data.expenseEntries ?? [],
    todayIso.slice(0, 7),
    todayIso
  );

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
  const personalPct = totalTopics === 0 ? 0 : Math.round((personalDone * 100) / totalTopics);
  const collegePct = totalTopics === 0 ? 0 : Math.round((collegeDone * 100) / totalTopics);

  const activeZone = data.activeLocation;
  const matchingTodos = data.todos.filter(
    (t) => !t.isCompleted && (t.location === activeZone || t.location === 'ANYWHERE')
  );
  const configuredPlaces = data.zonePoints.filter((z) => z.isConfigured && z.location !== 'BUS').length;

  const upcomingCalendarReminders = data.calendarNotes
    .filter((n) => n.hasReminder && n.dateIso >= todayIso && diffDaysIso(todayIso, n.dateIso) <= 14)
    .slice()
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso));

  const nextBestAction = resolveNextBestAction(data, classStatus, effectiveNow);
  const momentum = computeMomentumSummary(data, todayIso);
  const weekly = computeWeeklyInsights(data, todayIso);
  const examPlans = computeExamPrepPlans(data, effectiveNow);

  const { todaySchedule, currentClass, nextClass } = classStatus;
  const activeWidgetMeta =
    WIDGET_ACTIVITIES.find((a) => a.value === data.currentWidgetActivity) ?? WIDGET_ACTIVITIES[1];

  const dayBadge =
    todaySchedule.status === 'ACTIVE'
      ? `DAY ${todaySchedule.dayOrder} ORDER`
      : todaySchedule.status === 'EXAM_PAUSED'
        ? todaySchedule.examOnDay
          ? `EXAM • ${EXAM_TYPE_LABELS[todaySchedule.examOnDay.examType]}`
          : todaySchedule.gapDayInfo?.mode === 'COACHING_CLASS'
            ? 'COACHING CLASS'
            : 'DAY CYCLE PAUSED'
        : todaySchedule.status === 'COLLEGE_LEAVE'
          ? 'COLLEGE LEAVE'
          : 'SUNDAY OFF';

  return (
    <>
      {/* Hero Widget Card */}
      <div className="hero-widget-card" onClick={onOpenTodayTimetable}>
        <div className="section-header">
          <span
            className={`pill ${
              todaySchedule.status === 'ACTIVE'
                ? 'pill-primary'
                : todaySchedule.status === 'EXAM_PAUSED'
                  ? 'pill-purple'
                  : 'pill-amber'
            }`}
          >
            {dayBadge}
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
            Tap for Today&apos;s Day-th Order Timetable →
          </span>
        </div>

        {currentClass ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="section-header" style={{ alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--mint)', fontWeight: 700 }}>
                  CURRENT CLASS
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                  {currentClass.subject.name}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {currentClass.period.startTime}–{currentClass.period.endTime}
                </div>
              </div>
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.085)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  borderRadius: 16,
                  padding: '10px 14px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>
                  {formatDurationHms(classStatus.remainingSecondsInCurrent)}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>till ends</div>
              </div>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.round(classStatus.currentProgressFraction * 100)}%`,
                  background: 'var(--mint)',
                }}
              />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--mint)', fontWeight: 700 }}>
                {classStatus.statusHeadline}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 2 }}>
                {activeWidgetMeta.emoji} Currently: {activeWidgetMeta.label}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {todaySchedule.gapDayInfo?.mode === 'COACHING_CLASS'
                  ? `Coaching: ${todaySchedule.gapDayInfo.coachingSubjectName}`
                  : 'Tap what you are doing right now:'}
              </div>
            </div>

            <div className="chip-row" onClick={(e) => e.stopPropagation()}>
              {WIDGET_ACTIVITIES.map((act) => (
                <button
                  key={act.value}
                  type="button"
                  className={`chip ${data.currentWidgetActivity === act.value ? 'active' : ''}`}
                  onClick={() => onSelectWidgetActivity(act.value)}
                >
                  <span>{act.emoji}</span>
                  <span>{act.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Next Class Bar */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.045)',
            border: '1px solid var(--outline)',
            borderRadius: 14,
            padding: '10px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 700 }}>
              WHAT&apos;S MY NEXT CLASS
            </div>
            {nextClass ? (
              <>
                <div style={{ fontWeight: 600 }}>{nextClass.subject.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {nextClass.dateIso === effectiveIso
                    ? `Today • Day ${nextClass.dayOrder}`
                    : `${getShortWeekday(nextClass.dateIso)} • Day ${nextClass.dayOrder}`}{' '}
                  • {nextClass.period.startTime}–{nextClass.period.endTime}
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>No upcoming classes scheduled</div>
            )}
          </div>
          {nextClass && (
            <span className="pill pill-primary">
              in {formatDurationHms(classStatus.secondsUntilNext)}
            </span>
          )}
        </div>
      </div>

      {/* Anti-Procrastination Next Best Move + Quick Capture Strip */}
      <div className="grid-2">
        <div
          className="card card-variant"
          style={{
            borderColor: 'rgba(255, 255, 255, 0.24)',
          }}
        >
          <div className="section-header" style={{ alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Zap size={16} />
              <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em' }}>
                NEXT BEST MOVE • {nextBestAction.badge}
              </span>
            </div>
            <span className="pill pill-mint">
              <Flame size={12} /> {momentum.streakDays}d streak • {momentum.score}%
            </span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{nextBestAction.title}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {nextBestAction.subtitle}
          </div>
          <div className="chip-row" style={{ marginTop: 4 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onStartFiveMinSpark(
                  nextBestAction.sparkTitle,
                  nextBestAction.sparkCategory,
                  nextBestAction.sparkSubjectId
                )
              }
            >
              <Play size={14} /> Start 5m Spark
            </button>
            {nextBestAction.todoId && (
              <button
                type="button"
                className="btn"
                onClick={() => onToggleTodo(nextBestAction.todoId!)}
              >
                Mark Done ✓
              </button>
            )}
            {nextBestAction.habitId && (
              <button
                type="button"
                className="btn"
                onClick={() => onToggleDailyHabit(nextBestAction.habitId!)}
              >
                Check Habit ✓
              </button>
            )}
            {nextBestAction.examSubjectId && (
              <button type="button" className="btn" onClick={onGoQuestionBank}>
                Open Q-Bank →
              </button>
            )}
          </div>
        </div>

        {/* Momentum & 7-Day Auto Insights */}
        <div className="card">
          <div className="section-header" style={{ alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <TrendingUp size={16} />
              <h3 className="section-title">7-Day Autopilot Insights</h3>
            </div>
            <span className="pill">{momentum.label}</span>
          </div>
          <div className="grid-2" style={{ gap: 8 }}>
            <div style={{ padding: 10, borderRadius: 12, background: 'var(--surface-variant)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Avg Sleep / Night</div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {weekly.avgSleepMinutesPerNight > 0
                  ? formatMinutesReadable(weekly.avgSleepMinutesPerNight)
                  : 'Tap Sleep chip'}
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: 'var(--surface-variant)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Avg Focus / Day</div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {formatMinutesReadable(weekly.avgFocusMinutesPerDay)}
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: 'var(--surface-variant)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Safe Daily Budget</div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {formatRupees(weekly.safeDailySpendRupees)}/day
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: 'var(--surface-variant)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Workouts &amp; Clean Food</div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {weekly.workoutDaysLast7}/7d • {weekly.healthyFoodPercent}%
              </div>
            </div>
          </div>
          <div className="chip-row" style={{ marginTop: 4 }}>
            <button type="button" className="btn" onClick={onOpenExpenses}>
              -₹ Quick Spend
            </button>
            <button type="button" className="btn" onClick={onOpenFood}>
              + Meal
            </button>
            <button type="button" className="btn" onClick={onOpenGlobalSearch}>
              <Search size={14} /> Search All
            </button>
          </div>
        </div>
      </div>

      {/* Exam Readiness Linked View */}
      {examPlans.length > 0 && (
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Exam Readiness Radar</h3>
              <p className="section-subtitle">
                Combines Personal Syllabus &amp; Question Bank completion per upcoming exam
              </p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={onGoExams}>
              Exams →
            </button>
          </div>
          <div className="grid-2">
            {examPlans.slice(0, 4).map((plan) => (
              <div
                key={plan.examId}
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--surface-variant)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{plan.subjectShortName}</strong>
                  <span className="pill">
                    {plan.daysLeft === 0 ? 'Today' : `${plan.daysLeft}d left`} • {plan.readinessPercent}% ready
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${plan.readinessPercent}%`, background: '#ffffff' }}
                  />
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Syllabus {plan.syllabusPercent}% ({plan.pendingTopicsCount} left) • Q-Bank{' '}
                  {plan.qBankPercent}% ({plan.pendingQuestionsCount} left)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Personal Calendar Reminders Banner */}
      {upcomingCalendarReminders.length > 0 && (
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Upcoming Personal Events &amp; Reminders</h3>
              <p className="section-subtitle">Marked on your calendar so you won&apos;t forget</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={onGoCalendar}>
              <Calendar size={15} /> Open Calendar
            </button>
          </div>
          <div className="chip-row">
            {upcomingCalendarReminders.slice(0, 4).map((note) => {
              const meta = CALENDAR_EVENT_CATEGORIES[note.category];
              const diff = diffDaysIso(todayIso, note.dateIso);
              const when = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : `In ${diff}d`;
              return (
                <span key={note.id} className="pill pill-amber">
                  {meta.emoji} {when}: {note.title} ({note.dateIso})
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming Rotation */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Upcoming Day-th Order Rotation</h3>
            <p className="section-subtitle">
              6-Day Cycle (Mon–Sat working) • College leaves rotate • Exams &amp; coaching gaps shown
            </p>
          </div>
        </div>
        <div className="rotation-strip">
          {upcomingRotation.map((day) => {
            const isToday = day.dateIso === todayIso;
            const dayNum = day.dateIso.slice(8, 10);
            let main = 'Off';
            let sub = 'Sun';
            if (day.status === 'ACTIVE') {
              main = `D${day.dayOrder}`;
              sub = `Order ${day.dayOrder}`;
            } else if (day.status === 'COLLEGE_LEAVE') {
              main = 'Leave';
              sub = day.rotatedSlotOrder ? `D${day.rotatedSlotOrder} ↻` : 'Rotated';
            } else if (day.status === 'EXAM_PAUSED') {
              if (day.examOnDay) {
                main =
                  day.examOnDay.customSubjectName?.trim() ||
                  subjectMap.get(day.examOnDay.subjectId)?.shortName ||
                  'Exam';
                sub = EXAM_TYPE_LABELS[day.examOnDay.examType];
              } else if (day.gapDayInfo?.mode === 'COACHING_CLASS') {
                main =
                  subjectMap.get(day.gapDayInfo.coachingSubjectId)?.shortName || 'Coach';
                sub = 'Coaching';
              } else {
                main = 'Pause';
                sub = 'Exam Gap';
              }
            }
            return (
              <div
                key={day.dateIso}
                className={`rotation-item ${isToday ? 'today' : ''}`}
              >
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {isToday ? 'TODAY' : getShortWeekday(day.dateIso).toUpperCase()}
                </span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{dayNum}</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 700 }}>{main}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--primary)' }}>{sub}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid-2">
        {/* Location-Aware Reminders */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Location Reminders</h3>
              <p className="section-subtitle">
                {isOnLeaveToday
                  ? 'On leave today — location tracking is paused'
                  : configuredPlaces === 0
                    ? 'Save Home & College coordinates in Hub → To-Do & GPS (or push from Smartwatch)'
                    : `${configuredPlaces} coordinate zone(s) saved • Time + GPS aware`}
              </p>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}>
              <input
                type="checkbox"
                checked={data.gpsAutoTrackingEnabled}
                disabled={isOnLeaveToday}
                onChange={(e) => onToggleGps(e.target.checked)}
              />
              GPS Auto
            </label>
          </div>

          <div className="chip-row">
            {(
              [
                ['HOME', 'Home', Home],
                ['OUTSIDE', 'Outside', Compass],
                ['BUS', 'Bus', Bus],
                ['COLLEGE', 'College', School],
              ] as const
            ).map(([loc, label, Icon]) => (
              <button
                key={loc}
                type="button"
                className={`chip ${activeZone === loc ? 'active' : ''}`}
                onClick={() => onSelectLocation(loc)}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {matchingTodos.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                No pending tasks for {activeZone.toLowerCase()}. Add one in Hub → To-Do.
              </div>
            ) : (
              matchingTodos.slice(0, 4).map((todo) => (
                <div
                  key={todo.id}
                  onClick={() => onToggleTodo(todo.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 12,
                    background: 'var(--surface-variant)',
                    cursor: 'pointer',
                  }}
                >
                  {todo.isCompleted ? (
                    <CheckCircle2 size={17} color="var(--mint)" />
                  ) : (
                    <Circle size={17} color="var(--primary)" />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{todo.title}</div>
                    {todo.details && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {todo.details}
                      </div>
                    )}
                  </div>
                  <span className="pill pill-primary">{todo.location}</span>
                </div>
              ))
            )}
          </div>

          <div className="chip-row" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="btn btn-ghost" onClick={onGoGpsSetup}>
              <MapPin size={15} />
              {configuredPlaces === 0 ? 'Set Home / College Coords' : 'GPS & Watch Setup'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onSendLocationReminder}>
              <Bell size={15} />
              Notify Now
            </button>
          </div>
        </div>

        {/* Cycle Pause & Today's Leave */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Exam Cycle Pause &amp; Today&apos;s Leave</h3>
              <p className="section-subtitle">
                Pause Day-Order during CIA/Semester or log leave (pauses location tracking)
              </p>
            </div>
          </div>

          <div className="chip-row">
            {(
              [
                ['NONE', 'Regular Cycle'],
                ['CIA', 'CIA Ongoing (Pause)'],
                ['SEMESTER', 'Semester Ongoing (Pause)'],
              ] as [ExamPauseMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={`chip ${data.config.examPauseMode === mode ? 'active' : ''}`}
                onClick={() => onSetExamPauseMode(mode)}
              >
                {mode !== 'NONE' && <PauseCircle size={14} />}
                {label}
              </button>
            ))}
          </div>

          <div className="chip-row">
            <button type="button" className="btn" onClick={onMarkTodayPresent}>
              Working Day
            </button>
            <button type="button" className="btn" onClick={onMarkTodayCollegeLeave}>
              College Leave (Rotate)
            </button>
            <button type="button" className="btn" onClick={onMarkTodayUnannouncedLeave}>
              Personal Leave
            </button>
          </div>
        </div>
      </div>

      {/* Constant Daily To-Dos */}
      {data.dailyHabits.length > 0 && (
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Constant Daily To-Dos</h3>
              <p className="section-subtitle">
                {habitsDoneCount}/{data.dailyHabits.length} completed today • Auto-resets daily
              </p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={onGoGpsSetup}>
              Manage →
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {data.dailyHabits.map((habit) => {
              const isDone = habit.completedDateIso === todayIso;
              return (
                <div
                  key={habit.id}
                  onClick={() => onToggleDailyHabit(habit.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 14,
                    background: 'var(--surface-variant)',
                    cursor: 'pointer',
                  }}
                >
                  {isDone ? (
                    <CheckCircle2 size={17} color="var(--text-muted)" />
                  ) : (
                    <Circle size={17} color="#ffffff" />
                  )}
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        textDecoration: isDone ? 'line-through' : 'none',
                        color: isDone ? 'var(--text-muted)' : 'var(--text)',
                      }}
                    >
                      {habit.title}
                    </div>
                    {habit.subtitle && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {habit.subtitle}
                      </div>
                    )}
                  </div>
                  {habit.linkedFeature === 'WORKOUT' && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenWorkouts();
                      }}
                    >
                      Open
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4 Summary Tiles */}
      <div className="grid-4">
        <div className="metric-tile" onClick={onGoAttendance}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Attendance</span>
          <span
            className="metric-value"
            style={{
              color: !attendanceSummary.usesAutoCalculation
                ? 'var(--mint)'
                : attendanceSummary.overallPercent >= attendanceSummary.targetPercent
                  ? 'var(--mint)'
                  : attendanceSummary.overallPercent >= attendanceSummary.targetPercent - 5
                    ? 'var(--amber)'
                    : 'var(--coral)',
            }}
          >
            {attendanceSummary.overallPercent.toFixed(1)}%
          </span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {attendanceSummary.usesAutoCalculation
              ? `${attendanceSummary.attended}/${attendanceSummary.total} hrs${
                  attendanceSummary.missedHours > 0 ? ` (-${attendanceSummary.missedHours}h)` : ''
                }`
              : 'Manual entry (edit in Settings)'}
          </span>
        </div>

        <div className="metric-tile" onClick={onGoExams}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Next Exam</span>
          <span className="metric-value" style={{ color: 'var(--amber)' }}>
            {nextExam ? formatDurationHms(nextExam.remainingSeconds) : 'None'}
          </span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {nextExam
              ? `${EXAM_TYPE_LABELS[nextExam.exam.examType]} • ${
                  nextExam.exam.customSubjectName?.trim() ||
                  nextExam.subject?.shortName ||
                  nextExam.exam.subjectId
                }`
              : 'All clear'}
          </span>
        </div>

        <div className="metric-tile" onClick={onGoSyllabus}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Syllabus</span>
          <span className="metric-value" style={{ color: 'var(--primary)' }}>
            {personalPct}%
          </span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Personal {personalPct}% • College {collegePct}%
          </span>
        </div>

        <div className="metric-tile" onClick={onGoTimeLog}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Tracked Today</span>
          <span className="metric-value" style={{ color: 'var(--purple)' }}>
            {formatMinutesReadable(sleepMins + studyMins)}
          </span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Sleep {formatMinutesReadable(sleepMins)} • Study {formatMinutesReadable(studyMins)}
          </span>
        </div>
      </div>

      <div className="grid-2">
        <div className="metric-tile" onClick={onOpenFood}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Today&apos;s Food</span>
          <span className="metric-value">{todayCalories} kcal</span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Healthy {todayHealthyCalories} kcal • {todaySkippedMeals} skipped
          </span>
        </div>

        <div className="metric-tile" onClick={onOpenWorkouts}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Home Workouts</span>
          <span className="metric-value">
            {workoutDoneCount}/{workoutTotalCount}
          </span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {workoutDoneCount === workoutTotalCount && workoutTotalCount > 0
              ? 'Completed today ✓'
              : 'Tap to start routine'}
          </span>
        </div>
      </div>

      <div className="metric-tile" onClick={onOpenExpenses}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Money &amp; Expenses</span>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            Dad Monthly: {formatRupees(expenseSummary.dadAllowanceThisMonth)}
          </span>
        </div>
        <span
          className="metric-value"
          style={{ color: expenseSummary.availableBalance >= 0 ? 'var(--mint)' : 'var(--coral)' }}
        >
          Have {formatRupees(expenseSummary.availableBalance)}
        </span>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Spent this month: {formatRupees(expenseSummary.monthSpent)} • Today: {formatRupees(expenseSummary.todaySpent)}
        </span>
      </div>

      {/* Discipline Coach Bridge */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.03) 100%)',
          borderColor: 'rgba(255, 255, 255, 0.18)',
          cursor: 'pointer',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
        }}
        onClick={onOpenCoachWithSummary}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.92)',
            color: '#07090d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 6px 18px rgba(255, 255, 255, 0.16)',
          }}
        >
          <Sparkles size={20} />
        </div>
        <div>
          <div style={{ fontWeight: 700 }}>Check in with Discipline Coach</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Send today&apos;s schedule, pending location tasks &amp; exam timer to AI Coach
          </div>
        </div>
      </div>
    </>
  );
};
