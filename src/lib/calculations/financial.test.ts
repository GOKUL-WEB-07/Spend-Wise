import { describe, it, expect } from 'vitest';
import {
  calculateDailyExpenses,
  calculateWeeklyExpenses,
  calculateMonthlyExpenses,
  calculateMonthlyIncome,
  calculateMonthlySurplus,
  calculateNetSavingsAllocation,
  calculateUnallocatedSurplus,
  calculateSurplusRate,
  calculateSavingsAllocationRate,
  calculateReferenceBudgets,
  calculateBudgetStatus,
  calculateForecast,
  calculateCategoryBreakdown,
  calculateFinancialSummary,
} from './financial';
import { Transaction, Category } from '@/types';
import { majorToMinor } from '@/lib/formatters/currency';

describe('Financial Calculation Engine', () => {
  const dummyCategories: Category[] = [
    { id: 'cat-transport', name: 'Transport', icon: 'Bus', color: '#3B82F6' },
    { id: 'cat-food', name: 'Food', icon: 'Utensils', color: '#10B981' },
    { id: 'cat-shopping', name: 'Shopping', icon: 'ShoppingBag', color: '#F59E0B' },
  ];

  const sampleTransactions: Transaction[] = [
    {
      id: 'tx-1',
      type: 'expense',
      title: 'Bus ticket',
      amountMinor: 2000, // ₹20
      currency: 'INR',
      categoryId: 'cat-transport',
      paymentMethod: 'Cash',
      dateKey: '2025-05-15',
      monthKey: '2025-05',
      weekStartKey: '2025-05-12',
      occurredAt: '2025-05-15T08:30:00Z',
    },
    {
      id: 'tx-2',
      type: 'expense',
      title: 'Lunch',
      amountMinor: 15000, // ₹150
      currency: 'INR',
      categoryId: 'cat-food',
      paymentMethod: 'UPI',
      dateKey: '2025-05-15',
      monthKey: '2025-05',
      weekStartKey: '2025-05-12',
      occurredAt: '2025-05-15T13:00:00Z',
    },
    {
      id: 'tx-3',
      type: 'expense',
      title: 'Groceries earlier in month',
      amountMinor: 50000, // ₹500
      currency: 'INR',
      categoryId: 'cat-food',
      paymentMethod: 'Debit Card',
      dateKey: '2025-05-02',
      monthKey: '2025-05',
      weekStartKey: '2025-04-28',
      occurredAt: '2025-05-02T10:00:00Z',
    },
    {
      id: 'tx-4',
      type: 'income',
      title: 'Salary',
      amountMinor: 5000000, // ₹50,000
      currency: 'INR',
      categoryId: 'cat-income',
      paymentMethod: 'Bank Transfer',
      dateKey: '2025-05-01',
      monthKey: '2025-05',
      weekStartKey: '2025-04-28',
      occurredAt: '2025-05-01T09:00:00Z',
    },
    {
      id: 'tx-5',
      type: 'savings_in',
      title: 'Emergency fund deposit',
      amountMinor: 1000000, // ₹10,000
      currency: 'INR',
      categoryId: 'cat-savings',
      paymentMethod: 'Bank Transfer',
      dateKey: '2025-05-05',
      monthKey: '2025-05',
      weekStartKey: '2025-05-05',
      occurredAt: '2025-05-05T11:00:00Z',
    },
    {
      id: 'tx-6',
      type: 'savings_out',
      title: 'Emergency withdrawal',
      amountMinor: 200000, // ₹2,000
      currency: 'INR',
      categoryId: 'cat-savings',
      paymentMethod: 'Bank Transfer',
      dateKey: '2025-05-10',
      monthKey: '2025-05',
      weekStartKey: '2025-05-05',
      occurredAt: '2025-05-10T11:00:00Z',
    },
  ];

  it('correctly calculates daily expenses for target dateKey', () => {
    const daily = calculateDailyExpenses(sampleTransactions, '2025-05-15');
    // tx-1 (2000) + tx-2 (15000) = 17000 minor units
    expect(daily).toBe(17000);
  });

  it('correctly calculates weekly expenses for target weekStartKey', () => {
    const weekly = calculateWeeklyExpenses(sampleTransactions, '2025-05-12');
    // tx-1 (2000) + tx-2 (15000) = 17000 minor units
    expect(weekly).toBe(17000);
  });

  it('correctly calculates monthly expenses for target monthKey', () => {
    const monthly = calculateMonthlyExpenses(sampleTransactions, '2025-05');
    // tx-1 (2000) + tx-2 (15000) + tx-3 (50000) = 67000 minor units
    // Savings deposit (tx-5) and withdrawal (tx-6) MUST NOT be counted as expenses
    expect(monthly).toBe(67000);
  });

  it('correctly calculates monthly income for target monthKey', () => {
    const income = calculateMonthlyIncome(sampleTransactions, '2025-05');
    // tx-4 = 5000000 minor units
    expect(income).toBe(5000000);
  });

  it('correctly calculates monthly surplus (Income - Expenses)', () => {
    const surplus = calculateMonthlySurplus(5000000, 67000);
    expect(surplus).toBe(4933000);
  });

  it('handles negative surplus when expenses exceed income', () => {
    const surplus = calculateMonthlySurplus(100000, 150000);
    expect(surplus).toBe(-50000);
  });

  it('correctly calculates net savings allocation and unallocated surplus', () => {
    // tx-5 deposit (1000000) - tx-6 withdrawal (200000) = 800000
    const netSavings = calculateNetSavingsAllocation(sampleTransactions, '2025-05');
    expect(netSavings).toBe(800000);

    const surplus = calculateMonthlySurplus(5000000, 67000); // 4933000
    const unallocated = calculateUnallocatedSurplus(surplus, netSavings);
    expect(unallocated).toBe(4933000 - 800000); // 4133000
  });

  it('handles zero income safely without NaN or division by zero', () => {
    expect(calculateSurplusRate(1000, 0)).toBe(0);
    expect(calculateSavingsAllocationRate(500, 0)).toBe(0);
  });

  it('calculates reference daily and weekly budgets correctly', () => {
    const monthlyBudgetMinor = 3100000; // ₹31,000 for May (31 days)
    const refDate = new Date('2025-05-15T00:00:00Z');
    const { dailyBudgetMinor, weeklyBudgetMinor } = calculateReferenceBudgets(monthlyBudgetMinor, refDate);

    // May has 31 days -> 3100000 / 31 = 100000 (₹1,000 / day)
    expect(dailyBudgetMinor).toBe(100000);
    // Weekly equivalent: 3100000 * 12 / 52 = 715385
    expect(weeklyBudgetMinor).toBe(Math.round((3100000 * 12) / 52));
  });

  it('handles February leap year vs non-leap year correctly', () => {
    // 2024 is a leap year (29 days in Feb)
    const febLeap = new Date('2024-02-15T00:00:00Z');
    const { dailyBudgetMinor: leapDaily } = calculateReferenceBudgets(2900000, febLeap);
    expect(leapDaily).toBe(100000);

    // 2025 is a non-leap year (28 days in Feb)
    const febNonLeap = new Date('2025-02-15T00:00:00Z');
    const { dailyBudgetMinor: nonLeapDaily } = calculateReferenceBudgets(2800000, febNonLeap);
    expect(nonLeapDaily).toBe(100000);
  });

  it('calculates budget status and excess when overbudget', () => {
    const budgetMinor = 1000000; // ₹10,000
    const expensesMinor = 1200000; // ₹12,000

    const status = calculateBudgetStatus(budgetMinor, expensesMinor);
    expect(status.remainingBudgetMinor).toBe(-200000);
    expect(status.isOverBudget).toBe(true);
    expect(status.excessMinor).toBe(200000);
    expect(status.usagePercent).toBe(120);
  });

  it('calculates forecast and confidence levels accurately', () => {
    // On May 15th (15 elapsed days out of 31), spent ₹3,000 (300000 minor)
    const refDate = new Date('2025-05-15T12:00:00Z');
    const forecast = calculateForecast(70000, 300000, 1000000, refDate);

    // Monthly forecast: (300000 / 15) * 31 = 20000 * 31 = 620000
    expect(forecast.monthlyForecastMinor).toBe(620000);
    // 15 elapsed days >= 7 => 'high' confidence
    expect(forecast.confidence).toBe('high');
    expect(forecast.dailyAverageMinor).toBe(20000);
  });

  it('handles low confidence for first 2 days of month', () => {
    const refDate = new Date('2025-05-02T12:00:00Z');
    const forecast = calculateForecast(50000, 50000, 1000000, refDate);
    expect(forecast.confidence).toBe('low');
  });

  it('calculates category breakdown percentages accurately without NaN', () => {
    const breakdown = calculateCategoryBreakdown(sampleTransactions, dummyCategories);
    expect(breakdown.length).toBe(2); // Food (65000) and Transport (2000)

    const food = breakdown.find(b => b.categoryId === 'cat-food');
    const transport = breakdown.find(b => b.categoryId === 'cat-transport');

    expect(food).toBeDefined();
    expect(transport).toBeDefined();

    expect(food?.totalAmountMinor).toBe(65000);
    expect(transport?.totalAmountMinor).toBe(2000);

    // Total = 67000. Food % = (65000 / 67000) * 100 = 97.0%
    expect(food?.percentage).toBeCloseTo(97.0, 0);
  });

  it('handles completely empty transactions list gracefully', () => {
    const summary = calculateFinancialSummary([], 1000000, 5000000, new Date('2025-05-15T00:00:00Z'));
    expect(summary.todayExpensesMinor).toBe(0);
    expect(summary.weekExpensesMinor).toBe(0);
    expect(summary.monthExpensesMinor).toBe(0);
    expect(summary.remainingBudgetMinor).toBe(1000000);
    expect(summary.budgetUsagePercent).toBe(0);
    expect(summary.forecast.monthlyForecastMinor).toBe(0);
  });
});
