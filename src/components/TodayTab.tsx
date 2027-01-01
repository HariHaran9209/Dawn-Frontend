import React from 'react';
import {
  Bell,
  Calendar,
  CheckSquare,
  MapPin,
  Play,
  Search,
  Sparkles,
  Square,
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
  CALENDAR_EVENT_CATEGORIES,
  EXAM_TYPE_LABELS,
  ExamPauseMode,
  FollowUpAppData,
  TaskLocation,
  TimeCategory,
} from '../types/planner';
import {
  computeExamPrepPlans,
  computeMomentumSummary,
  computeTodayWaterSummary,
  computeWeeklyInsights,
  resolveNextBestAction,
} from '../domain/productivityEngine';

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
  onOpenWater: () => void;
  onAddWaterBottle: () => void;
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

const COMPACT_ACTIVITIES: { value: TimeCategory; short: string; label: string }[] = [
  { value: 'SLEEP', short: 'SLP', label: 'Sleeping' },
  { value: 'STUDY', short: 'STY', label: 'Studying' },
  { value: 'PROJECT', short: 'COD', label: 'Coding' },
  { value: 'LEISURE', short: 'BRK', label: 'Free' },
];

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
  onOpenWater,
  onAddWaterBottle,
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
    .filter((l) => l.category === 'STUDY' || l.category === 'PROJECT')
    .reduce((s, l) => s + l.durationMinutes, 0);

  const todayFoodLogs = data.foodLogs.filter((l) => l.dateIso === todayIso);
  const todayCalories = todayFoodLogs
    .filter((l) => !l.isSkipped)
    .reduce((s, l) => s + l.calories, 0);
  const todayHealthyCalories = todayFoodLogs
    .filter((l) => !l.isSkipped && l.healthTag === 'HEALTHY')
    .reduce((s, l) => s + l.calories, 0);
  const workoutDoneCount = data.workoutExercises.filter((e) => e.completedDateIso === todayIso).length;
  const workoutTotalCount = data.workoutExercises.length;
  const habitsDoneCount = data.dailyHabits.filter((h) => h.completedDateIso === todayIso).length;
  const waterSummary = computeTodayWaterSummary(data, todayIso);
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
  const activeActMeta =
    COMPACT_ACTIVITIES.find((a) => a.value === data.currentWidgetActivity) ?? COMPACT_ACTIVITIES[1];

  const dayBadge =
    todaySchedule.status === 'ACTIVE'
      ? `DAY 0${todaySchedule.dayOrder}`
      : todaySchedule.status === 'EXAM_PAUSED'
        ? todaySchedule.examOnDay
          ? `EXAM · ${EXAM_TYPE_LABELS[todaySchedule.examOnDay.examType]}`
          : todaySchedule.gapDayInfo?.mode === 'COACHING_CLASS'
            ? 'COACHING'
            : 'PAUSED'
        : todaySchedule.status === 'COLLEGE_LEAVE'
          ? 'LEAVE'
          : 'OFF';

  return (
    <>
      {/* 1. Split Architectural Instrument Hero */}
      <div className="hero-instrument">
        <div className="hero-instrument-primary" onClick={onOpenTodayTimetable}>
          <div className="section-header" style={{ alignItems: 'center' }}>
            <span className="pill pill-primary">{dayBadge}</span>
            <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              TIMETABLE →
            </span>
          </div>

          {currentClass ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
                <div>
                  <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    IN SESSION · P{currentClass.period.periodNumber}
                  </div>
                  <div style={{ fontSize: '1.28rem', fontWeight: 700, marginTop: 2 }}>
                    {currentClass.subject.name}
                  </div>
                  <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {currentClass.period.startTime} – {currentClass.period.endTime}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="hero-countdown">
                    {formatDurationHms(classStatus.remainingSecondsInCurrent)}
                  </div>
                  <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    REMAINING
                  </div>
                </div>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.round(classStatus.currentProgressFraction * 100)}%`,
                    background: 'var(--accent)',
                  }}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {classStatus.statusHeadline.toUpperCase()}
                </div>
                <div style={{ fontSize: '1.28rem', fontWeight: 700, marginTop: 2 }}>
                  {activeActMeta.label}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {todaySchedule.gapDayInfo?.mode === 'COACHING_CLASS'
                    ? `Coaching: ${todaySchedule.gapDayInfo.coachingSubjectName}`
                    : 'Switch state to auto-log elapsed hours:'}
                </div>
              </div>

              <div className="seg-bar" onClick={(e) => e.stopPropagation()}>
                {COMPACT_ACTIVITIES.map((act) => (
                  <button
                    key={act.value}
                    type="button"
                    className={`seg-item ${data.currentWidgetActivity === act.value ? 'active' : ''}`}
                    onClick={() => onSelectWidgetActivity(act.value)}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="hero-instrument-secondary" onClick={onOpenTodayTimetable}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
              UP NEXT
            </span>
            {nextClass && (
              <span className="pill">in {formatDurationHms(classStatus.secondsUntilNext)}</span>
            )}
          </div>
          {nextClass ? (
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{nextClass.subject.name}</div>
              <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {nextClass.dateIso === effectiveIso
                  ? `TODAY · DAY 0${nextClass.dayOrder}`
                  : `${getShortWeekday(nextClass.dateIso).toUpperCase()} · DAY 0${nextClass.dayOrder}`}{' '}
                · {nextClass.period.startTime}–{nextClass.period.endTime}
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              No upcoming classes scheduled
            </div>
          )}
          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dim)', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
            ACTIVE ZONE: {isOnLeaveToday ? 'GPS PAUSED' : activeZone}
          </div>
        </div>
      </div>

      {/* 2. Next Move + 7-Day Telemetry Grid */}
      <div className="grid-2">
        <div className="card card-variant">
          <div className="section-header" style={{ alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.08em' }}>
              NEXT MOVE · {nextBestAction.badge}
            </span>
            <span className="pill pill-primary">
              {momentum.streakDays}D STREAK · {momentum.score}%
            </span>
          </div>
          <div style={{ fontSize: '1.02rem', fontWeight: 700 }}>{nextBestAction.title}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {nextBestAction.subtitle}
          </div>
          <div className="chip-row" style={{ marginTop: 'auto' }}>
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
              <Play size={13} /> Start 5m Spark
            </button>
            {nextBestAction.todoId && (
              <button
                type="button"
                className="btn"
                onClick={() => onToggleTodo(nextBestAction.todoId!)}
              >
                Mark Done
              </button>
            )}
            {nextBestAction.habitId && (
              <button
                type="button"
                className="btn"
                onClick={() => onToggleDailyHabit(nextBestAction.habitId!)}
              >
                Check Habit
              </button>
            )}
            {nextBestAction.examSubjectId && (
              <button type="button" className="btn" onClick={onGoQuestionBank}>
                Q-Bank →
              </button>
            )}
          </div>
        </div>

        <div className="card" style={{ gap: 10 }}>
          <div className="section-header" style={{ alignItems: 'center' }}>
            <h3 className="section-title">7-Day Telemetry</h3>
            <span className="pill">{momentum.label}</span>
          </div>
          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>AVG SLEEP</span>
              <strong className="mono" style={{ fontSize: '0.96rem' }}>
                {weekly.avgSleepMinutesPerNight > 0
                  ? formatMinutesReadable(weekly.avgSleepMinutesPerNight)
                  : '--'}
              </strong>
            </div>
            <div className="telemetry-cell">
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>AVG FOCUS/D</span>
              <strong className="mono" style={{ fontSize: '0.96rem' }}>
                {formatMinutesReadable(weekly.avgFocusMinutesPerDay)}
              </strong>
            </div>
            <div className="telemetry-cell">
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>SAFE BUDGET</span>
              <strong className="mono" style={{ fontSize: '0.96rem' }}>
                {formatRupees(weekly.safeDailySpendRupees)}/d
              </strong>
            </div>
            <div className="telemetry-cell">
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>WORKOUT / CLEAN</span>
              <strong className="mono" style={{ fontSize: '0.96rem' }}>
                {weekly.workoutDaysLast7}/7d · {weekly.healthyFoodPercent}%
              </strong>
            </div>
          </div>
          <div className="chip-row">
            <button type="button" className="btn" onClick={onOpenExpenses}>
              -₹ Spend
            </button>
            <button type="button" className="btn" onClick={onOpenFood}>
              + Meal
            </button>
            <button
              type="button"
              className="btn"
              style={{ borderColor: 'var(--accent-border)', color: 'var(--accent)' }}
              onClick={onAddWaterBottle}
            >
              + {waterSummary.bottleSizeMl}ml Water
            </button>
            <button type="button" className="btn" onClick={onOpenGlobalSearch}>
              <Search size={13} /> Search All
            </button>
          </div>
        </div>
      </div>

      {/* 3. Unified Metric Ledger Strip */}
      <div className="metric-ledger">
        <div className="metric-ledger-cell" onClick={onGoAttendance}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>ATTENDANCE</span>
          <span
            className="metric-value"
            style={{
              color: !attendanceSummary.usesAutoCalculation
                ? 'var(--text)'
                : attendanceSummary.overallPercent >= attendanceSummary.targetPercent
                  ? 'var(--mint)'
                  : attendanceSummary.overallPercent >= attendanceSummary.targetPercent - 5
                    ? 'var(--amber)'
                    : 'var(--coral)',
            }}
          >
            {attendanceSummary.overallPercent.toFixed(1)}%
          </span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            {attendanceSummary.usesAutoCalculation
              ? `${attendanceSummary.attended}/${attendanceSummary.total} hrs`
              : 'Manual mode'}
          </span>
        </div>

        <div className="metric-ledger-cell" onClick={onGoExams}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>NEXT EXAM</span>
          <span className="metric-value" style={{ color: nextExam ? 'var(--accent)' : 'var(--text)' }}>
            {nextExam ? formatDurationHms(nextExam.remainingSeconds) : 'NONE'}
          </span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            {nextExam
              ? `${EXAM_TYPE_LABELS[nextExam.exam.examType]} · ${
                  nextExam.exam.customSubjectName?.trim() ||
                  nextExam.subject?.shortName ||
                  nextExam.exam.subjectId
                }`
              : 'All clear'}
          </span>
        </div>

        <div className="metric-ledger-cell" onClick={onGoSyllabus}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>SYLLABUS</span>
          <span className="metric-value">{personalPct}%</span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            Personal {personalPct}% · College {collegePct}%
          </span>
        </div>

        <div className="metric-ledger-cell" onClick={onGoTimeLog}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>LOGGED TODAY</span>
          <span className="metric-value">{formatMinutesReadable(sleepMins + studyMins)}</span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            Sleep {formatMinutesReadable(sleepMins)} · Focus {formatMinutesReadable(studyMins)}
          </span>
        </div>

        <div className="metric-ledger-cell" onClick={onOpenFood}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>NUTRITION</span>
          <span className="metric-value">{todayCalories}</span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            kcal ({todayHealthyCalories} clean)
          </span>
        </div>

        <div className="metric-ledger-cell" onClick={onOpenWater}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
            WATER ({waterSummary.bottleSizeMl}ML)
          </span>
          <span
            className="metric-value"
            style={{ color: waterSummary.totalMl >= waterSummary.goalMl ? 'var(--mint)' : 'var(--accent)' }}
          >
            {waterSummary.totalMl} ml
          </span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            {waterSummary.bottlesCount}/{waterSummary.goalBottles} bottles · Goal {waterSummary.goalMl} ml
          </span>
        </div>

        <div className="metric-ledger-cell" onClick={onOpenWorkouts}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>WORKOUTS</span>
          <span className="metric-value">
            {workoutDoneCount}/{workoutTotalCount}
          </span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            {workoutDoneCount === workoutTotalCount && workoutTotalCount > 0 ? 'Done today' : 'Open routine'}
          </span>
        </div>

        <div className="metric-ledger-cell" style={{ borderBottom: 'none' }} onClick={onOpenExpenses}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>WALLET</span>
          <span
            className="metric-value"
            style={{ color: expenseSummary.availableBalance >= 0 ? 'var(--text)' : 'var(--coral)' }}
          >
            {formatRupees(expenseSummary.availableBalance)}
          </span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            Month spent {formatRupees(expenseSummary.monthSpent)}
          </span>
        </div>

        <div className="metric-ledger-cell" style={{ borderBottom: 'none' }} onClick={onOpenWorkouts}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>HABITS</span>
          <span className="metric-value">
            {habitsDoneCount}/{data.dailyHabits.length}
          </span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            Constant daily checklist
          </span>
        </div>

        <div className="metric-ledger-cell" style={{ borderBottom: 'none', borderRight: 'none' }} onClick={onOpenCoachWithSummary}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent)' }}>COACH</span>
          <span style={{ fontWeight: 700, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={15} color="var(--accent)" /> Check In
          </span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            Review status &amp; next steps
          </span>
        </div>
      </div>

      {/* Exam Readiness Radar */}
      {examPlans.length > 0 && (
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Exam Readiness</h3>
              <p className="section-subtitle">
                Personal Syllabus &amp; Question Bank progress per scheduled exam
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
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  background: 'var(--rail)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{plan.subjectShortName}</strong>
                  <span className="pill">
                    {plan.daysLeft === 0 ? 'TODAY' : `${plan.daysLeft}D`} · {plan.readinessPercent}%
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${plan.readinessPercent}%`, background: 'var(--accent)' }}
                  />
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Syllabus {plan.syllabusPercent}% ({plan.pendingTopicsCount} left) · Q-Bank{' '}
                  {plan.qBankPercent}% ({plan.pendingQuestionsCount} left)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Personal Calendar Reminders */}
      {upcomingCalendarReminders.length > 0 && (
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Upcoming Calendar Markers</h3>
            </div>
            <button type="button" className="btn btn-ghost" onClick={onGoCalendar}>
              <Calendar size={14} /> Calendar
            </button>
          </div>
          <div className="chip-row">
            {upcomingCalendarReminders.slice(0, 4).map((note) => {
              const meta = CALENDAR_EVENT_CATEGORIES[note.category];
              const diff = diffDaysIso(todayIso, note.dateIso);
              const when = diff === 0 ? 'TODAY' : diff === 1 ? 'TOMORROW' : `${diff}D`;
              return (
                <span key={note.id} className="pill pill-amber">
                  {when} · {meta.label}: {note.title}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* 10-Day Cycle Strip */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Day-Order Cycle (10 Days)</h3>
            <p className="section-subtitle">
              6-day working cycle (Mon–Sat) · College leaves rotate · Exam pauses inline
            </p>
          </div>
        </div>
        <div className="rotation-strip">
          {upcomingRotation.map((day) => {
            const isToday = day.dateIso === todayIso;
            const dayNum = day.dateIso.slice(8, 10);
            let main = 'OFF';
            let sub = 'SUN';
            if (day.status === 'ACTIVE') {
              main = `D${day.dayOrder}`;
              sub = `ORD ${day.dayOrder}`;
            } else if (day.status === 'COLLEGE_LEAVE') {
              main = 'LEAVE';
              sub = day.rotatedSlotOrder ? `D${day.rotatedSlotOrder} ↻` : 'ROT';
            } else if (day.status === 'EXAM_PAUSED') {
              if (day.examOnDay) {
                main =
                  day.examOnDay.customSubjectName?.trim() ||
                  subjectMap.get(day.examOnDay.subjectId)?.shortName ||
                  'EXAM';
                sub = EXAM_TYPE_LABELS[day.examOnDay.examType];
              } else if (day.gapDayInfo?.mode === 'COACHING_CLASS') {
                main = subjectMap.get(day.gapDayInfo.coachingSubjectId)?.shortName || 'COACH';
                sub = 'COACH';
              } else {
                main = 'PAUSE';
                sub = 'GAP';
              }
            }
            return (
              <div key={day.dateIso} className={`rotation-item ${isToday ? 'today' : ''}`}>
                <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--text-dim)' }}>
                  {isToday ? 'TODAY' : getShortWeekday(day.dateIso).toUpperCase()}
                </span>
                <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 600 }}>{dayNum}</span>
                <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 700 }}>{main}</span>
                <span className="mono" style={{ fontSize: '0.66rem', color: isToday ? 'var(--accent)' : 'var(--text-muted)' }}>
                  {sub}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Location Tasks + Daily Habits */}
      <div className="grid-2">
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Location Tasks</h3>
              <p className="section-subtitle">
                {isOnLeaveToday
                  ? 'On leave today — GPS tracking paused'
                  : configuredPlaces === 0
                    ? 'Configure Home & College zones in Hub'
                    : `${configuredPlaces}/2 coordinates configured`}
              </p>
            </div>
            <label className="mono" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem' }}>
              <input
                type="checkbox"
                checked={data.gpsAutoTrackingEnabled}
                disabled={isOnLeaveToday}
                onChange={(e) => onToggleGps(e.target.checked)}
              />
              GPS AUTO
            </label>
          </div>

          <div className="seg-bar">
            {(['HOME', 'OUTSIDE', 'BUS', 'COLLEGE'] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                className={`seg-item ${activeZone === loc ? 'active' : ''}`}
                onClick={() => onSelectLocation(loc)}
              >
                {loc}
              </button>
            ))}
          </div>

          {matchingTodos.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              No pending tasks for {activeZone.toLowerCase()}.
            </div>
          ) : (
            <div className="ledger-list">
              {matchingTodos.slice(0, 5).map((todo) => (
                <div key={todo.id} className="ledger-row" onClick={() => onToggleTodo(todo.id)}>
                  {todo.isCompleted ? (
                    <CheckSquare size={16} color="var(--mint)" />
                  ) : (
                    <Square size={16} color="var(--text-muted)" />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{todo.title}</div>
                    {todo.details && (
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {todo.details}
                      </div>
                    )}
                  </div>
                  <span className="pill">{todo.location}</span>
                </div>
              ))}
            </div>
          )}

          <div className="chip-row" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="btn btn-ghost" onClick={onGoGpsSetup}>
              <MapPin size={14} /> Zones
            </button>
            <button type="button" className="btn btn-ghost" onClick={onSendLocationReminder}>
              <Bell size={14} /> Notify
            </button>
          </div>
        </div>

        {/* Constant Daily To-Dos + Cycle Controls */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Daily Habits ({habitsDoneCount}/{data.dailyHabits.length})</h3>
              <p className="section-subtitle">Auto-resets every midnight</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={onGoGpsSetup}>
              Manage →
            </button>
          </div>
          <div className="ledger-list">
            {data.dailyHabits.map((habit) => {
              const isDone = habit.completedDateIso === todayIso;
              return (
                <div
                  key={habit.id}
                  className="ledger-row"
                  onClick={() => onToggleDailyHabit(habit.id)}
                >
                  {isDone ? (
                    <CheckSquare size={16} color="var(--mint)" />
                  ) : (
                    <Square size={16} color="var(--text-muted)" />
                  )}
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textDecoration: isDone ? 'line-through' : 'none',
                        color: isDone ? 'var(--text-muted)' : 'var(--text)',
                      }}
                    >
                      {habit.title}
                    </div>
                    {habit.subtitle && (
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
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

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
              DAY CYCLE &amp; TODAY STATUS
            </span>
            <div className="seg-bar">
              {(
                [
                  ['NONE', 'REGULAR'],
                  ['CIA', 'CIA PAUSE'],
                  ['SEMESTER', 'SEM PAUSE'],
                ] as [ExamPauseMode, string][]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={`seg-item ${data.config.examPauseMode === mode ? 'active' : ''}`}
                  onClick={() => onSetExamPauseMode(mode)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="chip-row">
              <button type="button" className="btn" onClick={onMarkTodayPresent}>
                Working Day
              </button>
              <button type="button" className="btn" onClick={onMarkTodayCollegeLeave}>
                College Leave
              </button>
              <button type="button" className="btn" onClick={onMarkTodayUnannouncedLeave}>
                Personal Leave
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
