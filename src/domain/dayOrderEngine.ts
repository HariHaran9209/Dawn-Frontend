import { EXAM_TYPE_LABELS } from '../types/planner.ts';
import type {
  ClassPeriod,
  DayOrderConfig,
  ExamGapDay,
  ExamItem,
  FollowUpAppData,
  LeaveType,
  SubjectInfo,
} from '../types/planner.ts';

export type DayScheduleStatus = 'ACTIVE' | 'WEEKEND' | 'COLLEGE_LEAVE' | 'EXAM_PAUSED';

export interface DayScheduleInfo {
  dateIso: string;
  status: DayScheduleStatus;
  dayOrder: number | null;
  rotatedSlotOrder: number | null;
  examPauseReason: string | null;
  examOnDay: ExamItem | null;
  gapDayInfo: ExamGapDay | null;
  leaveType: LeaveType | null;
  periods: ClassPeriod[];
}

export interface ResolvedClassSlot {
  period: ClassPeriod;
  subject: SubjectInfo;
  dateIso: string;
  dayOrder: number;
}

export interface ClassStatusNow {
  todaySchedule: DayScheduleInfo;
  currentClass: ResolvedClassSlot | null;
  remainingSecondsInCurrent: number;
  currentProgressFraction: number;
  nextClass: ResolvedClassSlot | null;
  secondsUntilNext: number;
  statusHeadline: string;
  statusSubtext: string;
}

export interface SubjectAttendanceStat {
  subject: SubjectInfo;
  attended: number;
  total: number;
  missedHours: number;
  upcomingMissedHours: number;
  projectedAttended: number;
  projectedTotal: number;
  safeToSkip: number;
  classesNeeded: number;
  percent: number;
  projectedPercent: number;
}

export interface AttendanceSummary {
  attended: number;
  total: number;
  missedHours: number;
  upcomingMissedHours: number;
  projectedAttended: number;
  projectedTotal: number;
  targetPercent: number;
  overallPercent: number;
  projectedPercent: number;
  subjectStats: SubjectAttendanceStat[];
  unannouncedLeaveCount: number;
  collegeLeaveCount: number;
  upcomingLeaveCount: number;
  usesAutoCalculation: boolean;
  hasFixedSemesterTotal: boolean;
}

export interface LeaveDayImpact {
  schedule: DayScheduleInfo;
  totalHours: number;
  bySubject: { subjectId: string; shortName: string; name: string; hours: number }[];
}

export interface NextExamCountdown {
  exam: ExamItem;
  subject: SubjectInfo | null;
  remainingSeconds: number;
  isOngoing: boolean;
  isPhaseStartPlaceholder?: boolean;
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d, 0, 0, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const base = parseIsoDate(iso);
  if (!base) return iso;
  base.setDate(base.getDate() + deltaDays);
  return formatIsoDate(base);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

export function getDayOfWeekIndex(iso: string): number {
  return parseIsoDate(iso)?.getDay() ?? 0;
}

export function getShortWeekday(iso: string): string {
  const dt = parseIsoDate(iso);
  if (!dt) return '';
  return dt.toLocaleDateString('en-US', { weekday: 'short' });
}

export function getFullWeekday(iso: string): string {
  const dt = parseIsoDate(iso);
  if (!dt) return '';
  return dt.toLocaleDateString('en-US', { weekday: 'long' });
}

export function timeToSeconds(hhmm: string): number {
  const parts = hhmm.split(':').map(Number);
  const h = parts[0] || 0;
  const m = parts[1] || 0;
  const s = parts[2] || 0;
  return h * 3600 + m * 60 + s;
}

export function dateTimeToEpochMs(dateIso: string, hhmm: string): number {
  const dt = parseIsoDate(dateIso);
  if (!dt) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  dt.setHours(h || 0, m || 0, 0, 0);
  return dt.getTime();
}

export function isWeekendDay(dateIso: string, config: DayOrderConfig): boolean {
  const dow = getDayOfWeekIndex(dateIso);
  return dow === 0 || (!config.includeSaturday && dow === 6);
}

export function isDateOnLeave(data: FollowUpAppData, dateIso: string): boolean {
  if (isWeekendDay(dateIso, data.config)) return true;
  const record = data.attendanceRecords[dateIso];
  return (
    record?.leaveType === 'COLLEGE_LEAVE' ||
    record?.leaveType === 'UNANNOUNCED_LEAVE' ||
    record?.leaveType === 'UPCOMING_LEAVE'
  );
}

function examDetailForDate(
  dateIso: string,
  data: FollowUpAppData,
  referenceTodayIso: string,
  subjectMap: Map<string, SubjectInfo>
): { reason: string; examOnDay: ExamItem | null; gapDayInfo: ExamGapDay | null } | null {
  const examOnDay = data.exams.find((e) => e.pausesDayCycle && e.dateIso === dateIso) ?? null;
  if (examOnDay) {
    const subj = subjectMap.get(examOnDay.subjectId);
    const subjLabel =
      examOnDay.customSubjectName?.trim() || subj?.shortName || subj?.name || examOnDay.subjectId;
    const titlePart = examOnDay.title.trim() ? ` — ${examOnDay.title.trim()}` : '';
    return {
      reason: `${EXAM_TYPE_LABELS[examOnDay.examType]}: ${subjLabel}${titlePart}`,
      examOnDay,
      gapDayInfo: null,
    };
  }

  const gapEntry = data.examGapSchedules?.[dateIso] ?? null;
  if (gapEntry) {
    if (gapEntry.mode === 'REGULAR_CLASS') {
      // Regular class gap day participates in the normal Day-Order cycle
      return null;
    }
    if (gapEntry.mode === 'COACHING_CLASS') {
      const subj = subjectMap.get(gapEntry.coachingSubjectId);
      const subjLabel =
        gapEntry.coachingSubjectName?.trim() || subj?.name || subj?.shortName || 'Exam Subject';
      return {
        reason: `Coaching Class: ${subjLabel}`,
        examOnDay: null,
        gapDayInfo: gapEntry,
      };
    }
    return {
      reason: 'Exam Prep / Study Gap',
      examOnDay: null,
      gapDayInfo: gapEntry,
    };
  }

  const record = data.attendanceRecords[dateIso];
  if (record?.isExamPausedDay) {
    return {
      reason: record.examNote?.trim() || 'Exam Day (Cycle Paused)',
      examOnDay: null,
      gapDayInfo: null,
    };
  }

  if (data.config.examPauseMode !== 'NONE') {
    const startIso = parseIsoDate(data.config.examStartDateIso || '')
      ? data.config.examStartDateIso
      : referenceTodayIso;
    const endIso = parseIsoDate(data.config.examEndDateIso || '')
      ? data.config.examEndDateIso
      : null;

    if (dateIso >= startIso && (!endIso || dateIso <= endIso)) {
      const hasTimetable = data.exams.some((e) => e.pausesDayCycle);
      const baseLabel =
        data.config.examPauseMode === 'CIA'
          ? 'CIA Exams Ongoing'
          : 'Semester Exams Ongoing';
      return {
        reason: `${baseLabel}${hasTimetable ? ' (Gap / Prep Day)' : ' (Timetable TBA)'}`,
        examOnDay: null,
        gapDayInfo: null,
      };
    }
  }
  return null;
}

function consumesCycle(
  dateIso: string,
  data: FollowUpAppData,
  referenceTodayIso: string,
  subjectMap: Map<string, SubjectInfo>
): boolean {
  const { config } = data;
  if (isWeekendDay(dateIso, config)) return false;
  if (examDetailForDate(dateIso, data, referenceTodayIso, subjectMap) !== null) return false;
  const record = data.attendanceRecords[dateIso];
  if (record?.leaveType === 'COLLEGE_LEAVE') {
    return config.collegeLeaveRule === 'ROTATE_ADVANCE';
  }
  return true;
}

export function resolveDaySchedule(
  data: FollowUpAppData,
  dateIso: string,
  referenceTodayIso: string = formatIsoDate(new Date())
): DayScheduleInfo {
  const { config } = data;
  const cycleLen = Math.max(1, Math.min(6, config.cycleLength || 6));
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));
  const anchorIso = parseIsoDate(config.anchorDateIso)
    ? config.anchorDateIso
    : referenceTodayIso;
  let pointer = (((config.anchorDayOrder - 1) % cycleLen) + cycleLen) % cycleLen;

  const daysDiff = diffDaysIso(anchorIso, dateIso);
  if (daysDiff > 0) {
    let cursor = anchorIso;
    for (let i = 0; i < daysDiff; i += 1) {
      if (consumesCycle(cursor, data, referenceTodayIso, subjectMap)) {
        pointer = (pointer + 1) % cycleLen;
      }
      cursor = addDaysIso(cursor, 1);
    }
  } else if (daysDiff < 0) {
    let cursor = anchorIso;
    for (let i = 0; i < Math.abs(daysDiff); i += 1) {
      cursor = addDaysIso(cursor, -1);
      if (consumesCycle(cursor, data, referenceTodayIso, subjectMap)) {
        pointer = (pointer - 1 + cycleLen) % cycleLen;
      }
    }
  }

  const record = data.attendanceRecords[dateIso];
  const examDetail = examDetailForDate(dateIso, data, referenceTodayIso, subjectMap);

  if (isWeekendDay(dateIso, config)) {
    return {
      dateIso,
      status: 'WEEKEND',
      dayOrder: null,
      rotatedSlotOrder: null,
      examPauseReason: null,
      examOnDay: examDetail?.examOnDay ?? null,
      gapDayInfo: null,
      leaveType: record?.leaveType ?? null,
      periods: [],
    };
  }

  if (examDetail !== null) {
    return {
      dateIso,
      status: 'EXAM_PAUSED',
      dayOrder: null,
      rotatedSlotOrder: null,
      examPauseReason: examDetail.reason,
      examOnDay: examDetail.examOnDay,
      gapDayInfo: examDetail.gapDayInfo,
      leaveType: record?.leaveType ?? null,
      periods: [],
    };
  }

  if (record?.leaveType === 'COLLEGE_LEAVE') {
    return {
      dateIso,
      status: 'COLLEGE_LEAVE',
      dayOrder: null,
      rotatedSlotOrder: pointer + 1,
      examPauseReason: null,
      examOnDay: null,
      gapDayInfo: null,
      leaveType: 'COLLEGE_LEAVE',
      periods: [],
    };
  }

  const resolvedOrder = pointer + 1;
  const dayPeriods = data.periods
    .filter((p) => p.dayOrder === resolvedOrder)
    .slice()
    .sort((a, b) => timeToSeconds(a.startTime) - timeToSeconds(b.startTime));

  return {
    dateIso,
    status: 'ACTIVE',
    dayOrder: resolvedOrder,
    rotatedSlotOrder: null,
    examPauseReason: null,
    examOnDay: null,
    gapDayInfo: null,
    leaveType: record?.leaveType ?? null,
    periods: dayPeriods,
  };
}

export function resolveUpcomingRotation(
  data: FollowUpAppData,
  startDateIso: string = formatIsoDate(new Date()),
  daysCount: number = 10,
  referenceTodayIso: string = startDateIso
): DayScheduleInfo[] {
  return Array.from({ length: daysCount }, (_, i) =>
    resolveDaySchedule(data, addDaysIso(startDateIso, i), referenceTodayIso)
  );
}

export function resolveClassStatusNow(
  data: FollowUpAppData,
  nowDate: Date,
  referenceTodayIso: string = formatIsoDate(nowDate)
): ClassStatusNow {
  const todayIso = formatIsoDate(nowDate);
  const nowSecsOfDay =
    nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();
  const nowEpochMs = nowDate.getTime();
  const todaySchedule = resolveDaySchedule(data, todayIso, referenceTodayIso);
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));

  let currentClass: ResolvedClassSlot | null = null;
  let remainingSecondsInCurrent = 0;
  let currentProgressFraction = 0;
  let nextClass: ResolvedClassSlot | null = null;
  let secondsUntilNext = 0;

  if (todaySchedule.status === 'ACTIVE' && todaySchedule.dayOrder !== null) {
    const activePeriods = todaySchedule.periods;
    const currentPeriod = activePeriods.find((p) => {
      const start = timeToSeconds(p.startTime);
      const end = timeToSeconds(p.endTime);
      return nowSecsOfDay >= start && nowSecsOfDay < end;
    });

    if (currentPeriod) {
      const subj = subjectMap.get(currentPeriod.subjectId);
      if (subj) {
        currentClass = {
          period: currentPeriod,
          subject: subj,
          dateIso: todayIso,
          dayOrder: todaySchedule.dayOrder,
        };
        const startSecs = timeToSeconds(currentPeriod.startTime);
        const endSecs = timeToSeconds(currentPeriod.endTime);
        const totalSecs = Math.max(1, endSecs - startSecs);
        remainingSecondsInCurrent = Math.max(0, endSecs - nowSecsOfDay);
        currentProgressFraction = Math.min(
          1,
          Math.max(0, (totalSecs - remainingSecondsInCurrent) / totalSecs)
        );
      }
    }

    const laterToday = activePeriods.find(
      (p) => timeToSeconds(p.startTime) > nowSecsOfDay
    );
    if (laterToday) {
      const subj = subjectMap.get(laterToday.subjectId);
      if (subj) {
        nextClass = {
          period: laterToday,
          subject: subj,
          dateIso: todayIso,
          dayOrder: todaySchedule.dayOrder,
        };
        secondsUntilNext = Math.max(0, timeToSeconds(laterToday.startTime) - nowSecsOfDay);
      }
    }
  }

  if (!nextClass) {
    for (let offset = 1; offset <= 21; offset += 1) {
      const futureIso = addDaysIso(todayIso, offset);
      const futureSchedule = resolveDaySchedule(data, futureIso, referenceTodayIso);
      if (
        futureSchedule.status === 'ACTIVE' &&
        futureSchedule.dayOrder !== null &&
        futureSchedule.periods.length > 0
      ) {
        const first = futureSchedule.periods[0];
        const subj = subjectMap.get(first.subjectId);
        if (subj) {
          nextClass = {
            period: first,
            subject: subj,
            dateIso: futureIso,
            dayOrder: futureSchedule.dayOrder,
          };
          secondsUntilNext = Math.max(
            0,
            Math.floor((dateTimeToEpochMs(futureIso, first.startTime) - nowEpochMs) / 1000)
          );
          break;
        }
      }
    }
  }

  let statusHeadline = '';
  let statusSubtext = '';
  if (currentClass) {
    statusHeadline = `Day ${todaySchedule.dayOrder} • In Class`;
    statusSubtext = currentClass.subject.shortName;
  } else if (todaySchedule.status === 'EXAM_PAUSED') {
    const ex = todaySchedule.examOnDay;
    const gap = todaySchedule.gapDayInfo;
    if (ex) {
      const subjLabel =
        ex.customSubjectName?.trim() || subjectMap.get(ex.subjectId)?.name || ex.subjectId;
      statusHeadline = `Exam Day • ${EXAM_TYPE_LABELS[ex.examType]}`;
      statusSubtext = `${subjLabel} (${ex.startTime}–${ex.endTime})`;
    } else if (gap?.mode === 'COACHING_CLASS') {
      const subjLabel =
        gap.coachingSubjectName?.trim() ||
        subjectMap.get(gap.coachingSubjectId)?.name ||
        'Exam Subject';
      statusHeadline = 'Coaching Class Day';
      statusSubtext = subjLabel;
    } else {
      statusHeadline = 'Day Cycle Paused';
      statusSubtext = todaySchedule.examPauseReason ?? 'Exams ongoing';
    }
  } else if (todaySchedule.status === 'COLLEGE_LEAVE') {
    const rot = todaySchedule.rotatedSlotOrder
      ? ` • D${todaySchedule.rotatedSlotOrder} rotated`
      : '';
    statusHeadline = `College Leave${rot}`;
    statusSubtext = 'No classes today';
  } else if (todaySchedule.status === 'WEEKEND') {
    statusHeadline = 'Sunday Off';
    statusSubtext = 'Cycle resumes next working day';
  } else if (todaySchedule.leaveType === 'UNANNOUNCED_LEAVE') {
    statusHeadline = `Day ${todaySchedule.dayOrder} • On Leave`;
    statusSubtext = 'Marked Personal Leave today';
  } else if (nextClass && nextClass.dateIso === todayIso) {
    statusHeadline = `Day ${todaySchedule.dayOrder} • Break / Before Class`;
    statusSubtext = `Next: ${nextClass.subject.shortName} at ${nextClass.period.startTime}`;
  } else {
    const dayTag = todaySchedule.dayOrder ? `Day ${todaySchedule.dayOrder} • ` : '';
    statusHeadline = `${dayTag}Outside Class Hours`;
    statusSubtext = 'Tap below to set what you are doing right now';
  }

  return {
    todaySchedule,
    currentClass,
    remainingSecondsInCurrent,
    currentProgressFraction,
    nextClass,
    secondsUntilNext,
    statusHeadline,
    statusSubtext,
  };
}

export function getPeriodHourCount(period: ClassPeriod): number {
  const durationMinutes = Math.max(0, timeToSeconds(period.endTime) - timeToSeconds(period.startTime)) / 60;
  if (durationMinutes <= 0) return 1;
  return Math.max(1, Math.round(durationMinutes / 50));
}

export function resolveSubjectTotalPeriods(data: FollowUpAppData, subject: SubjectInfo): number {
  if ((subject.baselineTotal ?? 0) > 0) {
    return Math.round(subject.baselineTotal);
  }
  const directSyllabus = data.syllabi.find((s) => s.subjectId === subject.id);
  let total = Math.max(0, directSyllabus?.totalPeriods ?? 0);
  if (subject.id === 'csei') {
    const commLab = data.syllabi.find((s) => s.subjectId === 'cseilab');
    total += Math.max(0, commLab?.totalPeriods ?? 0);
  }
  return total;
}

export function getLeaveDayImpact(
  data: FollowUpAppData,
  dateIso: string,
  referenceTodayIso: string = formatIsoDate(new Date())
): LeaveDayImpact {
  const schedule = resolveDaySchedule(data, dateIso, referenceTodayIso);
  if (schedule.status !== 'ACTIVE' || schedule.periods.length === 0) {
    return { schedule, totalHours: 0, bySubject: [] };
  }
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));
  const totals = new Map<string, number>();
  let totalHours = 0;

  for (const period of schedule.periods) {
    const hours = getPeriodHourCount(period);
    totalHours += hours;
    totals.set(period.subjectId, (totals.get(period.subjectId) ?? 0) + hours);
  }

  const bySubject = Array.from(totals.entries()).map(([subjectId, hours]) => {
    const subj = subjectMap.get(subjectId);
    return {
      subjectId,
      shortName: subj?.shortName ?? subjectId.toUpperCase(),
      name: subj?.name ?? subjectId,
      hours,
    };
  });

  return { schedule, totalHours, bySubject };
}

export function computeAttendanceSummary(
  data: FollowUpAppData,
  referenceTodayIso: string = formatIsoDate(new Date())
): AttendanceSummary {
  let unannouncedLeaveCount = 0;
  let collegeLeaveCount = 0;
  let upcomingLeaveCount = 0;

  const missedBySubject = new Map<string, number>();
  const upcomingMissedBySubject = new Map<string, number>();
  let totalMissedHours = 0;
  let totalUpcomingMissedHours = 0;

  for (const record of Object.values(data.attendanceRecords)) {
    if (!parseIsoDate(record.dateIso)) continue;
    if (record.leaveType === 'COLLEGE_LEAVE') {
      collegeLeaveCount += 1;
    } else if (record.leaveType === 'UNANNOUNCED_LEAVE' && record.dateIso <= referenceTodayIso) {
      unannouncedLeaveCount += 1;
      const impact = getLeaveDayImpact(data, record.dateIso, referenceTodayIso);
      totalMissedHours += impact.totalHours;
      for (const entry of impact.bySubject) {
        missedBySubject.set(entry.subjectId, (missedBySubject.get(entry.subjectId) ?? 0) + entry.hours);
      }
    } else if (record.leaveType === 'UPCOMING_LEAVE' && record.dateIso > referenceTodayIso) {
      upcomingLeaveCount += 1;
      const impact = getLeaveDayImpact(data, record.dateIso, referenceTodayIso);
      totalUpcomingMissedHours += impact.totalHours;
      for (const entry of impact.bySubject) {
        upcomingMissedBySubject.set(
          entry.subjectId,
          (upcomingMissedBySubject.get(entry.subjectId) ?? 0) + entry.hours
        );
      }
    }
  }

  const manualPct = Math.max(0, Math.min(100, data.config.manualAttendancePercent ?? 100));
  const target = Math.max(50, Math.min(95, data.config.attendanceTargetPercent || 75));
  const configuredSemesterTotal = Math.max(0, Math.round(data.config.semesterTotalHours ?? 0));
  const hasAnyLeaveHours = totalMissedHours > 0 || totalUpcomingMissedHours > 0;
  const hasFixedSemesterTotal = configuredSemesterTotal > 0;

  let sumSubjectTotals = 0;
  const subjectStats: SubjectAttendanceStat[] = data.subjects.map((subject) => {
    const missedHours = missedBySubject.get(subject.id) ?? 0;
    const upcomingMissedHours = upcomingMissedBySubject.get(subject.id) ?? 0;
    const total = resolveSubjectTotalPeriods(data, subject);
    sumSubjectTotals += total;

    if (total > 0) {
      const attended = Math.max(0, total - missedHours);
      const projectedAttended = Math.max(0, total - missedHours - upcomingMissedHours);
      const minRequired = Math.ceil((target / 100) * total);
      const safeToSkip = Math.max(0, attended - minRequired);
      const classesNeeded = Math.max(0, minRequired - attended);
      const percent = (attended / total) * 100;
      const projectedPercent = (projectedAttended / total) * 100;
      return {
        subject,
        attended,
        total,
        missedHours,
        upcomingMissedHours,
        projectedAttended,
        projectedTotal: total,
        safeToSkip,
        classesNeeded,
        percent,
        projectedPercent,
      };
    }

    return {
      subject,
      attended: 0,
      total: 0,
      missedHours,
      upcomingMissedHours,
      projectedAttended: 0,
      projectedTotal: 0,
      safeToSkip: 0,
      classesNeeded: 0,
      percent: manualPct,
      projectedPercent: manualPct,
    };
  });

  const overallTotal = hasFixedSemesterTotal ? configuredSemesterTotal : sumSubjectTotals;
  const usesAutoCalculation = (hasFixedSemesterTotal || hasAnyLeaveHours) && overallTotal > 0;

  const overallAttended = usesAutoCalculation ? Math.max(0, overallTotal - totalMissedHours) : 0;
  const overallProjectedAttended = usesAutoCalculation
    ? Math.max(0, overallTotal - totalMissedHours - totalUpcomingMissedHours)
    : 0;
  const overallPercent = usesAutoCalculation ? (overallAttended / overallTotal) * 100 : manualPct;
  const projectedPercent = usesAutoCalculation
    ? (overallProjectedAttended / overallTotal) * 100
    : manualPct;

  return {
    attended: overallAttended,
    total: usesAutoCalculation ? overallTotal : 0,
    missedHours: totalMissedHours,
    upcomingMissedHours: totalUpcomingMissedHours,
    projectedAttended: overallProjectedAttended,
    projectedTotal: usesAutoCalculation ? overallTotal : 0,
    targetPercent: target,
    overallPercent,
    projectedPercent,
    subjectStats,
    unannouncedLeaveCount,
    collegeLeaveCount,
    upcomingLeaveCount,
    usesAutoCalculation,
    hasFixedSemesterTotal,
  };
}

export function resolveNextExam(
  data: FollowUpAppData,
  nowDate: Date
): NextExamCountdown | null {
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));
  const nowMs = nowDate.getTime();
  let best: { countdown: NextExamCountdown; startMs: number } | null = null;

  for (const exam of data.exams) {
    if (!parseIsoDate(exam.dateIso)) continue;
    const startMs = dateTimeToEpochMs(exam.dateIso, exam.startTime);
    const endMs = dateTimeToEpochMs(exam.dateIso, exam.endTime);
    if (nowMs < endMs) {
      const isOngoing = nowMs >= startMs && nowMs < endMs;
      const targetMs = isOngoing ? endMs : startMs;
      const remainingSeconds = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
      const countdown: NextExamCountdown = {
        exam,
        subject: subjectMap.get(exam.subjectId) ?? null,
        remainingSeconds,
        isOngoing,
      };
      if (!best || startMs < best.startMs) {
        best = { countdown, startMs };
      }
    }
  }

  if (data.config.examPauseMode !== 'NONE' && data.config.examStartDateIso) {
    const startIso = data.config.examStartDateIso;
    if (parseIsoDate(startIso)) {
      const windowStartMs = dateTimeToEpochMs(startIso, '09:15');
      if (nowMs < windowStartMs && (!best || windowStartMs < best.startMs)) {
        return {
          exam: {
            id: 'exam_window_start',
            subjectId: '',
            customSubjectName:
              data.config.examPauseMode === 'CIA'
                ? 'CIA Exams Start Date'
                : 'Semester Exams Start Date',
            title: 'Detailed subject timetable TBA',
            examType: data.config.examPauseMode === 'CIA' ? 'CIA_1' : 'SEMESTER',
            dateIso: startIso,
            startTime: '09:15',
            endTime: '12:15',
            hall: '',
            seat: '',
            pausesDayCycle: true,
          },
          subject: null,
          remainingSeconds: Math.max(0, Math.floor((windowStartMs - nowMs) / 1000)),
          isOngoing: false,
          isPhaseStartPlaceholder: true,
        };
      }
    }
  }

  return best?.countdown ?? null;
}

export function formatDurationHms(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(clamped / 86400);
  const hours = Math.floor((clamped % 86400) / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function formatMinutesReadable(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}
