import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { minorToMajor, formatCurrency } from '@/lib/formatters/currency';
import { format, subDays, startOfWeek, addDays, parseISO } from 'date-fns';

type ViewMode = 'daily' | 'weekly' | 'monthly';

export const SpendingChart: React.FC = () => {
  const { transactions } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  const [viewMode, setViewMode] = useState<ViewMode>('daily');

  const chartData = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'expense');

    if (viewMode === 'daily') {
      // Last 7 days
      const days = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = subDays(now, i);
        const dateKey = format(d, 'yyyy-MM-dd');
        const dayLabel = format(d, 'EEE, d');
        const totalMinor = expenses
          .filter((t) => t.dateKey === dateKey)
          .reduce((sum, t) => sum + t.amountMinor, 0);

        days.push({
          label: dayLabel,
          amount: minorToMajor(totalMinor, currency),
          amountMinor: totalMinor,
        });
      }
      return days;
    }

    if (viewMode === 'weekly') {
      // Last 4 weeks
      const weeks = [];
      const now = new Date();
      for (let i = 3; i >= 0; i--) {
        const ref = subDays(now, i * 7);
        const start = startOfWeek(ref, { weekStartsOn: 1 });
        const end = addDays(start, 6);
        const startKey = format(start, 'yyyy-MM-dd');
        const endKey = format(end, 'yyyy-MM-dd');
        const label = `${format(start, 'd MMM')} - ${format(end, 'd MMM')}`;

        const totalMinor = expenses
          .filter((t) => t.dateKey >= startKey && t.dateKey <= endKey)
          .reduce((sum, t) => sum + t.amountMinor, 0);

        weeks.push({
          label,
          amount: minorToMajor(totalMinor, currency),
          amountMinor: totalMinor,
        });
      }
      return weeks;
    }

    // Monthly: Last 6 calendar months
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mKey = format(d, 'yyyy-MM');
      const label = format(d, 'MMM yyyy');

      const totalMinor = expenses
        .filter((t) => t.monthKey === mKey)
        .reduce((sum, t) => sum + t.amountMinor, 0);

      months.push({
        label,
        amount: minorToMajor(totalMinor, currency),
        amountMinor: totalMinor,
      });
    }
    return months;
  }, [transactions, viewMode, currency]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-row items-center justify-between pb-3">
        <div>
          <CardTitle>Spending Overview</CardTitle>
          <p className="text-xs text-text-secondary mt-0.5">
            Compare expenses across {viewMode} periods
          </p>
        </div>

        {/* View toggle tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs font-medium">
          {(['daily', 'weekly', 'monthly'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-2.5 py-1 rounded-md capitalize transition-all ${
                viewMode === mode
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </CardHeader>

      <div className="flex-1 w-full min-h-[260px] pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: '#E2E8F0' }}
              tick={{ fill: '#64748B', fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748B', fontSize: 11 }}
              tickFormatter={(val) => `${currency === 'INR' ? '₹' : '$'}${val}`}
            />
            <Tooltip
              cursor={{ fill: '#F1F5F9' }}
              formatter={(val: number) => [
                formatCurrency(val * 100, currency, locale),
                'Expenses',
              ]}
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                fontSize: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
            />
            <Bar
              dataKey="amount"
              fill="#16A34A"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
