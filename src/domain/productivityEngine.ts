import {
  addDaysIso,
  formatIsoDate,
  resolveDaySchedule,
  timeToSeconds,
} from './dayOrderEngine.ts';
import type { ClassStatusNow } from './dayOrderEngine.ts';
import { computeExpenseSummary } from './expenseEngine.ts';
import type {
  FollowUpAppData,
  QuestionBankItem,
  TimeCategory,
  TimeLogEntry,
  WaterLogEntry,
} from '../types/planner.ts';

export interface ExamPrepPlan {
  examId: string;
  subjectId: string;
  subjectShortName: string;
  subjectName: string;
  examTypeLabel: string;
  dateIso: string;
  daysLeft: number;
  syllabusPercent: number;
  qBankPercent: number;
  readinessPercent: number;
  pendingTopicsCount: number;
  pendingQuestionsCount: number;
  nextTopicId: string | null;
  nextTopicTitle: string | null;
  nextUnitNumber: number | null;
  nextQuestion: QuestionBankItem | null;
}

export type NextActionKind =
  | 'LOCATION_TODO'
  | 'EXAM_PREP'
  | 'DAILY_HABIT'
  | 'WORKOUT'
  | 'FOOD_CHECK'
  | 'JOURNAL';

export interface NextBestAction {
  kind: NextActionKind;
  badge: string;
  title: string;
  subtitle: string;
  sparkTitle: string;
  sparkCategory: TimeCategory;
  sparkSubjectId: string | null;
  todoId?: string;
  habitId?: string;
  examSubjectId?: string;
}

export interface MomentumSummary {
  score: number; // 0..100
  streakDays: number;
  focusMinutesToday: number;
  habitsDone: number;
  habitsTotal: number;
  todosCompletedToday: number;
  label: string;
}

export interface WeeklyInsights {
  avgSleepMinutesPerNight: number;
  avgFocusMinutesPerDay: number;
  workoutDaysLast7: number;
  habitCompletionPercent: number;
  healthyFoodPercent: number;
  weekSpentRupees: number;
  dailyBurnRateRupees: number;
  safeDailySpendRupees: number;
  daysLeftInMonth: number;
}

export interface GlobalSearchHit {
  id: string;
  kind: 'TODO' | 'NOTE' | 'QBANK' | 'SYLLABUS' | 'CONTACT' | 'JOURNAL';
  title: string;
  subtitle: string;
  badge: string;
  targetTab: 'TODAY' | 'TIMETABLE' | 'ATTENDANCE' | 'HUB' | 'CONTACTS';
  targetHubSubTab?:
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
}

export interface WaterDailySummary {
  totalMl: number;
  goalMl: number;
  bottleSizeMl: number;
  bottlesCount: number;
  goalBottles: number;
  progressRatio: number;
}

export function computeTodayWaterSummary(
  data: FollowUpAppData,
  todayIso: string = formatIsoDate(new Date())
): WaterDailySummary {
  const bottleSizeMl = Math.min(2000, Math.max(100, Number(data.waterBottleSizeMl) || 500));
  const goalMl = Math.min(10000, Math.max(500, Number(data.dailyGoalWaterMl) || 3000));
  const totalMl = Math.max(
    0,
    (data.waterLogs ?? [])
      .filter((entry) => entry.dateIso === todayIso)
      .reduce((sum, entry) => sum + (Number(entry.amountMl) || 0), 0)
  );
  const bottlesCount = Math.floor(totalMl / bottleSizeMl);
  const goalBottles = Math.max(1, Math.ceil(goalMl / bottleSizeMl));
  return {
    totalMl,
    goalMl,
    bottleSizeMl,
    bottlesCount,
    goalBottles,
    progressRatio: Math.min(1, totalMl / goalMl),
  };
}

const MAX_AUTO_ACTIVITY_MINUTES = 14 * 60;

export function addWaterIntake(
  data: FollowUpAppData,
  amountMl: number = Number(data.waterBottleSizeMl) || 500,
  dateIso: string = formatIsoDate(new Date()),
  label?: string,
  nowMs: number = Date.now()
): FollowUpAppData {
  const safeAmount = Math.min(5000, Math.max(50, Math.round(amountMl)));
  const bottleSize = Math.min(2000, Math.max(100, Number(data.waterBottleSizeMl) || 500));
  const resolvedLabel =
    label?.trim() ||
    (safeAmount === bottleSize
      ? `1 Bottle (${safeAmount} ml)`
      : safeAmount === bottleSize * 2
        ? `2 Bottles (${safeAmount} ml)`
        : safeAmount === Math.round(bottleSize / 2)
          ? `Half Bottle (${safeAmount} ml)`
          : `+${safeAmount} ml`);

  const entry: WaterLogEntry = {
    id: `wt_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
    dateIso,
    amountMl: safeAmount,
    label: resolvedLabel,
    timestampEpochMillis: nowMs,
  };
  return {
    ...data,
    waterLogs: [entry, ...(data.waterLogs ?? [])],
  };
}

export function undoLastWaterForDate(
  data: FollowUpAppData,
  dateIso: string = formatIsoDate(new Date())
): FollowUpAppData {
  const logs = data.waterLogs ?? [];
  let latest: WaterLogEntry | null = null;
  for (const item of logs) {
    if (item.dateIso === dateIso && (!latest || item.timestampEpochMillis >= latest.timestampEpochMillis)) {
      latest = item;
    }
  }
  if (!latest) return data;
  return {
    ...data,
    waterLogs: logs.filter((entry) => entry.id !== latest!.id),
  };
}

const WIDGET_ACTIVITY_LABELS: Record<TimeCategory, string> = {
  SLEEP: 'Sleeping',
  STUDY: 'Studying',
  CLASS: 'Classes',
  COMMUTE: 'Bus / Commute',
  PROJECT: 'Coding',
  EXERCISE: 'Fitness',
  LEISURE: 'Break / Free',
};

/**
 * Switches the active widget/dashboard activity and automatically closes the elapsed time
 * of the previous activity into timeLogs (>= 1 minute) to eliminate manual time logging.
 */
export function switchWidgetActivityAndLog(
  data: FollowUpAppData,
  nextActivity: TimeCategory,
  nowMs: number = Date.now(),
  labelOverride?: string,
  subjectId: string | null = null
): { data: FollowUpAppData; loggedMinutes: number; loggedCategory: TimeCategory | null } {
  const timer = data.activeTimer;
  const prevCategory =
    timer.isRunning && !data.widgetActivityStartedAtEpochMillis
      ? timer.category
      : data.currentWidgetActivity;
  const startedAt =
    data.widgetActivityStartedAtEpochMillis ?? (timer.isRunning ? timer.startedAtEpochMillis : null);
  const extraAccSecs =
    timer.isRunning && !data.widgetActivityStartedAtEpochMillis ? timer.accumulatedSeconds : 0;

  let nextLogs = data.timeLogs;
  let loggedMinutes = 0;
  let loggedCategory: TimeCategory | null = null;

  if (startedAt !== null && startedAt > 0 && nowMs >= startedAt) {
    const totalSecs = Math.floor((nowMs - startedAt) / 1000) + extraAccSecs;
    const rawMins = Math.round(totalSecs / 60);
    if (rawMins >= 1) {
      const clampedMins = Math.min(MAX_AUTO_ACTIVITY_MINUTES, rawMins);
      const nowDate = new Date(nowMs);
      const startDate = new Date(startedAt);
      const dateIso = formatIsoDate(nowDate);
      const startHHMM = `${String(startDate.getHours()).padStart(2, '0')}:${String(
        startDate.getMinutes()
      ).padStart(2, '0')}`;
      const newEntry: TimeLogEntry = {
        id: `tl_act_${startedAt}_${prevCategory}`,
        category: prevCategory,
        label: WIDGET_ACTIVITY_LABELS[prevCategory] ?? prevCategory,
        dateIso,
        durationMinutes: clampedMins,
        startTime: startHHMM,
        subjectId: timer.subjectId ?? null,
      };
      nextLogs = [newEntry, ...data.timeLogs.filter((l) => l.id !== newEntry.id)];
      loggedMinutes = clampedMins;
      loggedCategory = prevCategory;
    }
  }

  const resolvedLabel = labelOverride?.trim() || WIDGET_ACTIVITY_LABELS[nextActivity] || nextActivity;
  return {
    data: {
      ...data,
      timeLogs: nextLogs,
      currentWidgetActivity: nextActivity,
      widgetActivityStartedAtEpochMillis: nowMs,
      activeTimer: {
        category: nextActivity,
        label: resolvedLabel,
        subjectId,
        isRunning: true,
        accumulatedSeconds: 0,
        startedAtEpochMillis: nowMs,
        targetSeconds: 0,
      },
    },
    loggedMinutes,
    loggedCategory,
  };
}

/**
 * Automatically logs elapsed classes and commute routine blocks for active non-leave days
 * so the Time Tracker stays populated without requiring manual entry.
 */
export function autoLogCompletedScheduleBlocks(
  data: FollowUpAppData,
  now: Date = new Date()
): FollowUpAppData {
  if (data.autoLogScheduleEnabled === false) return data;

  const todayIso = formatIsoDate(now);
  const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const schedule = resolveDaySchedule(data, todayIso, todayIso);
  const isLeave = Boolean(data.attendanceRecords[todayIso]?.leaveType);
  if (schedule.status !== 'ACTIVE' || isLeave) return data;

  const existingIds = new Set(data.timeLogs.map((l) => l.id));
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));
  const additions: TimeLogEntry[] = [];

  for (const period of schedule.periods) {
    const startS = timeToSeconds(period.startTime);
    const endS = timeToSeconds(period.endTime);
    if (endS > startS && nowSecs >= endS) {
      const autoId = `auto_cls_${todayIso}_${period.id}`;
      if (!existingIds.has(autoId)) {
        const mins = Math.max(1, Math.round((endS - startS) / 60));
        const subj = subjectMap.get(period.subjectId);
        additions.push({
          id: autoId,
          category: 'CLASS',
          label: subj ? `${subj.shortName} Class` : 'College Class',
          dateIso: todayIso,
          durationMinutes: mins,
          startTime: period.startTime,
          subjectId: period.subjectId,
        });
      }
    }
  }

  for (const block of data.routineBlocks) {
    if (block.category !== 'COMMUTE') continue;
    const startS = timeToSeconds(block.startTime);
    const endS = timeToSeconds(block.endTime);
    if (endS > startS && nowSecs >= endS) {
      const autoId = `auto_rt_${todayIso}_${block.id}`;
      if (!existingIds.has(autoId)) {
        const mins = Math.max(1, Math.round((endS - startS) / 60));
        additions.push({
          id: autoId,
          category: block.category,
          label: block.title,
          dateIso: todayIso,
          durationMinutes: mins,
          startTime: block.startTime,
          subjectId: null,
        });
      }
    }
  }

  if (additions.length === 0) return data;
  return {
    ...data,
    timeLogs: [...additions, ...data.timeLogs],
  };
}

function parseUnitHints(title: string): number[] {
  const units = new Set<number>();
  const rangeMatch = /units?\s*([1-5])\s*[-–to]+\s*([1-5])/i.exec(title);
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    for (let u = Math.min(start, end); u <= Math.max(start, end); u += 1) {
      units.add(u);
    }
  }
  const singleRegex = /(?:unit|u)\s*([1-5])/gi;
  let m: RegExpExecArray | null;
  while ((m = singleRegex.exec(title)) !== null) {
    units.add(Number(m[1]));
  }
  return Array.from(units).sort((a, b) => a - b);
}

/**
 * Links upcoming Exams + Personal Syllabus + Question Bank to compute readiness & next target.
 */
export function computeExamPrepPlans(
  data: FollowUpAppData,
  now: Date = new Date()
): ExamPrepPlan[] {
  const todayIso = formatIsoDate(now);
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));
  const syllabusMap = new Map(data.syllabi.map((s) => [s.subjectId, s]));
  const qbItems = data.questionBankItems ?? [];

  const upcoming = data.exams
    .filter((e) => e.dateIso >= todayIso)
    .slice()
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso));

  return upcoming.map((exam) => {
    const subj = subjectMap.get(exam.subjectId);
    const syl = syllabusMap.get(exam.subjectId);
    const unitHints = parseUnitHints(exam.title);

    const units = syl
      ? unitHints.length > 0
        ? syl.units.filter((u) => unitHints.includes(u.unitNumber))
        : syl.units
      : [];

    const allTopics = units.flatMap((u) =>
      u.topics.map((t) => ({ unitNumber: u.unitNumber, topic: t }))
    );
    const doneTopics = allTopics.filter((x) => x.topic.isPersonalCompleted).length;
    const pendingTopics = allTopics.filter((x) => !x.topic.isPersonalCompleted);
    const syllabusPercent =
      allTopics.length === 0 ? 100 : Math.round((doneTopics * 100) / allTopics.length);

    const subjQuestions = qbItems.filter(
      (q) =>
        q.subjectId === exam.subjectId &&
        (unitHints.length === 0 || unitHints.includes(q.unitNumber))
    );
    const doneQuestions = subjQuestions.filter((q) => q.isCompleted).length;
    const pendingQuestions = subjQuestions.filter((q) => !q.isCompleted);
    const qBankPercent =
      subjQuestions.length === 0
        ? syllabusPercent
        : Math.round((doneQuestions * 100) / subjQuestions.length);

    const readinessPercent =
      allTopics.length > 0 && subjQuestions.length > 0
        ? Math.round((syllabusPercent + qBankPercent) / 2)
        : allTopics.length > 0
          ? syllabusPercent
          : qBankPercent;

    const examDate = new Date(`${exam.dateIso}T00:00:00`);
    const todayDate = new Date(`${todayIso}T00:00:00`);
    const daysLeft = Math.max(0, Math.round((examDate.getTime() - todayDate.getTime()) / 86400000));

    return {
      examId: exam.id,
      subjectId: exam.subjectId,
      subjectShortName:
        exam.customSubjectName?.trim() || subj?.shortName || exam.subjectId || 'EXAM',
      subjectName: exam.customSubjectName?.trim() || subj?.name || exam.subjectId,
      examTypeLabel: exam.examType,
      dateIso: exam.dateIso,
      daysLeft,
      syllabusPercent,
      qBankPercent,
      readinessPercent,
      pendingTopicsCount: pendingTopics.length,
      pendingQuestionsCount: pendingQuestions.length,
      nextTopicId: pendingTopics[0]?.topic.id ?? null,
      nextTopicTitle: pendingTopics[0]?.topic.title ?? null,
      nextUnitNumber: pendingTopics[0]?.unitNumber ?? pendingQuestions[0]?.unitNumber ?? null,
      nextQuestion: pendingQuestions[0] ?? null,
    };
  });
}

/**
 * Picks one single, concrete, anti-procrastination micro-step right now so the user
 * never freezes trying to decide what to open across 12 modules.
 */
export function resolveNextBestAction(
  data: FollowUpAppData,
  classStatus: ClassStatusNow,
  now: Date = new Date()
): NextBestAction {
  const todayIso = formatIsoDate(now);
  const activeZone = data.activeLocation;
  const hour = now.getHours();

  // 1. Coaching gap day overrides everything
  const gapCoachingId =
    classStatus.todaySchedule.gapDayInfo?.mode === 'COACHING_CLASS'
      ? classStatus.todaySchedule.gapDayInfo.coachingSubjectId
      : null;

  // 2. High-priority or zone-matching pending to-dos
  const pendingTodos = data.todos.filter((t) => !t.isCompleted);
  const zoneMatchTodo =
    pendingTodos.find((t) => t.location === activeZone && t.priority === 'HIGH') ??
    pendingTodos.find((t) => t.location === activeZone) ??
    pendingTodos.find((t) => t.priority === 'HIGH');

  if (zoneMatchTodo && (activeZone === 'BUS' || activeZone === 'OUTSIDE' || zoneMatchTodo.priority === 'HIGH')) {
    return {
      kind: 'LOCATION_TODO',
      badge: `${zoneMatchTodo.location} • ${zoneMatchTodo.priority}`,
      title: zoneMatchTodo.title,
      subtitle: zoneMatchTodo.details || `Tagged for ${zoneMatchTodo.location} — knock it out in 5 min`,
      sparkTitle: zoneMatchTodo.title,
      sparkCategory: zoneMatchTodo.category === 'EXAM_PREP' ? 'STUDY' : 'PROJECT',
      sparkSubjectId: zoneMatchTodo.subjectId ?? null,
      todoId: zoneMatchTodo.id,
    };
  }

  // 3. Upcoming exam prep or coaching focus
  const examPlans = computeExamPrepPlans(data, now);
  const targetPlan =
    (gapCoachingId ? examPlans.find((p) => p.subjectId === gapCoachingId) : undefined) ??
    examPlans.find((p) => p.daysLeft <= 14 && (p.pendingTopicsCount > 0 || p.pendingQuestionsCount > 0));

  if (targetPlan) {
    const snippet = targetPlan.nextTopicTitle
      ? `Unit ${targetPlan.nextUnitNumber ?? 1}: ${targetPlan.nextTopicTitle}`
      : targetPlan.nextQuestion
        ? `Q-Bank U${targetPlan.nextQuestion.unitNumber} (${targetPlan.nextQuestion.marks}M): ${targetPlan.nextQuestion.question}`
        : `Revise ${targetPlan.subjectShortName}`;
    return {
      kind: 'EXAM_PREP',
      badge:
        targetPlan.daysLeft === 0
          ? `${targetPlan.subjectShortName} TODAY`
          : `${targetPlan.subjectShortName} IN ${targetPlan.daysLeft}D • ${targetPlan.readinessPercent}% READY`,
      title: snippet,
      subtitle: `${targetPlan.pendingTopicsCount} topics & ${targetPlan.pendingQuestionsCount} questions left — start a 5m Spark`,
      sparkTitle: `${targetPlan.subjectShortName} Prep`,
      sparkCategory: 'STUDY',
      sparkSubjectId: targetPlan.subjectId,
      examSubjectId: targetPlan.subjectId,
    };
  }

  // 4. Uncompleted Daily Habit matching active zone / time
  const pendingHabit =
    data.dailyHabits.find(
      (h) => h.completedDateIso !== todayIso && (h.location === activeZone || h.location === 'ANYWHERE')
    ) ?? data.dailyHabits.find((h) => h.completedDateIso !== todayIso);

  if (pendingHabit && (hour >= 19 || hour < 9 || activeZone === 'HOME')) {
    return {
      kind: pendingHabit.linkedFeature === 'WORKOUT' ? 'WORKOUT' : 'DAILY_HABIT',
      badge: `DAILY HABIT • ${pendingHabit.location}`,
      title: pendingHabit.title,
      subtitle: pendingHabit.subtitle || 'Do this constant daily action now so you keep your streak',
      sparkTitle: pendingHabit.title,
      sparkCategory: pendingHabit.linkedFeature === 'WORKOUT' ? 'EXERCISE' : 'LEISURE',
      sparkSubjectId: null,
      habitId: pendingHabit.id,
    };
  }

  if (zoneMatchTodo) {
    return {
      kind: 'LOCATION_TODO',
      badge: `${zoneMatchTodo.location} TASK`,
      title: zoneMatchTodo.title,
      subtitle: zoneMatchTodo.details || 'Start with just 5 minutes to break inertia',
      sparkTitle: zoneMatchTodo.title,
      sparkCategory: 'STUDY',
      sparkSubjectId: zoneMatchTodo.subjectId ?? null,
      todoId: zoneMatchTodo.id,
    };
  }

  // 5. Fallback: pick first unfinished Q-bank / Syllabus topic or quick reflection
  const firstPendingQ = (data.questionBankItems ?? []).find((q) => !q.isCompleted);
  if (firstPendingQ) {
    const subj = data.subjects.find((s) => s.id === firstPendingQ.subjectId);
    return {
      kind: 'EXAM_PREP',
      badge: `${subj?.shortName ?? firstPendingQ.subjectId} • ${firstPendingQ.marks}M`,
      title: firstPendingQ.question,
      subtitle: `Unit ${firstPendingQ.unitNumber} Question Bank — solve just 1 question right now`,
      sparkTitle: `${subj?.shortName ?? 'Study'} Q-Bank`,
      sparkCategory: 'STUDY',
      sparkSubjectId: firstPendingQ.subjectId,
      examSubjectId: firstPendingQ.subjectId,
    };
  }

  return {
    kind: 'JOURNAL',
    badge: 'EVENING CHECK-IN',
    title: 'Write a 2-line review in Journal Diary',
    subtitle: 'Capture today’s win and set tomorrow’s #1 focus',
    sparkTitle: 'Daily Reflection',
    sparkCategory: 'STUDY',
    sparkSubjectId: null,
  };
}

export function computeMomentumSummary(
  data: FollowUpAppData,
  todayIso: string = formatIsoDate(new Date())
): MomentumSummary {
  const habitsTotal = data.dailyHabits.length;
  const habitsDone = data.dailyHabits.filter((h) => h.completedDateIso === todayIso).length;
  const todayLogs = data.timeLogs.filter((l) => l.dateIso === todayIso);
  const focusMinutesToday = todayLogs
    .filter((l) => l.category === 'STUDY' || l.category === 'PROJECT')
    .reduce((s, l) => s + l.durationMinutes, 0);
  const hasFoodToday = data.foodLogs.some((l) => l.dateIso === todayIso);
  const hasJournalToday = data.journalEntries.some((j) => j.dateIso === todayIso);
  const hasWorkoutToday =
    data.workoutHistoryDates.includes(todayIso) ||
    (data.workoutExercises.length > 0 &&
      data.workoutExercises.every((w) => w.completedDateIso === todayIso));
  const todosCompletedToday = data.todos.filter((t) => t.isCompleted).length;

  let score = 0;
  if (habitsTotal > 0) score += Math.round((habitsDone / habitsTotal) * 35);
  score += Math.min(35, Math.round((focusMinutesToday / 90) * 35));
  if (hasWorkoutToday) score += 15;
  if (hasFoodToday) score += 10;
  if (hasJournalToday) score += 5;
  score = Math.min(100, score);

  // Streak: count consecutive active days up to today/yesterday where user logged focus, workout, food, or journal
  const activeDates = new Set<string>();
  for (const log of data.timeLogs) {
    if (log.category === 'STUDY' || log.category === 'PROJECT' || log.category === 'EXERCISE') {
      activeDates.add(log.dateIso);
    }
  }
  for (const d of data.workoutHistoryDates) activeDates.add(d);
  for (const j of data.journalEntries) activeDates.add(j.dateIso);
  for (const h of data.dailyHabits) {
    if (h.completedDateIso) activeDates.add(h.completedDateIso);
  }

  let streakDays = 0;
  let cursor = activeDates.has(todayIso) ? todayIso : addDaysIso(todayIso, -1);
  while (activeDates.has(cursor) && streakDays < 365) {
    streakDays += 1;
    cursor = addDaysIso(cursor, -1);
  }

  const label =
    score >= 80
      ? 'Locked In'
      : score >= 50
        ? 'Building Speed'
        : score >= 20
          ? 'Warming Up'
          : 'Start 5m Spark';

  return {
    score,
    streakDays,
    focusMinutesToday,
    habitsDone,
    habitsTotal,
    todosCompletedToday,
    label,
  };
}

export function computeWeeklyInsights(
  data: FollowUpAppData,
  todayIso: string = formatIsoDate(new Date())
): WeeklyInsights {
  const windowDates = new Set<string>();
  for (let i = 0; i < 7; i += 1) {
    windowDates.add(addDaysIso(todayIso, -i));
  }

  const logs7 = data.timeLogs.filter((l) => windowDates.has(l.dateIso));
  const sleepTotal = logs7
    .filter((l) => l.category === 'SLEEP')
    .reduce((s, l) => s + l.durationMinutes, 0);
  const sleepDays = Math.max(
    1,
    new Set(logs7.filter((l) => l.category === 'SLEEP').map((l) => l.dateIso)).size
  );
  const focusTotal = logs7
    .filter((l) => l.category === 'STUDY' || l.category === 'PROJECT')
    .reduce((s, l) => s + l.durationMinutes, 0);

  const workoutDaysLast7 = data.workoutHistoryDates.filter((d) => windowDates.has(d)).length;
  const habitsDoneToday = data.dailyHabits.filter((h) => h.completedDateIso === todayIso).length;
  const habitCompletionPercent =
    data.dailyHabits.length === 0
      ? 100
      : Math.round((habitsDoneToday * 100) / data.dailyHabits.length);

  const food7 = data.foodLogs.filter((f) => windowDates.has(f.dateIso) && !f.isSkipped);
  const totalKcal = food7.reduce((s, f) => s + f.calories, 0);
  const healthyKcal = food7
    .filter((f) => f.healthTag === 'HEALTHY')
    .reduce((s, f) => s + f.calories, 0);
  const healthyFoodPercent =
    totalKcal === 0 ? 100 : Math.round((healthyKcal * 100) / totalKcal);

  const weekSpentRupees = (data.expenseEntries ?? [])
    .filter((e) => e.type === 'EXPENSE' && windowDates.has(e.dateIso))
    .reduce((s, e) => s + e.amount, 0);

  const monthKey = todayIso.slice(0, 7);
  const expSummary = computeExpenseSummary(data.expenseEntries ?? [], monthKey, todayIso);
  const [y, m, d] = todayIso.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const daysLeftInMonth = Math.max(1, daysInMonth - d + 1);
  const safeDailySpendRupees = Math.max(0, Math.round(expSummary.availableBalance / daysLeftInMonth));

  return {
    avgSleepMinutesPerNight: sleepTotal === 0 ? 0 : Math.round(sleepTotal / sleepDays),
    avgFocusMinutesPerDay: Math.round(focusTotal / 7),
    workoutDaysLast7,
    habitCompletionPercent,
    healthyFoodPercent,
    weekSpentRupees: Math.round(weekSpentRupees),
    dailyBurnRateRupees: Math.round(weekSpentRupees / 7),
    safeDailySpendRupees,
    daysLeftInMonth,
  };
}

export function searchAcrossApp(data: FollowUpAppData, rawQuery: string): GlobalSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const hits: GlobalSearchHit[] = [];

  for (const todo of data.todos) {
    if (
      todo.title.toLowerCase().includes(q) ||
      todo.details.toLowerCase().includes(q) ||
      todo.location.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `td_${todo.id}`,
        kind: 'TODO',
        title: todo.title,
        subtitle: `${todo.location} • ${todo.isCompleted ? 'Done' : 'Pending'}`,
        badge: 'To-Do',
        targetTab: 'HUB',
        targetHubSubTab: 'TODOS',
      });
    }
  }

  for (const note of data.sharedNotes) {
    if (
      note.title.toLowerCase().includes(q) ||
      note.content.toLowerCase().includes(q) ||
      note.subjectTag.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `nt_${note.id}`,
        kind: 'NOTE',
        title: note.title,
        subtitle: `${note.subjectTag} • ${note.content.slice(0, 80)}`,
        badge: 'Note',
        targetTab: 'HUB',
        targetHubSubTab: 'NOTES',
      });
    }
  }

  for (const qb of data.questionBankItems ?? []) {
    if (
      qb.question.toLowerCase().includes(q) ||
      qb.notes.toLowerCase().includes(q) ||
      qb.btLevel.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `qb_${qb.id}`,
        kind: 'QBANK',
        title: qb.question,
        subtitle: `${qb.subjectId.toUpperCase()} • Unit ${qb.unitNumber} • ${qb.marks}M`,
        badge: 'Q-Bank',
        targetTab: 'HUB',
        targetHubSubTab: 'QUESTION_BANK',
      });
    }
  }

  for (const syl of data.syllabi) {
    for (const unit of syl.units) {
      for (const topic of unit.topics) {
        if (topic.title.toLowerCase().includes(q)) {
          hits.push({
            id: `sy_${topic.id}`,
            kind: 'SYLLABUS',
            title: topic.title,
            subtitle: `${syl.courseTitle || syl.subjectId} • Unit ${unit.unitNumber}`,
            badge: 'Syllabus',
            targetTab: 'HUB',
            targetHubSubTab: 'SYLLABUS',
          });
        }
      }
    }
  }

  for (const j of data.journalEntries) {
    if (
      j.title.toLowerCase().includes(q) ||
      j.body.toLowerCase().includes(q) ||
      j.highlights.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `jn_${j.id}`,
        kind: 'JOURNAL',
        title: j.title,
        subtitle: `${j.dateIso} • ${j.mood}`,
        badge: 'Journal',
        targetTab: 'HUB',
        targetHubSubTab: 'JOURNAL',
      });
    }
  }

  for (const c of data.contacts) {
    if (
      c.name.toLowerCase().includes(q) ||
      c.roleTag.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.strengths.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `ct_${c.id}`,
        kind: 'CONTACT',
        title: c.name,
        subtitle: `${c.roleTag}${c.phone ? ` • ${c.phone}` : ''}`,
        badge: 'Contact',
        targetTab: 'CONTACTS',
      });
    }
  }

  return hits.slice(0, 40);
}
