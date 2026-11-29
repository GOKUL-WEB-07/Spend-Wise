import React from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/formatters/currency';

export const CategoryDonutChart: React.FC = () => {
  const { categoryBreakdown } = useFinance();
  const { profile, theme } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';
  const isDark = theme === 'dark';

  const chartData = categoryBreakdown.map((item) => ({
    name: item.categoryName,
    value: item.totalAmountMinor,
    color: item.categoryColor,
    percentage: item.percentage,
    icon: item.categoryIcon,
  }));

  const totalSpentMinor = categoryBreakdown.reduce((sum, item) => sum + item.totalAmountMinor, 0);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle>Spending by Category</CardTitle>
        <p className="text-xs text-text-secondary dark:text-slate-400 mt-0.5">
          Breakdown of current monthly expenses
        </p>
      </CardHeader>

      {chartData.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
          <p className="text-xs text-text-secondary dark:text-slate-400">No category expenses recorded yet for this month.</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between pt-2">
          {/* Donut chart */}
          <div className="h-52 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  formatter={(val: number) => [
                    formatCurrency(val, currency, locale),
                    'Spent',
                  ]}
                  contentStyle={{
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#E2E8F0',
                    borderRadius: '8px',
                    color: isDark ? '#F8FAFC' : '#172033',
                    fontSize: '12px',
                  }}
                />
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  animationDuration={800}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] text-text-secondary dark:text-slate-400 font-medium">Total</span>
              <span className="text-base font-bold text-text-primary dark:text-slate-100 tabular-nums">
                {formatCurrency(totalSpentMinor, currency, locale, { compact: true })}
              </span>
            </div>
          </div>

          {/* Category legend list */}
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 max-h-40 overflow-y-auto">
            {categoryBreakdown.slice(0, 6).map((cat) => (
              <div key={cat.categoryId} className="flex items-center justify-between text-xs p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.categoryColor }}
                  />
                  <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{cat.categoryName}</span>
                </div>
                <span className="tabular-nums font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                  {cat.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
