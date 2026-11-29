import React from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/formatters/currency';
import { formatDisplayDate } from '@/lib/date/dateUtils';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { ArrowRight, ArrowDownLeft, ArrowUpRight, PiggyBank } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Transaction } from '@/types';

interface RecentTransactionsListProps {
  onEdit: (tx: Transaction) => void;
}

export const RecentTransactionsList: React.FC<RecentTransactionsListProps> = ({ onEdit }) => {
  const { transactions, categories } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const recent = transactions.slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between pb-3">
        <div>
          <CardTitle>Recent Transactions</CardTitle>
          <p className="text-xs text-text-secondary mt-0.5">Latest recorded financial entries</p>
        </div>
        <Link to="/transactions">
          <Button variant="ghost" size="sm" className="text-xs text-primary font-semibold">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      </CardHeader>

      {recent.length === 0 ? (
        <div className="py-8 text-center text-xs text-text-secondary">
          No transactions recorded yet. Tap "+ Add Transaction" or use a quick shortcut.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {recent.map((tx) => {
            const cat = categoryMap.get(tx.categoryId);
            const isIncome = tx.type === 'income';
            const isSavingsIn = tx.type === 'savings_in';
            const isExpense = tx.type === 'expense';

            return (
              <div
                key={tx.id}
                onClick={() => onEdit(tx)}
                className="py-3 px-1 flex items-center justify-between hover:bg-slate-50/70 dark:hover:bg-slate-800/50 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isIncome
                        ? 'bg-emerald-50 text-emerald-600'
                        : isExpense
                        ? 'bg-rose-50 text-rose-600'
                        : isSavingsIn
                        ? 'bg-teal-50 text-teal-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : isExpense ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <PiggyBank className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-text-primary truncate">{tx.title}</p>
                    <p className="text-[11px] text-text-secondary">
                      {cat?.name || 'General'} • {tx.paymentMethod}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-xs font-bold tabular-nums block ${
                      isIncome
                        ? 'text-emerald-600'
                        : isExpense
                        ? 'text-rose-600'
                        : 'text-teal-600'
                    }`}
                  >
                    {isIncome ? '+' : isExpense ? '−' : isSavingsIn ? '↳ ' : '↲ '}
                    {formatCurrency(tx.amountMinor, tx.currency || currency, locale)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {formatDisplayDate(tx.occurredAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
