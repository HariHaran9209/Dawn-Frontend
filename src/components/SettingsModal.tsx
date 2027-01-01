import React, { useState } from 'react';
import { RefreshCw, Trash2, X } from 'lucide-react';
import { resolveSubjectTotalPeriods } from '../domain/dayOrderEngine';
import {
  EXAM_GAP_MODE_LABELS,
  EXAM_TYPE_LABELS,
  ExamGapMode,
  FollowUpAppData,
} from '../types/planner';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: FollowUpAppData;
  onUpdateData: (updater: (prev: FollowUpAppData) => FollowUpAppData) => void;
  onTestBackend: () => void;
  onSyncNotes: () => void;
  onNotify: (msg: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  data,
  onUpdateData,
  onTestBackend,
  onSyncNotes,
  onNotify,
}) => {
  const [section, setSection] = useState<'EXAMS_GAPS' | 'CYCLE_ATT' | 'LABS' | 'GPS_CLOUD'>('EXAMS_GAPS');
  const [newUnitCourseId, setNewUnitCourseId] = useState('phylab');
  const [newUnitTitle, setNewUnitTitle] = useState('');
  const [newConceptText, setNewConceptText] = useState('');
  const [newGapDate, setNewGapDate] = useState('');
  const [newGapSubjId, setNewGapSubjId] = useState(data.subjects[0]?.id ?? 'mc');

  if (!isOpen) return null;

  const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));
  const gapList = Object.values(data.examGapSchedules ?? {}).sort((a, b) =>
    a.dateIso.localeCompare(b.dateIso)
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 760 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div>
            <h3 className="section-title">Settings &amp; Edit Controls</h3>
            <p className="section-subtitle">
              Edit exam gap days, Day-Order anchor, manual attendance %, lab syllabi, GPS windows, or Cloud sync
            </p>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="chip-row">
          {(
            [
              ['EXAMS_GAPS', 'Exam Gaps & Exams'],
              ['CYCLE_ATT', 'Day-Order & Attendance %'],
              ['LABS', 'Labs & Periods'],
              ['GPS_CLOUD', 'GPS Windows & Cloud'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip ${section === id ? 'active' : ''}`}
              onClick={() => setSection(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {section === 'EXAMS_GAPS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
              Edit Exam Gap Days ({gapList.length})
            </div>
            {gapList.length === 0 ? (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No exam gap days recorded yet. Upload an Exam Timetable or add a gap date below.
              </div>
            ) : (
              gapList.map((gap) => (
                <div
                  key={gap.dateIso}
                  style={{
                    background: 'var(--surface-variant)',
                    borderRadius: 12,
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div className="section-header" style={{ alignItems: 'center' }}>
                    <strong>{gap.dateIso}</strong>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() =>
                        onUpdateData((d) => {
                          const next = { ...d.examGapSchedules };
                          delete next[gap.dateIso];
                          return { ...d, examGapSchedules: next };
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="chip-row">
                    {(['COACHING_CLASS', 'REGULAR_CLASS', 'STUDY_HOLIDAY'] as ExamGapMode[]).map(
                      (mode) => (
                        <button
                          key={mode}
                          type="button"
                          className={`chip ${gap.mode === mode ? 'active' : ''}`}
                          onClick={() =>
                            onUpdateData((d) => ({
                              ...d,
                              examGapSchedules: {
                                ...d.examGapSchedules,
                                [gap.dateIso]: { ...gap, mode },
                              },
                            }))
                          }
                        >
                          {EXAM_GAP_MODE_LABELS[mode]}
                        </button>
                      )
                    )}
                  </div>
                  {gap.mode === 'COACHING_CLASS' && (
                    <select
                      className="select"
                      value={gap.coachingSubjectId}
                      onChange={(e) => {
                        const subj = subjectMap.get(e.target.value);
                        onUpdateData((d) => ({
                          ...d,
                          examGapSchedules: {
                            ...d.examGapSchedules,
                            [gap.dateIso]: {
                              ...gap,
                              coachingSubjectId: e.target.value,
                              coachingSubjectName: subj?.name ?? e.target.value,
                            },
                          },
                        }));
                      }}
                    >
                      {data.subjects
                        .filter((s) => s.id !== 'lib')
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            Coaching Subject: {s.name}
                          </option>
                        ))}
                    </select>
                  )}
                </div>
              ))
            )}

            <div className="grid-2">
              <input
                type="date"
                className="input"
                value={newGapDate}
                onChange={(e) => setNewGapDate(e.target.value)}
              />
              <select
                className="select"
                value={newGapSubjId}
                onChange={(e) => setNewGapSubjId(e.target.value)}
              >
                {data.subjects
                  .filter((s) => s.id !== 'lib')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shortName} — {s.name}
                    </option>
                  ))}
              </select>
            </div>
            <button
              type="button"
              className="btn"
              disabled={!newGapDate}
              onClick={() => {
                const subj = subjectMap.get(newGapSubjId);
                onUpdateData((d) => ({
                  ...d,
                  examGapSchedules: {
                    ...d.examGapSchedules,
                    [newGapDate]: {
                      dateIso: newGapDate,
                      mode: 'COACHING_CLASS',
                      coachingSubjectId: newGapSubjId,
                      coachingSubjectName: subj?.name ?? newGapSubjId,
                    },
                  },
                }));
                setNewGapDate('');
                onNotify('Added gap day override.');
              }}
            >
              Add / Override Gap Day
            </button>

            <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: 8 }}>
              Edit Scheduled Exams ({data.exams.length})
            </div>
            {data.exams.map((ex) => (
              <div
                key={ex.id}
                style={{
                  background: 'var(--surface-variant)',
                  borderRadius: 12,
                  padding: 10,
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr auto',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <input
                  type="date"
                  className="input"
                  value={ex.dateIso}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      exams: d.exams.map((item) =>
                        item.id === ex.id ? { ...item, dateIso: e.target.value } : item
                      ),
                    }))
                  }
                />
                <select
                  className="select"
                  value={ex.subjectId}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      exams: d.exams.map((item) =>
                        item.id === ex.id ? { ...item, subjectId: e.target.value } : item
                      ),
                    }))
                  }
                >
                  {data.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {EXAM_TYPE_LABELS[ex.examType]} • {s.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() =>
                    onUpdateData((d) => ({
                      ...d,
                      exams: d.exams.filter((item) => item.id !== ex.id),
                    }))
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {section === 'CYCLE_ATT' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="grid-2">
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Fixed Semester Total Hours (0 = sum subject totals)
                </label>
                <input
                  type="number"
                  min="0"
                  className="input"
                  value={data.config.semesterTotalHours ?? 0}
                  onChange={(e) => {
                    const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                    onUpdateData((d) => ({
                      ...d,
                      config: { ...d.config, semesterTotalHours: val },
                    }));
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Target Attendance % (50–95)
                </label>
                <input
                  type="number"
                  min="50"
                  max="95"
                  className="input"
                  value={data.config.attendanceTargetPercent}
                  onChange={(e) => {
                    const val = Math.max(50, Math.min(95, Math.round(Number(e.target.value) || 75)));
                    onUpdateData((d) => ({
                      ...d,
                      config: { ...d.config, attendanceTargetPercent: val },
                    }));
                  }}
                />
              </div>
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Manual Fallback Attendance % (used when total is 0 and no leaves logged)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                className="input"
                value={data.config.manualAttendancePercent}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                  onUpdateData((d) => ({
                    ...d,
                    config: { ...d.config, manualAttendancePercent: val },
                  }));
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                Subject Total Periods (leave deduction denominator)
              </div>
              <div className="grid-2">
                {data.subjects.map((subj) => (
                  <div
                    key={subj.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      background: 'var(--surface-variant)',
                      borderRadius: 10,
                      padding: '6px 10px',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{subj.shortName}</span>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      style={{ width: 82, padding: '4px 8px' }}
                      value={resolveSubjectTotalPeriods(data, subj)}
                      onChange={(e) => {
                        const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                        onUpdateData((d) => ({
                          ...d,
                          subjects: d.subjects.map((s) =>
                            s.id === subj.id ? { ...s, baselineTotal: val } : s
                          ),
                        }));
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="grid-2">
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Day-Order Anchor Date
                </label>
                <input
                  type="date"
                  className="input"
                  value={data.config.anchorDateIso}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      config: { ...d.config, anchorDateIso: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Anchor Day Order (1–{data.config.cycleLength})
                </label>
                <input
                  type="number"
                  min={1}
                  max={data.config.cycleLength}
                  className="input"
                  value={data.config.anchorDayOrder}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      config: {
                        ...d.config,
                        anchorDayOrder: Math.max(
                          1,
                          Math.min(d.config.cycleLength, Number(e.target.value) || 1)
                        ),
                      },
                    }))
                  }
                />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={data.config.includeSaturday}
                onChange={(e) =>
                  onUpdateData((d) => ({
                    ...d,
                    config: { ...d.config, includeSaturday: e.target.checked },
                  }))
                }
              />
              Include Saturdays in Day-th Order rotations (enabled by default)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={data.autoLogScheduleEnabled !== false}
                onChange={(e) =>
                  onUpdateData((d) => ({
                    ...d,
                    autoLogScheduleEnabled: e.target.checked,
                  }))
                }
              />
              Auto-log completed Classes &amp; Bus Commute into Time Log on active days
            </label>
            <div className="grid-2">
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Daily Calorie Goal (kcal)
                </label>
                <input
                  type="number"
                  min="800"
                  className="input"
                  value={data.dailyGoalCalories ?? 2100}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      dailyGoalCalories: Math.max(800, Number(e.target.value) || 2100),
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Daily Protein Goal (g)
                </label>
                <input
                  type="number"
                  min="20"
                  className="input"
                  value={data.dailyGoalProtein ?? 75}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      dailyGoalProtein: Math.max(20, Number(e.target.value) || 75),
                    }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {section === 'LABS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Enter total periods and syllabus units/concepts for Physics Laboratory, EG and EB Laboratory, or any course.
            </div>
            <select
              className="select"
              value={newUnitCourseId}
              onChange={(e) => setNewUnitCourseId(e.target.value)}
            >
              {data.syllabi.map((s) => (
                <option key={s.subjectId} value={s.subjectId}>
                  {s.courseTitle || s.subjectId} ({s.totalPeriods ?? 0} periods)
                </option>
              ))}
            </select>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Total Periods for Selected Course
              </label>
              <input
                type="number"
                className="input"
                value={
                  data.syllabi.find((s) => s.subjectId === newUnitCourseId)?.totalPeriods ?? 0
                }
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value) || 0);
                  onUpdateData((d) => ({
                    ...d,
                    syllabi: d.syllabi.map((s) =>
                      s.subjectId === newUnitCourseId ? { ...s, totalPeriods: val } : s
                    ),
                  }));
                }}
              />
            </div>
            <input
              className="input"
              placeholder="New Unit Title (e.g. Lab Experiments)"
              value={newUnitTitle}
              onChange={(e) => setNewUnitTitle(e.target.value)}
            />
            <textarea
              className="textarea"
              rows={3}
              placeholder="Concepts / Exercises (one per line or semicolon-separated)"
              value={newConceptText}
              onChange={(e) => setNewConceptText(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={!newConceptText.trim()}
              onClick={() => {
                const parts = newConceptText
                  .split(/[\n;]+/)
                  .map((p) => p.trim())
                  .filter(Boolean);
                onUpdateData((d) => ({
                  ...d,
                  syllabi: d.syllabi.map((s) => {
                    if (s.subjectId !== newUnitCourseId) return s;
                    const unitNum = s.units.length + 1;
                    const unitId = `${s.subjectId}_u${Date.now()}`;
                    return {
                      ...s,
                      units: [
                        ...s.units,
                        {
                          id: unitId,
                          unitNumber: unitNum,
                          title: newUnitTitle.trim(),
                          topics: parts.map((title, idx) => ({
                            id: `${unitId}_t${idx}`,
                            title,
                            isCompleted: false,
                            isCollegeCompleted: false,
                            isPersonalCompleted: false,
                            examTag: '',
                            estimatedMinutes: 45,
                          })),
                        },
                      ],
                    };
                  }),
                }));
                setNewUnitTitle('');
                setNewConceptText('');
                onNotify('Added unit & concepts to course syllabus.');
              }}
            >
              Add Unit &amp; Concepts to Course
            </button>
          </div>
        )}

        {section === 'GPS_CLOUD' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Location Time Windows</div>
            <div className="grid-2">
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Home/Outside Evening Start
                </label>
                <input
                  className="input"
                  value={data.locationTimeWindows.homeEveningStart}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      locationTimeWindows: {
                        ...d.locationTimeWindows,
                        homeEveningStart: e.target.value,
                      },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Morning Home Cutoff / Bus Start
                </label>
                <input
                  className="input"
                  value={data.locationTimeWindows.homeMorningEnd}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      locationTimeWindows: {
                        ...d.locationTimeWindows,
                        homeMorningEnd: e.target.value,
                        morningBusStart: e.target.value,
                      },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  College Start (Bus End)
                </label>
                <input
                  className="input"
                  value={data.locationTimeWindows.collegeStart}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      locationTimeWindows: {
                        ...d.locationTimeWindows,
                        collegeStart: e.target.value,
                        morningBusEnd: e.target.value,
                      },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  College End (Evening Bus Start)
                </label>
                <input
                  className="input"
                  value={data.locationTimeWindows.collegeEnd}
                  onChange={(e) =>
                    onUpdateData((d) => ({
                      ...d,
                      locationTimeWindows: {
                        ...d.locationTimeWindows,
                        collegeEnd: e.target.value,
                        eveningBusStart: e.target.value,
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 6 }}>
              Cloud / Render Backend Sync
            </div>
            <input
              className="input"
              placeholder="Cloud / Render Backend URL"
              value={data.backendUrl}
              onChange={(e) => onUpdateData((d) => ({ ...d, backendUrl: e.target.value }))}
            />
            <input
              className="input"
              placeholder="App Secret (APP_SECRET)"
              value={data.appSecret}
              onChange={(e) => onUpdateData((d) => ({ ...d, appSecret: e.target.value }))}
            />
            <div className="chip-row">
              <button type="button" className="btn" onClick={onTestBackend}>
                Test Cloud Server
              </button>
              <button type="button" className="btn btn-primary" onClick={onSyncNotes}>
                <RefreshCw size={15} /> Sync All Data Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
