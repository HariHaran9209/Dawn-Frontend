import React from 'react';
import { Droplets, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { addDaysIso, formatIsoDate } from '../domain/dayOrderEngine';
import { computeTodayWaterSummary } from '../domain/productivityEngine';
import type { FollowUpAppData } from '../types/planner';

interface WaterTrackerPanelProps {
  data: FollowUpAppData;
  onAddWaterBottle: (amountMl?: number, label?: string) => void;
  onUndoLastWater: () => void;
  onDeleteWaterLog: (id: string) => void;
  onUpdateWaterGoal: (dailyGoalWaterMl: number, waterBottleSizeMl: number) => void;
}

const GOAL_OPTIONS = [2000, 2500, 3000, 3500, 4000];
const BOTTLE_OPTIONS = [250, 500, 750, 1000];

export const WaterTrackerPanel: React.FC<WaterTrackerPanelProps> = ({
  data,
  onAddWaterBottle,
  onUndoLastWater,
  onDeleteWaterLog,
  onUpdateWaterGoal,
}) => {
  const todayIso = formatIsoDate(new Date());
  const summary = computeTodayWaterSummary(data, todayIso);
  const todayLogs = (data.waterLogs ?? [])
    .filter((entry) => entry.dateIso === todayIso)
    .slice()
    .sort((a, b) => b.timestampEpochMillis - a.timestampEpochMillis);

  const remainingMl = Math.max(0, summary.goalMl - summary.totalMl);
  const pct = Math.round(summary.progressRatio * 100);
  const slotCount = Math.max(summary.goalBottles, summary.bottlesCount);

  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const offset = idx - 6;
    const iso = addDaysIso(todayIso, offset);
    const totalMl = (data.waterLogs ?? [])
      .filter((entry) => entry.dateIso === iso)
      .reduce((sum, entry) => sum + (Number(entry.amountMl) || 0), 0);
    return {
      iso,
      isToday: offset === 0,
      dayNum: iso.slice(8, 10),
      totalMl,
      pct: Math.min(100, Math.round((totalMl / summary.goalMl) * 100)),
    };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* 1. Primary Hydration Telemetry + 500 ml Bottle Action */}
      <div className="card card-variant">
        <div className="section-header">
          <div>
            <h3 className="section-title">Daily Hydration</h3>
            <p className="section-subtitle">
              {summary.bottleSizeMl} ml bottle unit — tap each time you finish one
            </p>
          </div>
          <span className="pill pill-primary">
            {summary.bottlesCount} / {summary.goalBottles} BOTTLES
          </span>
        </div>

        <div className="telemetry-grid">
          <div className="telemetry-cell">
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
              LOGGED TODAY
            </span>
            <strong
              className="mono"
              style={{
                fontSize: '1.35rem',
                color: remainingMl === 0 ? 'var(--mint)' : 'var(--accent)',
              }}
            >
              {summary.totalMl} ml
            </strong>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {pct}% of {summary.goalMl} ml
            </span>
          </div>

          <div className="telemetry-cell">
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
              REMAINING
            </span>
            <strong className="mono" style={{ fontSize: '1.35rem' }}>
              {remainingMl === 0 ? 'GOAL HIT' : `${remainingMl} ml`}
            </strong>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {remainingMl === 0
                ? 'Target reached today'
                : `${Math.ceil(remainingMl / summary.bottleSizeMl)} bottle(s) left`}
            </span>
          </div>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${pct}%`,
              background: remainingMl === 0 ? 'var(--mint)' : 'var(--accent)',
            }}
          />
        </div>

        {/* Clickable Bottle Slots */}
        <div className="chip-row">
          {Array.from({ length: slotCount }, (_, idx) => {
            const bottleNum = idx + 1;
            const filled = bottleNum <= summary.bottlesCount;
            return (
              <button
                key={bottleNum}
                type="button"
                className={`chip ${filled ? 'active' : ''}`}
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}
                onClick={() => onAddWaterBottle(summary.bottleSizeMl)}
                title={`Tap to add +${summary.bottleSizeMl} ml`}
              >
                B{bottleNum} · {summary.bottleSizeMl}ml
              </button>
            );
          })}
        </div>

        {/* Primary Add Actions */}
        <div className="chip-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAddWaterBottle(summary.bottleSizeMl)}
          >
            <Droplets size={15} /> + {summary.bottleSizeMl} ml (1 Bottle)
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onAddWaterBottle(
                Math.round(summary.bottleSizeMl / 2),
                `Half Bottle (${Math.round(summary.bottleSizeMl / 2)} ml)`
              )
            }
          >
            <Plus size={14} /> {Math.round(summary.bottleSizeMl / 2)} ml
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onAddWaterBottle(
                summary.bottleSizeMl * 2,
                `2 Bottles (${summary.bottleSizeMl * 2} ml)`
              )
            }
          >
            <Plus size={14} /> {summary.bottleSizeMl * 2} ml
          </button>
          <button
            type="button"
            className="btn"
            disabled={todayLogs.length === 0}
            onClick={onUndoLastWater}
          >
            <RotateCcw size={14} /> Undo Last
          </button>
        </div>
      </div>

      {/* 2. Bottle & Daily Target Config */}
      <div className="grid-2">
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Bottle &amp; Daily Target</h3>
              <p className="section-subtitle">
                Default bottle is 500 ml • Syncs cleanly between phone &amp; web
              </p>
            </div>
          </div>

          <div>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginBottom: 6 }}>
              BOTTLE SIZE
            </div>
            <div className="seg-bar">
              {BOTTLE_OPTIONS.map((ml) => (
                <button
                  key={ml}
                  type="button"
                  className={`seg-item ${summary.bottleSizeMl === ml ? 'active' : ''}`}
                  onClick={() => onUpdateWaterGoal(summary.goalMl, ml)}
                >
                  {ml}ml
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginBottom: 6 }}>
              DAILY GOAL
            </div>
            <div className="seg-bar">
              {GOAL_OPTIONS.map((ml) => (
                <button
                  key={ml}
                  type="button"
                  className={`seg-item ${summary.goalMl === ml ? 'active' : ''}`}
                  onClick={() => onUpdateWaterGoal(ml, summary.bottleSizeMl)}
                >
                  {(ml / 1000).toFixed(1)}L
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3. 7-Day Hydration Trend */}
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">7-Day Hydration Trend</h3>
              <p className="section-subtitle">Goal: {summary.goalMl} ml / day</p>
            </div>
          </div>
          <div className="rotation-strip" style={{ gridTemplateColumns: 'repeat(7, minmax(64px, 1fr))' }}>
            {last7Days.map((day) => (
              <div key={day.iso} className={`rotation-item ${day.isToday ? 'today' : ''}`}>
                <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>
                  {day.isToday ? 'TODAY' : day.dayNum}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: day.totalMl >= summary.goalMl ? 'var(--mint)' : 'var(--text)',
                  }}
                >
                  {day.totalMl >= 1000 ? `${(day.totalMl / 1000).toFixed(1)}L` : `${day.totalMl}`}
                </span>
                <div className="progress-track" style={{ width: '100%', marginTop: 2 }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${day.pct}%`,
                      background: day.totalMl >= summary.goalMl ? 'var(--mint)' : 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Today's Pour Log */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Today&apos;s Water Log</h3>
            <p className="section-subtitle">
              {todayLogs.length} pour(s) logged • {summary.totalMl} ml total
            </p>
          </div>
        </div>

        {todayLogs.length === 0 ? (
          <p className="empty-state">
            No pours logged today yet. Tap + {summary.bottleSizeMl} ml above whenever you finish a bottle.
          </p>
        ) : (
          <div className="ledger-list">
            {todayLogs.map((entry) => {
              const d = new Date(entry.timestampEpochMillis);
              const hhmm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
              return (
                <div key={entry.id} className="ledger-row" style={{ cursor: 'default' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{entry.label}</div>
                    <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {entry.dateIso} • {hhmm}
                    </div>
                  </div>
                  <strong className="mono" style={{ color: 'var(--accent)', fontSize: '0.86rem' }}>
                    +{entry.amountMl} ml
                  </strong>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: 6 }}
                    title="Delete entry"
                    onClick={() => onDeleteWaterLog(entry.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
