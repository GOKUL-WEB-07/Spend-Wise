import { 
  Transaction, 
  Category, 
  CategorySpending, 
  FinancialSummary, 
  ForecastMetrics 
} from '@/types';
import { 
  toDateKey, 
  toMonthKey, 
  toWeekStartKey, 
  getDaysInCalendarMonth, 
  getElapsedDaysInMonth, 
  getElapsedDaysInWeek 
} from '@/lib/date/dateUtils';

/**
 * Calculates total expenses for a specific dateKey.
 */
export function calculateDailyExpenses(
  transactions: Transaction[], 
  targetDateKey: string = toDateKey()
): number {
  return transactions
    .filter(t => t.type === 'expense' && t.dateKey === targetDateKey)
    .reduce((sum, t) => sum + (t.amountMinor || 0), 0);
}

/**
 * Calculates total expenses for a specific calendar week (identified by its Monday weekStartKey).
 */
export function calculateWeeklyExpenses(
  transactions: Transaction[], 
  targetWeekStartKey: string = toWeekStartKey()
): number {
  return transactions
    .filter(t => t.type === 'expense' && t.weekStartKey === targetWeekStartKey)
    .reduce((sum, t) => sum + (t.amountMinor || 0), 0);
}

/**
 * Calculates total expenses for a specific monthKey (YYYY-MM).
 */
export function calculateMonthlyExpenses(
  transactions: Transaction[], 
  targetMonthKey: string = toMonthKey()
): number {
  return transactions
    .filter(t => t.type === 'expense' && t.monthKey === targetMonthKey)
    .reduce((sum, t) => sum + (t.amountMinor || 0), 0);
}

/**
 * Calculates total income for a specific monthKey (YYYY-MM).
 */
export function calculateMonthlyIncome(
  transactions: Transaction[], 
  targetMonthKey: string = toMonthKey()
): number {
  return transactions
    .filter(t => t.type === 'income' && t.monthKey === targetMonthKey)
    .reduce((sum, t) => sum + (t.amountMinor || 0), 0);
}

/**
 * Calculates monthly surplus: Total Income - Total Expenses.
 * Represents unspent money before explicit savings transfers.
 */
export function calculateMonthlySurplus(
  monthlyIncomeMinor: number, 
  monthlyExpensesMinor: number
): number {
  return monthlyIncomeMinor - monthlyExpensesMinor;
}

/**
 * Calculates net savings allocation: Savings Deposits - Savings Withdrawals.
 * Savings transfers (savings_in / savings_out) are not ordinary expenses or income.
 */
export function calculateNetSavingsAllocation(
  transactions: Transaction[], 
  targetMonthKey: string = toMonthKey()
): number {
  const monthSavings = transactions.filter(t => t.monthKey === targetMonthKey);
  const deposits = monthSavings
    .filter(t => t.type === 'savings_in')
    .reduce((sum, t) => sum + (t.amountMinor || 0), 0);
  const withdrawals = monthSavings
    .filter(t => t.type === 'savings_out')
    .reduce((sum, t) => sum + (t.amountMinor || 0), 0);

  return deposits - withdrawals;
}

/**
 * Calculates unallocated surplus: Monthly Surplus - Net Savings Allocation.
 */
export function calculateUnallocatedSurplus(
  monthlySurplusMinor: number, 
  netSavingsAllocationMinor: number
): number {
  return monthlySurplusMinor - netSavingsAllocationMinor;
}

/**
 * Calculates surplus rate: (Monthly Surplus / Monthly Income) * 100.
 * Safely handles zero or negative income.
 */
export function calculateSurplusRate(
  monthlySurplusMinor: number, 
  monthlyIncomeMinor: number
): number {
  if (monthlyIncomeMinor <= 0) return 0;
  const rate = (monthlySurplusMinor / monthlyIncomeMinor) * 100;
  return Number.isFinite(rate) ? Math.max(-100, Math.min(100, Math.round(rate * 10) / 10)) : 0;
}

/**
 * Calculates savings allocation rate: (Net Savings Allocation / Monthly Income) * 100.
 */
export function calculateSavingsAllocationRate(
  netSavingsMinor: number, 
  monthlyIncomeMinor: number
): number {
  if (monthlyIncomeMinor <= 0) return 0;
  const rate = (netSavingsMinor / monthlyIncomeMinor) * 100;
  return Number.isFinite(rate) ? Math.max(0, Math.min(100, Math.round(rate * 10) / 10)) : 0;
}

/**
 * Computes reference daily and weekly budgets from monthly budget.
 * Daily budget: Monthly budget / Number of calendar days in the month.
 * Weekly equivalent: Monthly budget * 12 / 52.
 */
export function calculateReferenceBudgets(
  monthlyBudgetMinor: number, 
  referenceDate: Date = new Date()
): { dailyBudgetMinor: number; weeklyBudgetMinor: number } {
  if (monthlyBudgetMinor <= 0) {
    return { dailyBudgetMinor: 0, weeklyBudgetMinor: 0 };
  }
  const daysInMonth = getDaysInCalendarMonth(referenceDate);
  const dailyBudgetMinor = Math.round(monthlyBudgetMinor / daysInMonth);
  const weeklyBudgetMinor = Math.round((monthlyBudgetMinor * 12) / 52);
  return { dailyBudgetMinor, weeklyBudgetMinor };
}

/**
 * Calculates remaining budget and usage percentage.
 */
export function calculateBudgetStatus(
  monthlyBudgetMinor: number, 
  actualExpensesMinor: number
): {
  remainingBudgetMinor: number;
  usagePercent: number;
  isOverBudget: boolean;
  excessMinor: number;
} {
  const remainingBudgetMinor = monthlyBudgetMinor - actualExpensesMinor;
  const isOverBudget = actualExpensesMinor > monthlyBudgetMinor;
  const excessMinor = isOverBudget ? actualExpensesMinor - monthlyBudgetMinor : 0;

  let usagePercent = 0;
  if (monthlyBudgetMinor > 0) {
    usagePercent = Math.round((actualExpensesMinor / monthlyBudgetMinor) * 100);
  }

  return {
    remainingBudgetMinor,
    usagePercent,
    isOverBudget,
    excessMinor,
  };
}

/**
 * Calculates weekly and monthly forecasts and confidence levels.
 * Weekly Forecast = (Expenses So Far / Elapsed Week Days) * 7.
 * Monthly Forecast = (Expenses So Far / Elapsed Month Days) * Total Days in Month.
 */
export function calculateForecast(
  weeklyExpensesSoFarMinor: number,
  monthlyExpensesSoFarMinor: number,
  monthlyBudgetMinor: number,
  referenceDate: Date = new Date()
): ForecastMetrics {
  const elapsedMonthDays = Math.max(1, getElapsedDaysInMonth(referenceDate));
  const totalDaysInMonth = getDaysInCalendarMonth(referenceDate);
  const elapsedWeekDays = Math.max(1, getElapsedDaysInWeek(referenceDate));

  // Average daily spending so far in the month
  const dailyAverageMinor = Math.round(monthlyExpensesSoFarMinor / elapsedMonthDays);

  // Weekly forecast
  const weeklyForecastMinor = Math.round((weeklyExpensesSoFarMinor / elapsedWeekDays) * 7);

  // Monthly forecast
  const monthlyForecastMinor = Math.round(
    (monthlyExpensesSoFarMinor / elapsedMonthDays) * totalDaysInMonth
  );

  // Predicted remaining budget
  const predictedRemainingBudgetMinor = monthlyBudgetMinor > 0 
    ? monthlyBudgetMinor - monthlyForecastMinor 
    : 0;

  // Confidence indicators based on data coverage
  let confidence: 'low' | 'moderate' | 'high' = 'low';
  if (elapsedMonthDays >= 7) {
    confidence = 'high';
  } else if (elapsedMonthDays >= 3) {
    confidence = 'moderate';
  }

  return {
    weeklyForecastMinor,
    monthlyForecastMinor,
    predictedRemainingBudgetMinor,
    confidence,
    elapsedDays: elapsedMonthDays,
    totalDaysInMonth,
    dailyAverageMinor,
  };
}

/**
 * Aggregates spending by category for a list of transactions.
 */
export function calculateCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  categoryBudgetsMinor: Record<string, number> = {}
): CategorySpending[] {
  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const totalExpensesMinor = expenseTransactions.reduce((sum, t) => sum + (t.amountMinor || 0), 0);

  // Map categoryId to total amount and count
  const map = new Map<string, { amount: number; count: number }>();

  for (const t of expenseTransactions) {
    const existing = map.get(t.categoryId) ?? { amount: 0, count: 0 };
    map.set(t.categoryId, {
      amount: existing.amount + (t.amountMinor || 0),
      count: existing.count + 1,
    });
  }

  // Create lookup for known categories
  const categoryMap = new Map<string, Category>(categories.map(c => [c.id, c]));

  const result: CategorySpending[] = [];

  map.forEach((data, categoryId) => {
    const cat = categoryMap.get(categoryId);
    const name = cat?.name ?? 'Other';
    const color = cat?.color ?? '#94A3B8';
    const icon = cat?.icon ?? 'Folder';
    const budget = categoryBudgetsMinor[categoryId] ?? cat?.budgetMinor;

    const percentage = totalExpensesMinor > 0 
      ? Math.round((data.amount / totalExpensesMinor) * 1000) / 10 
      : 0;

    const budgetUsagePercent = budget && budget > 0 
      ? Math.round((data.amount / budget) * 100) 
      : undefined;

    result.push({
      categoryId,
      categoryName: name,
      categoryColor: color,
      categoryIcon: icon,
      totalAmountMinor: data.amount,
      percentage,
      transactionCount: data.count,
      budgetMinor: budget,
      budgetUsagePercent,
    });
  });

  // Sort descending by highest spending
  return result.sort((a, b) => b.totalAmountMinor - a.totalAmountMinor);
}

/**
 * Aggregates spending by payment method.
 */
export function calculatePaymentMethodBreakdown(
  transactions: Transaction[]
): Record<string, number> {
  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const breakdown: Record<string, number> = {
    Cash: 0,
    UPI: 0,
    'Debit Card': 0,
    'Credit Card': 0,
    'Bank Transfer': 0,
    Other: 0,
  };

  for (const t of expenseTransactions) {
    const method = t.paymentMethod || 'Other';
    breakdown[method] = (breakdown[method] ?? 0) + (t.amountMinor || 0);
  }

  return breakdown;
}

/**
 * Calculates total financial summary for current period.
 */
export function calculateFinancialSummary(
  transactions: Transaction[],
  monthlyBudgetMinor: number = 0,
  fixedMonthlyIncomeMinor?: number,
  referenceDate: Date = new Date()
): FinancialSummary {
  const todayKey = toDateKey(referenceDate);
  const weekStartKey = toWeekStartKey(referenceDate);
  const monthKey = toMonthKey(referenceDate);

  const todayExpensesMinor = calculateDailyExpenses(transactions, todayKey);
  const weekExpensesMinor = calculateWeeklyExpenses(transactions, weekStartKey);
  const monthExpensesMinor = calculateMonthlyExpenses(transactions, monthKey);

  // Income is either from logged income transactions or fallback to configured fixed income
  const loggedIncomeMinor = calculateMonthlyIncome(transactions, monthKey);
  const monthIncomeMinor = loggedIncomeMinor > 0 
    ? loggedIncomeMinor 
    : (fixedMonthlyIncomeMinor || 0);

  const monthSurplusMinor = calculateMonthlySurplus(monthIncomeMinor, monthExpensesMinor);
  const netSavingsAllocationMinor = calculateNetSavingsAllocation(transactions, monthKey);
  const unallocatedSurplusMinor = calculateUnallocatedSurplus(monthSurplusMinor, netSavingsAllocationMinor);

  const surplusRate = calculateSurplusRate(monthSurplusMinor, monthIncomeMinor);
  const savingsAllocationRate = calculateSavingsAllocationRate(netSavingsAllocationMinor, monthIncomeMinor);

  const { dailyBudgetMinor, weeklyBudgetMinor } = calculateReferenceBudgets(
    monthlyBudgetMinor, 
    referenceDate
  );
  const { remainingBudgetMinor, usagePercent } = calculateBudgetStatus(
    monthlyBudgetMinor, 
    monthExpensesMinor
  );

  const forecast = calculateForecast(
    weekExpensesMinor,
    monthExpensesMinor,
    monthlyBudgetMinor,
    referenceDate
  );

  return {
    todayExpensesMinor,
    weekExpensesMinor,
    monthExpensesMinor,
    monthIncomeMinor,
    monthSurplusMinor,
    netSavingsAllocationMinor,
    unallocatedSurplusMinor,
    surplusRate,
    savingsAllocationRate,
    monthlyBudgetMinor,
    remainingBudgetMinor,
    budgetUsagePercent: usagePercent,
    referenceDailyBudgetMinor: dailyBudgetMinor,
    referenceWeeklyBudgetMinor: weeklyBudgetMinor,
    forecast,
  };
}
