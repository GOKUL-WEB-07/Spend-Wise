import React from 'react';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/formatters/currency';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import {
  CalendarDays,
  CalendarRange,
  CalendarCheck,
  TrendingUp,
  Wallet,
  Sparkles,
  Repeat,
} from 'lucide-react';

export const OverviewCards: React.FC = () => {
  const { financialSummary, transactions, selectedMonthKey } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  // Calculate monthly subscription expenses
  const subscriptionExpensesMinor = transactions
    .filter(
      (t) =>
        t.monthKey === selectedMonthKey &&
        t.type === 'expense' &&
        (t.isSubscription || t.categoryId === 'cat_subscriptions')
    )
    .reduce((sum, t) => sum + (t.amountMinor || 0), 0);

  const cards = [
    {
      title: "Today's Expenses",
      amountMinor: financialSummary.todayExpensesMinor,
      period: 'Today',
      icon: CalendarDays,
      iconBg: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400',
      badge: 'Daily',
      color: 'text-text-primary dark:text-slate-100',
    },
    {
      title: "This Week's Expenses",
      amountMinor: financialSummary.weekExpensesMinor,
      period: 'Mon – Sun',
      icon: CalendarRange,
      iconBg: 'bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400',
      badge: 'Weekly',
      color: 'text-text-primary dark:text-slate-100',
    },
    {
      title: "This Month's Expenses",
      amountMinor: financialSummary.monthExpensesMinor,
      period: 'Calendar Month',
      icon: CalendarCheck,
      iconBg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
      badge: `${financialSummary.budgetUsagePercent}% budget used`,
      color: 'text-text-primary dark:text-slate-100',
    },
    {
      title: 'Subscriptions Cost',
      amountMinor: subscriptionExpensesMinor,
      period: 'Recurring Services',
      icon: Repeat,
      iconBg: 'bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400',
      badge: 'Active Plans',
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Monthly Surplus',
      amountMinor: financialSummary.monthSurplusMinor,
      period: 'Income − Expenses',
      icon: Wallet,
      iconBg: financialSummary.monthSurplusMinor >= 0 ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400' : 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400',
      badge: `${financialSummary.surplusRate}% surplus rate`,
      color: financialSummary.monthSurplusMinor >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-600 dark:text-red-400',
    },
    {
      title: 'Predicted Month-End',
      amountMinor: financialSummary.forecast.monthlyForecastMinor,
      period: `Est. pace (${financialSummary.forecast.confidence} conf.)`,
      icon: Sparkles,
      iconBg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
      badge: 'Forecast pace',
      color: 'text-indigo-600 dark:text-indigo-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <Card
            key={i}
            className="relative overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">
                {c.title}
              </span>
              <div className={`p-2 rounded-xl transition-transform duration-200 group-hover:scale-110 ${c.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <span className={`text-2xl font-bold tracking-tight tabular-nums ${c.color}`}>
                {formatCurrency(c.amountMinor, currency, locale)}
              </span>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[11px] text-text-secondary dark:text-slate-400">
              <span>{c.period}</span>
              <span className="font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-700 dark:text-slate-300">
                {c.badge}
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
