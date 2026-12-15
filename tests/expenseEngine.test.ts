import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeedData } from '../src/domain/seedData.ts';
import { computeExpenseSummary, ensureMonthlyDadAllowance, formatRupees } from '../src/domain/expenseEngine.ts';

test('expenseEngine credits constant 1000 each month from Dad idempotently and tracks spending & sources', () => {
  const dec = createSeedData('2026-12-15');
  assert.equal(dec.expenseConfig.monthlyDadAllowance, 1000);
  assert.equal(dec.expenseEntries.length, 1);
  assert.equal(dec.expenseEntries[0].id, 'exp_dad_2026-12');
  assert.equal(dec.expenseEntries[0].amount, 1000);

  // Calling ensureMonthlyDadAllowance again in Dec does NOT double credit
  const decAgain = ensureMonthlyDadAllowance(dec, '2026-12-20');
  assert.equal(decAgain.expenseEntries.length, 1);

  // Next month (2027-01) auto-credits another 1000 from Dad
  const jan = ensureMonthlyDadAllowance(decAgain, '2027-01-01');
  assert.equal(jan.expenseEntries.length, 2);
  assert.ok(jan.expenseEntries.some((e) => e.id === 'exp_dad_2027-01' && e.amount === 1000));

  // Add friend top-up + movie & food spends
  const withActivity = {
    ...jan,
    expenseEntries: [
      {
        id: 'inc_friend',
        type: 'INCOME' as const,
        amount: 300,
        title: 'Cashback',
        moneySource: 'Friend',
        category: 'OTHER' as const,
        dateIso: '2027-01-02',
        monthKey: '2027-01',
        note: '',
        createdAtEpochMillis: 2000,
      },
      {
        id: 'exp_movie',
        type: 'EXPENSE' as const,
        amount: 250,
        title: 'Movie ticket',
        moneySource: 'Dad (Constant Monthly)',
        category: 'MOVIES_FUN' as const,
        dateIso: '2027-01-02',
        monthKey: '2027-01',
        note: '',
        createdAtEpochMillis: 3000,
      },
      {
        id: 'exp_food',
        type: 'EXPENSE' as const,
        amount: 120,
        title: 'Lunch',
        moneySource: 'Friend',
        category: 'FOOD' as const,
        dateIso: '2027-01-02',
        monthKey: '2027-01',
        note: '',
        createdAtEpochMillis: 4000,
      },
      ...jan.expenseEntries,
    ],
  };

  const summary = computeExpenseSummary(withActivity.expenseEntries, '2027-01', '2027-01-02');
  assert.equal(summary.totalReceivedAllTime, 2300); // 1000 Dec + 1000 Jan + 300 Friend
  assert.equal(summary.totalSpentAllTime, 370);
  assert.equal(summary.availableBalance, 1930);
  assert.equal(summary.monthReceived, 1300);
  assert.equal(summary.monthSpent, 370);
  assert.equal(summary.todaySpent, 370);
  assert.equal(summary.categorySpend[0].category, 'MOVIES_FUN');
  assert.equal(formatRupees(1930), '₹1,930');
});
