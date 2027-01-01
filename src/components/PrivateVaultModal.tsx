import React, { useEffect, useMemo, useState } from 'react';
import { Lock, RefreshCw, ShieldAlert, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  PrivateVaultData,
  URGE_RESCUE_PROMPTS,
  VAULT_TRIGGERS,
  changeVaultPin,
  computeVaultInsights,
  createOrResetVaultWithPin,
  hasConfiguredVaultPin,
  saveVaultWithPin,
  syncEncryptedVaultWithBackend,
  unlockVaultWithPin,
  wipeLocalVault,
} from '../data/privateVault';
import { formatDurationHms, formatIsoDate } from '../domain/dayOrderEngine';

interface PrivateVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendUrl: string;
  appSecret: string;
}

export const PrivateVaultModal: React.FC<PrivateVaultModalProps> = ({
  isOpen,
  onClose,
  backendUrl,
  appSecret,
}) => {
  const [hasPin, setHasPin] = useState(() => hasConfiguredVaultPin());
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [activePin, setActivePin] = useState<string | null>(null);
  const [vaultData, setVaultData] = useState<PrivateVaultData | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Urge rescue 180s timer
  const [rescueActive, setRescueActive] = useState(false);
  const [rescueRemaining, setRescueRemaining] = useState(180);

  // Slip log drawer
  const [showSlipForm, setShowSlipForm] = useState(false);
  const [slipTrigger, setSlipTrigger] = useState<string>(VAULT_TRIGGERS[0]);
  const [slipNote, setSlipNote] = useState('');

  // Security drawer
  const [showSecurity, setShowSecurity] = useState(false);
  const [newPin, setNewPin] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setActivePin(null);
      setVaultData(null);
      setPinInput('');
      setConfirmPinInput('');
      setErrorMsg('');
      setStatusMsg('');
      setRescueActive(false);
      setShowSlipForm(false);
      setShowSecurity(false);
      return;
    }
    setHasPin(hasConfiguredVaultPin());
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    if (!rescueActive || !isOpen) return undefined;
    if (rescueRemaining <= 0) {
      setRescueActive(false);
      return undefined;
    }
    const id = window.setTimeout(() => setRescueRemaining((r) => r - 1), 1000);
    return () => window.clearTimeout(id);
  }, [rescueActive, rescueRemaining, isOpen]);

  const insights = useMemo(() => {
    if (!vaultData) return null;
    return computeVaultInsights(vaultData, nowMs);
  }, [vaultData, nowMs]);

  if (!isOpen) return null;

  const lockAndClose = () => {
    setActivePin(null);
    setVaultData(null);
    setPinInput('');
    onClose();
  };

  const persistVault = (next: PrivateVaultData) => {
    if (!activePin) return;
    const saved: PrivateVaultData = { ...next, updatedAtEpochMillis: Date.now() };
    saveVaultWithPin(saved, activePin);
    setVaultData(saved);
  };

  const handleSetupPin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pinInput.trim();
    if (clean.length < 4 || clean.length > 8 || !/^\d+$/.test(clean)) {
      setErrorMsg('Enter a 4–8 digit numeric passcode.');
      return;
    }
    if (clean !== confirmPinInput.trim()) {
      setErrorMsg('Passcodes do not match.');
      return;
    }
    const fresh = createOrResetVaultWithPin(clean);
    setActivePin(clean);
    setVaultData(fresh);
    setHasPin(true);
    setPinInput('');
    setConfirmPinInput('');
    setErrorMsg('');
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const unlocked = unlockVaultWithPin(pinInput.trim());
    if (!unlocked) {
      setErrorMsg('Incorrect passcode.');
      return;
    }
    setActivePin(pinInput.trim());
    setVaultData(unlocked);
    setPinInput('');
    setErrorMsg('');
  };

  const formatCleanStreak = (totalSecs: number) => {
    const days = Math.floor(totalSecs / 86400);
    const hours = Math.floor((totalSecs % 86400) / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${days}d ${hours}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  };

  const milestones = [1, 3, 7, 14, 30, 90];
  const currentDays = insights ? insights.currentCleanSeconds / 86400 : 0;

  return (
    <div className="modal-backdrop" onClick={lockAndClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 560, maxHeight: '88vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={18} />
            <div>
              <h3 className="section-title">Private Focus Vault</h3>
              <p className="section-subtitle">
                Encrypted &amp; isolated — hidden from dashboard, AI Coach &amp; notifications
              </p>
            </div>
          </div>
          <div className="chip-row">
            {vaultData && (
              <button type="button" className="btn" onClick={lockAndClose}>
                <Lock size={14} /> Lock
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={lockAndClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {!vaultData ? (
          hasPin ? (
            <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                type="password"
                inputMode="numeric"
                className="input"
                placeholder="Enter Vault PIN"
                value={pinInput}
                autoFocus
                onChange={(e) => setPinInput(e.target.value)}
              />
              {errorMsg && (
                <div style={{ fontSize: '0.82rem', color: 'var(--coral)' }}>{errorMsg}</div>
              )}
              <button type="submit" className="btn btn-primary">
                Unlock Private Vault
              </button>
            </form>
          ) : (
            <form onSubmit={handleSetupPin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Set a private numeric PIN (4–8 digits). Your log is encrypted on-device and never shared with the dashboard, widget, or AI Coach.
              </div>
              <input
                type="password"
                inputMode="numeric"
                className="input"
                placeholder="Create PIN (4–8 digits)"
                value={pinInput}
                autoFocus
                onChange={(e) => setPinInput(e.target.value)}
              />
              <input
                type="password"
                inputMode="numeric"
                className="input"
                placeholder="Confirm PIN"
                value={confirmPinInput}
                onChange={(e) => setConfirmPinInput(e.target.value)}
              />
              {errorMsg && (
                <div style={{ fontSize: '0.82rem', color: 'var(--coral)' }}>{errorMsg}</div>
              )}
              <button type="submit" className="btn btn-primary">
                Create Private Vault
              </button>
            </form>
          )
        ) : (
          <>
            {/* Streak Hero */}
            <div className="card card-variant">
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                CURRENT CLEAN STREAK
              </div>
              <div style={{ fontSize: '1.9rem', fontWeight: 600, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                {insights ? formatCleanStreak(insights.currentCleanSeconds) : '0d 0h'}
              </div>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <span>
                  Best: <strong style={{ color: 'var(--text)' }}>{insights ? formatCleanStreak(insights.longestSeconds) : '0d'}</strong>
                </span>
                <span>
                  Urges Defeated: <strong style={{ color: 'var(--text)' }}>{vaultData.urgesResistedCount}</strong>
                </span>
                <span>
                  Slips Logged: <strong style={{ color: 'var(--text)' }}>{insights?.totalSlips ?? 0}</strong>
                </span>
              </div>

              <div className="chip-row">
                {milestones.map((d) => (
                  <span
                    key={d}
                    className={`pill ${currentDays >= d ? 'pill-mint' : ''}`}
                  >
                    {currentDays >= d ? '✓ ' : ''}{d}d
                  </span>
                ))}
              </div>
            </div>

            {/* Urge Rescue SOS & Quick Actions */}
            <div className="card">
              <div className="chip-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setRescueRemaining(180);
                    setRescueActive(true);
                  }}
                >
                  <ShieldAlert size={15} /> Feeling an Urge? (3m Reset)
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    const now = Date.now();
                    const d = new Date(now);
                    persistVault({
                      ...vaultData,
                      urgesResistedCount: vaultData.urgesResistedCount + 1,
                      events: [
                        {
                          id: `ve_${now}`,
                          kind: 'URGE_RESISTED',
                          timestampEpochMillis: now,
                          dateIso: formatIsoDate(d),
                          hourOfDay: d.getHours(),
                          trigger: 'Resisted',
                          note: '',
                        },
                        ...vaultData.events,
                      ],
                    });
                    setStatusMsg('Urge defeated logged. Strong self-control.');
                  }}
                >
                  <ShieldCheck size={15} /> Urge Resisted (+1)
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowSlipForm((v) => !v)}
                >
                  Log Slip / Reset
                </button>
              </div>

              {rescueActive && (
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>3-Min Emergency Redirect</strong>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                      {formatDurationHms(rescueRemaining)}
                    </span>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {URGE_RESCUE_PROMPTS.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <div className="chip-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setRescueActive(false);
                        const now = Date.now();
                        const d = new Date(now);
                        persistVault({
                          ...vaultData,
                          urgesResistedCount: vaultData.urgesResistedCount + 1,
                          events: [
                            {
                              id: `ve_${now}`,
                              kind: 'URGE_RESISTED',
                              timestampEpochMillis: now,
                              dateIso: formatIsoDate(d),
                              hourOfDay: d.getHours(),
                              trigger: '3m Reset',
                              note: 'Completed 3m SOS timer',
                            },
                            ...vaultData.events,
                          ],
                        });
                        setStatusMsg('SOS passed cleanly — +1 urge defeated.');
                      }}
                    >
                      I Passed the Urge ✓
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setRescueActive(false)}
                    >
                      Stop Timer
                    </button>
                  </div>
                </div>
              )}

              {showSlipForm && (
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
                  <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                    Capture what triggered it so you can block the pattern next time:
                  </div>
                  <div className="chip-row">
                    {VAULT_TRIGGERS.map((trig) => (
                      <button
                        key={trig}
                        type="button"
                        className={`chip ${slipTrigger === trig ? 'active' : ''}`}
                        onClick={() => setSlipTrigger(trig)}
                      >
                        {trig}
                      </button>
                    ))}
                  </div>
                  <input
                    className="input"
                    placeholder="Private note (optional, e.g. scrolled reels after midnight)"
                    value={slipNote}
                    onChange={(e) => setSlipNote(e.target.value)}
                  />
                  <div className="chip-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        const now = Date.now();
                        const d = new Date(now);
                        const elapsedSecs = Math.max(
                          0,
                          Math.floor((now - vaultData.streakStartedAtEpochMillis) / 1000)
                        );
                        persistVault({
                          ...vaultData,
                          streakStartedAtEpochMillis: now,
                          longestStreakSeconds: Math.max(
                            vaultData.longestStreakSeconds,
                            elapsedSecs
                          ),
                          events: [
                            {
                              id: `ve_${now}`,
                              kind: 'SLIP',
                              timestampEpochMillis: now,
                              dateIso: formatIsoDate(d),
                              hourOfDay: d.getHours(),
                              trigger: slipTrigger,
                              note: slipNote.trim(),
                            },
                            ...vaultData.events,
                          ],
                        });
                        setSlipNote('');
                        setShowSlipForm(false);
                        setStatusMsg('Logged & reset cleanly. Identify the trigger and move forward.');
                      }}
                    >
                      Save &amp; Restart Streak
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setShowSlipForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Pattern Analysis */}
            {insights && (insights.topTrigger || insights.peakRiskHour !== null) && (
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Pattern Radar</div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                  {insights.topTrigger && (
                    <div>
                      Main trigger: <strong style={{ color: 'var(--text)' }}>{insights.topTrigger}</strong>
                    </div>
                  )}
                  {insights.peakRiskHour !== null && (
                    <div>
                      Peak risk hour:{' '}
                      <strong style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>
                        {String(insights.peakRiskHour).padStart(2, '0')}:00–
                        {String((insights.peakRiskHour + 1) % 24).padStart(2, '0')}:00
                      </strong>{' '}
                      — keep phone outside bed during this hour.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Recent Events */}
            {vaultData.events.length > 0 && (
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Recent Log</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {vaultData.events.slice(0, 8).map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '7px 10px',
                        borderRadius: 10,
                        background: 'var(--surface-variant)',
                        fontSize: '0.8rem',
                      }}
                    >
                      <div>
                        <strong>{ev.kind === 'URGE_RESISTED' ? '✓ Resisted' : '• Reset'}</strong>{' '}
                        ({ev.trigger})
                        {ev.note ? ` — ${ev.note}` : ''}
                      </div>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {ev.dateIso} {String(ev.hourOfDay).padStart(2, '0')}:00
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Security & Optional Zero-Knowledge Sync */}
            <div className="card">
              <div className="section-header" style={{ alignItems: 'center' }}>
                <strong style={{ fontSize: '0.88rem' }}>Privacy &amp; Security Controls</strong>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowSecurity((v) => !v)}
                >
                  {showSecurity ? 'Hide' : 'Manage'}
                </button>
              </div>
              {showSecurity && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="chip-row">
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        if (!activePin) return;
                        void syncEncryptedVaultWithBackend(
                          backendUrl,
                          appSecret,
                          vaultData,
                          activePin
                        ).then((res) => {
                          if (res.ok && res.data) setVaultData(res.data);
                          setStatusMsg(res.message);
                        });
                      }}
                    >
                      <RefreshCw size={14} /> Sync Encrypted Blob
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="password"
                      inputMode="numeric"
                      className="input"
                      placeholder="New PIN (4–8 digits)"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        const clean = newPin.trim();
                        if (clean.length < 4 || !/^\d+$/.test(clean)) {
                          setStatusMsg('PIN must be 4–8 digits.');
                          return;
                        }
                        changeVaultPin(vaultData, clean);
                        setActivePin(clean);
                        setNewPin('');
                        setStatusMsg('Vault PIN updated.');
                      }}
                    >
                      Update PIN
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    style={{ color: 'var(--coral)' }}
                    onClick={() => {
                      wipeLocalVault();
                      lockAndClose();
                    }}
                  >
                    <Trash2 size={14} /> Wipe Local Vault
                  </button>
                </div>
              )}
              {statusMsg && (
                <div style={{ fontSize: '0.8rem', color: 'var(--mint)' }}>{statusMsg}</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
