import type {
  ExamType,
  FollowUpAppData,
  SharedNote,
  SubjectInfo,
  SubjectSyllabus,
} from '../types/planner.ts';
import {
  createDefaultDailyHabits,
  createDefaultFoodCatalog,
  createDefaultWorkoutExercises,
  createPaavaiPeriods,
  createPaavaiRoutineBlocks,
  createPaavaiSubjects,
  createPaavaiSyllabi,
  createSeedData,
} from '../domain/seedData.ts';
import type { ParsedExamDraft } from '../domain/examTimetableParser.ts';
import { ensureMonthlyDadAllowance } from '../domain/expenseEngine.ts';
import { createDefaultQuestionBank } from './questionBankSeed.ts';
import { DEFAULT_LOCATION_TIME_WINDOWS } from './locationService.ts';

const STORAGE_KEY = 'dawn_web_state_v2';
const LEGACY_STORAGE_KEY = 'followup_web_state_v2';

export function resolveBackendBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) {
    if (typeof window !== 'undefined' && window.location?.origin) {
      const host = window.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
        return `http://${host}:3000`;
      }
      return window.location.origin;
    }
    return 'http://localhost:3000';
  }
  return trimmed.replace(/\/notes(\/sync)?$/i, '');
}

function normalizeSyllabi(rawSyllabi: SubjectSyllabus[] | undefined, fallback: SubjectSyllabus[]): SubjectSyllabus[] {
  if (!rawSyllabi || rawSyllabi.length === 0) return fallback;
  return rawSyllabi.map((course) => ({
    ...course,
    units: (course.units ?? []).map((u) => ({
      ...u,
      topics: (u.topics ?? []).map((t) => ({
        ...t,
        isCollegeCompleted:
          typeof t.isCollegeCompleted === 'boolean' ? t.isCollegeCompleted : Boolean(t.isCompleted),
        isPersonalCompleted:
          typeof t.isPersonalCompleted === 'boolean' ? t.isPersonalCompleted : false,
      })),
    })),
  }));
}

function migrateLoadedState(parsed: Partial<FollowUpAppData> & { classmates?: unknown[] }, seed: FollowUpAppData): FollowUpAppData {
  const baseSubjects = parsed.subjects ?? createPaavaiSubjects();
  const basePeriods = parsed.periods ?? createPaavaiPeriods(baseSubjects);
  const baseRoutine = parsed.routineBlocks ?? createPaavaiRoutineBlocks();
  const baseSyllabi = normalizeSyllabi(parsed.syllabi, createPaavaiSyllabi(baseSubjects));

  const zonePoints = (parsed.zonePoints ?? seed.zonePoints).map((z) => ({
    ...z,
    isConfigured: typeof z.isConfigured === 'boolean' ? z.isConfigured : false,
  }));

  const todos = (parsed.todos ?? seed.todos).map((t) => ({
    ...t,
    category: t.category ?? 'ACADEMIC',
  }));

  const contacts = Array.isArray(parsed.contacts)
    ? parsed.contacts
    : Array.isArray(parsed.classmates)
      ? (parsed.classmates as FollowUpAppData['contacts'])
      : seed.contacts;

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return ensureMonthlyDadAllowance(
    {
      ...seed,
      ...parsed,
      config: {
        ...seed.config,
        ...(parsed.config ?? {}),
        includeSaturday: parsed.config?.includeSaturday ?? true,
        manualAttendancePercent: parsed.config?.manualAttendancePercent ?? 100,
        semesterTotalHours: parsed.config?.semesterTotalHours ?? 0,
        examStartDateIso: parsed.config?.examStartDateIso ?? '',
        examEndDateIso: parsed.config?.examEndDateIso ?? '',
      },
      subjects: baseSubjects,
      periods: basePeriods,
      routineBlocks: baseRoutine,
      syllabi: baseSyllabi,
      exams: parsed.exams ?? seed.exams,
      examGapSchedules: parsed.examGapSchedules ?? {},
      calendarNotes: parsed.calendarNotes ?? seed.calendarNotes,
      todos,
      dailyHabits:
        Array.isArray(parsed.dailyHabits) && parsed.dailyHabits.length > 0
          ? parsed.dailyHabits
          : createDefaultDailyHabits(),
      foodCatalog:
        Array.isArray(parsed.foodCatalog) && parsed.foodCatalog.length > 0
          ? parsed.foodCatalog
          : createDefaultFoodCatalog(),
      foodLogs: Array.isArray(parsed.foodLogs) ? parsed.foodLogs : [],
      waterLogs: Array.isArray(parsed.waterLogs) ? parsed.waterLogs : [],
      workoutExercises:
        Array.isArray(parsed.workoutExercises) && parsed.workoutExercises.length > 0
          ? parsed.workoutExercises
          : createDefaultWorkoutExercises(),
      workoutHistoryDates: Array.isArray(parsed.workoutHistoryDates) ? parsed.workoutHistoryDates : [],
      expenseConfig: parsed.expenseConfig
        ? {
            monthlyDadAllowance: Number(parsed.expenseConfig.monthlyDadAllowance ?? 1000),
            dadAllowanceEnabled: parsed.expenseConfig.dadAllowanceEnabled !== false,
            creditedMonths: Array.isArray(parsed.expenseConfig.creditedMonths)
              ? parsed.expenseConfig.creditedMonths
              : [],
          }
        : seed.expenseConfig,
      expenseEntries: Array.isArray(parsed.expenseEntries) ? parsed.expenseEntries : seed.expenseEntries,
      questionBankItems:
        Array.isArray(parsed.questionBankItems) && parsed.questionBankItems.length > 0
          ? parsed.questionBankItems.map((item) => ({
              ...item,
              unitNumber: Math.min(5, Math.max(1, Number(item.unitNumber) || 1)),
              marks: Math.max(1, Math.round(Number(item.marks) || 2)),
              btLevel: typeof item.btLevel === 'string' ? item.btLevel : '',
              notes: typeof item.notes === 'string' ? item.notes : '',
              isCompleted: Boolean(item.isCompleted),
              createdAtEpochMillis: Number(item.createdAtEpochMillis) || 0,
              updatedAtEpochMillis: Number(item.updatedAtEpochMillis) || 0,
            }))
          : createDefaultQuestionBank(),
      contacts,
      zonePoints,
      locationTimeWindows: {
        ...DEFAULT_LOCATION_TIME_WINDOWS,
        ...(parsed.locationTimeWindows ?? {}),
      },
      currentWidgetActivity: parsed.currentWidgetActivity ?? seed.currentWidgetActivity,
      widgetActivityStartedAtEpochMillis: parsed.widgetActivityStartedAtEpochMillis ?? null,
      autoLogScheduleEnabled: parsed.autoLogScheduleEnabled ?? true,
      dailyGoalCalories: Number(parsed.dailyGoalCalories) || 2100,
      dailyGoalProtein: Number(parsed.dailyGoalProtein) || 75,
      dailyGoalWaterMl: Number(parsed.dailyGoalWaterMl) || 3000,
      waterBottleSizeMl: Number(parsed.waterBottleSizeMl) || 500,
      backendUrl: parsed.backendUrl ?? seed.backendUrl,
      activeTimer: {
        ...seed.activeTimer,
        ...(parsed.activeTimer ?? {}),
        targetSeconds: Number(parsed.activeTimer?.targetSeconds) || 0,
      },
    },
    todayIso
  );
}

export function loadAppData(): FollowUpAppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveAppData(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<FollowUpAppData>;
    const seed = createSeedData();
    const migrated = migrateLoadedState(parsed, seed);
    saveAppData(migrated);
    return migrated;
  } catch {
    const seed = createSeedData();
    saveAppData(seed);
    return seed;
  }
}

export function saveAppData(data: FollowUpAppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const SYNC_META_KEY = 'dawn_sync_meta_v1';

export interface SyncMeta {
  sectionUpdatedAt: Record<string, number>;
  deletedIds: Record<string, string[]>;
}

const SYNC_ID_COLLECTIONS = [
  'subjects',
  'periods',
  'routineBlocks',
  'exams',
  'calendarNotes',
  'todos',
  'dailyHabits',
  'foodCatalog',
  'foodLogs',
  'waterLogs',
  'workoutExercises',
  'timeLogs',
  'sharedNotes',
  'journalEntries',
  'expenseEntries',
  'questionBankItems',
  'contacts',
] as const;

const SYNC_MAP_SECTIONS = ['attendanceRecords', 'examGapSchedules'] as const;

const SYNC_TRACKED_SECTIONS = [
  ...SYNC_ID_COLLECTIONS,
  ...SYNC_MAP_SECTIONS,
  'syllabi',
  'zonePoints',
  'workoutHistoryDates',
  'expenseConfig',
  'config',
  'activeTimer',
  'currentWidgetActivity',
  'widgetActivityStartedAtEpochMillis',
  'autoLogScheduleEnabled',
  'dailyGoalCalories',
  'dailyGoalProtein',
  'dailyGoalWaterMl',
  'waterBottleSizeMl',
  'activeLocation',
  'locationTimeWindows',
] as const;

export function loadSyncMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    if (!raw) return { sectionUpdatedAt: {}, deletedIds: {} };
    const parsed = JSON.parse(raw) as Partial<SyncMeta>;
    return {
      sectionUpdatedAt:
        parsed.sectionUpdatedAt && typeof parsed.sectionUpdatedAt === 'object'
          ? { ...parsed.sectionUpdatedAt }
          : {},
      deletedIds:
        parsed.deletedIds && typeof parsed.deletedIds === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.deletedIds).map(([k, v]) => [k, Array.isArray(v) ? [...v] : []])
            )
          : {},
    };
  } catch {
    return { sectionUpdatedAt: {}, deletedIds: {} };
  }
}

export function saveSyncMeta(meta: SyncMeta): void {
  try {
    localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordLocalChangesForSync(
  prev: FollowUpAppData,
  next: FollowUpAppData,
  nowMs: number = Date.now()
): SyncMeta {
  const meta = loadSyncMeta();
  const prevRec = prev as unknown as Record<string, unknown>;
  const nextRec = next as unknown as Record<string, unknown>;

  for (const section of SYNC_TRACKED_SECTIONS) {
    if (
      prevRec[section] !== nextRec[section] &&
      JSON.stringify(prevRec[section]) !== JSON.stringify(nextRec[section])
    ) {
      meta.sectionUpdatedAt[section] = Math.max(meta.sectionUpdatedAt[section] ?? 0, nowMs);
    }
  }

  for (const col of SYNC_ID_COLLECTIONS) {
    const prevItems = (prevRec[col] as Array<{ id?: string }> | undefined) ?? [];
    const nextItems = (nextRec[col] as Array<{ id?: string }> | undefined) ?? [];
    const nextIds = new Set(nextItems.map((item) => item?.id).filter((id): id is string => Boolean(id)));
    const existingDeleted = new Set((meta.deletedIds[col] ?? []).filter((id) => !nextIds.has(id)));
    for (const item of prevItems) {
      if (item?.id && !nextIds.has(item.id)) {
        existingDeleted.add(item.id);
      }
    }
    if (existingDeleted.size > 0) {
      meta.deletedIds[col] = Array.from(existingDeleted);
    } else {
      delete meta.deletedIds[col];
    }
  }

  for (const mapKey of SYNC_MAP_SECTIONS) {
    const prevMap = (prevRec[mapKey] as Record<string, unknown> | undefined) ?? {};
    const nextMap = (nextRec[mapKey] as Record<string, unknown> | undefined) ?? {};
    const nextKeys = new Set(Object.keys(nextMap));
    const existingDeleted = new Set((meta.deletedIds[mapKey] ?? []).filter((k) => !nextKeys.has(k)));
    for (const key of Object.keys(prevMap)) {
      if (!nextKeys.has(key)) {
        existingDeleted.add(key);
      }
    }
    if (existingDeleted.size > 0) {
      meta.deletedIds[mapKey] = Array.from(existingDeleted);
    } else {
      delete meta.deletedIds[mapKey];
    }
  }

  saveSyncMeta(meta);
  return meta;
}

export function applyCloudStateSnapshot(
  localData: FollowUpAppData,
  cloudPayload: Record<string, unknown> | null | undefined,
  dirtySections?: Set<string>
): FollowUpAppData {
  if (!cloudPayload || Object.keys(cloudPayload).length === 0) {
    return localData;
  }

  const raw: Record<string, unknown> = { ...localData };
  const localRec = localData as unknown as Record<string, unknown>;

  for (const [key, value] of Object.entries(cloudPayload)) {
    if (
      value === undefined ||
      key === 'classmates' ||
      key === 'backendUrl' ||
      key === 'laptopSyncEndpoint' ||
      key === 'appSecret' ||
      key === 'lastSyncedLabel' ||
      key === 'gpsAutoTrackingEnabled' ||
      key === 'privateVault' ||
      key === 'vaultData'
    ) {
      continue;
    }
    if (dirtySections?.has(key)) continue;
    raw[key] = value;
  }

  if (
    !dirtySections?.has('contacts') &&
    !Array.isArray(cloudPayload.contacts) &&
    Array.isArray(cloudPayload.classmates)
  ) {
    raw.contacts = cloudPayload.classmates;
  }

  if (Array.isArray(raw.subjects)) {
    raw.subjects = (raw.subjects as Array<Record<string, unknown>>).map((subj) => {
      if (typeof subj?.colorHex === 'number') {
        const hex = ((subj.colorHex >>> 0) & 0xffffff).toString(16).padStart(6, '0').toUpperCase();
        return { ...subj, colorHex: `#${hex}` };
      }
      return subj;
    });
  }

  const migrated = migrateLoadedState(raw as Partial<FollowUpAppData>, createSeedData());
  return {
    ...migrated,
    sharedNotes: dirtySections?.has('sharedNotes')
      ? (localRec.sharedNotes as FollowUpAppData['sharedNotes'])
      : migrated.sharedNotes.map((n) => ({ ...n, syncStatus: 'SYNCED' })),
    backendUrl: localData.backendUrl,
    appSecret: localData.appSecret,
    lastSyncedLabel: localData.lastSyncedLabel,
    gpsAutoTrackingEnabled: localData.gpsAutoTrackingEnabled,
  };
}

export function mergeSyncMetaFromCloud(
  serverSectionUpdatedAt: Record<string, number> | undefined,
  flushedDeletedIds: Record<string, string[]>
): SyncMeta {
  const current = loadSyncMeta();
  for (const [bucket, flushedList] of Object.entries(flushedDeletedIds)) {
    const flushedSet = new Set(flushedList);
    const remaining = (current.deletedIds[bucket] ?? []).filter((id) => !flushedSet.has(id));
    if (remaining.length > 0) {
      current.deletedIds[bucket] = remaining;
    } else {
      delete current.deletedIds[bucket];
    }
  }
  if (serverSectionUpdatedAt && typeof serverSectionUpdatedAt === 'object') {
    for (const [section, ts] of Object.entries(serverSectionUpdatedAt)) {
      const numericTs = Number(ts) || 0;
      if (numericTs > (current.sectionUpdatedAt[section] ?? 0)) {
        current.sectionUpdatedAt[section] = numericTs;
      }
    }
  }
  saveSyncMeta(current);
  return current;
}

export async function pullAppStateFromBackend(
  backendUrl: string,
  appSecret: string
): Promise<{
  ok: boolean;
  payload?: Record<string, unknown> | null;
  sectionUpdatedAt?: Record<string, number>;
  updatedAtEpochMillis?: number;
  message: string;
}> {
  const baseUrl = resolveBackendBaseUrl(backendUrl);
  if (!baseUrl) {
    return { ok: false, message: 'Enter your Backend URL in Settings first.' };
  }
  try {
    const res = await fetch(`${baseUrl}/sync/state`, {
      method: 'GET',
      headers: {
        'x-app-secret': appSecret.trim(),
      },
    });
    const raw = (await res.json()) as {
      error?: string;
      payload?: Record<string, unknown> | null;
      sectionUpdatedAt?: Record<string, number>;
      updatedAtEpochMillis?: number;
    };
    if (!res.ok) {
      return { ok: false, message: raw.error ?? `Cloud pull failed (${res.status})` };
    }
    return {
      ok: true,
      payload: raw.payload ?? null,
      sectionUpdatedAt: raw.sectionUpdatedAt ?? {},
      updatedAtEpochMillis: raw.updatedAtEpochMillis ?? 0,
      message: 'Pulled latest Dawn cloud state.',
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error pulling cloud state.',
    };
  }
}

export async function syncAppStateWithBackend(
  backendUrl: string,
  appSecret: string,
  data: FollowUpAppData,
  metaInput?: SyncMeta
): Promise<{
  ok: boolean;
  payload?: Record<string, unknown>;
  sectionUpdatedAt?: Record<string, number>;
  updatedAtEpochMillis?: number;
  flushedDeletedIds: Record<string, string[]>;
  message: string;
}> {
  const baseUrl = resolveBackendBaseUrl(backendUrl);
  const meta = metaInput ?? loadSyncMeta();
  const flushedDeletedIds = Object.fromEntries(
    Object.entries(meta.deletedIds).map(([k, v]) => [k, [...v]])
  );
  if (!baseUrl) {
    return {
      ok: false,
      flushedDeletedIds: {},
      message: 'Enter your Backend URL in Settings first.',
    };
  }
  const { backendUrl: _b, appSecret: _s, lastSyncedLabel: _l, ...syncPayload } = data;
  try {
    const res = await fetch(`${baseUrl}/sync/state`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-app-secret': appSecret.trim(),
      },
      body: JSON.stringify({
        payload: syncPayload,
        deletedIds: flushedDeletedIds,
        sectionUpdatedAt: meta.sectionUpdatedAt,
      }),
    });
    const raw = (await res.json()) as {
      ok?: boolean;
      error?: string;
      payload?: Record<string, unknown>;
      sectionUpdatedAt?: Record<string, number>;
      updatedAtEpochMillis?: number;
    };
    if (!res.ok || !raw.ok) {
      return {
        ok: false,
        flushedDeletedIds: {},
        message: raw.error ?? `Cloud sync failed (${res.status})`,
      };
    }
    return {
      ok: true,
      payload: raw.payload,
      sectionUpdatedAt: raw.sectionUpdatedAt ?? {},
      updatedAtEpochMillis: raw.updatedAtEpochMillis ?? Date.now(),
      flushedDeletedIds,
      message: 'Synced all Dawn data with cloud.',
    };
  } catch (err) {
    return {
      ok: false,
      flushedDeletedIds: {},
      message: err instanceof Error ? err.message : 'Network error syncing with cloud.',
    };
  }
}

export function resetAppData(): FollowUpAppData {
  const seed = createSeedData();
  saveAppData(seed);
  return seed;
}

export async function testBackendConnection(
  backendUrl: string,
  appSecret: string
): Promise<{ ok: boolean; message: string }> {
  const base = resolveBackendBaseUrl(backendUrl);
  try {
    const healthRes = await fetch(`${base}/health`);
    if (!healthRes.ok) {
      return { ok: false, message: `Health check failed with HTTP ${healthRes.status} at ${base}` };
    }
    const storageHeader =
      healthRes.headers.get('x-dawn-storage') ?? healthRes.headers.get('x-followup-storage');

    const headers: Record<string, string> = {};
    if (appSecret.trim()) headers['x-app-secret'] = appSecret.trim();

    const authRes = await fetch(`${base}/notes`, { headers });
    if (authRes.status === 401) {
      return {
        ok: false,
        message: `Server reachable at ${base}, but x-app-secret was rejected (401). Check APP_SECRET.`,
      };
    }
    if (!authRes.ok) {
      return { ok: false, message: `Notes check failed with HTTP ${authRes.status}` };
    }
    return {
      ok: true,
      message: `Connected to cloud backend ${base} (${storageHeader ?? 'ready'})!`,
    };
  } catch {
    return {
      ok: false,
      message: `Cannot reach ${base}. Verify your Render/cloud URL and internet connection.`,
    };
  }
}

export async function syncNotesWithBackend(
  backendUrl: string,
  appSecret: string,
  localNotes: SharedNote[],
  deletedIds: string[] = []
): Promise<{ ok: boolean; notes?: SharedNote[]; message: string }> {
  const base = resolveBackendBaseUrl(backendUrl);

  try {
    const headers: Record<string, string> = {
      'content-type': 'application/json',
    };
    if (appSecret.trim()) {
      headers['x-app-secret'] = appSecret.trim();
    }

    const res = await fetch(`${base}/notes/sync`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ notes: localNotes, deletedIds }),
    });

    if (res.status === 401) {
      return {
        ok: false,
        message: 'Sync failed (401 Unauthorized) — check App Secret in Settings.',
      };
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return {
        ok: false,
        message: errBody.error || `Sync server responded with HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as { notes?: SharedNote[] };
    return {
      ok: true,
      notes: data.notes ?? localNotes.map((n) => ({ ...n, syncStatus: 'SYNCED' })),
      message: `Synced ${(data.notes ?? localNotes).length} note(s) with cloud backend (${base}).`,
    };
  } catch {
    return {
      ok: false,
      message: `Backend unreachable at ${base} — notes kept locally as Pending Sync.`,
    };
  }
}

export async function fetchLatestWatchGpsFromBackend(
  backendUrl: string,
  appSecret: string
): Promise<{
  ok: boolean;
  reading?: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    speedMps: number | null;
    source: string;
    timestampEpochMillis: number;
  } | null;
  message: string;
}> {
  const base = resolveBackendBaseUrl(backendUrl);
  try {
    const headers: Record<string, string> = {};
    if (appSecret.trim()) headers['x-app-secret'] = appSecret.trim();
    const res = await fetch(`${base}/location/latest`, { headers });
    if (!res.ok) {
      return { ok: false, message: `Watch GPS fetch failed (HTTP ${res.status})` };
    }
    const body = (await res.json()) as {
      reading?: {
        latitude: number;
        longitude: number;
        accuracyMeters: number;
        speedMps: number | null;
        source: string;
        timestampEpochMillis: number;
      } | null;
    };
    if (!body.reading) {
      return { ok: true, reading: null, message: 'No watch GPS reading uploaded to backend yet.' };
    }
    return {
      ok: true,
      reading: body.reading,
      message: `Fetched ${body.reading.source} GPS (${body.reading.latitude.toFixed(4)}, ${body.reading.longitude.toFixed(4)}).`,
    };
  } catch {
    return { ok: false, message: `Backend unreachable at ${base}.` };
  }
}

export async function extractExamTimetableViaBackend(
  backendUrl: string,
  appSecret: string,
  payload: {
    imageBase64?: string;
    mimeType?: string;
    rawText?: string;
    subjects: SubjectInfo[];
    defaultExamType: ExamType;
  }
): Promise<{ ok: boolean; drafts?: ParsedExamDraft[]; message: string }> {
  const base = resolveBackendBaseUrl(backendUrl);
  try {
    const headers: Record<string, string> = {
      'content-type': 'application/json',
    };
    if (appSecret.trim()) {
      headers['x-app-secret'] = appSecret.trim();
    }
    const res = await fetch(`${base}/ocr/exam-timetable`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        imageBase64: payload.imageBase64 ?? '',
        mimeType: payload.mimeType ?? 'image/jpeg',
        rawText: payload.rawText ?? '',
        subjects: payload.subjects.map((s) => ({
          id: s.id,
          code: s.code,
          shortName: s.shortName,
          name: s.name,
        })),
      }),
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return {
        ok: false,
        message: errBody.error || `OCR endpoint returned HTTP ${res.status}`,
      };
    }
    const body = (await res.json()) as {
      examType?: ExamType;
      exams?: {
        dateIso?: string;
        subjectId?: string;
        subjectCode?: string;
        subjectName?: string;
        title?: string;
        examType?: ExamType;
        startTime?: string;
        endTime?: string;
        hall?: string;
        seat?: string;
      }[];
    };
    const drafts: ParsedExamDraft[] = (body.exams ?? [])
      .filter((e) => Boolean(e.dateIso))
      .map((e, idx) => ({
        id: `ocr_${Date.now()}_${idx}`,
        subjectId: e.subjectId ?? '',
        customSubjectName: e.subjectId ? '' : e.subjectName || e.subjectCode || 'Exam',
        title: e.title || e.subjectName || 'Scheduled Exam',
        examType: e.examType || body.examType || payload.defaultExamType,
        dateIso: e.dateIso || '',
        startTime: e.startTime || '09:30',
        endTime: e.endTime || '11:00',
        hall: '',
        seat: '',
      }));
    return { ok: true, drafts, message: `Extracted ${drafts.length} exam(s) via OCR.` };
  } catch {
    return {
      ok: false,
      message: `Backend OCR unreachable at ${base}. Use Smart Text Paste or Manual Entry below.`,
    };
  }
}

export interface CoachChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export async function fetchCoachMessages(
  backendUrl: string,
  appSecret: string
): Promise<CoachChatMessage[]> {
  const base = resolveBackendBaseUrl(backendUrl);
  if (!base || !appSecret.trim()) return [];
  try {
    const res = await fetch(`${base}/messages`, {
      headers: { 'x-app-secret': appSecret.trim() },
    });
    if (!res.ok) return [];
    const body = (await res.json()) as {
      messages?: Array<{ role?: string; text?: string; createdAt?: string }>;
    };
    return (body.messages ?? [])
      .filter((m) => typeof m.text === 'string' && m.text.trim().length > 0)
      .map((m, idx) => ({
        id: `srv_${idx}_${m.createdAt ?? ''}`,
        role: m.role === 'model' ? 'assistant' : 'user',
        text: m.text ?? '',
      }));
  } catch {
    return [];
  }
}

export async function clearCoachMessages(
  backendUrl: string,
  appSecret: string
): Promise<void> {
  const base = resolveBackendBaseUrl(backendUrl);
  if (!base || !appSecret.trim()) return;
  try {
    await fetch(`${base}/messages`, {
      method: 'DELETE',
      headers: { 'x-app-secret': appSecret.trim() },
    });
  } catch {
    // ignore network failure
  }
}

export async function sendCoachMessage(
  backendUrl: string,
  appSecret: string,
  text: string,
  contextSummary: string
): Promise<{ reply: string; viaBackend: boolean }> {
  const base = resolveBackendBaseUrl(backendUrl);
  if (base && appSecret.trim()) {
    try {
      const res = await fetch(`${base}/chat`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-app-secret': appSecret.trim(),
        },
        body: JSON.stringify({ message: text, contextSummary }),
      });
      if (res.ok) {
        const body = (await res.json()) as { reply?: string };
        if (body.reply) {
          return { reply: body.reply, viaBackend: true };
        }
      }
    } catch {
      // Fall back to direct offline coach guidance
    }
  }

  return {
    viaBackend: false,
    reply: [
      `Offline Discipline Coach (using live local status):`,
      ``,
      contextSummary,
      ``,
      `Do this 1 step right now:`,
      `1. Hit "Start 5m Spark" on Today for your top Next Move — do not open other tabs for 5 minutes.`,
      `2. Finish any remaining Daily Habits before sleeping.`,
      `3. Switch your activity chip whenever you move between Study / Coding / Break / Sleep so hours track automatically.`,
    ].join('\n'),
  };
}
