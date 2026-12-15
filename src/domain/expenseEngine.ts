import { EXPENSE_CATEGORIES } from '../types/planner.ts';
import type { ExpenseCategory, ExpenseConfig, ExpenseEntry, FollowUpAppData } from '../types/planner.ts';

export function formatRupees(amount: number): string {
  const abs = Math.abs(amount);
  const rounded = Math.round(abs * 100) / 100;
  const formatted = Number.isInteger(rounded)
    ? rounded.toLocaleString('en-IN')
    : rounded.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${amount < 0 ? '-' : ''}₹${formatted}`;
}

export function getDadAllowanceIdForMonth(monthKey: string): string {
  return `exp_dad_${monthKey}`;
}

export function createDefaultExpenseConfig(monthKey: string): ExpenseConfig {
  return {
    monthlyDadAllowance: 1000,
    dadAllowanceEnabled: true,
    creditedMonths: [monthKey],
  };
}

export function createMonthlyDadEntry(monthKey: string, amount: number): ExpenseEntry {
  return {
    id: getDadAllowanceIdForMonth(monthKey),
    type: 'INCOME',
    amount,
    title: 'Monthly Allowance from Dad',
    moneySource: 'Dad (Constant Monthly)',
    category: 'OTHER',
    dateIso: `${monthKey}-01`,
    monthKey,
    note: 'Constant monthly allowance from Dad',
    isConstantMonthly: true,
    createdAtEpochMillis: Date.parse(`${monthKey}-01T08:00:00`) || Date.now(),
  };
}

export function ensureMonthlyDadAllowance(data: FollowUpAppData, todayIso: string): FollowUpAppData {
  const monthKey = todayIso.slice(0, 7);
  const cfg = data.expenseConfig ?? createDefaultExpenseConfig(monthKey);
  const entries = Array.isArray(data.expenseEntries) ? data.expenseEntries : [];

  if (!cfg.dadAllowanceEnabled || cfg.monthlyDadAllowance <= 0) {
    return data.expenseConfig && data.expenseEntries ? data : { ...data, expenseConfig: cfg, expenseEntries: entries };
  }

  const dadId = getDadAllowanceIdForMonth(monthKey);
  const alreadyCredited = cfg.creditedMonths.includes(monthKey) || entries.some((e) => e.id === dadId);
  if (alreadyCredited) {
    if (!cfg.creditedMonths.includes(monthKey)) {
      return {
        ...data,
        expenseConfig: { ...cfg, creditedMonths: [...cfg.creditedMonths, monthKey].sort() },
        expenseEntries: entries,
      };
    }
    return data.expenseConfig && data.expenseEntries ? data : { ...data, expenseConfig: cfg, expenseEntries: entries };
  }

  const allowanceEntry = createMonthlyDadEntry(monthKey, cfg.monthlyDadAllowance);
  return {
    ...data,
    expenseConfig: {
      ...cfg,
      creditedMonths: [...cfg.creditedMonths, monthKey].sort(),
    },
    expenseEntries: [allowanceEntry, ...entries],
  };
}

export interface ExpenseSummary {
  monthKey: string;
  availableBalance: number;
  totalReceivedAllTime: number;
  totalSpentAllTime: number;
  monthReceived: number;
  monthSpent: number;
  monthNet: number;
  todaySpent: number;
  dadAllowanceThisMonth: number;
  categorySpend: { category: ExpenseCategory; label: string; emoji: string; amount: number }[];
  sourceIncome: { source: string; amount: number }[];
  availableMoneySources: string[];
}

export function computeExpenseSummary(
  entries: ExpenseEntry[],
  monthKey: string,
  todayIso: string
): ExpenseSummary {
  const totalReceivedAllTime = entries
    .filter((e) => e.type === 'INCOME')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalSpentAllTime = entries
    .filter((e) => e.type === 'EXPENSE')
    .reduce((sum, e) => sum + e.amount, 0);
  const availableBalance = Math.round((totalReceivedAllTime - totalSpentAllTime) * 100) / 100;

  const monthEntries = entries.filter((e) => (e.monthKey || e.dateIso.slice(0, 7)) === monthKey);
  const monthReceived = monthEntries
    .filter((e) => e.type === 'INCOME')
    .reduce((sum, e) => sum + e.amount, 0);
  const monthSpent = monthEntries
    .filter((e) => e.type === 'EXPENSE')
    .reduce((sum, e) => sum + e.amount, 0);
  const todaySpent = entries
    .filter((e) => e.type === 'EXPENSE' && e.dateIso === todayIso)
    .reduce((sum, e) => sum + e.amount, 0);

  const dadEntry = monthEntries.find(
    (e) => e.type === 'INCOME' && (e.id === getDadAllowanceIdForMonth(monthKey) || e.moneySource.toLowerCase().includes('dad'))
  );
  const dadAllowanceThisMonth = dadEntry?.amount ?? 0;

  const catTotals = new Map<ExpenseCategory, number>();
  for (const e of monthEntries) {
    if (e.type !== 'EXPENSE') continue;
    catTotals.set(e.category, (catTotals.get(e.category) ?? 0) + e.amount);
  }
  const categorySpend = EXPENSE_CATEGORIES.map((meta) => ({
    category: meta.value,
    label: meta.label,
    emoji: meta.emoji,
    amount: Math.round((catTotals.get(meta.value) ?? 0) * 100) / 100,
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const srcTotals = new Map<string, number>();
  const allSources = new Set<string>(['Dad (Monthly ₹1,000)', 'Cash in Hand']);
  for (const e of entries) {
    if (e.type === 'INCOME' && e.moneySource.trim()) {
      allSources.add(e.moneySource.trim());
    }
  }
  for (const e of monthEntries) {
    if (e.type === 'INCOME') {
      const key = e.moneySource.trim() || 'Unspecified Source';
      srcTotals.set(key, (srcTotals.get(key) ?? 0) + e.amount);
    }
  }
  const sourceIncome = Array.from(srcTotals.entries())
    .map(([source, amount]) => ({ source, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount);

  return {
    monthKey,
    availableBalance,
    totalReceivedAllTime,
    totalSpentAllTime,
    monthReceived,
    monthSpent,
    monthNet: Math.round((monthReceived - monthSpent) * 100) / 100,
    todaySpent,
    dadAllowanceThisMonth,
    categorySpend,
    sourceIncome,
    availableMoneySources: Array.from(allSources),
  };
}
