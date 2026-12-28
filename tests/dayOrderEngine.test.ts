import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addDaysIso,
  computeAttendanceSummary,
  getLeaveDayImpact,
  getPeriodHourCount,
  resolveClassStatusNow,
  resolveDaySchedule,
} from '../src/domain/dayOrderEngine.ts';
import { detectExamGaps, parseExamTimetableText } from '../src/domain/examTimetableParser.ts';
import { createSeedData } from '../src/domain/seedData.ts';
import { detectZoneFromCoordinates, evaluateSmartLocation } from '../src/data/locationService.ts';
import type { FollowUpAppData } from '../src/types/planner.ts';

function cleanMondaySeed(): { mondayIso: string; data: FollowUpAppData } {
  const mondayIso = '2026-11-02';
  const base = createSeedData(mondayIso);
  return {
    mondayIso,
    data: {
      ...base,
      config: {
        ...base.config,
        cycleLength: 6,
        anchorDateIso: mondayIso,
        anchorDayOrder: 1,
        includeSaturday: true,
        collegeLeaveRule: 'ROTATE_ADVANCE',
        examPauseMode: 'NONE',
        examStartDateIso: '',
        examEndDateIso: '',
        attendanceTargetPercent: 75,
        manualAttendancePercent: 100,
      },
      attendanceRecords: {},
      exams: [],
      examGapSchedules: {},
    },
  };
}

test('regular 6-day cycle includes Saturdays as working days and skips Sundays', () => {
  const { mondayIso, data } = cleanMondaySeed();
  assert.equal(resolveDaySchedule(data, mondayIso, mondayIso).dayOrder, 1); // Mon
  assert.equal(resolveDaySchedule(data, addDaysIso(mondayIso, 1), mondayIso).dayOrder, 2); // Tue
  assert.equal(resolveDaySchedule(data, addDaysIso(mondayIso, 4), mondayIso).dayOrder, 5); // Fri
  assert.equal(resolveDaySchedule(data, addDaysIso(mondayIso, 5), mondayIso).dayOrder, 6); // Sat working!
  assert.equal(resolveDaySchedule(data, addDaysIso(mondayIso, 6), mondayIso).status, 'WEEKEND'); // Sun off
  assert.equal(resolveDaySchedule(data, addDaysIso(mondayIso, 7), mondayIso).dayOrder, 1); // Next Mon wraps to Day 1
});

test('college leave rotates day cycle and carry-forward preserves slot', () => {
  const { mondayIso, data } = cleanMondaySeed();
  const tuesday = addDaysIso(mondayIso, 1);
  const wednesday = addDaysIso(mondayIso, 2);

  const rotated: FollowUpAppData = {
    ...data,
    attendanceRecords: {
      [tuesday]: { dateIso: tuesday, leaveType: 'COLLEGE_LEAVE', periodStatuses: {} },
    },
  };
  const tueInfo = resolveDaySchedule(rotated, tuesday, mondayIso);
  assert.equal(tueInfo.status, 'COLLEGE_LEAVE');
  assert.equal(tueInfo.rotatedSlotOrder, 2);
  assert.equal(resolveDaySchedule(rotated, wednesday, mondayIso).dayOrder, 3);

  const carryForward: FollowUpAppData = {
    ...rotated,
    config: { ...rotated.config, collegeLeaveRule: 'CARRY_FORWARD' },
  };
  assert.equal(resolveDaySchedule(carryForward, wednesday, mondayIso).dayOrder, 2);
});

test('exam gap detection supports coaching class of next exam and regular class', () => {
  const { mondayIso, data } = cleanMondaySeed();
  const exam1Iso = addDaysIso(mondayIso, 1); // Tue: M&C
  const gapIso = addDaysIso(mondayIso, 2);   // Wed: gap
  const exam2Iso = addDaysIso(mondayIso, 3); // Thu: PFI

  const drafts = [
    { dateIso: exam1Iso, subjectId: 'mc', title: 'Matrices & Calculus' },
    { dateIso: exam2Iso, subjectId: 'pfi', title: 'Physics for Information Science 1' },
  ];
  const gaps = detectExamGaps(drafts, data.config, data.subjects);
  assert.equal(gaps.length, 1);
  assert.equal(gaps[0].dateIso, gapIso);
  assert.equal(gaps[0].mode, 'COACHING_CLASS');
  assert.equal(gaps[0].coachingSubjectId, 'pfi');

  const withCoaching: FollowUpAppData = {
    ...data,
    config: { ...data.config, examPauseMode: 'CIA', examStartDateIso: exam1Iso, examEndDateIso: exam2Iso },
    exams: [
      { id: 'e1', subjectId: 'mc', title: 'M&C', examType: 'CIA_1', dateIso: exam1Iso, startTime: '09:30', endTime: '11:00', hall: '', seat: '', pausesDayCycle: true },
      { id: 'e2', subjectId: 'pfi', title: 'PFI', examType: 'CIA_1', dateIso: exam2Iso, startTime: '09:30', endTime: '11:00', hall: '', seat: '', pausesDayCycle: true },
    ],
    examGapSchedules: {
      [gapIso]: gaps[0],
    },
  };
  const coachingSched = resolveDaySchedule(withCoaching, gapIso, mondayIso);
  assert.equal(coachingSched.status, 'EXAM_PAUSED');
  assert.equal(coachingSched.gapDayInfo?.coachingSubjectId, 'pfi');

  const withRegular: FollowUpAppData = {
    ...withCoaching,
    examGapSchedules: {
      [gapIso]: { ...gaps[0], mode: 'REGULAR_CLASS' },
    },
  };
  const regularSched = resolveDaySchedule(withRegular, gapIso, mondayIso);
  assert.equal(regularSched.status, 'ACTIVE');
  assert.equal(regularSched.dayOrder, 2);
});

test('class status resolves Paavai timetable countdown without hall/room clutter', () => {
  const { mondayIso, data } = cleanMondaySeed();
  const now = new Date(2026, 10, 2, 10, 20, 0);
  const status = resolveClassStatusNow(data, now, mondayIso);
  assert.equal(status.currentClass?.subject.id, 'pfi');
  assert.equal(status.currentClass?.period.periodNumber, 2);
  assert.equal(status.remainingSecondsInCurrent, 2100);
  assert.equal(status.nextClass?.subject.id, 'phycmlab');
  assert.equal(status.secondsUntilNext, 2700);
});

test('attendance summary defaults to 100% and uses manualAttendancePercent', () => {
  const { mondayIso, data } = cleanMondaySeed();
  assert.equal(computeAttendanceSummary(data, mondayIso).overallPercent, 100);
  const manual = { ...data, config: { ...data.config, manualAttendancePercent: 92.5 } };
  assert.equal(computeAttendanceSummary(manual, mondayIso).overallPercent, 92.5);
});

test('personal leave deducts subject periods and overall hours; upcoming only affects projected %', () => {
  const { mondayIso, data } = cleanMondaySeed();
  const tuesday = addDaysIso(mondayIso, 1); // Day 2 (future relative to mondayIso)
  const wednesday = addDaysIso(mondayIso, 2); // Day 3 (college leave)

  // Every Day Order 1..6 sums to 7 periods (double-slot 11:05-12:40 counts as 2)
  for (let offset = 0; offset < 6; offset += 1) {
    const iso = addDaysIso(mondayIso, offset);
    const impact = getLeaveDayImpact(data, iso, mondayIso);
    assert.equal(impact.totalHours, 7);
  }
  assert.equal(
    getPeriodHourCount({
      id: 'triple',
      dayOrder: 1,
      periodNumber: 1,
      subjectId: 'phycmlab',
      startTime: '09:15',
      endTime: '11:30',
      room: '',
      isLab: true,
    }),
    3
  );

  const withLeaves: FollowUpAppData = {
    ...data,
    config: { ...data.config, semesterTotalHours: 420 },
    attendanceRecords: {
      [mondayIso]: { dateIso: mondayIso, leaveType: 'UNANNOUNCED_LEAVE', periodStatuses: {} }, // Day 1: 7h
      [tuesday]: { dateIso: tuesday, leaveType: 'UPCOMING_LEAVE', periodStatuses: {} }, // Day 2: 7h
      [wednesday]: { dateIso: wednesday, leaveType: 'COLLEGE_LEAVE', periodStatuses: {} }, // 0h deducted
    },
  };

  const summary = computeAttendanceSummary(withLeaves, mondayIso);
  assert.equal(summary.usesAutoCalculation, true);
  assert.equal(summary.total, 420);
  assert.equal(summary.missedHours, 7);
  assert.equal(summary.attended, 413);
  assert.ok(Math.abs(summary.overallPercent - (413 / 420) * 100) < 0.01);
  assert.equal(summary.upcomingMissedHours, 7);
  assert.equal(summary.projectedAttended, 406);
  assert.ok(Math.abs(summary.projectedPercent - (406 / 420) * 100) < 0.01);

  const mc = summary.subjectStats.find((s) => s.subject.id === 'mc')!;
  assert.equal(mc.total, 60);
  assert.equal(mc.missedHours, 1);
  assert.equal(mc.attended, 59);
  assert.equal(mc.upcomingMissedHours, 1);
  assert.equal(mc.projectedAttended, 58);

  const phyLab = summary.subjectStats.find((s) => s.subject.id === 'phycmlab')!;
  assert.equal(phyLab.missedHours, 2); // Day 1 p3 (11:05-12:40) counts as 2 periods
  assert.equal(phyLab.upcomingMissedHours, 2); // Day 2 p6 + p7

  const pfi = summary.subjectStats.find((s) => s.subject.id === 'pfi')!;
  assert.equal(pfi.total, 45);
  assert.equal(pfi.attended, 44);
  assert.ok(Math.abs(pfi.percent - (44 / 45) * 100) < 0.01);
});

test('exam timetable parser matches Paavai subject codes and dates', () => {
  const { data } = cleanMondaySeed();
  const parsed = parseExamTimetableText(
    '10/12/2026 MA23101 Matrices and Calculus 09:30-11:00\n12-12-2026 PH23107 Physics FN',
    data.subjects
  );
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].subjectId, 'mc');
  assert.equal(parsed[0].dateIso, '2026-12-10');
  assert.equal(parsed[1].subjectId, 'pfi');
  assert.equal(parsed[1].dateIso, '2026-12-12');
});

test('smart location evaluation handles Home/Outside (18:30-08:00), Bus, College, and Leave pause', () => {
  const { data } = cleanMondaySeed();
  const zones = data.zonePoints.map((z) => {
    if (z.location === 'HOME') return { ...z, latitude: 11.40, longitude: 78.10, radiusMeters: 300, isConfigured: true };
    if (z.location === 'COLLEGE') return { ...z, latitude: 11.44, longitude: 78.16, radiusMeters: 400, isConfigured: true };
    return z;
  });

  // Evening at Home (20:00 inside Home coords) -> HOME
  assert.equal(
    detectZoneFromCoordinates(11.4005, 78.1005, 0, zones, new Date(2026, 10, 2, 20, 0)),
    'HOME'
  );
  // Evening outside Home (20:00 far from Home coords) -> OUTSIDE
  assert.equal(
    detectZoneFromCoordinates(11.42, 78.12, 0.5, zones, new Date(2026, 10, 2, 20, 0)),
    'OUTSIDE'
  );
  // Morning Bus (08:30 moving between Home and College) -> BUS
  assert.equal(
    detectZoneFromCoordinates(11.42, 78.13, 8.0, zones, new Date(2026, 10, 2, 8, 30)),
    'BUS'
  );
  // College hours (11:00 inside College coords) -> COLLEGE
  assert.equal(
    detectZoneFromCoordinates(11.4405, 78.1605, 0, zones, new Date(2026, 10, 2, 11, 0)),
    'COLLEGE'
  );
  // On leave -> paused
  const leaveEval = evaluateSmartLocation({
    latitude: 11.4405,
    longitude: 78.1605,
    speedMps: 0,
    zones,
    nowDate: new Date(2026, 10, 2, 11, 0),
    isOnLeave: true,
  });
  assert.equal(leaveEval.pausedForLeave, true);
  assert.equal(leaveEval.zone, null);
});

test('seed data starts clean without predefined testing or contact entries and has full Paavai syllabi', () => {
  const seed = createSeedData('2026-12-15');
  assert.equal(seed.calendarNotes.length, 0);
  assert.equal(seed.todos.length, 0);
  assert.equal(seed.contacts.length, 0);
  assert.equal(seed.sharedNotes.length, 0);
  assert.equal(seed.journalEntries.length, 0);
  assert.equal(seed.exams.length, 0);
  assert.equal(seed.config.includeSaturday, true);
  assert.equal(seed.config.manualAttendancePercent, 100);
  assert.ok(seed.syllabi.some((s) => s.subjectId === 'mc' && s.totalPeriods === 60 && s.units.length === 5));
  assert.ok(seed.syllabi.some((s) => s.subjectId === 'csei' && s.units[0].title === ''));
  assert.ok(seed.syllabi.some((s) => s.subjectId === 'cseilab' && s.units[0].topics.length === 8));
  assert.ok(seed.syllabi.some((s) => s.subjectId === 'progc' && s.totalPeriods === 45 && s.units.length === 5));
  assert.ok(seed.syllabi.some((s) => s.subjectId === 'pfi' && s.totalPeriods === 45 && s.units.length === 5));
  assert.ok(seed.syllabi.some((s) => s.subjectId === 'phylab'));
  assert.ok(seed.syllabi.some((s) => s.subjectId === 'egeblab'));
  assert.deepEqual(
    seed.dailyHabits.map((h) => h.title),
    ['Workouts', 'Medications', 'Nasal Spray']
  );
  assert.equal(seed.foodCatalog.length, 5);
  assert.ok(seed.foodCatalog.some((f) => f.isCommonlyEaten));
  assert.equal(seed.workoutExercises.length, 6);
  assert.ok(seed.workoutExercises.some((w) => w.name === 'Squats' && w.targetSpec === '12-15 reps'));
  assert.ok(seed.workoutExercises.some((w) => w.name === 'Plank'));
});
