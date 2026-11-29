export type TransactionType = 'income' | 'expense' | 'savings_in' | 'savings_out';

export type PaymentMethod = 
  | 'Cash' 
  | 'UPI' 
  | 'Debit Card' 
  | 'Credit Card' 
  | 'Bank Transfer' 
  | 'Other';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amountMinor: number; // Stored in integer minor units (paise for INR: 2000 = ₹20.00)
  currency: string;    // e.g. 'INR', 'USD', 'EUR'
  categoryId: string;
  subCategory?: string; // e.g. 'Bus', 'Auto', 'Metro', 'Cab / Taxi', 'Train', 'Fuel'
  isSubscription?: boolean; // subscription tracker
  subscriptionFrequency?: 'monthly' | 'quarterly' | 'yearly';
  paymentMethod: PaymentMethod;
  dateKey: string;     // YYYY-MM-DD in user's local timezone
  monthKey: string;    // YYYY-MM
  weekStartKey: string;// YYYY-MM-DD (Monday of week)
  occurredAt: string;  // ISO string (e.g. 2025-05-15T14:30:00.000Z)
  description?: string;
  goalId?: string;     // Linked savings goal for savings_in / savings_out
  recurringRuleId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  isDefault?: boolean;
  budgetMinor?: number; // Optional monthly category budget in minor units
  subCategories?: string[]; // e.g. ['Bus', 'Auto', 'Metro', 'Cab / Taxi', 'Train', 'Fuel']
}

export interface MonthlyBudget {
  id?: string;
  monthKey: string;     // YYYY-MM
  monthlyLimitMinor: number;
  categoryLimitsMinor?: Record<string, number>; // categoryId -> limitMinor
  dailyOverrideMinor?: number;
  weeklyOverrideMinor?: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmountMinor: number;
  currentAmountMinor: number; // Derived or tracked
  targetDate?: string;        // YYYY-MM-DD
  description?: string;
  createdAt?: string;
}

export interface QuickAction {
  id: string;
  name: string;
  defaultAmountMinor: number;
  categoryId: string;
  subCategory?: string;
  paymentMethod: PaymentMethod;
  icon: string;
}

export type RecurringFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RecurringRule {
  id: string;
  name: string;
  type: TransactionType;
  amountMinor: number;
  categoryId: string;
  paymentMethod: PaymentMethod;
  frequency: RecurringFrequency;
  startDate: string;         // YYYY-MM-DD
  nextOccurrenceDate: string;// YYYY-MM-DD
  isActive: boolean;
  createdAt?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  currency: string;          // default 'INR'
  timezone: string;          // default 'Asia/Kolkata'
  locale: string;            // default 'en-IN'
  theme?: 'light' | 'dark';
  monthlyIncomePreference: 'fixed' | 'variable' | 'fixed_plus_variable';
  monthlyIncomeMinor?: number;
  monthlyBudgetMinor?: number;
  onboardingCompleted: boolean;
  categoriesInitialized?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ForecastMetrics {
  weeklyForecastMinor: number;
  monthlyForecastMinor: number;
  predictedRemainingBudgetMinor: number;
  confidence: 'low' | 'moderate' | 'high';
  elapsedDays: number;
  totalDaysInMonth: number;
  dailyAverageMinor: number;
}

export interface FinancialSummary {
  todayExpensesMinor: number;
  weekExpensesMinor: number;
  monthExpensesMinor: number;
  monthIncomeMinor: number;
  monthSurplusMinor: number;
  netSavingsAllocationMinor: number;
  unallocatedSurplusMinor: number;
  surplusRate: number;              // percentage (0-100) or 0 if no income
  savingsAllocationRate: number;    // percentage (0-100) or 0 if no income
  monthlyBudgetMinor: number;
  remainingBudgetMinor: number;
  budgetUsagePercent: number;
  referenceDailyBudgetMinor: number;
  referenceWeeklyBudgetMinor: number;
  forecast: ForecastMetrics;
  subscriptionsCostMonthlyMinor?: number; // total active monthly subscriptions cost
}

export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  totalAmountMinor: number;
  percentage: number;
  transactionCount: number;
  budgetMinor?: number;
  budgetUsagePercent?: number;
}
