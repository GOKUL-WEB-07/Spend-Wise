import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/formatters/currency';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  CreditCard,
  PieChart as PieIcon,
  Award,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import {
  startOfWeek,
  endOfWeek,
  subWeeks,
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
} from 'date-fns';

export const AnalyticsPage: React.FC = () => {
  const { transactions, categories, categoryBreakdown, paymentBreakdown } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  // Comparisons: This Week vs Last Week
  const weekComparison = useMemo(() => {
    const now = new Date();
    const thisWeekStart = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
    const thisWeekEnd = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');

    const lastWeekDate = subWeeks(now, 1);
    const lastWeekStart = format(startOfWeek(lastWeekDate, { weekStartsOn: 1 }), 'yyyy-MM-dd');
    const lastWeekEnd = format(endOfWeek(lastWeekDate, { weekStartsOn: 1 }), 'yyyy-MM-dd');

    const expenses = transactions.filter((t) => t.type === 'expense');

    const thisWeekTotal = expenses
      .filter((t) => t.dateKey >= thisWeekStart && t.dateKey <= thisWeekEnd)
      .reduce((sum, t) => sum + t.amountMinor, 0);

    const lastWeekTotal = expenses
      .filter((t) => t.dateKey >= lastWeekStart && t.dateKey <= lastWeekEnd)
      .reduce((sum, t) => sum + t.amountMinor, 0);

    const diff = thisWeekTotal - lastWeekTotal;
    const percentChange = lastWeekTotal > 0 ? Math.round((diff / lastWeekTotal) * 100) : 0;

    return {
      thisWeekTotal,
      lastWeekTotal,
      diff,
      percentChange,
      isHigher: diff > 0,
    };
  }, [transactions]);

  // Comparisons: This Month vs Last Month
  const monthComparison = useMemo(() => {
    const now = new Date();
    const thisMonthKey = format(now, 'yyyy-MM');
    const lastMonthKey = format(subMonths(now, 1), 'yyyy-MM');

    const expenses = transactions.filter((t) => t.type === 'expense');

    const thisMonthTotal = expenses
      .filter((t) => t.monthKey === thisMonthKey)
      .reduce((sum, t) => sum + t.amountMinor, 0);

    const lastMonthTotal = expenses
      .filter((t) => t.monthKey === lastMonthKey)
      .reduce((sum, t) => sum + t.amountMinor, 0);

    const diff = thisMonthTotal - lastMonthTotal;
    const percentChange = lastMonthTotal > 0 ? Math.round((diff / lastMonthTotal) * 100) : 0;

    return {
      thisMonthTotal,
      lastMonthTotal,
      diff,
      percentChange,
      isHigher: diff > 0,
    };
  }, [transactions]);

  // Category High & Low
  const activeCategories = categoryBreakdown.filter((c) => c.totalAmountMinor > 0);
  const highestCategory = activeCategories[0];
  const lowestCategory = activeCategories.length > 1 ? activeCategories[activeCategories.length - 1] : null;

  // Payment methods chart data
  const paymentChartData = useMemo(() => {
    const colors = {
      UPI: '#3B82F6',
      Cash: '#10B981',
      'Debit Card': '#8B5CF6',
      'Credit Card': '#F59E0B',
      'Bank Transfer': '#EC4899',
      Other: '#64748B',
    };

    return Object.entries(paymentBreakdown)
      .filter(([_, amount]) => amount > 0)
      .map(([method, amount]) => ({
        name: method,
        value: amount,
        color: (colors as any)[method] || '#94A3B8',
      }));
  }, [paymentBreakdown]);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-text-primary">Financial Analytics</h2>
        <p className="text-xs text-text-secondary mt-0.5">
          Detailed breakdown of your spending patterns, categories and payment modes
        </p>
      </div>

      {/* Comparisons Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Week vs Week Card */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-secondary uppercase">
                This Week vs Last Week
              </span>
              <Calendar className="w-4 h-4 text-slate-400" />
            </div>
          </CardHeader>
          <div className="flex items-baseline justify-between mt-2">
            <div>
              <span className="text-2xl font-bold text-text-primary tabular-nums">
                {formatCurrency(weekComparison.thisWeekTotal, currency, locale)}
              </span>
              <span className="block text-xs text-text-secondary mt-0.5">
                Last week: {formatCurrency(weekComparison.lastWeekTotal, currency, locale)}
              </span>
            </div>

            <div
              className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                weekComparison.isHigher
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {weekComparison.isHigher ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span>
                {Math.abs(weekComparison.percentChange)}% {weekComparison.isHigher ? 'more' : 'less'}
              </span>
            </div>
          </div>
        </Card>

        {/* Month vs Month Card */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-secondary uppercase">
                This Month vs Last Month
              </span>
              <Calendar className="w-4 h-4 text-slate-400" />
            </div>
          </CardHeader>
          <div className="flex items-baseline justify-between mt-2">
            <div>
              <span className="text-2xl font-bold text-text-primary tabular-nums">
                {formatCurrency(monthComparison.thisMonthTotal, currency, locale)}
              </span>
              <span className="block text-xs text-text-secondary mt-0.5">
                Last month: {formatCurrency(monthComparison.lastMonthTotal, currency, locale)}
              </span>
            </div>

            <div
              className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                monthComparison.isHigher
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {monthComparison.isHigher ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span>
                {Math.abs(monthComparison.percentChange)}% {monthComparison.isHigher ? 'more' : 'less'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Category Performance & Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {highestCategory ? (
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                Highest Spending Category
              </span>
              <h4 className="text-base font-bold text-slate-900 mt-0.5">
                {highestCategory.categoryName} ({highestCategory.percentage}%)
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Total expenditure: {formatCurrency(highestCategory.totalAmountMinor, currency, locale)} across{' '}
                {highestCategory.transactionCount} transactions.
              </p>
            </div>
          </div>
        ) : null}

        {lowestCategory ? (
          <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/50 flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-teal-100 text-teal-700 shrink-0">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                Lowest Active Category
              </span>
              <h4 className="text-base font-bold text-slate-900 mt-0.5">
                {lowestCategory.categoryName} ({lowestCategory.percentage}%)
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Total expenditure: {formatCurrency(lowestCategory.totalAmountMinor, currency, locale)} across{' '}
                {lowestCategory.transactionCount} transactions.
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Charts Grid: Payment Method Breakdown & Category Detailed Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-slate-600" />
              <CardTitle>Payment Method Breakdown</CardTitle>
            </div>
          </CardHeader>
          {paymentChartData.length === 0 ? (
            <div className="py-12 text-center text-xs text-text-secondary">
              No expenses recorded yet.
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center">
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      formatter={(val: number) => [
                        formatCurrency(val, currency, locale),
                        'Spent',
                      ]}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Pie
                      data={paymentChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {paymentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100">
                {paymentChartData.map((item) => (
                  <div key={item.name} className="flex flex-col p-2 bg-slate-50 rounded-lg text-xs">
                    <span className="text-text-secondary text-[11px] font-medium">{item.name}</span>
                    <span className="font-bold text-text-primary mt-0.5 tabular-nums">
                      {formatCurrency(item.value, currency, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Category Breakdown Table */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-slate-600" />
              <CardTitle>Category Analytics</CardTitle>
            </div>
          </CardHeader>
          {categoryBreakdown.length === 0 ? (
            <div className="py-12 text-center text-xs text-text-secondary">
              No category data recorded for this month.
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-border text-[11px] font-semibold text-text-secondary uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3 text-right">Transactions</th>
                    <th className="py-2.5 px-3 text-right">Total Spent</th>
                    <th className="py-2.5 px-3 text-right">Share (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categoryBreakdown.map((cat) => (
                    <tr key={cat.categoryId} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: cat.categoryColor }}
                          />
                          <span className="font-medium text-slate-800">{cat.categoryName}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 tabular-nums">
                        {cat.transactionCount}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(cat.totalAmountMinor, currency, locale)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-primary tabular-nums">
                        {cat.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
