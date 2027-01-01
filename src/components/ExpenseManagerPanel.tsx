import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Search, SlidersHorizontal, Trash2, Wallet } from 'lucide-react';
import { formatIsoDate } from '../domain/dayOrderEngine';
import { computeExpenseSummary, formatRupees } from '../domain/expenseEngine';
import {
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  ExpenseConfig,
  FollowUpAppData,
  INCOME_SOURCE_PRESETS,
} from '../types/planner';

interface ExpenseManagerPanelProps {
  data: FollowUpAppData;
  onAddExpense: (
    amount: number,
    title: string,
    category: ExpenseCategory,
    moneySource: string,
    dateIso: string,
    note: string
  ) => void;
  onAddIncome: (
    amount: number,
    moneySource: string,
    title: string,
    dateIso: string,
    note: string
  ) => void;
  onUpdateExpenseConfig: (config: Partial<ExpenseConfig>) => void;
  onDeleteExpenseEntry: (id: string) => void;
}

const SPEND_ITEM_PRESETS: { label: string; category: ExpenseCategory }[] = [
  { label: 'Movie Ticket', category: 'MOVIES_FUN' },
  { label: 'Food / Meal', category: 'FOOD' },
  { label: 'Snacks / Tea', category: 'FOOD' },
  { label: 'Bus / Auto', category: 'TRAVEL_BUS' },
  { label: 'Printout / Books', category: 'COLLEGE_SUPPLIES' },
  { label: 'Mobile Recharge', category: 'BILLS_RECHARGE' },
];

export const ExpenseManagerPanel: React.FC<ExpenseManagerPanelProps> = ({
  data,
  onAddExpense,
  onAddIncome,
  onUpdateExpenseConfig,
  onDeleteExpenseEntry,
}) => {
  const todayIso = formatIsoDate(new Date());
  const currentMonthKey = todayIso.slice(0, 7);
  const entries = data.expenseEntries ?? [];
  const cfg = data.expenseConfig ?? {
    monthlyDadAllowance: 1000,
    dadAllowanceEnabled: true,
    creditedMonths: [],
  };

  const summary = useMemo(
    () => computeExpenseSummary(entries, currentMonthKey, todayIso),
    [entries, currentMonthKey, todayIso]
  );

  const [typeFilter, setTypeFilter] = useState<'ALL' | 'EXPENSE' | 'INCOME'>('ALL');
  const [scopeFilter, setScopeFilter] = useState<'MONTH' | 'ALL'>('MONTH');
  const [query, setQuery] = useState('');

  // Spend modal state
  const [showSpendModal, setShowSpendModal] = useState(false);
  const [spendAmount, setSpendAmount] = useState('');
  const [spendTitle, setSpendTitle] = useState('');
  const [spendCategory, setSpendCategory] = useState<ExpenseCategory>('FOOD');
  const [spendSource, setSpendSource] = useState('Dad (Monthly ₹1,000)');
  const [spendDate, setSpendDate] = useState(todayIso);
  const [spendNote, setSpendNote] = useState('');

  // Income modal state (always asks where money came from)
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [incAmount, setIncAmount] = useState('');
  const [incSource, setIncSource] = useState('');
  const [incTitle, setIncTitle] = useState('');
  const [incDate, setIncDate] = useState(todayIso);
  const [incNote, setIncNote] = useState('');

  // Reconcile "Specify What I Have Now" modal
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [actualHaveInput, setActualHaveInput] = useState('');
  const [recSource, setRecSource] = useState('');
  const [recSpendWhat, setRecSpendWhat] = useState('');
  const [recSpendCategory, setRecSpendCategory] = useState<ExpenseCategory>('OTHER');

  // Dad monthly allowance editor
  const [dadAmountDraft, setDadAmountDraft] = useState(String(cfg.monthlyDadAllowance));

  const parsedActual = Number(actualHaveInput);
  const hasValidActual = actualHaveInput.trim() !== '' && Number.isFinite(parsedActual) && parsedActual >= 0;
  const balanceDelta = hasValidActual
    ? Math.round((parsedActual - summary.availableBalance) * 100) / 100
    : 0;

  const filteredEntries = useMemo(() => {
    return entries
      .filter((e) => {
        if (scopeFilter === 'MONTH' && (e.monthKey || e.dateIso.slice(0, 7)) !== currentMonthKey) {
          return false;
        }
        if (typeFilter !== 'ALL' && e.type !== typeFilter) return false;
        if (!query.trim()) return true;
        const q = query.trim().toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.moneySource.toLowerCase().includes(q) ||
          e.note.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        );
      })
      .slice()
      .sort((a, b) => {
        const dCmp = b.dateIso.localeCompare(a.dateIso);
        return dCmp !== 0 ? dCmp : b.createdAtEpochMillis - a.createdAtEpochMillis;
      });
  }, [entries, scopeFilter, currentMonthKey, typeFilter, query]);

  const catLookup = useMemo(
    () => new Map(EXPENSE_CATEGORIES.map((c) => [c.value, c])),
    []
  );

  const openSpend = () => {
    setSpendAmount('');
    setSpendTitle('');
    setSpendCategory('FOOD');
    setSpendSource(summary.availableMoneySources[0] ?? 'Dad (Monthly ₹1,000)');
    setSpendDate(todayIso);
    setSpendNote('');
    setShowSpendModal(true);
  };

  const openIncome = () => {
    setIncAmount('');
    setIncSource('');
    setIncTitle('');
    setIncDate(todayIso);
    setIncNote('');
    setShowIncomeModal(true);
  };

  const openBalanceSetter = () => {
    setActualHaveInput(String(summary.availableBalance));
    setRecSource('');
    setRecSpendWhat('');
    setRecSpendCategory('OTHER');
    setShowBalanceModal(true);
  };

  const submitSpend = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(spendAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    if (!spendTitle.trim() || !spendSource.trim()) return;
    onAddExpense(amt, spendTitle.trim(), spendCategory, spendSource.trim(), spendDate || todayIso, spendNote.trim());
    setShowSpendModal(false);
  };

  const submitIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(incAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    if (!incSource.trim()) return;
    onAddIncome(
      amt,
      incSource.trim(),
      incTitle.trim() || `Money from ${incSource.trim()}`,
      incDate || todayIso,
      incNote.trim()
    );
    setShowIncomeModal(false);
  };

  const submitBalanceAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidActual || balanceDelta === 0) {
      setShowBalanceModal(false);
      return;
    }
    if (balanceDelta > 0) {
      if (!recSource.trim()) return;
      onAddIncome(
        balanceDelta,
        recSource.trim(),
        `Wallet Top-Up from ${recSource.trim()}`,
        todayIso,
        `Balance adjusted to ${formatRupees(parsedActual)}`
      );
    } else {
      const spentDiff = Math.abs(balanceDelta);
      if (!recSpendWhat.trim()) return;
      onAddExpense(
        spentDiff,
        recSpendWhat.trim(),
        recSpendCategory,
        summary.availableMoneySources[0] ?? 'Cash / Allowance',
        todayIso,
        `Balance adjusted to ${formatRupees(parsedActual)}`
      );
    }
    setShowBalanceModal(false);
  };

  return (
    <>
      {/* 1. Balance Hero */}
      <div className="hero-widget-card" style={{ cursor: 'default' }}>
        <div className="section-header">
          <div>
            <h3 className="section-title">Expense &amp; Wallet Manager</h3>
            <p className="section-subtitle">
              {currentMonthKey} • Constant Dad Allowance {formatRupees(cfg.monthlyDadAllowance)}/mo
            </p>
          </div>
          <span className={`pill ${summary.availableBalance >= 0 ? 'pill-mint' : 'pill-coral'}`}>
            <Wallet size={13} /> Have {formatRupees(summary.availableBalance)}
          </span>
        </div>

        <div className="grid-3">
          <div className="metric-tile" style={{ cursor: 'default' }}>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>How Much I Have</span>
            <span
              className="metric-value"
              style={{ color: summary.availableBalance >= 0 ? 'var(--mint)' : 'var(--coral)' }}
            >
              {formatRupees(summary.availableBalance)}
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Total In {formatRupees(summary.totalReceivedAllTime)}
            </span>
          </div>

          <div className="metric-tile" style={{ cursor: 'default' }}>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Spent ({currentMonthKey})</span>
            <span className="metric-value" style={{ color: 'var(--coral)' }}>
              {formatRupees(summary.monthSpent)}
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Today: {formatRupees(summary.todaySpent)}
            </span>
          </div>

          <div className="metric-tile" style={{ cursor: 'default' }}>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Money In ({currentMonthKey})</span>
            <span className="metric-value" style={{ color: 'var(--primary)' }}>
              {formatRupees(summary.monthReceived)}
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Dad: {formatRupees(summary.dadAllowanceThisMonth)}
            </span>
          </div>
        </div>

        <div className="chip-row">
          <button type="button" className="btn btn-primary" onClick={openSpend}>
            <ArrowUpRight size={15} /> Log Spend (-₹)
          </button>
          <button type="button" className="btn" onClick={openIncome}>
            <ArrowDownLeft size={15} /> Got Money (+₹)
          </button>
          <button type="button" className="btn" onClick={openBalanceSetter}>
            <SlidersHorizontal size={15} /> Set What I Have
          </button>
        </div>
      </div>

      {/* 2. Constant Monthly Allowance from Dad */}
      <div className="card">
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div>
            <h3 className="section-title">Constant Monthly Money from Dad</h3>
            <p className="section-subtitle">
              Automatically credited on the 1st of every month ({cfg.creditedMonths.length} month(s) recorded)
            </p>
          </div>
          <label className="pill" style={{ cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={cfg.dadAllowanceEnabled}
              onChange={(e) =>
                onUpdateExpenseConfig({ dadAllowanceEnabled: e.target.checked })
              }
            />
            {cfg.dadAllowanceEnabled ? 'Auto-Credit On' : 'Paused'}
          </label>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="number"
            min="0"
            className="input"
            style={{ width: 160 }}
            value={dadAmountDraft}
            onChange={(e) => setDadAmountDraft(e.target.value)}
            aria-label="Monthly allowance from Dad"
          />
          <button
            type="button"
            className="btn"
            onClick={() => {
              const parsed = Math.max(0, Number(dadAmountDraft) || 0);
              onUpdateExpenseConfig({ monthlyDadAllowance: parsed });
            }}
          >
            Save Constant ₹/Month
          </button>
        </div>
      </div>

      {/* 3. Where Money Came From & What I Spent On */}
      <div className="grid-2">
        <div className="card">
          <h3 className="section-title">What I Spent On ({currentMonthKey})</h3>
          {summary.categorySpend.length === 0 ? (
            <p className="empty-state">No spending logged this month yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {summary.categorySpend.map((row) => {
                const pct = summary.monthSpent > 0 ? Math.round((row.amount * 100) / summary.monthSpent) : 0;
                return (
                  <div key={row.category} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                      <span>
                        {row.emoji} {row.label}
                      </span>
                      <strong>
                        {formatRupees(row.amount)} ({pct}%)
                      </strong>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="section-title">Where I Got Money ({currentMonthKey})</h3>
          {summary.sourceIncome.length === 0 ? (
            <p className="empty-state">No money received logged this month.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {summary.sourceIncome.map((src) => (
                <div
                  key={src.source}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-variant)',
                    border: '1px solid var(--outline)',
                  }}
                >
                  <span style={{ fontSize: '0.88rem' }}>{src.source}</span>
                  <strong style={{ color: 'var(--mint)' }}>+{formatRupees(src.amount)}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Ledger / Transactions */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Transactions &amp; Money Log</h3>
            <p className="section-subtitle">{filteredEntries.length} entry(s)</p>
          </div>
          <div className="chip-row">
            {(['MONTH', 'ALL'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                className={`chip ${scopeFilter === sc ? 'active' : ''}`}
                onClick={() => setScopeFilter(sc)}
              >
                {sc === 'MONTH' ? currentMonthKey : 'All Time'}
              </button>
            ))}
            {(['ALL', 'EXPENSE', 'INCOME'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                className={`chip ${typeFilter === tf ? 'active' : ''}`}
                onClick={() => setTypeFilter(tf)}
              >
                {tf === 'ALL' ? 'All' : tf === 'EXPENSE' ? 'Spent' : 'Got Money'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            className="input"
            style={{ paddingLeft: 34 }}
            placeholder="Search by item (movies, food) or source (Dad, friend)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {filteredEntries.length === 0 ? (
          <p className="empty-state">No matching entries.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredEntries.map((entry) => {
              const cat = catLookup.get(entry.category);
              const isIncome = entry.type === 'INCOME';
              return (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-variant)',
                    border: '1px solid var(--outline)',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>
                        {isIncome ? '💰' : cat?.emoji ?? '💸'} {entry.title}
                      </strong>
                      {entry.isConstantMonthly && (
                        <span className="pill pill-mint" style={{ fontSize: '0.7rem' }}>
                          Monthly Constant
                        </span>
                      )}
                      {!isIncome && cat && (
                        <span className="pill" style={{ fontSize: '0.7rem' }}>
                          {cat.label}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {isIncome ? `From: ${entry.moneySource}` : `Paid from: ${entry.moneySource}`} • {entry.dateIso}
                      {entry.note ? ` • ${entry.note}` : ''}
                    </div>
                  </div>
                  <strong style={{ color: isIncome ? 'var(--mint)' : 'var(--coral)', whiteSpace: 'nowrap' }}>
                    {isIncome ? '+' : '-'}
                    {formatRupees(entry.amount)}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: 6 }}
                    title="Delete entry"
                    onClick={() => onDeleteExpenseEntry(entry.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal 1: Log Spend (-₹) */}
      {showSpendModal && (
        <div className="modal-backdrop" onClick={() => setShowSpendModal(false)}>
          <form className="modal-card" onSubmit={submitSpend} onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Log Spending</h3>
            <p className="section-subtitle">
              Current balance: <strong>{formatRupees(summary.availableBalance)}</strong>
            </p>
            <input
              type="number"
              min="1"
              step="any"
              className="input"
              placeholder="How much did you spend? (₹)"
              value={spendAmount}
              onChange={(e) => setSpendAmount(e.target.value)}
              autoFocus
              required
            />
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Quick presets:</div>
            <div className="chip-row">
              {SPEND_ITEM_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="chip"
                  onClick={() => {
                    setSpendTitle(p.label);
                    setSpendCategory(p.category);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <input
              className="input"
              placeholder="What did you spend it on? (e.g. Movies, Dosa, Auto)"
              value={spendTitle}
              onChange={(e) => setSpendTitle(e.target.value)}
              required
            />
            <div className="chip-row">
              {EXPENSE_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className={`chip ${spendCategory === c.value ? 'active' : ''}`}
                  onClick={() => setSpendCategory(c.value)}
                >
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Where did this money come from?
            </div>
            <div className="chip-row">
              {summary.availableMoneySources.map((src) => (
                <button
                  key={src}
                  type="button"
                  className={`chip ${spendSource === src ? 'active' : ''}`}
                  onClick={() => setSpendSource(src)}
                >
                  {src}
                </button>
              ))}
            </div>
            <input
              className="input"
              placeholder="Money source (e.g. Dad, Friend, Cash in Hand)"
              value={spendSource}
              onChange={(e) => setSpendSource(e.target.value)}
              required
            />
            <div className="grid-2">
              <input
                type="date"
                className="input"
                value={spendDate}
                onChange={(e) => setSpendDate(e.target.value)}
              />
              <input
                className="input"
                placeholder="Optional note"
                value={spendNote}
                onChange={(e) => setSpendNote(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowSpendModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <Plus size={15} /> Save Spend
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 2: Got Money (+₹) — Always asks where money came from */}
      {showIncomeModal && (
        <div className="modal-backdrop" onClick={() => setShowIncomeModal(false)}>
          <form className="modal-card" onSubmit={submitIncome} onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Money Received</h3>
            <p className="section-subtitle">
              Since income varies, specify where this money came from.
            </p>
            <input
              type="number"
              min="1"
              step="any"
              className="input"
              placeholder="How much money did you get? (₹)"
              value={incAmount}
              onChange={(e) => setIncAmount(e.target.value)}
              autoFocus
              required
            />
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Where did you get this money from? (Required)
            </div>
            <div className="chip-row">
              {INCOME_SOURCE_PRESETS.map((src) => (
                <button
                  key={src}
                  type="button"
                  className={`chip ${incSource === src ? 'active' : ''}`}
                  onClick={() => setIncSource(src)}
                >
                  {src}
                </button>
              ))}
            </div>
            <input
              className="input"
              placeholder="Specify source (e.g. Dad extra, Mom, Friend repaid, Freelance)"
              value={incSource}
              onChange={(e) => setIncSource(e.target.value)}
              required
            />
            <input
              className="input"
              placeholder="Title / Purpose (optional)"
              value={incTitle}
              onChange={(e) => setIncTitle(e.target.value)}
            />
            <div className="grid-2">
              <input
                type="date"
                className="input"
                value={incDate}
                onChange={(e) => setIncDate(e.target.value)}
              />
              <input
                className="input"
                placeholder="Optional note"
                value={incNote}
                onChange={(e) => setIncNote(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowIncomeModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={!incSource.trim()}>
                <Plus size={15} /> Add Money
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: Specify How Much I Have Now */}
      {showBalanceModal && (
        <div className="modal-backdrop" onClick={() => setShowBalanceModal(false)}>
          <form className="modal-card" onSubmit={submitBalanceAdjust} onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Specify How Much I Have</h3>
            <p className="section-subtitle">
              Tracked balance: <strong>{formatRupees(summary.availableBalance)}</strong>
            </p>
            <input
              type="number"
              min="0"
              step="any"
              className="input"
              placeholder="How much money do you have right now? (₹)"
              value={actualHaveInput}
              onChange={(e) => setActualHaveInput(e.target.value)}
              autoFocus
              required
            />
            {hasValidActual && balanceDelta > 0 && (
              <>
                <span className="pill pill-mint">+{formatRupees(balanceDelta)} more than tracked</span>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Where did you get this extra {formatRupees(balanceDelta)} from?
                </div>
                <div className="chip-row">
                  {INCOME_SOURCE_PRESETS.map((src) => (
                    <button
                      key={src}
                      type="button"
                      className={`chip ${recSource === src ? 'active' : ''}`}
                      onClick={() => setRecSource(src)}
                    >
                      {src}
                    </button>
                  ))}
                </div>
                <input
                  className="input"
                  placeholder="Where did this extra money come from? (Required)"
                  value={recSource}
                  onChange={(e) => setRecSource(e.target.value)}
                  required
                />
              </>
            )}
            {hasValidActual && balanceDelta < 0 && (
              <>
                <span className="pill pill-coral">
                  -{formatRupees(Math.abs(balanceDelta))} less than tracked
                </span>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  What did you spend this {formatRupees(Math.abs(balanceDelta))} on?
                </div>
                <div className="chip-row">
                  {EXPENSE_CATEGORIES.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      className={`chip ${recSpendCategory === c.value ? 'active' : ''}`}
                      onClick={() => setRecSpendCategory(c.value)}
                    >
                      {c.emoji} {c.label}
                    </button>
                  ))}
                </div>
                <input
                  className="input"
                  placeholder="What did you spend it on? (e.g. Snacks, Movie, Cash spent)"
                  value={recSpendWhat}
                  onChange={(e) => setRecSpendWhat(e.target.value)}
                  required
                />
              </>
            )}
            {hasValidActual && balanceDelta === 0 && (
              <p className="section-subtitle">Your tracked balance already matches this amount.</p>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowBalanceModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Balance
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
