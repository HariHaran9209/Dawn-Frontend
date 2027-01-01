import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Clock,
  LayoutDashboard,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  computeAttendanceSummary,
  formatDurationHms,
  formatIsoDate,
  isDateOnLeave,
  resolveClassStatusNow,
  resolveNextExam,
  resolveUpcomingRotation,
} from './domain/dayOrderEngine';
import { computeExpenseSummary, ensureMonthlyDadAllowance, formatRupees } from './domain/expenseEngine';
import {
  addWaterIntake,
  autoLogCompletedScheduleBlocks,
  computeExamPrepPlans,
  computeMomentumSummary,
  computeTodayWaterSummary,
  switchWidgetActivityAndLog,
  undoLastWaterForDate,
} from './domain/productivityEngine';
import {
  evaluateSmartLocation,
  getCurrentBrowserPosition,
  triggerBrowserLocationNotification,
} from './data/locationService';
import {
  applyCloudStateSnapshot,
  fetchLatestWatchGpsFromBackend,
  loadAppData,
  loadSyncMeta,
  mergeSyncMetaFromCloud,
  recordLocalChangesForSync,
  resetAppData,
  saveAppData,
  saveSyncMeta,
  syncAppStateWithBackend,
  testBackendConnection,
} from './data/storage';
import {
  CalendarEventCategory,
  CollegeLeaveCycleRule,
  ExamGapDay,
  ExamItem,
  ExamPauseMode,
  ExamType,
  ExpenseCategory,
  ExpenseConfig,
  FollowUpAppData,
  FoodHealthTag,
  FoodItem,
  JournalMood,
  MealSlot,
  QuestionBankItem,
  TaskLocation,
  TaskPriority,
  TimeCategory,
  TodoCategory,
  WIDGET_ACTIVITIES,
} from './types/planner';
import { TodayTab } from './components/TodayTab';
import { TimetableSubTab, TimetableTab } from './components/TimetableTab';
import { AttendanceSubTab, AttendanceTab } from './components/AttendanceTab';
import { HubSubTab, HubTab, SyllabusTrackerMode } from './components/HubTab';
import { ContactsTab } from './components/ClassmatesTab';
import { CoachModal } from './components/CoachModal';
import { SettingsModal } from './components/SettingsModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { PrivateVaultModal } from './components/PrivateVaultModal';

type AppTab = 'TODAY' | 'TIMETABLE' | 'ATTENDANCE' | 'HUB' | 'CONTACTS';

export const App: React.FC = () => {
  const [data, setData] = useState<FollowUpAppData>(() => loadAppData());
  const [tab, setTab] = useState<AppTab>('TODAY');
  const [timetableSubTab, setTimetableSubTab] = useState<TimetableSubTab>('TODAY');
  const [attendanceSubTab, setAttendanceSubTab] = useState<AttendanceSubTab>('TRACKER');
  const [hubSubTab, setHubSubTab] = useState<HubSubTab>('TODOS');
  const [nowTick, setNowTick] = useState<Date>(() => new Date());
  const [toast, setToast] = useState<string | null>(null);
  const [coachOpen, setCoachOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [coachPrefill, setCoachPrefill] = useState<string | null>(null);
  const secretTapCountRef = useRef(0);
  const secretTapTimerRef = useRef<number | null>(null);

  const handleSecretBrandTap = () => {
    secretTapCountRef.current += 1;
    if (secretTapTimerRef.current !== null) {
      window.clearTimeout(secretTapTimerRef.current);
    }
    if (secretTapCountRef.current >= 5) {
      secretTapCountRef.current = 0;
      setVaultOpen(true);
      return;
    }
    secretTapTimerRef.current = window.setTimeout(() => {
      secretTapCountRef.current = 0;
    }, 2500);
  };
  const [lastGpsCoords, setLastGpsCoords] = useState<{
    latitude: number;
    longitude: number;
    speed: number | null;
    source?: string;
  } | null>(null);

  const dataRef = useRef<FollowUpAppData>(data);
  const localRevisionRef = useRef(0);
  const syncInFlightRef = useRef(false);
  const debounceSyncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const performFullCloudSync = useCallback(async (showToastOnResult: boolean) => {
    if (syncInFlightRef.current) return;
    const snapshot = dataRef.current;
    syncInFlightRef.current = true;
    const startRevision = localRevisionRef.current;
    const startTimeMs = Date.now();
    try {
      const res = await syncAppStateWithBackend(snapshot.backendUrl, snapshot.appSecret, snapshot);
      if (res.ok && res.payload) {
        mergeSyncMetaFromCloud(res.sectionUpdatedAt, res.flushedDeletedIds);
        let dirtySections: Set<string> | undefined;
        if (localRevisionRef.current !== startRevision) {
          const latestMeta = loadSyncMeta();
          dirtySections = new Set(
            Object.entries(latestMeta.sectionUpdatedAt)
              .filter(([, ts]) => ts >= startTimeMs)
              .map(([k]) => k)
          );
        }
        const now = new Date();
        const stamp = `Synced all at ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        setData((prev) => {
          const next = applyCloudStateSnapshot(prev, res.payload, dirtySections);
          const finalData: FollowUpAppData = { ...next, lastSyncedLabel: stamp };
          dataRef.current = finalData;
          saveAppData(finalData);
          return finalData;
        });
        if (showToastOnResult) {
          setToast(res.message);
        }
      } else if (showToastOnResult) {
        setData((prev) => {
          const next = { ...prev, lastSyncedLabel: res.message };
          dataRef.current = next;
          saveAppData(next);
          return next;
        });
        setToast(res.message);
      }
    } finally {
      syncInFlightRef.current = false;
    }
  }, []);

  const scheduleDebouncedCloudSync = useCallback(() => {
    if (debounceSyncTimerRef.current !== null) {
      window.clearTimeout(debounceSyncTimerRef.current);
    }
    debounceSyncTimerRef.current = window.setTimeout(() => {
      debounceSyncTimerRef.current = null;
      void performFullCloudSync(false);
    }, 1200);
  }, [performFullCloudSync]);

  useEffect(() => {
    void performFullCloudSync(false);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void performFullCloudSync(false);
      }
    }, 20000);
    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void performFullCloudSync(false);
      }
    };
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      if (debounceSyncTimerRef.current !== null) {
        window.clearTimeout(debounceSyncTimerRef.current);
      }
    };
  }, [performFullCloudSync]);

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const syncAutoSchedule = () => {
      setData((prev) => {
        const next = autoLogCompletedScheduleBlocks(prev, new Date());
        if (next === prev) return prev;
        recordLocalChangesForSync(prev, next);
        localRevisionRef.current += 1;
        dataRef.current = next;
        saveAppData(next);
        scheduleDebouncedCloudSync();
        return next;
      });
    };
    syncAutoSchedule();
    const id = window.setInterval(syncAutoSchedule, 60_000);
    return () => window.clearInterval(id);
  }, [scheduleDebouncedCloudSync]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const updateData = (updater: (prev: FollowUpAppData) => FollowUpAppData) => {
    let changed = false;
    setData((prev) => {
      const next = updater(prev);
      if (next !== prev) {
        changed = true;
        recordLocalChangesForSync(prev, next);
        localRevisionRef.current += 1;
      }
      dataRef.current = next;
      saveAppData(next);
      return next;
    });
    if (changed) {
      scheduleDebouncedCloudSync();
    }
  };

  const toggleDailyHabit = (id: string) => {
    const todayIso = formatIsoDate(new Date());
    updateData((d) => ({
      ...d,
      dailyHabits: d.dailyHabits.map((h) =>
        h.id === id
          ? { ...h, completedDateIso: h.completedDateIso === todayIso ? '' : todayIso }
          : h
      ),
    }));
  };

  const realTodayIso = formatIsoDate(nowTick);
  const isOnLeaveToday = useMemo(
    () => isDateOnLeave(data, realTodayIso),
    [data, realTodayIso]
  );

  useEffect(() => {
    if (!data.gpsAutoTrackingEnabled || isOnLeaveToday || !('geolocation' in navigator)) {
      return undefined;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLastGpsCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          speed: pos.coords.speed,
          source: 'BROWSER',
        });
        const evalResult = evaluateSmartLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          speedMps: pos.coords.speed,
          zones: data.zonePoints,
          nowDate: new Date(),
          timeWindows: data.locationTimeWindows,
          isOnLeave: false,
        });
        if (evalResult.zone && evalResult.zone !== data.activeLocation) {
          handleSelectLocation(evalResult.zone);
        }
      },
      () => {
        // Ignore geolocation errors indoors or without permission
      },
      { enableHighAccuracy: true, maximumAge: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    data.gpsAutoTrackingEnabled,
    data.activeLocation,
    data.zonePoints,
    data.locationTimeWindows,
    isOnLeaveToday,
  ]);

  const classStatus = useMemo(
    () => resolveClassStatusNow(data, nowTick, realTodayIso),
    [data, nowTick, realTodayIso]
  );
  const upcomingRotation = useMemo(
    () => resolveUpcomingRotation(data, realTodayIso, 10, realTodayIso),
    [data, realTodayIso]
  );
  const attendanceSummary = useMemo(
    () => computeAttendanceSummary(data, realTodayIso),
    [data, realTodayIso]
  );
  const nextExam = useMemo(() => resolveNextExam(data, nowTick), [data, nowTick]);

  const activeTimerElapsedSeconds =
    data.activeTimer.isRunning && data.activeTimer.startedAtEpochMillis
      ? data.activeTimer.accumulatedSeconds +
        Math.max(
          0,
          Math.floor((nowTick.getTime() - data.activeTimer.startedAtEpochMillis) / 1000)
        )
      : data.activeTimer.accumulatedSeconds;

  const notifyForLocation = async (location: TaskLocation, currentData: FollowUpAppData) => {
    const exact = currentData.todos.filter(
      (t) => !t.isCompleted && t.location === location
    );
    if (exact.length > 0) {
      const sent = await triggerBrowserLocationNotification(location, exact);
      setToast(
        `${location}: ${exact.length} pending reminder(s)${sent ? ' (browser notification sent)' : ''}.`
      );
    } else {
      setToast(`Location set to ${location}. No pending tasks tagged here.`);
    }
  };

  const handleSelectLocation = (location: TaskLocation) => {
    const nextData: FollowUpAppData = { ...dataRef.current, activeLocation: location };
    updateData((d) => ({ ...d, activeLocation: location }));
    void notifyForLocation(location, nextData);
  };

  const handleSelectWidgetActivity = (activity: TimeCategory) => {
    const meta = WIDGET_ACTIVITIES.find((a) => a.value === activity);
    let loggedSummary = '';
    updateData((d) => {
      const res = switchWidgetActivityAndLog(d, activity, Date.now());
      if (res.loggedMinutes > 0 && res.loggedCategory) {
        loggedSummary = ` (auto-logged ${res.loggedMinutes}m ${res.loggedCategory})`;
      }
      return res.data;
    });
    setToast(`Activity set to ${meta?.label ?? activity}${loggedSummary}.`);
  };

  const handleStartFiveMinSpark = (
    title: string,
    category: TimeCategory,
    subjectId: string | null
  ) => {
    updateData((d) => ({
      ...d,
      currentWidgetActivity: category,
      widgetActivityStartedAtEpochMillis: null,
      activeTimer: {
        category,
        label: `5m Spark: ${title}`,
        subjectId,
        isRunning: true,
        accumulatedSeconds: 0,
        startedAtEpochMillis: Date.now(),
        targetSeconds: 300,
      },
    }));
    setTab('HUB');
    setHubSubTab('TIME');
    setToast(`5m Spark started: ${title}`);
  };

  const handleToggleGps = (enabled: boolean) => {
    if (enabled && isOnLeaveToday) {
      setToast('You are on leave today — location tracking stays paused.');
      return;
    }
    if (enabled && !('geolocation' in navigator)) {
      setToast('Browser geolocation is unavailable in this environment.');
      return;
    }
    updateData((d) => ({ ...d, gpsAutoTrackingEnabled: enabled }));
    setToast(enabled ? 'GPS zone detection enabled.' : 'GPS zone detection paused.');
  };

  const handleSaveZoneFromCurrentGps = (location: TaskLocation, radiusMeters: number) => {
    void (async () => {
      try {
        const pos = await getCurrentBrowserPosition();
        setLastGpsCoords({
          latitude: pos.latitude,
          longitude: pos.longitude,
          speed: pos.speed,
          source: 'BROWSER',
        });
        updateData((d) => ({
          ...d,
          zonePoints: d.zonePoints.map((z) =>
            z.location === location
              ? {
                  ...z,
                  latitude: pos.latitude,
                  longitude: pos.longitude,
                  radiusMeters,
                  isConfigured: true,
                }
              : z
          ),
          activeLocation: location,
        }));
        setToast(
          `Saved ${location} coordinates (${pos.latitude.toFixed(4)}, ${pos.longitude.toFixed(4)}).`
        );
      } catch (err) {
        setToast(err instanceof Error ? err.message : 'Could not read GPS location.');
      }
    })();
  };

  const handleSaveZoneManual = (
    location: TaskLocation,
    latitude: number,
    longitude: number,
    radiusMeters: number
  ) => {
    updateData((d) => ({
      ...d,
      zonePoints: d.zonePoints.map((z) =>
        z.location === location
          ? { ...z, latitude, longitude, radiusMeters, isConfigured: true }
          : z
      ),
    }));
    setToast(`Saved ${location} coordinates manually.`);
  };

  const handleClearZone = (location: TaskLocation) => {
    updateData((d) => ({
      ...d,
      zonePoints: d.zonePoints.map((z) =>
        z.location === location ? { ...z, latitude: 0, longitude: 0, isConfigured: false } : z
      ),
    }));
    setToast(`Cleared ${location} coordinates.`);
  };

  const handleFetchWatchGps = () => {
    if (isOnLeaveToday) {
      setToast('On leave today — watch location evaluation is paused.');
      return;
    }
    void (async () => {
      const res = await fetchLatestWatchGpsFromBackend(data.backendUrl, data.appSecret);
      if (res.ok && res.reading) {
        setLastGpsCoords({
          latitude: res.reading.latitude,
          longitude: res.reading.longitude,
          speed: res.reading.speedMps,
          source: res.reading.source,
        });
        const evalResult = evaluateSmartLocation({
          latitude: res.reading.latitude,
          longitude: res.reading.longitude,
          speedMps: res.reading.speedMps,
          zones: data.zonePoints,
          nowDate: new Date(),
          timeWindows: data.locationTimeWindows,
          isOnLeave: isOnLeaveToday,
        });
        if (evalResult.zone) {
          handleSelectLocation(evalResult.zone);
          return;
        }
      }
      setToast(res.message);
    })();
  };

  const handleSyncNotes = () => {
    if (debounceSyncTimerRef.current !== null) {
      window.clearTimeout(debounceSyncTimerRef.current);
      debounceSyncTimerRef.current = null;
    }
    void performFullCloudSync(true);
  };

  const handleTestBackend = () => {
    void (async () => {
      const res = await testBackendConnection(data.backendUrl, data.appSecret);
      setToast(res.message);
    })();
  };

  const handleMarkCollegeLeave = (dateIso: string, note: string) => {
    updateData((d) => ({
      ...d,
      attendanceRecords: {
        ...d.attendanceRecords,
        [dateIso]: {
          dateIso,
          leaveType: 'COLLEGE_LEAVE',
          note: note.trim() || 'College Leave (Day cycle rotated)',
          periodStatuses: {},
        },
      },
    }));
    setToast(`Marked College Leave on ${dateIso} — Day-Order cycle rotated & GPS paused.`);
  };

  const handleMarkUnannouncedLeave = (dateIso: string, note: string) => {
    if (dateIso > realTodayIso) {
      setToast('Personal leaves apply to today or past dates. Use Upcoming Leave for future.');
      return;
    }
    updateData((d) => ({
      ...d,
      attendanceRecords: {
        ...d.attendanceRecords,
        [dateIso]: {
          dateIso,
          leaveType: 'UNANNOUNCED_LEAVE',
          note: note.trim() || 'Personal Leave',
          periodStatuses: {},
        },
      },
    }));
    setToast(`Logged Personal Leave on ${dateIso} — GPS paused.`);
  };

  const handleMarkUpcomingLeave = (dateIso: string, note: string) => {
    if (dateIso <= realTodayIso) {
      setToast('Upcoming leaves must be scheduled for a future date.');
      return;
    }
    updateData((d) => ({
      ...d,
      attendanceRecords: {
        ...d.attendanceRecords,
        [dateIso]: {
          dateIso,
          leaveType: 'UPCOMING_LEAVE',
          note: note.trim() || 'Planned Leave (In Prior)',
          periodStatuses: {},
        },
      },
    }));
    setToast(`Planned Upcoming Leave on ${dateIso}.`);
  };

  const handleMarkAllPresent = (dateIso: string) => {
    updateData((d) => {
      const next = { ...d.attendanceRecords };
      delete next[dateIso];
      return { ...d, attendanceRecords: next };
    });
    setToast(`Cleared leave status on ${dateIso}.`);
  };

  const handleToggleExamPausedDay = (dateIso: string, paused: boolean, reason: string) => {
    updateData((d) => {
      const existing = d.attendanceRecords[dateIso] ?? { dateIso, periodStatuses: {} };
      return {
        ...d,
        attendanceRecords: {
          ...d.attendanceRecords,
          [dateIso]: {
            ...existing,
            isExamPausedDay: paused,
            examNote: paused ? reason : '',
          },
        },
      };
    });
    setToast(paused ? `Paused Day-Order cycle on ${dateIso}.` : `Resumed regular cycle on ${dateIso}.`);
  };

  const buildCoachSummary = () => {
    const expSummary = computeExpenseSummary(
      data.expenseEntries ?? [],
      realTodayIso.slice(0, 7),
      realTodayIso
    );
    const waterSummary = computeTodayWaterSummary(data, realTodayIso);
    const momentum = computeMomentumSummary(data, realTodayIso);
    const examPlans = computeExamPrepPlans(data, nowTick);
    const topExamLine =
      examPlans.length > 0
        ? `${examPlans[0].subjectShortName} in ${examPlans[0].daysLeft}d (${examPlans[0].readinessPercent}% ready, ${examPlans[0].pendingTopicsCount} syllabus topics & ${examPlans[0].pendingQuestionsCount} Q-Bank left)`
        : nextExam
          ? `${nextExam.exam.examType} in ${formatDurationHms(nextExam.remainingSeconds)}`
          : 'None';
    return [
      `- Today: ${classStatus.statusHeadline} (${classStatus.statusSubtext})`,
      `- Momentum: ${momentum.score}% (${momentum.streakDays}d streak, Habits ${momentum.habitsDone}/${momentum.habitsTotal}, Focus ${momentum.focusMinutesToday}m today)`,
      `- Attendance: ${attendanceSummary.overallPercent.toFixed(1)}%${
        attendanceSummary.usesAutoCalculation
          ? ` (${attendanceSummary.attended}/${attendanceSummary.total} hrs, ${attendanceSummary.missedHours}h missed)`
          : ' (Manual)'
      }`,
      `- Next Exam Readiness: ${topExamLine}`,
      `- Pending To-Dos: ${data.todos.filter((t) => !t.isCompleted).length} (Active zone: ${data.activeLocation})`,
      `- Hydration: ${waterSummary.totalMl} / ${waterSummary.goalMl} ml (${waterSummary.bottlesCount}/${waterSummary.goalBottles} × ${waterSummary.bottleSizeMl}ml bottles)`,
      `- Wallet Balance: ${formatRupees(expSummary.availableBalance)} (Spent this month: ${formatRupees(expSummary.monthSpent)})`,
    ].join('\n');
  };

  const navItems: { id: AppTab; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'TODAY', label: 'Today', Icon: LayoutDashboard },
    { id: 'TIMETABLE', label: 'Timetable', Icon: Clock },
    { id: 'ATTENDANCE', label: 'Calendar', Icon: Calendar },
    { id: 'HUB', label: 'Hub', Icon: CheckSquare },
    { id: 'CONTACTS', label: 'Contact', Icon: Users },
  ];

  const dayBadgeText =
    classStatus.todaySchedule.status === 'ACTIVE'
      ? `Day ${classStatus.todaySchedule.dayOrder}`
      : classStatus.todaySchedule.status === 'EXAM_PAUSED'
        ? classStatus.todaySchedule.gapDayInfo?.mode === 'COACHING_CLASS'
          ? 'Coaching'
          : 'Exam'
        : classStatus.todaySchedule.status === 'COLLEGE_LEAVE'
          ? 'Leave'
          : 'Off';

  const activeWidgetMeta =
    WIDGET_ACTIVITIES.find((a) => a.value === data.currentWidgetActivity) ?? WIDGET_ACTIVITIES[1];

  return (
    <div className="app-shell">
      {/* Desktop Architectural Rail + Telemetry Dock */}
      <aside className="sidebar">
        <div className="brand-row">
          <h1
            className="brand-title"
            style={{ cursor: 'default', userSelect: 'none' }}
            onClick={handleSecretBrandTap}
          >
            Dawn
          </h1>
          <span className="pill pill-primary">{dayBadgeText}</span>
        </div>

        {/* Live Telemetry Dock */}
        <div
          className="dock-widget"
          onClick={() => {
            setTab('TIMETABLE');
            setTimetableSubTab('TODAY');
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent)', fontWeight: 700 }}>
              {dayBadgeText.toUpperCase()}
            </span>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>SCHEDULE →</span>
          </div>
          {classStatus.currentClass ? (
            <>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {classStatus.currentClass.subject.shortName}
              </div>
              <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {classStatus.currentClass.period.startTime}–
                {classStatus.currentClass.period.endTime}
              </div>
              <div className="mono" style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1.1rem' }}>
                {formatDurationHms(classStatus.remainingSecondsInCurrent)}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                {activeWidgetMeta.label}
              </div>
              <div className="seg-bar" onClick={(e) => e.stopPropagation()}>
                {[
                  { value: 'SLEEP' as TimeCategory, short: 'SLP' },
                  { value: 'STUDY' as TimeCategory, short: 'STY' },
                  { value: 'PROJECT' as TimeCategory, short: 'COD' },
                  { value: 'LEISURE' as TimeCategory, short: 'BRK' },
                ].map((act) => (
                  <button
                    key={act.value}
                    type="button"
                    className={`seg-item ${data.currentWidgetActivity === act.value ? 'active' : ''}`}
                    style={{ padding: '5px 4px', fontSize: '0.66rem' }}
                    onClick={() => handleSelectWidgetActivity(act.value)}
                  >
                    {act.short}
                  </button>
                ))}
              </div>
            </>
          )}
          {classStatus.nextClass && (
            <div
              className="mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                borderTop: '1px solid var(--border)',
                paddingTop: 6,
              }}
            >
              NEXT: <strong style={{ color: 'var(--text)' }}>{classStatus.nextClass.subject.shortName}</strong> @{' '}
              {classStatus.nextClass.period.startTime}
            </div>
          )}
        </div>

        <span className="rail-section-label">Workspace</span>
        <nav className="nav-list" aria-label="Primary navigation">
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-btn ${tab === id ? 'active' : ''}`}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 6, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <button
            type="button"
            className="btn"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={15} /> Settings
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setCoachPrefill(null);
              setCoachOpen(true);
            }}
          >
            <Sparkles size={15} /> Discipline Coach
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              if (debounceSyncTimerRef.current !== null) {
                window.clearTimeout(debounceSyncTimerRef.current);
                debounceSyncTimerRef.current = null;
              }
              saveSyncMeta({ sectionUpdatedAt: {}, deletedIds: {} });
              const fresh = resetAppData();
              dataRef.current = fresh;
              localRevisionRef.current += 1;
              setData(fresh);
              setToast('Reset all modules to clean defaults.');
            }}
          >
            <RotateCcw size={14} /> Reset Data
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <strong
              style={{ fontSize: '0.96rem', letterSpacing: '0.02em', userSelect: 'none' }}
              onClick={handleSecretBrandTap}
            >
              {navItems.find((n) => n.id === tab)?.label}
            </strong>
            <span className="pill">{dayBadgeText}</span>
            <span className="pill">
              {isOnLeaveToday ? 'GPS PAUSED' : data.activeLocation}
            </span>
            {data.config.examPauseMode !== 'NONE' && (
              <span className="pill pill-primary">{data.config.examPauseMode} WINDOW</span>
            )}
          </div>
          <div className="topbar-right">
            <button
              type="button"
              className="btn"
              onClick={() => setSearchOpen(true)}
              title="Search Everything"
            >
              <Search size={15} /> Search
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setSettingsOpen(true)}
              title="Settings"
            >
              <Settings size={15} /> Settings
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setCoachPrefill(null);
                setCoachOpen(true);
              }}
            >
              <Sparkles size={15} /> Coach
            </button>
          </div>
        </header>

        <main className="content-wrap">
          {tab === 'TODAY' && (
            <TodayTab
              data={data}
              effectiveNow={nowTick}
              classStatus={classStatus}
              upcomingRotation={upcomingRotation}
              attendanceSummary={attendanceSummary}
              nextExam={nextExam}
              isOnLeaveToday={isOnLeaveToday}
              onOpenTodayTimetable={() => {
                setTab('TIMETABLE');
                setTimetableSubTab('TODAY');
              }}
              onSelectWidgetActivity={handleSelectWidgetActivity}
              onSelectLocation={handleSelectLocation}
              onToggleGps={handleToggleGps}
              onSendLocationReminder={() => void notifyForLocation(data.activeLocation, data)}
              onGoGpsSetup={() => {
                setTab('HUB');
                setHubSubTab('TODOS');
              }}
              onToggleTodo={(id) =>
                updateData((d) => ({
                  ...d,
                  todos: d.todos.map((t) =>
                    t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
                  ),
                }))
              }
              onToggleDailyHabit={toggleDailyHabit}
              onOpenWorkouts={() => {
                setTab('HUB');
                setHubSubTab('WORKOUTS');
              }}
              onOpenFood={() => {
                setTab('HUB');
                setHubSubTab('FOOD');
              }}
              onOpenWater={() => {
                setTab('HUB');
                setHubSubTab('WATER');
              }}
              onAddWaterBottle={() => {
                const bottleSize = Math.min(2000, Math.max(100, Number(data.waterBottleSizeMl) || 500));
                updateData((d) => addWaterIntake(d, bottleSize, realTodayIso));
                const nextTotal = (data.waterLogs ?? [])
                  .filter((w) => w.dateIso === realTodayIso)
                  .reduce((s, w) => s + w.amountMl, 0) + bottleSize;
                setToast(`+${bottleSize} ml logged — Today: ${nextTotal} ml`);
              }}
              onOpenExpenses={() => {
                setTab('HUB');
                setHubSubTab('EXPENSES');
              }}
              onSetExamPauseMode={(mode: ExamPauseMode) => {
                updateData((d) => ({
                  ...d,
                  config: {
                    ...d.config,
                    examPauseMode: mode,
                    examStartDateIso:
                      mode === 'NONE' ? '' : d.config.examStartDateIso || realTodayIso,
                  },
                }));
                setToast(
                  mode === 'NONE'
                    ? 'Day-Order cycle resumed.'
                    : `${mode} window active — Day-Order pauses from start date.`
                );
              }}
              onMarkTodayPresent={() => handleMarkAllPresent(realTodayIso)}
              onMarkTodayCollegeLeave={() =>
                handleMarkCollegeLeave(realTodayIso, 'College Leave')
              }
              onMarkTodayUnannouncedLeave={() =>
                handleMarkUnannouncedLeave(realTodayIso, 'Personal Leave')
              }
              onGoAttendance={() => {
                setTab('ATTENDANCE');
                setAttendanceSubTab('TRACKER');
              }}
              onGoCalendar={() => {
                setTab('ATTENDANCE');
                setAttendanceSubTab('CALENDAR');
              }}
              onGoExams={() => {
                setTab('TIMETABLE');
                setTimetableSubTab('EXAMS');
              }}
              onGoSyllabus={() => {
                setTab('HUB');
                setHubSubTab('SYLLABUS');
              }}
              onGoQuestionBank={() => {
                setTab('HUB');
                setHubSubTab('QUESTION_BANK');
              }}
              onGoTimeLog={() => {
                setTab('HUB');
                setHubSubTab('TIME');
              }}
              onStartFiveMinSpark={handleStartFiveMinSpark}
              onOpenGlobalSearch={() => setSearchOpen(true)}
              onOpenCoachWithSummary={() => {
                setCoachPrefill(
                  `Hold me accountable based on my current status:\n${buildCoachSummary()}\nGive me 3 direct action items for today.`
                );
                setCoachOpen(true);
              }}
            />
          )}

          {tab === 'TIMETABLE' && (
            <TimetableTab
              data={data}
              subTab={timetableSubTab}
              onSelectSubTab={setTimetableSubTab}
              classStatus={classStatus}
              effectiveNow={nowTick}
              nextExam={nextExam}
              onAddRoutine={(title, startTime, endTime, category, locationHint) => {
                updateData((d) => ({
                  ...d,
                  routineBlocks: [
                    ...d.routineBlocks,
                    {
                      id: `rt_${Date.now()}`,
                      title: title.trim(),
                      startTime,
                      endTime,
                      category,
                      locationHint: locationHint.trim(),
                    },
                  ],
                }));
                setToast('Added personal routine block.');
              }}
              onAddPeriod={(dayOrder, subjectId, startTime, endTime) => {
                updateData((d) => {
                  const nextNum =
                    Math.max(
                      0,
                      ...d.periods
                        .filter((p) => p.dayOrder === dayOrder)
                        .map((p) => p.periodNumber)
                    ) + 1;
                  return {
                    ...d,
                    periods: [
                      ...d.periods,
                      {
                        id: `p_${Date.now()}`,
                        dayOrder,
                        periodNumber: nextNum,
                        subjectId,
                        startTime,
                        endTime,
                        room: '',
                      },
                    ],
                  };
                });
                setToast(`Added class period to Day ${dayOrder}.`);
              }}
              onDeletePeriod={(periodId) =>
                updateData((d) => ({
                  ...d,
                  periods: d.periods.filter((p) => p.id !== periodId),
                }))
              }
              onSetCycleLength={(cycleLength) =>
                updateData((d) => ({ ...d, config: { ...d.config, cycleLength } }))
              }
              onSetIncludeSaturday={(includeSaturday) =>
                updateData((d) => ({ ...d, config: { ...d.config, includeSaturday } }))
              }
              onSetCollegeLeaveRule={(collegeLeaveRule: CollegeLeaveCycleRule) =>
                updateData((d) => ({ ...d, config: { ...d.config, collegeLeaveRule } }))
              }
              onUpdateExamWindow={(mode, startDateIso, endDateIso) => {
                updateData((d) => ({
                  ...d,
                  config: {
                    ...d.config,
                    examPauseMode: mode,
                    examStartDateIso: startDateIso,
                    examEndDateIso: endDateIso,
                  },
                }));
              }}
              onAddExam={(
                subjectId,
                customSubjectName,
                title,
                examType: ExamType,
                dateIso,
                startTime,
                endTime,
                pausesDayCycle
              ) => {
                updateData((d) => ({
                  ...d,
                  exams: [
                    ...d.exams,
                    {
                      id: `ex_${Date.now()}`,
                      subjectId,
                      customSubjectName: customSubjectName.trim(),
                      title: title.trim(),
                      examType,
                      dateIso,
                      startTime,
                      endTime,
                      hall: '',
                      seat: '',
                      pausesDayCycle,
                    },
                  ],
                }));
                setToast('Exam added to timetable.');
              }}
              onBulkAddExams={(items: Omit<ExamItem, 'id'>[], gapDays: ExamGapDay[]) => {
                const stamp = Date.now();
                updateData((d) => {
                  const nextGaps = { ...d.examGapSchedules };
                  gapDays.forEach((g) => {
                    nextGaps[g.dateIso] = g;
                  });
                  return {
                    ...d,
                    exams: [
                      ...d.exams,
                      ...items.map((item, idx) => ({
                        ...item,
                        id: `ex_${stamp}_${idx}`,
                      })),
                    ],
                    examGapSchedules: nextGaps,
                  };
                });
                setToast(
                  gapDays.length > 0
                    ? `Assigned ${items.length} exam(s) & ${gapDays.length} gap day rule(s).`
                    : `Assigned ${items.length} exam(s) to Exam Timetable.`
                );
              }}
              onDeleteExam={(id) =>
                updateData((d) => ({ ...d, exams: d.exams.filter((e) => e.id !== id) }))
              }
              onNotify={(msg) => setToast(msg)}
            />
          )}

          {tab === 'ATTENDANCE' && (
            <AttendanceTab
              data={data}
              subTab={attendanceSubTab}
              onSelectSubTab={setAttendanceSubTab}
              summary={attendanceSummary}
              onMarkCollegeLeave={handleMarkCollegeLeave}
              onMarkUnannouncedLeave={handleMarkUnannouncedLeave}
              onMarkUpcomingLeave={handleMarkUpcomingLeave}
              onMarkAllPresent={handleMarkAllPresent}
              onToggleExamPausedDay={handleToggleExamPausedDay}
              onSaveCalendarNote={(
                existingId,
                dateIso,
                title,
                details,
                time,
                category: CalendarEventCategory,
                hasReminder
              ) => {
                updateData((d) => ({
                  ...d,
                  calendarNotes: existingId
                    ? d.calendarNotes.map((n) =>
                        n.id === existingId
                          ? {
                              ...n,
                              dateIso,
                              title: title.trim(),
                              details: details.trim(),
                              time: time.trim(),
                              category,
                              hasReminder,
                            }
                          : n
                      )
                    : [
                        ...d.calendarNotes,
                        {
                          id: `cn_${Date.now()}`,
                          dateIso,
                          title: title.trim(),
                          details: details.trim(),
                          time: time.trim(),
                          category,
                          hasReminder,
                        },
                      ],
                }));
                setToast(`Saved calendar note on ${dateIso}.`);
              }}
              onDeleteCalendarNote={(id) => {
                updateData((d) => ({
                  ...d,
                  calendarNotes: d.calendarNotes.filter((n) => n.id !== id),
                }));
                setToast('Deleted calendar note.');
              }}
            />
          )}

          {tab === 'HUB' && (
            <HubTab
              data={data}
              subTab={hubSubTab}
              onSelectSubTab={setHubSubTab}
              activeTimerElapsedSeconds={activeTimerElapsedSeconds}
              lastGpsCoords={lastGpsCoords}
              isOnLeaveToday={isOnLeaveToday}
              onAddTodo={(
                title,
                details,
                location,
                category: TodoCategory,
                priority: TaskPriority,
                subjectId
              ) => {
                updateData((d) => ({
                  ...d,
                  todos: [
                    {
                      id: `td_${Date.now()}`,
                      title: title.trim(),
                      details: details.trim(),
                      location,
                      category,
                      priority,
                      subjectId,
                      isCompleted: false,
                      createdAtMillis: Date.now(),
                    },
                    ...d.todos,
                  ],
                }));
                setToast(`Added ${category.toLowerCase()} task tagged for ${location}.`);
              }}
              onToggleTodo={(id) =>
                updateData((d) => ({
                  ...d,
                  todos: d.todos.map((t) =>
                    t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
                  ),
                }))
              }
              onDeleteTodo={(id) =>
                updateData((d) => ({ ...d, todos: d.todos.filter((t) => t.id !== id) }))
              }
              onToggleDailyHabit={toggleDailyHabit}
              onAddDailyHabit={(title, subtitle, location) => {
                if (!title.trim()) return;
                updateData((d) => ({
                  ...d,
                  dailyHabits: [
                    ...d.dailyHabits,
                    {
                      id: `habit_${Date.now()}`,
                      title: title.trim(),
                      subtitle: subtitle.trim(),
                      location,
                      completedDateIso: '',
                    },
                  ],
                }));
                setToast(`Added constant daily to-do: ${title.trim()}.`);
              }}
              onDeleteDailyHabit={(id) =>
                updateData((d) => ({
                  ...d,
                  dailyHabits: d.dailyHabits.filter((h) => h.id !== id),
                }))
              }
              onAddFoodCatalogItem={(
                name: string,
                calories: number,
                proteinGrams: number,
                servingLabel: string,
                healthTag: FoodHealthTag,
                isCommonlyEaten: boolean
              ) => {
                if (!name.trim() || calories < 0) return;
                updateData((d) => ({
                  ...d,
                  foodCatalog: [
                    {
                      id: `food_${Date.now()}`,
                      name: name.trim(),
                      calories,
                      proteinGrams: Math.max(0, proteinGrams),
                      servingLabel: servingLabel.trim() || '1 serving',
                      healthTag,
                      isCommonlyEaten,
                    },
                    ...d.foodCatalog,
                  ],
                }));
                setToast(`Saved ${name.trim()} (${calories} kcal) to Food catalog.`);
              }}
              onToggleFoodCommon={(foodId) =>
                updateData((d) => ({
                  ...d,
                  foodCatalog: d.foodCatalog.map((f) =>
                    f.id === foodId ? { ...f, isCommonlyEaten: !f.isCommonlyEaten } : f
                  ),
                }))
              }
              onDeleteFoodCatalogItem={(foodId) =>
                updateData((d) => ({
                  ...d,
                  foodCatalog: d.foodCatalog.filter((f) => f.id !== foodId),
                }))
              }
              onLogFoodItem={(food: FoodItem, mealSlot: MealSlot, servings: number) => {
                const safeServings = Math.max(0.25, Math.min(10, servings));
                const totalCals = Math.round(food.calories * safeServings);
                const totalProt = Math.round(food.proteinGrams * safeServings);
                updateData((d) => ({
                  ...d,
                  foodLogs: [
                    {
                      id: `fl_${Date.now()}`,
                      dateIso: realTodayIso,
                      mealSlot,
                      foodId: food.id,
                      foodName: food.name,
                      calories: totalCals,
                      proteinGrams: totalProt,
                      healthTag: food.healthTag,
                      servings: safeServings,
                      isSkipped: false,
                      timestampEpochMillis: Date.now(),
                    },
                    ...d.foodLogs.filter(
                      (l) => !(l.dateIso === realTodayIso && l.mealSlot === mealSlot && l.isSkipped)
                    ),
                  ],
                }));
                setToast(`Logged ${food.name} (${totalCals} kcal).`);
              }}
              onToggleSkipMeal={(mealSlot: MealSlot) => {
                let markedSkipped = false;
                updateData((d) => {
                  const existing = d.foodLogs.find(
                    (l) => l.dateIso === realTodayIso && l.mealSlot === mealSlot && l.isSkipped
                  );
                  if (existing) {
                    return {
                      ...d,
                      foodLogs: d.foodLogs.filter((l) => l.id !== existing.id),
                    };
                  }
                  markedSkipped = true;
                  return {
                    ...d,
                    foodLogs: [
                      {
                        id: `fl_${Date.now()}`,
                        dateIso: realTodayIso,
                        mealSlot,
                        foodId: '',
                        foodName: `Skipped ${mealSlot.toLowerCase()}`,
                        calories: 0,
                        proteinGrams: 0,
                        healthTag: 'UNHEALTHY',
                        servings: 0,
                        isSkipped: true,
                        timestampEpochMillis: Date.now(),
                      },
                      ...d.foodLogs,
                    ],
                  };
                });
                setToast(
                  markedSkipped
                    ? `Marked ${mealSlot.toLowerCase()} as skipped today.`
                    : `Removed skipped flag for ${mealSlot.toLowerCase()}.`
                );
              }}
              onDeleteFoodLog={(logId) =>
                updateData((d) => ({
                  ...d,
                  foodLogs: d.foodLogs.filter((l) => l.id !== logId),
                }))
              }
              onAddWaterBottle={(amountMl, label) => {
                const bottleSize = Math.min(2000, Math.max(100, Number(data.waterBottleSizeMl) || 500));
                const amt = Math.min(5000, Math.max(50, Number(amountMl) || bottleSize));
                updateData((d) => addWaterIntake(d, amt, realTodayIso, label));
                const nextTotal = (data.waterLogs ?? [])
                  .filter((w) => w.dateIso === realTodayIso)
                  .reduce((s, w) => s + w.amountMl, 0) + amt;
                setToast(`+${amt} ml logged — Today: ${nextTotal} ml`);
              }}
              onUndoLastWater={() => {
                const hadToday = (data.waterLogs ?? []).some((w) => w.dateIso === realTodayIso);
                if (!hadToday) return;
                updateData((d) => undoLastWaterForDate(d, realTodayIso));
                setToast('Removed last water pour for today.');
              }}
              onDeleteWaterLog={(id) =>
                updateData((d) => ({
                  ...d,
                  waterLogs: (d.waterLogs ?? []).filter((w) => w.id !== id),
                }))
              }
              onUpdateWaterGoal={(dailyGoalWaterMl, waterBottleSizeMl) => {
                updateData((d) => ({
                  ...d,
                  dailyGoalWaterMl,
                  waterBottleSizeMl,
                }));
                setToast(`Hydration goal set to ${dailyGoalWaterMl} ml (${waterBottleSizeMl} ml bottle).`);
              }}
              onAddExpense={(
                amount: number,
                title: string,
                category: ExpenseCategory,
                moneySource: string,
                dateIso: string,
                note: string
              ) => {
                if (!(amount > 0) || !title.trim()) return;
                const dIso = dateIso || realTodayIso;
                updateData((d) => ({
                  ...d,
                  expenseEntries: [
                    {
                      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                      type: 'EXPENSE',
                      amount,
                      title: title.trim(),
                      moneySource: moneySource.trim() || 'Dad (Monthly ₹1,000)',
                      category,
                      dateIso: dIso,
                      monthKey: dIso.slice(0, 7),
                      note: note.trim(),
                      isConstantMonthly: false,
                      createdAtEpochMillis: Date.now(),
                    },
                    ...(d.expenseEntries ?? []),
                  ],
                }));
                setToast(`Logged spend ${formatRupees(amount)} on ${title.trim()}.`);
              }}
              onAddIncome={(
                amount: number,
                moneySource: string,
                title: string,
                dateIso: string,
                note: string
              ) => {
                if (!(amount > 0) || !moneySource.trim()) return;
                const dIso = dateIso || realTodayIso;
                updateData((d) => ({
                  ...d,
                  expenseEntries: [
                    {
                      id: `inc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                      type: 'INCOME',
                      amount,
                      title: title.trim() || `Money from ${moneySource.trim()}`,
                      moneySource: moneySource.trim(),
                      category: 'OTHER',
                      dateIso: dIso,
                      monthKey: dIso.slice(0, 7),
                      note: note.trim(),
                      isConstantMonthly: false,
                      createdAtEpochMillis: Date.now(),
                    },
                    ...(d.expenseEntries ?? []),
                  ],
                }));
                setToast(`Added ${formatRupees(amount)} from ${moneySource.trim()}.`);
              }}
              onUpdateExpenseConfig={(partial: Partial<ExpenseConfig>) => {
                updateData((d) => {
                  const prevCfg = d.expenseConfig ?? {
                    monthlyDadAllowance: 1000,
                    dadAllowanceEnabled: true,
                    creditedMonths: [],
                  };
                  const nextCfg: ExpenseConfig = {
                    ...prevCfg,
                    ...partial,
                  };
                  return ensureMonthlyDadAllowance(
                    { ...d, expenseConfig: nextCfg },
                    realTodayIso
                  );
                });
                setToast('Updated monthly Dad allowance settings.');
              }}
              onDeleteExpenseEntry={(id: string) =>
                updateData((d) => ({
                  ...d,
                  expenseEntries: (d.expenseEntries ?? []).filter((e) => e.id !== id),
                }))
              }
              onToggleQuestionBankItem={(id: string) =>
                updateData((d) => {
                  const nowMs = Date.now();
                  return {
                    ...d,
                    questionBankItems: (d.questionBankItems ?? []).map((q) =>
                      q.id === id
                        ? { ...q, isCompleted: !q.isCompleted, updatedAtEpochMillis: nowMs }
                        : q
                    ),
                  };
                })
              }
              onSaveQuestionBankItem={(
                existingId,
                subjectId,
                unitNumber,
                marks,
                question,
                btLevel,
                notes
              ) =>
                updateData((d) => {
                  const nowMs = Date.now();
                  const list = d.questionBankItems ?? [];
                  if (existingId) {
                    return {
                      ...d,
                      questionBankItems: list.map((q) =>
                        q.id === existingId
                          ? {
                              ...q,
                              subjectId,
                              unitNumber,
                              marks,
                              question,
                              btLevel,
                              notes,
                              updatedAtEpochMillis: nowMs,
                            }
                          : q
                      ),
                    };
                  }
                  const newItem: QuestionBankItem = {
                    id: `qb_man_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
                    subjectId,
                    unitNumber,
                    marks,
                    question,
                    btLevel,
                    isCompleted: false,
                    notes,
                    createdAtEpochMillis: nowMs,
                    updatedAtEpochMillis: nowMs,
                  };
                  return { ...d, questionBankItems: [...list, newItem] };
                })
              }
              onBulkAddQuestionBankItems={(newItems: QuestionBankItem[]) =>
                updateData((d) => ({
                  ...d,
                  questionBankItems: [...(d.questionBankItems ?? []), ...newItems],
                }))
              }
              onDeleteQuestionBankItem={(id: string) =>
                updateData((d) => ({
                  ...d,
                  questionBankItems: (d.questionBankItems ?? []).filter((q) => q.id !== id),
                }))
              }
              onRestoreDefaultQuestionBank={(defaults: QuestionBankItem[]) => {
                let addedCount = 0;
                updateData((d) => {
                  const existingIds = new Set((d.questionBankItems ?? []).map((q) => q.id));
                  const missing = defaults.filter((q) => !existingIds.has(q.id));
                  addedCount = missing.length;
                  if (missing.length === 0) return d;
                  return {
                    ...d,
                    questionBankItems: [...(d.questionBankItems ?? []), ...missing],
                  };
                });
                setToast(
                  addedCount > 0
                    ? `Restored ${addedCount} missing default questions.`
                    : 'All default questions are already present.'
                );
              }}
              onToggleWorkoutExercise={(exerciseId) =>
                updateData((d) => {
                  const nextExercises = d.workoutExercises.map((ex) =>
                    ex.id === exerciseId
                      ? {
                          ...ex,
                          completedDateIso: ex.completedDateIso === realTodayIso ? '' : realTodayIso,
                        }
                      : ex
                  );
                  const allDone =
                    nextExercises.length > 0 &&
                    nextExercises.every((ex) => ex.completedDateIso === realTodayIso);
                  return {
                    ...d,
                    workoutExercises: nextExercises,
                    dailyHabits: d.dailyHabits.map((h) =>
                      h.id === 'habit_workouts' || h.linkedFeature === 'WORKOUT'
                        ? { ...h, completedDateIso: allDone ? realTodayIso : '' }
                        : h
                    ),
                    workoutHistoryDates:
                      allDone && !d.workoutHistoryDates.includes(realTodayIso)
                        ? [realTodayIso, ...d.workoutHistoryDates]
                        : d.workoutHistoryDates,
                  };
                })
              }
              onCompleteWorkoutSession={() => {
                updateData((d) => ({
                  ...d,
                  workoutExercises: d.workoutExercises.map((ex) => ({
                    ...ex,
                    completedDateIso: realTodayIso,
                  })),
                  dailyHabits: d.dailyHabits.map((h) =>
                    h.id === 'habit_workouts' || h.linkedFeature === 'WORKOUT'
                      ? { ...h, completedDateIso: realTodayIso }
                      : h
                  ),
                  workoutHistoryDates: d.workoutHistoryDates.includes(realTodayIso)
                    ? d.workoutHistoryDates
                    : [realTodayIso, ...d.workoutHistoryDates],
                  timeLogs: [
                    {
                      id: `tl_${Date.now()}`,
                      category: 'EXERCISE',
                      label: 'Home Workout Routine',
                      dateIso: realTodayIso,
                      durationMinutes: 20,
                      startTime: '',
                    },
                    ...d.timeLogs,
                  ],
                }));
                setToast('Workout complete — marked Workouts daily habit done!');
              }}
              onAddWorkoutExercise={(name, targetSpec, notes, isTimerBased, defaultSeconds) => {
                if (!name.trim()) return;
                updateData((d) => ({
                  ...d,
                  workoutExercises: [
                    ...d.workoutExercises,
                    {
                      id: `wo_${Date.now()}`,
                      name: name.trim(),
                      targetSpec: targetSpec.trim() || '12-15 reps',
                      notes: notes.trim(),
                      isTimerBased,
                      defaultSeconds,
                      completedDateIso: '',
                    },
                  ],
                }));
                setToast(`Added ${name.trim()} to Home Workouts.`);
              }}
              onDeleteWorkoutExercise={(exerciseId) =>
                updateData((d) => ({
                  ...d,
                  workoutExercises: d.workoutExercises.filter((ex) => ex.id !== exerciseId),
                }))
              }
              onSelectLocation={handleSelectLocation}
              onToggleGps={handleToggleGps}
              onSendLocationReminder={() => void notifyForLocation(data.activeLocation, data)}
              onSaveZoneFromCurrentGps={handleSaveZoneFromCurrentGps}
              onSaveZoneManual={handleSaveZoneManual}
              onClearZone={handleClearZone}
              onFetchWatchGps={handleFetchWatchGps}
              onSelectTimerCategory={(cat: TimeCategory) => {
                let loggedMsg = '';
                updateData((d) => {
                  if (d.activeTimer.isRunning || d.widgetActivityStartedAtEpochMillis) {
                    const res = switchWidgetActivityAndLog(d, cat, Date.now(), `${cat} Session`, null);
                    if (res.loggedMinutes > 0 && res.loggedCategory) {
                      loggedMsg = ` (auto-logged ${res.loggedMinutes}m ${res.loggedCategory})`;
                    }
                    return res.data;
                  }
                  return {
                    ...d,
                    currentWidgetActivity: cat,
                    activeTimer: {
                      ...d.activeTimer,
                      category: cat,
                      label: `${cat} Session`,
                    },
                  };
                });
                if (loggedMsg) setToast(`Switched to ${cat}${loggedMsg}.`);
              }}
              onToggleTimerRunning={() =>
                updateData((d) => {
                  const t = d.activeTimer;
                  const nowMs = Date.now();
                  if (t.isRunning && t.startedAtEpochMillis) {
                    const elapsed =
                      t.accumulatedSeconds +
                      Math.max(0, Math.floor((nowMs - t.startedAtEpochMillis) / 1000));
                    return {
                      ...d,
                      widgetActivityStartedAtEpochMillis: null,
                      activeTimer: {
                        ...t,
                        isRunning: false,
                        accumulatedSeconds: elapsed,
                        startedAtEpochMillis: null,
                      },
                    };
                  }
                  return {
                    ...d,
                    currentWidgetActivity: t.category,
                    widgetActivityStartedAtEpochMillis: nowMs - t.accumulatedSeconds * 1000,
                    activeTimer: {
                      ...t,
                      isRunning: true,
                      startedAtEpochMillis: nowMs,
                    },
                  };
                })
              }
              onResetTimer={() =>
                updateData((d) => ({
                  ...d,
                  widgetActivityStartedAtEpochMillis: null,
                  activeTimer: {
                    ...d.activeTimer,
                    isRunning: false,
                    accumulatedSeconds: 0,
                    startedAtEpochMillis: null,
                    targetSeconds: 0,
                  },
                }))
              }
              onSaveTimerSession={() => {
                const mins = Math.max(1, Math.round(activeTimerElapsedSeconds / 60));
                const now = new Date();
                const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                updateData((d) => ({
                  ...d,
                  widgetActivityStartedAtEpochMillis: null,
                  timeLogs: [
                    {
                      id: `tl_${Date.now()}`,
                      category: d.activeTimer.category,
                      label: d.activeTimer.label,
                      dateIso: realTodayIso,
                      durationMinutes: mins,
                      startTime: hhmm,
                    },
                    ...d.timeLogs,
                  ],
                  activeTimer: {
                    ...d.activeTimer,
                    isRunning: false,
                    accumulatedSeconds: 0,
                    startedAtEpochMillis: null,
                    targetSeconds: 0,
                  },
                }));
                setToast(`Logged ${mins}m under ${data.activeTimer.category}.`);
              }}
              onAddManualTimeLog={(category, label, durationMinutes) => {
                const now = new Date();
                updateData((d) => ({
                  ...d,
                  timeLogs: [
                    {
                      id: `tl_${Date.now()}`,
                      category,
                      label: label.trim() || category,
                      dateIso: realTodayIso,
                      durationMinutes,
                      startTime: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
                    },
                    ...d.timeLogs,
                  ],
                }));
                setToast(`Added ${durationMinutes}m log.`);
              }}
              onToggleSyllabusTopic={(
                subjectId,
                unitId,
                topicId,
                mode: SyllabusTrackerMode
              ) =>
                updateData((d) => ({
                  ...d,
                  syllabi: d.syllabi.map((s) =>
                    s.subjectId !== subjectId
                      ? s
                      : {
                          ...s,
                          units: s.units.map((u) =>
                            u.id !== unitId
                              ? u
                              : {
                                  ...u,
                                  topics: u.topics.map((t) => {
                                    if (t.id !== topicId) return t;
                                    return mode === 'COLLEGE'
                                      ? { ...t, isCollegeCompleted: !t.isCollegeCompleted }
                                      : {
                                          ...t,
                                          isPersonalCompleted: !t.isPersonalCompleted,
                                          isCompleted: !t.isPersonalCompleted,
                                        };
                                  }),
                                }
                          ),
                        }
                  ),
                }))
              }
              onAddSyllabusTopic={(subjectId, unitId, title, examTag, estimatedMinutes) => {
                updateData((d) => ({
                  ...d,
                  syllabi: d.syllabi.map((s) =>
                    s.subjectId !== subjectId
                      ? s
                      : {
                          ...s,
                          units: s.units.map((u) =>
                            u.id !== unitId
                              ? u
                              : {
                                  ...u,
                                  topics: [
                                    ...u.topics,
                                    {
                                      id: `tp_${Date.now()}`,
                                      title: title.trim(),
                                      isCompleted: false,
                                      isCollegeCompleted: false,
                                      isPersonalCompleted: false,
                                      examTag: examTag.trim(),
                                      estimatedMinutes,
                                    },
                                  ],
                                }
                          ),
                        }
                  ),
                }));
                setToast('Added syllabus concept.');
              }}
              onSaveSharedNote={(existingId, title, content, subjectTag, isPinned) => {
                const now = new Date();
                const stamp = `Web • ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                updateData((d) => ({
                  ...d,
                  sharedNotes: existingId
                    ? d.sharedNotes.map((n) =>
                        n.id === existingId
                          ? {
                              ...n,
                              title: title.trim() || 'Untitled Note',
                              content: content.trim(),
                              subjectTag: subjectTag.trim() || 'General',
                              isPinned,
                              sourceDevice: 'LAPTOP',
                              syncStatus: 'PENDING_UPLOAD',
                              updatedAtLabel: stamp,
                              updatedAtEpochMillis: Date.now(),
                            }
                          : n
                      )
                    : [
                        {
                          id: `note_${Date.now()}`,
                          title: title.trim() || 'Untitled Note',
                          content: content.trim(),
                          subjectTag: subjectTag.trim() || 'General',
                          sourceDevice: 'LAPTOP',
                          syncStatus: 'PENDING_UPLOAD',
                          isPinned,
                          updatedAtLabel: stamp,
                          updatedAtEpochMillis: Date.now(),
                        },
                        ...d.sharedNotes,
                      ],
                }));
                setToast('Shared note saved locally (Pending Sync).');
              }}
              onTogglePinNote={(id) =>
                updateData((d) => ({
                  ...d,
                  sharedNotes: d.sharedNotes.map((n) =>
                    n.id === id
                      ? {
                          ...n,
                          isPinned: !n.isPinned,
                          syncStatus: 'PENDING_UPLOAD',
                          updatedAtEpochMillis: Date.now(),
                        }
                      : n
                  ),
                }))
              }
              onDeleteSharedNote={(id) => {
                updateData((d) => ({
                  ...d,
                  sharedNotes: d.sharedNotes.filter((n) => n.id !== id),
                }));
              }}
              onUpdateBackendConfig={(backendUrl, appSecret) =>
                updateData((d) => ({ ...d, backendUrl, appSecret }))
              }
              onTestBackendConnection={handleTestBackend}
              onSyncNotesWithBackend={handleSyncNotes}
              onCopySuccess={(msg) => setToast(msg)}
              onSaveJournalEntry={(
                existingId,
                dateIso,
                title,
                mood: JournalMood,
                highlights,
                gratitude,
                tomorrowFocus,
                body
              ) => {
                updateData((d) => ({
                  ...d,
                  journalEntries: (existingId
                    ? d.journalEntries.map((e) =>
                        e.id === existingId
                          ? {
                              ...e,
                              dateIso,
                              title: title.trim() || 'Daily Reflection',
                              mood,
                              highlights: highlights.trim(),
                              gratitude: gratitude.trim(),
                              tomorrowFocus: tomorrowFocus.trim(),
                              body: body.trim(),
                            }
                          : e
                      )
                    : [
                        {
                          id: `jr_${Date.now()}`,
                          dateIso,
                          title: title.trim() || 'Daily Reflection',
                          mood,
                          highlights: highlights.trim(),
                          gratitude: gratitude.trim(),
                          tomorrowFocus: tomorrowFocus.trim(),
                          body: body.trim(),
                        },
                        ...d.journalEntries,
                      ]
                  ).sort((a, b) => b.dateIso.localeCompare(a.dateIso)),
                }));
                setToast('Journal entry saved.');
              }}
              onDeleteJournalEntry={(id) =>
                updateData((d) => ({
                  ...d,
                  journalEntries: d.journalEntries.filter((e) => e.id !== id),
                }))
              }
            />
          )}

          {tab === 'CONTACTS' && (
            <ContactsTab
              data={data}
              onAddContact={(
                name,
                rollNumber,
                section,
                roleTag,
                phone,
                email,
                commuteOrHostel,
                strengths,
                notes
              ) => {
                updateData((d) => ({
                  ...d,
                  contacts: [
                    {
                      id: `c_${Date.now()}`,
                      name: name.trim(),
                      rollNumber: rollNumber.trim(),
                      section: section.trim(),
                      roleTag: roleTag.trim() || 'Contact',
                      phone: phone.trim(),
                      email: email.trim(),
                      commuteOrHostel: commuteOrHostel.trim(),
                      strengths: strengths.trim(),
                      notes: notes.trim(),
                    },
                    ...d.contacts,
                  ],
                }));
                setToast(`Added ${name.trim()} to Contact.`);
              }}
              onDeleteContact={(id) =>
                updateData((d) => ({
                  ...d,
                  contacts: d.contacts.filter((c) => c.id !== id),
                }))
              }
              onCopySuccess={(msg) => setToast(msg)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav" aria-label="Primary navigation">
        {navItems.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`mobile-nav-btn ${tab === id ? 'active' : ''}`}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => setTab(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        data={data}
        onUpdateData={updateData}
        onTestBackend={handleTestBackend}
        onSyncNotes={handleSyncNotes}
        onNotify={(msg) => setToast(msg)}
      />

      <CoachModal
        isOpen={coachOpen}
        onClose={() => setCoachOpen(false)}
        backendUrl={data.backendUrl}
        appSecret={data.appSecret}
        contextSummary={buildCoachSummary()}
        prefillPrompt={coachPrefill}
        onConsumePrefill={() => setCoachPrefill(null)}
        onAddSuggestedTodo={(title) => {
          updateData((d) => ({
            ...d,
            todos: [
              {
                id: `td_${Date.now()}`,
                title,
                details: 'Added from Discipline Coach',
                location: d.activeLocation,
                category: 'ACADEMIC',
                priority: 'HIGH',
                subjectId: null,
                isCompleted: false,
                createdAtMillis: Date.now(),
              },
              ...d.todos,
            ],
          }));
          setToast(`Added To-Do: ${title}`);
        }}
      />

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        data={data}
        onNavigateHit={(hit) => {
          setTab(hit.targetTab);
          if (hit.targetTab === 'HUB' && hit.targetHubSubTab) {
            setHubSubTab(hit.targetHubSubTab);
          }
        }}
      />

      <PrivateVaultModal
        isOpen={vaultOpen}
        onClose={() => setVaultOpen(false)}
        backendUrl={data.backendUrl}
        appSecret={data.appSecret}
      />

      {toast && (
        <div className="toast-banner">
          <span>{toast}</span>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '2px 6px' }}
            onClick={() => setToast(null)}
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
