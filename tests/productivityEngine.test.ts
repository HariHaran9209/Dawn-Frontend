import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeedData } from '../src/domain/seedData.ts';
import { resolveClassStatusNow } from '../src/domain/dayOrderEngine.ts';
import {
  addWaterIntake,
  autoLogCompletedScheduleBlocks,
  computeExamPrepPlans,
  computeMomentumSummary,
  computeTodayWaterSummary,
  computeWeeklyInsights,
  resolveNextBestAction,
  searchAcrossApp,
  switchWidgetActivityAndLog,
  undoLastWaterForDate,
} from '../src/domain/productivityEngine.ts';
import {
  computeVaultInsights,
  createInitialVaultData,
  decryptVaultPayload,
  encryptVaultPayload,
  hashPin,
} from '../src/data/privateVault.ts';

test('switchWidgetActivityAndLog closes previous session into timeLogs automatically', () => {
  const mondayIso = '2026-11-02';
  const startMs = new Date(2026, 10, 2, 19, 0, 0).getTime();
  const endMs = startMs + 45 * 60 * 1000;
  const seed = {
    ...createSeedData(mondayIso),
    currentWidgetActivity: 'STUDY' as const,
    widgetActivityStartedAtEpochMillis: startMs,
  };

  const res = switchWidgetActivityAndLog(seed, 'PROJECT', endMs);
  assert.equal(res.loggedMinutes, 45);
  assert.equal(res.loggedCategory, 'STUDY');
  assert.equal(res.data.currentWidgetActivity, 'PROJECT');
  assert.equal(res.data.widgetActivityStartedAtEpochMillis, endMs);
  assert.equal(res.data.activeTimer.category, 'PROJECT');
  assert.equal(res.data.activeTimer.isRunning, true);
  assert.equal(res.data.activeTimer.startedAtEpochMillis, endMs);
  assert.equal(res.data.timeLogs.length, 1);
  assert.equal(res.data.timeLogs[0].durationMinutes, 45);
});

test('autoLogCompletedScheduleBlocks logs passed classes/bus idempotently and respects leave', () => {
  const mondayIso = '2026-11-02';
  const base = createSeedData(mondayIso);
  base.config.anchorDateIso = mondayIso;
  base.config.anchorDayOrder = 1;

  // 11:00 on Monday -> Bus to College (08:00-09:00), P1 (09:15-10:05), P2 (10:05-10:55) have ended
  const at1100 = new Date(2026, 10, 2, 11, 0, 0);
  const once = autoLogCompletedScheduleBlocks(base, at1100);
  assert.equal(once.timeLogs.length, 3);
  assert.ok(once.timeLogs.some((l) => l.category === 'COMMUTE'));
  assert.equal(once.timeLogs.filter((l) => l.category === 'CLASS').length, 2);

  // Calling again does not duplicate
  const twice = autoLogCompletedScheduleBlocks(once, at1100);
  assert.equal(twice.timeLogs.length, 3);

  // On Personal Leave -> does not auto-log
  const onLeave = {
    ...base,
    attendanceRecords: {
      [mondayIso]: { dateIso: mondayIso, leaveType: 'UNANNOUNCED_LEAVE' as const, periodStatuses: {} },
    },
  };
  const leaveRes = autoLogCompletedScheduleBlocks(onLeave, at1100);
  assert.equal(leaveRes.timeLogs.length, 0);
});

test('exam readiness, next best action, momentum, weekly insights, and search work cohesively', () => {
  const mondayIso = '2026-11-02';
  const now = new Date(2026, 10, 2, 19, 30, 0);
  const base = createSeedData(mondayIso);
  base.config.anchorDateIso = mondayIso;
  base.exams = [
    {
      id: 'ex_mc',
      subjectId: 'mc',
      title: 'Unit 1 Matrices',
      examType: 'CIA_1',
      dateIso: '2026-11-05',
      startTime: '09:30',
      endTime: '11:00',
      hall: '',
      seat: '',
      pausesDayCycle: true,
    },
  ];
  base.todos = [
    {
      id: 'td_1',
      title: 'Submit C Lab Record',
      details: 'Print output pages',
      location: 'HOME',
      category: 'LAB_ASSIGNMENT',
      priority: 'HIGH',
      isCompleted: false,
      createdAtMillis: now.getTime(),
    },
  ];

  const plans = computeExamPrepPlans(base, now);
  assert.equal(plans.length, 1);
  assert.equal(plans[0].subjectId, 'mc');
  assert.equal(plans[0].daysLeft, 3);
  assert.ok(plans[0].pendingTopicsCount > 0);
  assert.ok(plans[0].pendingQuestionsCount > 0);

  const status = resolveClassStatusNow(base, now, mondayIso);
  const nextMove = resolveNextBestAction(base, status, now);
  assert.equal(nextMove.kind, 'LOCATION_TODO');
  assert.equal(nextMove.title, 'Submit C Lab Record');

  const momentum = computeMomentumSummary(base, mondayIso);
  assert.ok(momentum.score >= 0 && momentum.score <= 100);

  const weekly = computeWeeklyInsights(base, mondayIso);
  assert.ok(weekly.safeDailySpendRupees >= 0);

  const hits = searchAcrossApp(base, 'Cayley');
  assert.ok(hits.some((h) => h.kind === 'SYLLABUS' || h.kind === 'QBANK'));
});

test('privateVault encrypts/decrypts with PIN and rejects wrong PIN', () => {
  const now = new Date(2026, 10, 2, 23, 15, 0).getTime();
  const vault = createInitialVaultData(now - 3600_000);
  vault.urgesResistedCount = 4;
  vault.events = [
    {
      id: 'v1',
      kind: 'SLIP',
      timestampEpochMillis: now,
      dateIso: '2026-11-02',
      hourOfDay: 23,
      trigger: 'Phone in Bed',
      note: '',
    },
  ];

  const enc = encryptVaultPayload(vault, '2468');
  assert.ok(!enc.ciphertext.includes('Phone in Bed'));
  assert.notEqual(hashPin('2468', enc.salt), hashPin('9999', enc.salt));

  const wrong = decryptVaultPayload(enc, '9999');
  assert.equal(wrong, null);

  const right = decryptVaultPayload(enc, '2468');
  assert.ok(right);
  assert.equal(right.urgesResistedCount, 4);
  assert.equal(right.events[0].trigger, 'Phone in Bed');

  const insights = computeVaultInsights(right, now + 60_000);
  assert.equal(insights.topTrigger, 'Phone in Bed');
  assert.equal(insights.peakRiskHour, 23);
});

test('water tracker adds 500ml bottles cumulatively and supports undo', () => {
  const dateIso = '2026-11-02';
  let data = createSeedData(dateIso);
  assert.equal(data.waterBottleSizeMl, 500);
  assert.equal(data.dailyGoalWaterMl, 3000);

  data = addWaterIntake(data, 500, dateIso, undefined, 1000);
  data = addWaterIntake(data, 500, dateIso, undefined, 2000);
  data = addWaterIntake(data, 500, dateIso, undefined, 3000);

  const summary = computeTodayWaterSummary(data, dateIso);
  assert.equal(summary.totalMl, 1500);
  assert.equal(summary.bottlesCount, 3);
  assert.equal(summary.goalBottles, 6);
  assert.equal(summary.progressRatio, 0.5);

  data = undoLastWaterForDate(data, dateIso);
  const afterUndo = computeTodayWaterSummary(data, dateIso);
  assert.equal(afterUndo.totalMl, 1000);
  assert.equal(afterUndo.bottlesCount, 2);
});
