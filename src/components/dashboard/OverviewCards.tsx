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
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

export const OverviewCards: React.FC = () => {
  const { financialSummary } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  const cards = [
    {
      title: "Today's Expenses",
      amountMinor: financialSummary.todayExpensesMinor,
      period: 'Today',
      icon: CalendarDays,
      iconBg: 'bg-rose-50 text-rose-600',
      badge: 'Daily',
      color: 'text-text-primary',
    },
    {
      title: "This Week's Expenses",
      amountMinor: financialSummary.weekExpensesMinor,
      period: 'Mon – Sun',
      icon: CalendarRange,
      iconBg: 'bg-orange-50 text-orange-600',
      badge: 'Weekly',
      color: 'text-text-primary',
    },
    {
      title: "This Month's Expenses",
      amountMinor: financialSummary.monthExpensesMinor,
      period: 'Calendar Month',
      icon: CalendarCheck,
      iconBg: 'bg-amber-50 text-amber-600',
      badge: `${financialSummary.budgetUsagePercent}% budget used`,
      color: 'text-text-primary',
    },
    {
      title: 'Monthly Income',
      amountMinor: financialSummary.monthIncomeMinor,
      period: 'Active Month',
      icon: TrendingUp,
      iconBg: 'bg-emerald-50 text-emerald-600',
      badge: 'Cash Inflow',
      color: 'text-emerald-600',
    },
    {
      title: 'Monthly Surplus',
      amountMinor: financialSummary.monthSurplusMinor,
      period: 'Income − Expenses',
      icon: Wallet,
      iconBg: financialSummary.monthSurplusMinor >= 0 ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-600',
      badge: `${financialSummary.surplusRate}% surplus rate`,
      color: financialSummary.monthSurplusMinor >= 0 ? 'text-teal-600' : 'text-red-600',
    },
    {
      title: 'Predicted Month-End',
      amountMinor: financialSummary.forecast.monthlyForecastMinor,
      period: `Est. at current pace (${financialSummary.forecast.confidence} conf.)`,
      icon: Sparkles,
      iconBg: 'bg-purple-50 text-purple-600',
      badge: 'Forecast pace',
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <Card key={i} className="relative overflow-hidden transition-all hover:border-slate-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                {c.title}
              </span>
              <div className={`p-2 rounded-xl ${c.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <span className={`text-2xl font-bold tracking-tight tabular-nums ${c.color}`}>
                {formatCurrency(c.amountMinor, currency, locale)}
              </span>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[11px] text-text-secondary">
              <span>{c.period}</span>
              <span className="font-medium bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">
                {c.badge}
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
