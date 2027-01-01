import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Dumbbell, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { FollowUpAppData } from '../types/planner';
import { formatIsoDate } from '../domain/dayOrderEngine';

interface WorkoutsPanelProps {
  data: FollowUpAppData;
  onToggleExercise: (exerciseId: string) => void;
  onCompleteWorkoutSession: () => void;
  onAddExercise: (
    name: string,
    targetSpec: string,
    notes: string,
    isTimerBased: boolean,
    defaultSeconds: number
  ) => void;
  onDeleteExercise: (exerciseId: string) => void;
}

export const WorkoutsPanel: React.FC<WorkoutsPanelProps> = ({
  data,
  onToggleExercise,
  onCompleteWorkoutSession,
  onAddExercise,
  onDeleteExercise,
}) => {
  const todayIso = formatIsoDate(new Date());
  const exercises = data.workoutExercises;
  const doneCount = exercises.filter((e) => e.completedDateIso === todayIso).length;
  const totalCount = exercises.length;
  const pct = totalCount === 0 ? 0 : Math.round((doneCount * 100) / totalCount);

  const [plankTargetSec, setPlankTargetSec] = useState(30);
  const [plankRemainingSec, setPlankRemainingSec] = useState(30);
  const [plankRunning, setPlankRunning] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [exName, setExName] = useState('');
  const [exTarget, setExTarget] = useState('');
  const [exNotes, setExNotes] = useState('');

  useEffect(() => {
    if (!plankRunning) return undefined;
    const id = window.setInterval(() => {
      setPlankRemainingSec((prev) => {
        if (prev <= 1) {
          setPlankRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [plankRunning]);

  return (
    <>
      <div className="hero-widget-card" style={{ cursor: 'default' }}>
        <div className="section-header">
          <div>
            <h3 className="section-title">Home Workout Routine</h3>
            <p className="section-subtitle">
              {doneCount} of {totalCount} exercises done today • Synced with Constant Daily To-Dos
            </p>
          </div>
          <span className="pill">{data.workoutHistoryDates.length} day(s) completed</span>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
        </div>

        <div className="chip-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onCompleteWorkoutSession}
          >
            <Dumbbell size={15} />
            {doneCount === totalCount && totalCount > 0
              ? 'Workout Done Today ✓'
              : 'Complete Workout & Log'}
          </button>
          <button type="button" className="btn" onClick={() => setShowAddModal(true)}>
            <Plus size={15} /> Add Exercise
          </button>
        </div>
      </div>

      {/* Plank Hold Countdown */}
      <div className="card">
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div>
            <h3 className="section-title">Plank Hold Timer</h3>
            <p className="section-subtitle">20–40 seconds, adding 5 seconds each week</p>
          </div>
          <span className="metric-value">{plankRemainingSec}s</span>
        </div>
        <div className="chip-row">
          {[20, 25, 30, 35, 40].map((sec) => (
            <button
              key={sec}
              type="button"
              className={`chip ${plankTargetSec === sec ? 'active' : ''}`}
              onClick={() => {
                setPlankRunning(false);
                setPlankTargetSec(sec);
                setPlankRemainingSec(sec);
              }}
            >
              {sec}s
            </button>
          ))}
        </div>
        <div className="chip-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (plankRemainingSec <= 0) setPlankRemainingSec(plankTargetSec);
              setPlankRunning((r) => !r);
            }}
          >
            {plankRunning ? <Pause size={15} /> : <Play size={15} />}
            {plankRunning ? 'Pause' : 'Start Plank'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPlankRunning(false);
              setPlankRemainingSec(plankTargetSec);
            }}
          >
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </div>

      {/* Exercise Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {exercises.map((ex) => {
          const isDone = ex.completedDateIso === todayIso;
          return (
            <div
              key={ex.id}
              className="card"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
              onClick={() => onToggleExercise(ex.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                {isDone ? (
                  <CheckCircle2 size={20} color="var(--text-muted)" />
                ) : (
                  <Circle size={20} color="var(--accent)" />
                )}
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      textDecoration: isDone ? 'line-through' : 'none',
                      color: isDone ? 'var(--text-muted)' : 'var(--text)',
                    }}
                  >
                    {ex.name}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {ex.targetSpec}
                  </div>
                  {ex.notes && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {ex.notes}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteExercise(ex.id);
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Workout Exercise</h3>
            <input
              className="input"
              placeholder="Exercise name"
              value={exName}
              onChange={(e) => setExName(e.target.value)}
            />
            <input
              className="input"
              placeholder="Target (e.g. 15 reps or 30s)"
              value={exTarget}
              onChange={(e) => setExTarget(e.target.value)}
            />
            <input
              className="input"
              placeholder="Form notes (optional)"
              value={exNotes}
              onChange={(e) => setExNotes(e.target.value)}
            />
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!exName.trim()}
                onClick={() => {
                  onAddExercise(
                    exName,
                    exTarget.trim() || '12-15 reps',
                    exNotes,
                    false,
                    0
                  );
                  setExName('');
                  setExTarget('');
                  setExNotes('');
                  setShowAddModal(false);
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
