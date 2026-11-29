import React from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/formatters/currency';
import {
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Target,
  Sparkles,
} from 'lucide-react';

export const FinancialInsights: React.FC = () => {
  const { financialSummary, categoryBreakdown } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  const insights = React.useMemo(() => {
    const list = [];

    // 1. Highest spending category insight
    if (categoryBreakdown.length > 0) {
      const topCat = categoryBreakdown[0];
      list.push({
        type: 'info',
        icon: TrendingUp,
        color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800',
        title: `${topCat.categoryName} is your highest expense`,
        description: `It accounts for ${formatCurrency(topCat.totalAmountMinor, currency, locale)} (${topCat.percentage}%) of your total spending this month.`,
      });
    }

    // 2. Budget usage & pacing insight
    if (financialSummary.monthlyBudgetMinor > 0) {
      if (financialSummary.budgetUsagePercent > 100) {
        list.push({
          type: 'danger',
          icon: AlertTriangle,
          color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800',
          title: 'Monthly Budget Exceeded',
          description: `You have spent ${financialSummary.budgetUsagePercent}% of your monthly limit (${formatCurrency(
            financialSummary.monthExpensesMinor - financialSummary.monthlyBudgetMinor,
            currency,
            locale
          )} over budget).`,
        });
      } else if (financialSummary.budgetUsagePercent >= 85) {
        list.push({
          type: 'warning',
          icon: AlertTriangle,
          color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800',
          title: 'Budget Alert (Over 85%)',
          description: `You have used ${financialSummary.budgetUsagePercent}% of your budget. Only ${formatCurrency(
            financialSummary.remainingBudgetMinor,
            currency,
            locale
          )} remains for the month.`,
        });
      } else {
        list.push({
          type: 'success',
          icon: Target,
          color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800',
          title: 'Budget On Track',
          description: `You have ${formatCurrency(
            financialSummary.remainingBudgetMinor,
            currency,
            locale
          )} remaining in your monthly budget (${100 - financialSummary.budgetUsagePercent}% available).`,
        });
      }
    }

    // 3. Spending pace and Forecast prediction
    if (financialSummary.monthExpensesMinor > 0) {
      const pace = financialSummary.forecast.monthlyForecastMinor;
      list.push({
        type: 'prediction',
        icon: Sparkles,
        color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800',
        title: 'Projected Month-End Pace',
        description: `Based on your average daily spending of ${formatCurrency(
          financialSummary.forecast.dailyAverageMinor,
          currency,
          locale
        )}, your month-end expenses are estimated at ${formatCurrency(pace, currency, locale)} (${financialSummary.forecast.confidence} confidence).`,
      });
    }

    // 4. Monthly Surplus insight
    if (financialSummary.monthIncomeMinor > 0) {
      if (financialSummary.monthSurplusMinor > 0) {
        list.push({
          type: 'success',
          icon: CheckCircle2,
          color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800',
          title: 'Positive Cash Surplus',
          description: `You have retained a net surplus of ${formatCurrency(
            financialSummary.monthSurplusMinor,
            currency,
            locale
          )} (${financialSummary.surplusRate}% of monthly income).`,
        });
      } else {
        list.push({
          type: 'danger',
          icon: AlertTriangle,
          color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800',
          title: 'Expenses Exceed Income',
          description: `Expenses exceed recorded income by ${formatCurrency(
            Math.abs(financialSummary.monthSurplusMinor),
            currency,
            locale
          )}. Consider trimming variable expense categories.`,
        });
      }
    }

    return list;
  }, [categoryBreakdown, financialSummary, currency, locale]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <CardTitle>Automatic Financial Insights</CardTitle>
            <p className="text-xs text-text-secondary dark:text-slate-400 mt-0.5">
              Live intelligence derived from your transactions
            </p>
          </div>
        </div>
      </CardHeader>

      {insights.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center px-4">
          <p className="text-xs text-text-secondary dark:text-slate-400">
            Add more transactions to generate customized spending insights and forecasts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          {insights.map((insight, idx) => {
            const Icon = insight.icon;
            return (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all duration-150 hover:-translate-y-0.5 flex items-start gap-3"
              >
                <div className={`p-2 rounded-lg border shrink-0 ${insight.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-xs font-semibold text-text-primary dark:text-slate-100">{insight.title}</h4>
                  <p className="text-[11px] text-text-secondary dark:text-slate-400 leading-relaxed">
                    {insight.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
