import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarCheck,
  CalendarX,
  ChevronLeft,
  ChevronRight,
  Edit3,
  PauseCircle,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import {
  AttendanceSummary,
  addDaysIso,
  diffDaysIso,
  formatIsoDate,
  getFullWeekday,
  getLeaveDayImpact,
  resolveDaySchedule,
} from '../domain/dayOrderEngine';
import {
  CALENDAR_EVENT_CATEGORIES,
  CalendarEventCategory,
  CalendarNote,
  EXAM_TYPE_LABELS,
  FollowUpAppData,
  LeaveType,
} from '../types/planner';

export type AttendanceSubTab = 'TRACKER' | 'CALENDAR';

interface AttendanceTabProps {
  data: FollowUpAppData;
  subTab: AttendanceSubTab;
  onSelectSubTab: (t: AttendanceSubTab) => void;
  summary: AttendanceSummary;
  onMarkCollegeLeave: (dateIso: string, note: string) => void;
  onMarkUnannouncedLeave: (dateIso: string, note: string) => void;
  onMarkUpcomingLeave: (dateIso: string, note: string) => void;
  onMarkAllPresent: (dateIso: string) => void;
  onToggleExamPausedDay: (dateIso: string, paused: boolean, reason: string) => void;
  onSaveCalendarNote: (
    existingId: string | null,
    dateIso: string,
    title: string,
    details: string,
    time: string,
    category: CalendarEventCategory,
    hasReminder: boolean
  ) => void;
  onDeleteCalendarNote: (id: string) => void;
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({
  data,
  subTab,
  onSelectSubTab,
  summary,
  onMarkCollegeLeave,
  onMarkUnannouncedLeave,
  onMarkUpcomingLeave,
  onMarkAllPresent,
  onToggleExamPausedDay,
  onSaveCalendarNote,
  onDeleteCalendarNote,
}) => {
  const todayIso = formatIsoDate(new Date());
  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));

  const [leaveModalType, setLeaveModalType] = useState<LeaveType | null>(null);
  const [leaveDate, setLeaveDate] = useState(todayIso);
  const [leaveNote, setLeaveNote] = useState('');

  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateIso, setSelectedDateIso] = useState(todayIso);

  const [showCalNoteModal, setShowCalNoteModal] = useState(false);
  const [editingCalNote, setEditingCalNote] = useState<CalendarNote | null>(null);
  const [cnDate, setCnDate] = useState(todayIso);
  const [cnTitle, setCnTitle] = useState('');
  const [cnDetails, setCnDetails] = useState('');
  const [cnTime, setCnTime] = useState('');
  const [cnCat, setCnCat] = useState<CalendarEventCategory>('PERSONAL');
  const [cnReminder, setCnReminder] = useState(true);

  const openLeaveModal = (type: LeaveType) => {
    setLeaveModalType(type);
    setLeaveDate(type === 'UPCOMING_LEAVE' ? addDaysIso(todayIso, 1) : todayIso);
    setLeaveNote('');
  };

  const openCalNoteModal = (note: CalendarNote | null, targetDateIso: string) => {
    setEditingCalNote(note);
    setCnDate(note?.dateIso ?? targetDateIso);
    setCnTitle(note?.title ?? '');
    setCnDetails(note?.details ?? '');
    setCnTime(note?.time ?? '');
    setCnCat(note?.category ?? 'PERSONAL');
    setCnReminder(note?.hasReminder ?? true);
    setShowCalNoteModal(true);
  };

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const monthLabel = monthCursor.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells: (string | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      formatIsoDate(new Date(year, month, i + 1))
    ),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  const selectedSchedule = resolveDaySchedule(data, selectedDateIso, todayIso);
  const selectedRecord = data.attendanceRecords[selectedDateIso];
  const selectedDayNotes = data.calendarNotes.filter((n) => n.dateIso === selectedDateIso);
  const leaveModalImpact = leaveModalType ? getLeaveDayImpact(data, leaveDate, todayIso) : null;
  const visibleSubjectStats = summary.subjectStats.filter(
    (s) => s.total > 0 || s.missedHours > 0 || s.upcomingMissedHours > 0
  );
  const percentColor = !summary.usesAutoCalculation
    ? 'var(--mint)'
    : summary.overallPercent >= summary.targetPercent
      ? 'var(--mint)'
      : summary.overallPercent >= summary.targetPercent - 5
        ? 'var(--amber)'
        : 'var(--coral)';
  const upcomingNotes = data.calendarNotes
    .filter((n) => n.dateIso >= todayIso)
    .slice()
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso));

  return (
    <>
      <div className="subtabs">
        <button
          type="button"
          className={`subtab ${subTab === 'TRACKER' ? 'active' : ''}`}
          onClick={() => onSelectSubTab('TRACKER')}
        >
          Leave &amp; Attendance
        </button>
        <button
          type="button"
          className={`subtab ${subTab === 'CALENDAR' ? 'active' : ''}`}
          onClick={() => onSelectSubTab('CALENDAR')}
        >
          In-Built Calendar &amp; Events
        </button>
      </div>

      {subTab === 'TRACKER' && (
        <>
          <div className="card card-variant">
            <div className="section-header">
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700 }}>
                  ATTENDANCE PERCENTAGE
                </div>
                <div
                  style={{
                    fontSize: '2.4rem',
                    fontWeight: 800,
                    color: percentColor,
                  }}
                >
                  {summary.overallPercent.toFixed(1)}%
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {summary.usesAutoCalculation ? (
                    <>
                      <strong>
                        {summary.attended} / {summary.total} periods
                      </strong>{' '}
                      attended • {summary.missedHours} hr{summary.missedHours === 1 ? '' : 's'} missed
                      {!summary.hasFixedSemesterTotal &&
                        ' (using sum of subject totals — set fixed Semester Total Hours in Settings)'}
                    </>
                  ) : (
                    'Manual mode (defaults to 100%) — set Semester Total Hours in Settings or log a leave to auto-calculate.'
                  )}
                </div>
                {summary.usesAutoCalculation && summary.upcomingMissedHours > 0 && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--amber)', marginTop: 4 }}>
                    Projected after upcoming leave{summary.upcomingLeaveCount === 1 ? '' : 's'}:{' '}
                    <strong>{summary.projectedPercent.toFixed(1)}%</strong> ({summary.projectedAttended}{' '}
                    / {summary.projectedTotal} periods, -{summary.upcomingMissedHours}h)
                  </div>
                )}
              </div>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, summary.overallPercent)}%`,
                  background: percentColor,
                }}
              />
            </div>

            <div className="chip-row">
              <span className="pill pill-primary">{summary.collegeLeaveCount} College Leave</span>
              <span className="pill pill-coral">
                {summary.unannouncedLeaveCount} Personal Leave
                {summary.missedHours > 0 ? ` (${summary.missedHours}h)` : ''}
              </span>
              <span className="pill pill-amber">
                {summary.upcomingLeaveCount} Upcoming Leave
                {summary.upcomingMissedHours > 0 ? ` (${summary.upcomingMissedHours}h)` : ''}
              </span>
              <span className="pill">Target {summary.targetPercent}%</span>
            </div>
          </div>

          <div className="card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Subject-Wise Attendance</h3>
                <p className="section-subtitle">
                  Missed periods/hours deducted from each subject&apos;s total periods (edit totals in Settings)
                </p>
              </div>
            </div>
            {visibleSubjectStats.length === 0 ? (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No subject totals or leave hours yet. Set subject total periods in Settings → Day-Order &amp; Attendance %.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {visibleSubjectStats.map((stat) => {
                  const hasTotal = stat.total > 0;
                  const barColor = !hasTotal
                    ? 'var(--primary)'
                    : stat.percent >= summary.targetPercent
                      ? 'var(--mint)'
                      : stat.percent >= summary.targetPercent - 5
                        ? 'var(--amber)'
                        : 'var(--coral)';
                  return (
                    <div
                      key={stat.subject.id}
                      style={{
                        background: 'var(--surface-variant)',
                        borderRadius: 12,
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                            {stat.subject.shortName}
                            <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6, fontSize: '0.8rem' }}>
                              {stat.subject.name}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {hasTotal
                              ? `${stat.attended} / ${stat.total} periods`
                              : 'Set total periods in Settings for %'}
                            {stat.missedHours > 0 ? ` • -${stat.missedHours}h missed` : ''}
                            {stat.upcomingMissedHours > 0
                              ? ` • Projected: ${
                                  hasTotal
                                    ? `${stat.projectedPercent.toFixed(1)}% (-${stat.upcomingMissedHours}h)`
                                    : `-${stat.upcomingMissedHours}h`
                                }`
                              : ''}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', fontWeight: 800, fontSize: '0.96rem', color: barColor }}>
                          {hasTotal ? `${stat.percent.toFixed(1)}%` : `${stat.missedHours}h`}
                        </div>
                      </div>
                      {hasTotal && (
                        <div className="progress-track" style={{ height: 6 }}>
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.min(100, stat.percent)}%`,
                              background: barColor,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Leave Logger</h3>
                <p className="section-subtitle">
                  College leaves rotate Day-Order • Any leave automatically pauses location tracking for that day
                </p>
              </div>
            </div>
            <div className="grid-auto">
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'flex-start', padding: 14, textAlign: 'left' }}
                onClick={() => openLeaveModal('COLLEGE_LEAVE')}
              >
                <CalendarX size={18} color="var(--primary)" />
                <div>
                  <div>1. College Leave (Rotates Cycle)</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                    Holiday / college off — rotates Day Order &amp; pauses GPS
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'flex-start', padding: 14, textAlign: 'left' }}
                onClick={() => openLeaveModal('UNANNOUNCED_LEAVE')}
              >
                <AlertTriangle size={18} color="var(--coral)" />
                <div>
                  <div>2. Personal Leave (Past &amp; Present)</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                    Log today or a past leave — pauses location tracking
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'flex-start', padding: 14, textAlign: 'left' }}
                onClick={() => openLeaveModal('UPCOMING_LEAVE')}
              >
                <Send size={18} color="var(--amber)" />
                <div>
                  <div>3. Upcoming Leave (In Prior)</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                    Schedule a future leave in advance
                  </div>
                </div>
              </button>
            </div>
          </div>
        </>
      )}

      {subTab === 'CALENDAR' && (
        <>
          <div className="grid-2">
            <div className="card">
              <div className="section-header" style={{ alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setMonthCursor(new Date(year, month - 1, 1))}
                >
                  <ChevronLeft size={18} />
                </button>
                <h3 className="section-title">{monthLabel}</h3>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setMonthCursor(new Date(year, month + 1, 1))}
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="calendar-grid">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div
                    key={d}
                    style={{
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      fontWeight: 600,
                    }}
                  >
                    {d}
                  </div>
                ))}
                {calendarCells.map((cellIso, idx) => {
                  if (!cellIso) return <div key={`empty_${idx}`} />;
                  const sched = resolveDaySchedule(data, cellIso, todayIso);
                  const rec = data.attendanceRecords[cellIso];
                  const dayNotes = data.calendarNotes.filter((n) => n.dateIso === cellIso);
                  const isSelected = cellIso === selectedDateIso;
                  const isToday = cellIso === todayIso;
                  const orderTag =
                    sched.status === 'ACTIVE'
                      ? `D${sched.dayOrder}`
                      : sched.status === 'COLLEGE_LEAVE'
                        ? 'CL'
                        : sched.status === 'EXAM_PAUSED'
                          ? sched.examOnDay
                            ? subjectMap.get(sched.examOnDay.subjectId)?.shortName?.slice(0, 4) ?? 'EX'
                            : sched.gapDayInfo?.mode === 'COACHING_CLASS'
                              ? 'CC'
                              : 'EX'
                          : '';

                  let dotColor = 'transparent';
                  if (sched.status === 'EXAM_PAUSED') dotColor = 'var(--purple)';
                  else if (rec?.leaveType === 'COLLEGE_LEAVE') dotColor = 'var(--primary)';
                  else if (rec?.leaveType === 'UNANNOUNCED_LEAVE') dotColor = 'var(--coral)';
                  else if (rec?.leaveType === 'UPCOMING_LEAVE') dotColor = 'var(--amber)';
                  else if (sched.status === 'ACTIVE' && cellIso <= todayIso && rec) {
                    dotColor = 'var(--mint)';
                  }

                  return (
                    <button
                      key={cellIso}
                      type="button"
                      className={`calendar-cell ${isToday ? 'today' : ''} ${
                        isSelected ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedDateIso(cellIso)}
                    >
                      <span style={{ fontSize: '0.84rem', fontWeight: isToday ? 700 : 500 }}>
                        {Number(cellIso.slice(8))}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--primary)' }}>
                        {orderTag}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <span className="dot" style={{ background: dotColor }} />
                        {dayNotes.length > 0 && (
                          <span
                            style={{ fontSize: '0.65rem', lineHeight: 1 }}
                            title={dayNotes.map((n) => n.title).join(', ')}
                          >
                            {CALENDAR_EVENT_CATEGORIES[dayNotes[0].category].emoji}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="chip-row" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span className="dot" style={{ background: 'var(--primary)' }} /> College Leave
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span className="dot" style={{ background: 'var(--coral)' }} /> Personal Leave
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span className="dot" style={{ background: 'var(--amber)' }} /> Upcoming
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span className="dot" style={{ background: 'var(--purple)' }} /> Exam / Coaching
                </span>
                <span>⭐ Personal Note</span>
              </div>
            </div>

            <div className="card">
              <div className="section-header">
                <div>
                  <h3 className="section-title">
                    {selectedDateIso} • {getFullWeekday(selectedDateIso)}
                  </h3>
                  <p className="section-subtitle">
                    {selectedSchedule.status === 'ACTIVE'
                      ? `Day ${selectedSchedule.dayOrder} Order`
                      : selectedSchedule.status === 'COLLEGE_LEAVE'
                        ? `College Leave (Day ${selectedSchedule.rotatedSlotOrder ?? ''} rotated)`
                        : selectedSchedule.status === 'EXAM_PAUSED'
                          ? `${selectedSchedule.examPauseReason ?? 'Exam'}`
                          : 'Sunday Off'}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => openCalNoteModal(null, selectedDateIso)}
                >
                  <Plus size={15} />
                  Mark / Add Note
                </button>
              </div>

              {selectedSchedule.examOnDay && (
                <div
                  style={{
                    background: 'var(--purple-bg)',
                    borderRadius: 12,
                    padding: '8px 12px',
                    fontSize: '0.84rem',
                  }}
                >
                  <strong>
                    {EXAM_TYPE_LABELS[selectedSchedule.examOnDay.examType]}:{' '}
                    {selectedSchedule.examOnDay.customSubjectName?.trim() ||
                      subjectMap.get(selectedSchedule.examOnDay.subjectId)?.name ||
                      selectedSchedule.examOnDay.subjectId}
                  </strong>{' '}
                  • {selectedSchedule.examOnDay.startTime}–{selectedSchedule.examOnDay.endTime}
                </div>
              )}

              {/* Personal Calendar Notes & Reminders for selected day */}
              <div
                style={{
                  background: 'var(--surface-variant)',
                  borderRadius: 14,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                  Personal Notes &amp; Event Markers ({selectedDayNotes.length})
                </div>
                {selectedDayNotes.length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    No personal events marked on this day.
                  </div>
                ) : (
                  selectedDayNotes.map((note) => {
                    const meta = CALENDAR_EVENT_CATEGORIES[note.category];
                    return (
                      <div
                        key={note.id}
                        style={{
                          background: 'var(--surface)',
                          borderRadius: 14,
                          padding: '8px 12px',
                          border: '1px solid var(--outline)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                            {meta.emoji} {note.title}
                            {note.hasReminder && (
                              <span className="pill pill-primary" style={{ marginLeft: 8 }}>
                                <Bell size={11} /> Reminder
                              </span>
                            )}
                          </div>
                          {(note.time || note.details) && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {note.time ? `${note.time} • ` : ''}
                              {note.details}
                            </div>
                          )}
                        </div>
                        <div className="chip-row">
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => openCalNoteModal(note, selectedDateIso)}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => onDeleteCalendarNote(note.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {selectedRecord?.note && (
                <div>
                  <span className="pill">{selectedRecord.note}</span>
                </div>
              )}

              <div className="chip-row">
                <button
                  type="button"
                  className="btn"
                  onClick={() => onMarkAllPresent(selectedDateIso)}
                >
                  <CalendarCheck size={15} />
                  Clear Leave
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => onMarkCollegeLeave(selectedDateIso, 'College Leave')}
                >
                  College Leave ↻
                </button>
                {selectedDateIso <= todayIso ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => onMarkUnannouncedLeave(selectedDateIso, 'Personal Leave')}
                  >
                    Personal Leave
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      onMarkUpcomingLeave(selectedDateIso, 'Upcoming Leave (In Prior)')
                    }
                  >
                    Upcoming Leave
                  </button>
                )}
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    onToggleExamPausedDay(
                      selectedDateIso,
                      !selectedRecord?.isExamPausedDay,
                      'CIA / Semester Exam'
                    )
                  }
                >
                  <PauseCircle size={15} />
                  {selectedRecord?.isExamPausedDay ? 'Unpause Exam Day' : 'Exam Pause Day'}
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Upcoming Marked Events &amp; Personal Reminders</h3>
                <p className="section-subtitle">Personal dates, events, or deadlines</p>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => openCalNoteModal(null, selectedDateIso)}
              >
                <Plus size={14} /> Add Event
              </button>
            </div>
            {upcomingNotes.length === 0 ? (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No upcoming personal events marked yet.
              </div>
            ) : (
              <div className="grid-auto">
                {upcomingNotes.map((note) => {
                  const meta = CALENDAR_EVENT_CATEGORIES[note.category];
                  const daysAway = diffDaysIso(todayIso, note.dateIso);
                  const awayLabel =
                    daysAway === 0
                      ? 'Today'
                      : daysAway === 1
                        ? 'Tomorrow'
                        : `In ${daysAway} days`;
                  return (
                    <div
                      key={note.id}
                      className="card"
                      style={{
                        background: 'var(--surface-variant)',
                        cursor: 'pointer',
                      }}
                      onClick={() => setSelectedDateIso(note.dateIso)}
                    >
                      <div className="section-header">
                        <span className="pill pill-primary">{awayLabel}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {note.dateIso} {note.time ? `• ${note.time}` : ''}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700 }}>
                        {meta.emoji} {note.title}
                      </div>
                      {note.details && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {note.details}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {leaveModalType && (
        <div className="modal-backdrop" onClick={() => setLeaveModalType(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">
              {leaveModalType === 'COLLEGE_LEAVE'
                ? 'College Leave (Rotates Day Cycle)'
                : leaveModalType === 'UNANNOUNCED_LEAVE'
                  ? 'Personal Leave (Past & Present)'
                  : 'Upcoming Leave (In Prior)'}
            </h3>
            <input
              type="date"
              className="input"
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
            />
            {leaveModalImpact && leaveModalType !== 'COLLEGE_LEAVE' && (
              <div
                style={{
                  background: 'var(--surface-variant)',
                  borderRadius: 12,
                  padding: '10px 12px',
                  fontSize: '0.82rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {leaveModalImpact.totalHours > 0 ? (
                  <>
                    <div style={{ fontWeight: 700 }}>
                      Day {leaveModalImpact.schedule.dayOrder} • {leaveModalImpact.totalHours} period
                      {leaveModalImpact.totalHours === 1 ? '' : 's'} will be{' '}
                      {leaveModalType === 'UPCOMING_LEAVE' ? 'projected as missed' : 'deducted'}
                    </div>
                    <div className="chip-row">
                      {leaveModalImpact.bySubject.map((item) => (
                        <span key={item.subjectId} className="pill">
                          {item.shortName}: {item.hours}h
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={{ color: 'var(--text-muted)' }}>
                    No regular classes scheduled on {leaveDate} (0 hours deducted).
                  </div>
                )}
              </div>
            )}
            <input
              className="input"
              placeholder="Reason / Note"
              value={leaveNote}
              onChange={(e) => setLeaveNote(e.target.value)}
            />
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setLeaveModalType(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (leaveModalType === 'COLLEGE_LEAVE') {
                    onMarkCollegeLeave(leaveDate, leaveNote);
                  } else if (leaveModalType === 'UNANNOUNCED_LEAVE') {
                    onMarkUnannouncedLeave(leaveDate, leaveNote);
                  } else {
                    onMarkUpcomingLeave(leaveDate, leaveNote);
                  }
                  setLeaveModalType(null);
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {showCalNoteModal && (
        <div className="modal-backdrop" onClick={() => setShowCalNoteModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">
              {editingCalNote ? 'Edit Calendar Note' : 'Mark Date & Add Personal Note'}
            </h3>
            <input
              type="date"
              className="input"
              value={cnDate}
              onChange={(e) => setCnDate(e.target.value)}
            />
            <input
              className="input"
              placeholder="Event title"
              value={cnTitle}
              onChange={(e) => setCnTitle(e.target.value)}
            />
            <input
              className="input"
              placeholder="Time (optional, e.g. 18:30)"
              value={cnTime}
              onChange={(e) => setCnTime(e.target.value)}
            />
            <textarea
              className="textarea"
              rows={3}
              placeholder="Details / notes..."
              value={cnDetails}
              onChange={(e) => setCnDetails(e.target.value)}
            />
            <div className="chip-row">
              {(Object.keys(CALENDAR_EVENT_CATEGORIES) as CalendarEventCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${cnCat === cat ? 'active' : ''}`}
                  onClick={() => setCnCat(cat)}
                >
                  {CALENDAR_EVENT_CATEGORIES[cat].emoji} {CALENDAR_EVENT_CATEGORIES[cat].label}
                </button>
              ))}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={cnReminder}
                onChange={(e) => setCnReminder(e.target.checked)}
              />
              Show reminder on Today dashboard as date approaches
            </label>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowCalNoteModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!cnTitle.trim() || !cnDate}
                onClick={() => {
                  onSaveCalendarNote(
                    editingCalNote?.id ?? null,
                    cnDate,
                    cnTitle,
                    cnDetails,
                    cnTime,
                    cnCat,
                    cnReminder
                  );
                  setShowCalNoteModal(false);
                }}
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
