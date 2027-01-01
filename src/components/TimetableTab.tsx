import React, { useMemo, useState } from 'react';
import {
  FileText,
  PauseCircle,
  Plus,
  Sparkles,
  Timer,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ClassStatusNow,
  NextExamCountdown,
  addDaysIso,
  formatDurationHms,
  formatIsoDate,
  getFullWeekday,
  getShortWeekday,
  resolveDaySchedule,
  timeToSeconds,
} from '../domain/dayOrderEngine';
import {
  ParsedExamDraft,
  detectExamGaps,
  parseExamTimetableText,
} from '../domain/examTimetableParser';
import { extractExamTimetableViaBackend } from '../data/storage';
import {
  CollegeLeaveCycleRule,
  EXAM_GAP_MODE_LABELS,
  EXAM_TYPE_LABELS,
  ExamGapDay,
  ExamGapMode,
  ExamItem,
  ExamPauseMode,
  ExamType,
  FollowUpAppData,
  TIME_CATEGORIES,
  TimeCategory,
} from '../types/planner';

export type TimetableSubTab = 'TODAY' | 'ALL_DAYS' | 'EXAMS';

interface TimetableTabProps {
  data: FollowUpAppData;
  subTab: TimetableSubTab;
  onSelectSubTab: (t: TimetableSubTab) => void;
  classStatus: ClassStatusNow;
  effectiveNow: Date;
  nextExam: NextExamCountdown | null;
  onAddRoutine: (
    title: string,
    startTime: string,
    endTime: string,
    category: TimeCategory,
    locationHint: string
  ) => void;
  onAddPeriod: (
    dayOrder: number,
    subjectId: string,
    startTime: string,
    endTime: string
  ) => void;
  onDeletePeriod: (periodId: string) => void;
  onSetCycleLength: (len: number) => void;
  onSetIncludeSaturday: (inc: boolean) => void;
  onSetCollegeLeaveRule: (rule: CollegeLeaveCycleRule) => void;
  onUpdateExamWindow: (
    mode: ExamPauseMode,
    startDateIso: string,
    endDateIso: string
  ) => void;
  onAddExam: (
    subjectId: string,
    customSubjectName: string,
    title: string,
    examType: ExamType,
    dateIso: string,
    startTime: string,
    endTime: string,
    pausesDayCycle: boolean
  ) => void;
  onBulkAddExams: (exams: Omit<ExamItem, 'id'>[], gapDays: ExamGapDay[]) => void;
  onDeleteExam: (examId: string) => void;
  onNotify: (msg: string) => void;
}

async function fileToCompressedBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

  if (!file.type.startsWith('image/')) {
    return { base64: dataUrl, mimeType: file.type || 'image/jpeg' };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ base64: dataUrl, mimeType: file.type || 'image/jpeg' });
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve({
        base64: canvas.toDataURL('image/jpeg', 0.85),
        mimeType: 'image/jpeg',
      });
    };
    img.onerror = () => resolve({ base64: dataUrl, mimeType: file.type || 'image/jpeg' });
    img.src = dataUrl;
  });
}

export const TimetableTab: React.FC<TimetableTabProps> = ({
  data,
  subTab,
  onSelectSubTab,
  classStatus,
  effectiveNow,
  nextExam,
  onAddRoutine,
  onAddPeriod,
  onDeletePeriod,
  onSetCycleLength,
  onSetIncludeSaturday,
  onSetCollegeLeaveRule,
  onUpdateExamWindow,
  onAddExam,
  onBulkAddExams,
  onDeleteExam,
  onNotify,
}) => {
  const todayIso = formatIsoDate(new Date());
  const effectiveIso = formatIsoDate(effectiveNow);
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));

  const [dayOffset, setDayOffset] = useState(0);
  const [selectedDayOrder, setSelectedDayOrder] = useState(
    classStatus.todaySchedule.dayOrder ?? 1
  );

  // Modals state
  const [showRoutineModal, setShowRoutineModal] = useState(false);
  const [rtTitle, setRtTitle] = useState('');
  const [rtStart, setRtStart] = useState('19:30');
  const [rtEnd, setRtEnd] = useState('20:30');
  const [rtCat, setRtCat] = useState<TimeCategory>('STUDY');
  const [rtLoc, setRtLoc] = useState('Home');

  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [pSubj, setPSubj] = useState(data.subjects[0]?.id ?? 'eg');
  const [pStart, setPStart] = useState('15:40');
  const [pEnd, setPEnd] = useState('16:30');

  const [showExamModal, setShowExamModal] = useState(false);
  const [exSubj, setExSubj] = useState(data.subjects[0]?.id ?? 'mc');
  const [exCustomSubj, setExCustomSubj] = useState('');
  const [exTitle, setExTitle] = useState('Units 1-2 Syllabus');
  const [exType, setExType] = useState<ExamType>('CIA_1');
  const [exDate, setExDate] = useState(addDaysIso(todayIso, 5));
  const [exStart, setExStart] = useState('09:30');
  const [exEnd, setExEnd] = useState('11:00');
  const [exPauses, setExPauses] = useState(true);

  // OCR / Bulk Timetable Builder modal state
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [ocrText, setOcrText] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [builderDefaultType, setBuilderDefaultType] = useState<ExamType>('CIA_1');
  const [drafts, setDrafts] = useState<ParsedExamDraft[]>([]);
  const [gapOverrides, setGapOverrides] = useState<Record<string, ExamGapDay>>({});

  const detectedGaps = useMemo(() => {
    const auto = detectExamGaps(drafts, data.config, data.subjects);
    return auto.map((g) => gapOverrides[g.dateIso] ?? g);
  }, [drafts, data.config, data.subjects, gapOverrides]);

  const selectedDateIso = addDaysIso(todayIso, dayOffset);
  const selectedSchedule = resolveDaySchedule(data, selectedDateIso, todayIso);
  const selectedRecord = data.attendanceRecords[selectedDateIso];

  type TimelineItem =
    | { kind: 'CLASS'; startTime: string; period: (typeof data.periods)[number] }
    | { kind: 'ROUTINE'; startTime: string; block: (typeof data.routineBlocks)[number] };

  const timelineItems: TimelineItem[] = [
    ...(selectedSchedule.status === 'ACTIVE'
      ? selectedSchedule.periods.map((period) => ({
          kind: 'CLASS' as const,
          startTime: period.startTime,
          period,
        }))
      : []),
    ...data.routineBlocks.map((block) => ({
      kind: 'ROUTINE' as const,
      startTime: block.startTime,
      block,
    })),
  ].sort((a, b) => timeToSeconds(a.startTime) - timeToSeconds(b.startTime));

  const openBuilderWithEmptyRows = () => {
    const startBase = data.config.examStartDateIso || addDaysIso(todayIso, 5);
    const initialRows: ParsedExamDraft[] = data.subjects
      .filter((s) => s.id !== 'lib' && !s.id.endsWith('lab'))
      .map((s, idx) => ({
        id: `manual_${Date.now()}_${idx}`,
        subjectId: s.id,
        customSubjectName: '',
        title: s.name,
        examType: builderDefaultType,
        dateIso: addDaysIso(startBase, idx),
        startTime: builderDefaultType === 'SEMESTER' ? '10:00' : '09:30',
        endTime: builderDefaultType === 'SEMESTER' ? '13:00' : '11:00',
        hall: '',
        seat: '',
      }));
    setDrafts(initialRows);
    setGapOverrides({});
    setShowBuilderModal(true);
  };

  const handleOcrImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrLoading(true);
    try {
      const { base64, mimeType } = await fileToCompressedBase64(file);
      const res = await extractExamTimetableViaBackend(data.backendUrl, data.appSecret, {
        imageBase64: base64,
        mimeType,
        rawText: ocrText,
        subjects: data.subjects,
        defaultExamType: builderDefaultType,
      });
      if (res.ok && res.drafts && res.drafts.length > 0) {
        setDrafts(res.drafts);
        setGapOverrides({});
        const gaps = detectExamGaps(res.drafts, data.config, data.subjects);
        onNotify(
          gaps.length > 0
            ? `${res.message} Detected ${gaps.length} gap day(s) — choose Coaching or Regular class below.`
            : res.message
        );
      } else {
        onNotify(res.message);
      }
    } finally {
      setOcrLoading(false);
      e.target.value = '';
    }
  };

  const handleParseTextOffline = () => {
    const parsed = parseExamTimetableText(ocrText, data.subjects, builderDefaultType);
    if (parsed.length === 0) {
      onNotify('No exam dates found in text. Try format: 2026-12-10 MA23101 Matrices 09:30-11:00');
      return;
    }
    setDrafts(parsed);
    setGapOverrides({});
    const gaps = detectExamGaps(parsed, data.config, data.subjects);
    onNotify(
      gaps.length > 0
        ? `Parsed ${parsed.length} exam(s) and detected ${gaps.length} gap day(s) below.`
        : `Parsed ${parsed.length} exam row(s) from text.`
    );
  };

  return (
    <>
      <div className="subtabs">
        {(
          [
            ['TODAY', 'Today (Day-to-Day)'],
            ['ALL_DAYS', `All Days (Day 1–${data.config.cycleLength})`],
            ['EXAMS', 'Exams & Timer'],
          ] as [TimetableSubTab, string][]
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

      {subTab === 'TODAY' && (
        <>
          <div className="chip-row">
            {[-1, 0, 1, 2, 3, 4].map((offset) => {
              const iso = addDaysIso(todayIso, offset);
              const info = resolveDaySchedule(data, iso, todayIso);
              const dayLabel =
                offset === -1
                  ? 'Yesterday'
                  : offset === 0
                    ? 'Today'
                    : offset === 1
                      ? 'Tomorrow'
                      : `${getShortWeekday(iso)} ${iso.slice(8)}`;
              const tag =
                info.status === 'ACTIVE'
                  ? `D${info.dayOrder}`
                  : info.status === 'COLLEGE_LEAVE'
                    ? 'Leave'
                    : info.status === 'EXAM_PAUSED'
                      ? info.examOnDay
                        ? subjectMap.get(info.examOnDay.subjectId)?.shortName ?? 'Exam'
                        : info.gapDayInfo?.mode === 'COACHING_CLASS'
                          ? 'Coaching'
                          : 'Exam'
                      : 'Off';
              return (
                <button
                  key={offset}
                  type="button"
                  className={`chip ${dayOffset === offset ? 'active' : ''}`}
                  onClick={() => setDayOffset(offset)}
                >
                  {dayLabel} • {tag}
                </button>
              );
            })}
          </div>

          <div className="card">
            <div className="section-header">
              <div>
                <h3 className="section-title">
                  {selectedSchedule.status === 'ACTIVE'
                    ? `Day ${selectedSchedule.dayOrder} Order + Personal Routine`
                    : selectedSchedule.status === 'COLLEGE_LEAVE'
                      ? 'College Leave (Day Cycle Rotated)'
                      : selectedSchedule.status === 'EXAM_PAUSED'
                        ? selectedSchedule.examOnDay
                          ? `Exam Day • ${EXAM_TYPE_LABELS[selectedSchedule.examOnDay.examType]}`
                          : selectedSchedule.gapDayInfo?.mode === 'COACHING_CLASS'
                            ? 'Exam Gap — Coaching Class'
                            : `Day Cycle Paused (${selectedSchedule.examPauseReason ?? 'Exams'})`
                        : 'Sunday Personal Routine'}
                </h3>
                <p className="section-subtitle">
                  {getFullWeekday(selectedDateIso)}, {selectedDateIso}
                </p>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => setShowRoutineModal(true)}
              >
                <Plus size={15} />
                Add Routine
              </button>
            </div>

            {selectedSchedule.examOnDay && (
              <div
                style={{
                  background: 'var(--surface-variant)',
                  border: '1px solid var(--outline-strong)',
                  borderLeft: '2px solid var(--accent)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 14px',
                }}
              >
                <div style={{ fontWeight: 600, color: 'var(--accent)' }}>
                  {selectedSchedule.examOnDay.customSubjectName?.trim() ||
                    subjectMap.get(selectedSchedule.examOnDay.subjectId)?.name ||
                    selectedSchedule.examOnDay.subjectId}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {selectedSchedule.examOnDay.title} • {selectedSchedule.examOnDay.startTime}–
                  {selectedSchedule.examOnDay.endTime}
                </div>
              </div>
            )}

            {selectedSchedule.gapDayInfo?.mode === 'COACHING_CLASS' && (
              <div
                style={{
                  background: 'var(--surface-variant)',
                  border: '1px solid var(--outline-strong)',
                  borderLeft: '2px solid var(--primary)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 14px',
                }}
              >
                <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                  Coaching Class: {selectedSchedule.gapDayInfo.coachingSubjectName}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Assigned for next day&apos;s exam (editable in Settings)
                </div>
              </div>
            )}

            {selectedRecord?.leaveType && (
              <div>
                <span className="pill pill-primary">
                  {selectedRecord.leaveType}: {selectedRecord.note}
                </span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {timelineItems.map((item) => {
              if (item.kind === 'ROUTINE') {
                const { block } = item;
                const cat = TIME_CATEGORIES[block.category];
                return (
                  <div
                    key={block.id}
                    className="card"
                    style={{
                      background: 'var(--surface-variant)',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 2,
                          height: 36,
                          borderRadius: 1,
                          background: 'var(--outline-strong)',
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {block.startTime} – {block.endTime} • {cat.label}
                        </div>
                        <div style={{ fontWeight: 600 }}>{block.title}</div>
                      </div>
                    </div>
                    {block.locationHint && <span className="pill">{block.locationHint}</span>}
                  </div>
                );
              }

              const { period } = item;
              const subj = subjectMap.get(period.subjectId);
              const isCurrent =
                selectedDateIso === effectiveIso &&
                classStatus.currentClass?.period.id === period.id;
              const isNext =
                selectedDateIso === effectiveIso &&
                classStatus.nextClass?.period.id === period.id;

              return (
                <div
                  key={period.id}
                  className="card"
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderColor: isCurrent
                      ? 'var(--accent)'
                      : isNext
                        ? 'var(--outline-strong)'
                        : 'var(--outline)',
                    background: isCurrent ? 'var(--surface-elevated)' : 'var(--surface)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 2,
                        height: 44,
                        borderRadius: 1,
                        background: isCurrent ? 'var(--accent)' : 'var(--outline-strong)',
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                          {period.startTime} – {period.endTime}
                        </span>
                        {isCurrent && (
                          <span className="pill pill-mint">
                            NOW • {formatDurationHms(classStatus.remainingSecondsInCurrent)} left
                          </span>
                        )}
                        {!isCurrent && isNext && <span className="pill pill-primary">NEXT</span>}
                        {period.isLab && <span className="pill pill-amber">LAB</span>}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                        {subj?.name ?? period.subjectId}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Period {period.periodNumber}
                        {subj?.faculty ? ` • ${subj.faculty}` : ''}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {subTab === 'ALL_DAYS' && (
        <>
          <div className="section-header">
            <div className="chip-row">
              {Array.from({ length: data.config.cycleLength }, (_, i) => i + 1).map((order) => (
                <button
                  key={order}
                  type="button"
                  className={`chip ${selectedDayOrder === order ? 'active' : ''}`}
                  onClick={() => setSelectedDayOrder(order)}
                >
                  Day {order}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setShowPeriodModal(true)}>
              <Plus size={15} />
              Add Period to Day {selectedDayOrder}
            </button>
          </div>

          <div className="grid-auto">
            {data.periods
              .filter((p) => p.dayOrder === selectedDayOrder)
              .slice()
              .sort((a, b) => timeToSeconds(a.startTime) - timeToSeconds(b.startTime))
              .map((period) => {
                const subj = subjectMap.get(period.subjectId);
                return (
                  <div key={period.id} className="card">
                    <div className="section-header">
                      <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600 }}>
                          P{period.periodNumber} • {period.startTime} – {period.endTime}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                          {subj?.name ?? period.subjectId}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {subj?.code}
                          {subj?.faculty ? ` • ${subj.faculty}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => onDeletePeriod(period.id)}
                        title="Delete period"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Day-th Order Cycle Rules</h3>
                <p className="section-subtitle">
                  Paavai B.E-CSE-B uses a 6-day cycle (Day I–VI) with Saturdays included
                </p>
              </div>
            </div>
            <div className="chip-row">
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Cycle Length:</span>
              {[4, 5, 6].map((len) => (
                <button
                  key={len}
                  type="button"
                  className={`chip ${data.config.cycleLength === len ? 'active' : ''}`}
                  onClick={() => onSetCycleLength(len)}
                >
                  {len} Days
                </button>
              ))}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={data.config.includeSaturday}
                onChange={(e) => onSetIncludeSaturday(e.target.checked)}
              />
              Include Saturdays as working college days
            </label>
            <div className="chip-row">
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>On College Leave:</span>
              <button
                type="button"
                className={`chip ${
                  data.config.collegeLeaveRule === 'ROTATE_ADVANCE' ? 'active' : ''
                }`}
                onClick={() => onSetCollegeLeaveRule('ROTATE_ADVANCE')}
              >
                Rotate / Advance Cycle
              </button>
              <button
                type="button"
                className={`chip ${
                  data.config.collegeLeaveRule === 'CARRY_FORWARD' ? 'active' : ''
                }`}
                onClick={() => onSetCollegeLeaveRule('CARRY_FORWARD')}
              >
                Carry Forward Day Order
              </button>
            </div>
          </div>
        </>
      )}

      {subTab === 'EXAMS' && (
        <>
          <div
            className="card"
            style={{
              background: 'var(--surface-elevated)',
              borderColor: 'var(--outline-strong)',
              borderLeft: '2px solid var(--accent)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)', fontWeight: 600, fontSize: '0.78rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>
              <Timer size={15} />
              TIMER TILL NEXT EXAM
            </div>
            {nextExam ? (
              <>
                <div style={{ fontSize: '2rem', fontWeight: 600, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                  {formatDurationHms(nextExam.remainingSeconds)}
                </div>
                <div style={{ fontWeight: 600 }}>
                  {EXAM_TYPE_LABELS[nextExam.exam.examType]} •{' '}
                  {nextExam.exam.customSubjectName?.trim() ||
                    nextExam.subject?.name ||
                    nextExam.exam.subjectId}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {nextExam.exam.dateIso} • {nextExam.exam.startTime}–{nextExam.exam.endTime}
                </div>
              </>
            ) : (
              <div>No upcoming exams scheduled.</div>
            )}
          </div>

          <div className="card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Exam Phase &amp; Prior Start Date</h3>
                <p className="section-subtitle">
                  Set an exam start date in advance (even before the timetable arrives). Day-Order pauses from Start Date onward.
                </p>
              </div>
            </div>
            <div className="chip-row">
              {(
                [
                  ['NONE', 'Regular Classes'],
                  ['CIA', 'CIA Exam Window'],
                  ['SEMESTER', 'Semester Exam Window'],
                ] as [ExamPauseMode, string][]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={`chip ${data.config.examPauseMode === mode ? 'active' : ''}`}
                  onClick={() =>
                    onUpdateExamWindow(
                      mode,
                      mode === 'NONE' ? '' : data.config.examStartDateIso || addDaysIso(todayIso, 3),
                      mode === 'NONE' ? '' : data.config.examEndDateIso
                    )
                  }
                >
                  {mode !== 'NONE' && <PauseCircle size={14} />}
                  {label}
                </button>
              ))}
            </div>
            {data.config.examPauseMode !== 'NONE' && (
              <div className="grid-2">
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Initial Exam Start Date (Required)
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={data.config.examStartDateIso}
                    onChange={(e) =>
                      onUpdateExamWindow(
                        data.config.examPauseMode,
                        e.target.value,
                        data.config.examEndDateIso
                      )
                    }
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Exam End Date (Optional)
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={data.config.examEndDateIso}
                    onChange={(e) =>
                      onUpdateExamWindow(
                        data.config.examPauseMode,
                        data.config.examStartDateIso,
                        e.target.value
                      )
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div className="section-header">
            <div>
              <h3 className="section-title">Exam Timetable</h3>
              <p className="section-subtitle">
                {data.exams.length} exam(s) assigned • OCR detects gaps automatically (edit anytime in Settings)
              </p>
            </div>
            <div className="chip-row">
              <button type="button" className="btn" onClick={openBuilderWithEmptyRows}>
                <Upload size={15} />
                Upload OCR / Bulk Entry
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowExamModal(true)}
              >
                <Plus size={15} />
                Add Single Exam
              </button>
            </div>
          </div>

          {Object.values(data.examGapSchedules ?? {}).length > 0 && (
            <div className="card">
              <div className="section-header">
                <div>
                  <h4 className="section-title" style={{ fontSize: '0.95rem' }}>
                    Exam Gap Day Assignments
                  </h4>
                  <p className="section-subtitle">
                    To edit any gap day later, open Settings from the top bar
                  </p>
                </div>
              </div>
              <div className="grid-auto">
                {Object.values(data.examGapSchedules)
                  .slice()
                  .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
                  .map((gap) => (
                    <div
                      key={gap.dateIso}
                      style={{
                        background: 'var(--surface-variant)',
                        borderRadius: 12,
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                        {gap.dateIso} ({getShortWeekday(gap.dateIso)})
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                        {EXAM_GAP_MODE_LABELS[gap.mode]}
                      </div>
                      {gap.mode === 'COACHING_CLASS' && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--mint)' }}>
                          Subject: {gap.coachingSubjectName}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div className="grid-auto">
            {data.exams
              .slice()
              .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
              .map((exam) => {
                const subj = subjectMap.get(exam.subjectId);
                return (
                  <div key={exam.id} className="card">
                    <div className="section-header">
                      <div className="chip-row">
                        <span className="pill pill-purple">{EXAM_TYPE_LABELS[exam.examType]}</span>
                        {exam.pausesDayCycle && <span className="pill">Pauses Cycle</span>}
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => onDeleteExam(exam.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div style={{ fontWeight: 700 }}>
                      {exam.customSubjectName?.trim() || subj?.name || exam.subjectId}{' '}
                      {subj?.code ? `(${subj.code})` : ''}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {exam.title}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--primary)' }}>
                      {exam.dateIso} • {exam.startTime}–{exam.endTime}
                    </div>
                  </div>
                );
              })}
          </div>
        </>
      )}

      {showRoutineModal && (
        <div className="modal-backdrop" onClick={() => setShowRoutineModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Personal Routine Block</h3>
            <input
              className="input"
              placeholder="Activity title"
              value={rtTitle}
              onChange={(e) => setRtTitle(e.target.value)}
            />
            <div className="grid-2">
              <input
                className="input"
                value={rtStart}
                onChange={(e) => setRtStart(e.target.value)}
                placeholder="Start (HH:mm)"
              />
              <input
                className="input"
                value={rtEnd}
                onChange={(e) => setRtEnd(e.target.value)}
                placeholder="End (HH:mm)"
              />
            </div>
            <input
              className="input"
              placeholder="Location hint (Home / Bus / College)"
              value={rtLoc}
              onChange={(e) => setRtLoc(e.target.value)}
            />
            <div className="chip-row">
              {(Object.keys(TIME_CATEGORIES) as TimeCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${rtCat === cat ? 'active' : ''}`}
                  onClick={() => setRtCat(cat)}
                >
                  {TIME_CATEGORIES[cat].label}
                </button>
              ))}
            </div>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowRoutineModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!rtTitle.trim()}
                onClick={() => {
                  onAddRoutine(rtTitle, rtStart, rtEnd, rtCat, rtLoc);
                  setRtTitle('');
                  setShowRoutineModal(false);
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {showPeriodModal && (
        <div className="modal-backdrop" onClick={() => setShowPeriodModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Period to Day {selectedDayOrder}</h3>
            <div className="chip-row">
              {data.subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip ${pSubj === s.id ? 'active' : ''}`}
                  onClick={() => setPSubj(s.id)}
                >
                  {s.shortName}
                </button>
              ))}
            </div>
            <div className="grid-2">
              <input className="input" value={pStart} onChange={(e) => setPStart(e.target.value)} />
              <input className="input" value={pEnd} onChange={(e) => setPEnd(e.target.value)} />
            </div>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowPeriodModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onAddPeriod(selectedDayOrder, pSubj, pStart, pEnd);
                  setShowPeriodModal(false);
                }}
              >
                Save Period
              </button>
            </div>
          </div>
        </div>
      )}

      {showExamModal && (
        <div className="modal-backdrop" onClick={() => setShowExamModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Exam</h3>
            <div className="chip-row">
              {data.subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip ${exSubj === s.id ? 'active' : ''}`}
                  onClick={() => {
                    setExSubj(s.id);
                    setExCustomSubj('');
                  }}
                >
                  {s.shortName}
                </button>
              ))}
              <button
                type="button"
                className={`chip ${exSubj === '' ? 'active' : ''}`}
                onClick={() => setExSubj('')}
              >
                Custom
              </button>
            </div>
            {exSubj === '' && (
              <input
                className="input"
                value={exCustomSubj}
                onChange={(e) => setExCustomSubj(e.target.value)}
                placeholder="Custom Subject Name"
              />
            )}
            <div className="chip-row">
              {(Object.keys(EXAM_TYPE_LABELS) as ExamType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${exType === t ? 'active' : ''}`}
                  onClick={() => setExType(t)}
                >
                  {EXAM_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
            <input
              className="input"
              value={exTitle}
              onChange={(e) => setExTitle(e.target.value)}
              placeholder="Syllabus / Exam Title"
            />
            <input
              className="input"
              type="date"
              value={exDate}
              onChange={(e) => setExDate(e.target.value)}
            />
            <div className="grid-2">
              <input className="input" value={exStart} onChange={(e) => setExStart(e.target.value)} />
              <input className="input" value={exEnd} onChange={(e) => setExEnd(e.target.value)} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={exPauses}
                onChange={(e) => setExPauses(e.target.checked)}
              />
              Pause Day-Order cycle on this exam date
            </label>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowExamModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onAddExam(
                    exSubj,
                    exCustomSubj,
                    exTitle,
                    exType,
                    exDate,
                    exStart,
                    exEnd,
                    exPauses
                  );
                  setShowExamModal(false);
                }}
              >
                Add Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {showBuilderModal && (
        <div className="modal-backdrop" onClick={() => setShowBuilderModal(false)}>
          <div
            className="modal-panel"
            style={{ maxWidth: 780 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="section-title">Exam Timetable Import (OCR + Gap Detection)</h3>
            <p className="section-subtitle">
              Upload your exam timetable image or paste text. Any gap days between exams are automatically detected so you can pick Coaching Class (auto-assigned to the next exam&apos;s subject) or Regular Class.
            </p>

            <div className="chip-row">
              {(Object.keys(EXAM_TYPE_LABELS) as ExamType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${builderDefaultType === t ? 'active' : ''}`}
                  onClick={() => {
                    setBuilderDefaultType(t);
                    setDrafts((prev) => prev.map((d) => ({ ...d, examType: t })));
                  }}
                >
                  {EXAM_TYPE_LABELS[t]}
                </button>
              ))}
            </div>

            <div className="card card-variant" style={{ padding: 12 }}>
              <div className="chip-row" style={{ justifyContent: 'space-between' }}>
                <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  <Upload size={15} />
                  {ocrLoading ? 'Running OCR...' : 'Upload Timetable Image (OCR)'}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    disabled={ocrLoading}
                    onChange={(e) => void handleOcrImageUpload(e)}
                  />
                </label>
                <button
                  type="button"
                  className="btn"
                  onClick={handleParseTextOffline}
                  disabled={!ocrText.trim()}
                >
                  <Sparkles size={15} />
                  Auto-Parse Pasted Text (Offline)
                </button>
              </div>
              <textarea
                className="textarea"
                rows={3}
                placeholder={'Optional: paste circular text, e.g.\n10/12/2026 MA23101 Matrices and Calculus 09:30-11:00\n12/12/2026 PH23107 Physics 09:30-11:00'}
                value={ocrText}
                onChange={(e) => setOcrText(e.target.value)}
              />
            </div>

            <div className="section-header" style={{ alignItems: 'center' }}>
              <strong style={{ fontSize: '0.9rem' }}>Exam Rows ({drafts.length})</strong>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  setDrafts((prev) => [
                    ...prev,
                    {
                      id: `row_${Date.now()}`,
                      subjectId: data.subjects[0]?.id ?? '',
                      customSubjectName: '',
                      title: '',
                      examType: builderDefaultType,
                      dateIso: addDaysIso(
                        prev[prev.length - 1]?.dateIso ||
                          data.config.examStartDateIso ||
                          todayIso,
                        1
                      ),
                      startTime: '09:30',
                      endTime: '11:00',
                      hall: '',
                      seat: '',
                    },
                  ])
                }
              >
                <Plus size={14} /> Add Row
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {drafts.map((row, idx) => (
                <div
                  key={row.id}
                  style={{
                    background: 'var(--surface-variant)',
                    borderRadius: 12,
                    padding: 10,
                    display: 'grid',
                    gridTemplateColumns: '140px 1fr 90px 90px auto',
                    gap: 8,
                    alignItems: 'center',
                  }}
                >
                  <input
                    type="date"
                    className="input"
                    value={row.dateIso}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((d, i) => (i === idx ? { ...d, dateIso: e.target.value } : d))
                      )
                    }
                  />
                  <select
                    className="select"
                    value={row.subjectId}
                    onChange={(e) => {
                      const subjId = e.target.value;
                      const subj = subjectMap.get(subjId);
                      setDrafts((prev) =>
                        prev.map((d, i) =>
                          i === idx
                            ? {
                                ...d,
                                subjectId: subjId,
                                title: subj?.name ?? d.title,
                              }
                            : d
                        )
                      );
                    }}
                  >
                    <option value="">Custom Subject</option>
                    {data.subjects
                      .filter((s) => s.id !== 'lib')
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.shortName} ({s.code})
                        </option>
                      ))}
                  </select>
                  <input
                    className="input"
                    value={row.startTime}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((d, i) => (i === idx ? { ...d, startTime: e.target.value } : d))
                      )
                    }
                  />
                  <input
                    className="input"
                    value={row.endTime}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((d, i) => (i === idx ? { ...d, endTime: e.target.value } : d))
                      )
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setDrafts((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={15} />
                  </button>
                  {row.subjectId === '' && (
                    <input
                      className="input"
                      style={{ gridColumn: '1 / -1' }}
                      placeholder="Custom Subject Name"
                      value={row.customSubjectName}
                      onChange={(e) =>
                        setDrafts((prev) =>
                          prev.map((d, i) =>
                            i === idx ? { ...d, customSubjectName: e.target.value } : d
                          )
                        )
                      }
                    />
                  )}
                </div>
              ))}
            </div>

            {detectedGaps.length > 0 && (
              <div
                className="card"
                style={{
                  background: 'var(--surface-variant)',
                  borderColor: 'var(--outline-strong)',
                  padding: 12,
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text)' }}>
                    Exam Gap Days Detected ({detectedGaps.length})
                  </strong>
                  <p className="section-subtitle">
                    Is each gap a Coaching Class (auto-assigned to the next exam&apos;s subject) or a Regular Class?
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {detectedGaps.map((gap) => (
                    <div
                      key={gap.dateIso}
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--outline)',
                        borderRadius: 'var(--radius-sm)',
                        padding: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                          {gap.dateIso} ({getShortWeekday(gap.dateIso)})
                        </span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--mint)' }}>
                          {gap.mode === 'COACHING_CLASS'
                            ? `Coaching: ${gap.coachingSubjectName}`
                            : EXAM_GAP_MODE_LABELS[gap.mode]}
                        </span>
                      </div>
                      <div className="chip-row">
                        {(['COACHING_CLASS', 'REGULAR_CLASS', 'STUDY_HOLIDAY'] as ExamGapMode[]).map(
                          (mode) => (
                            <button
                              key={mode}
                              type="button"
                              className={`chip ${gap.mode === mode ? 'active' : ''}`}
                              onClick={() =>
                                setGapOverrides((prev) => ({
                                  ...prev,
                                  [gap.dateIso]: { ...gap, mode },
                                }))
                              }
                            >
                              {EXAM_GAP_MODE_LABELS[mode]}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowBuilderModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={drafts.length === 0}
                onClick={() => {
                  const toAdd: Omit<ExamItem, 'id'>[] = drafts
                    .filter((d) => Boolean(d.dateIso))
                    .map((d) => ({
                      subjectId: d.subjectId,
                      customSubjectName: d.customSubjectName,
                      title: d.title || 'Scheduled Exam',
                      examType: d.examType,
                      dateIso: d.dateIso,
                      startTime: d.startTime || '09:30',
                      endTime: d.endTime || '11:00',
                      hall: '',
                      seat: '',
                      pausesDayCycle: true,
                    }));
                  onBulkAddExams(toAdd, detectedGaps);
                  setShowBuilderModal(false);
                }}
              >
                <FileText size={15} />
                Assign {drafts.length} Exam(s)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
