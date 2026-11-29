import React, { useState } from 'react';
import { Transaction, Category } from '@/types';
import { formatCurrency } from '@/lib/formatters/currency';
import { formatDisplayDate } from '@/lib/date/dateUtils';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Badge } from '@/components/ui/Badge';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { Edit2, Trash2, ArrowUpRight, ArrowDownLeft, PiggyBank, Repeat } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';

interface TransactionTableProps {
  transactions: Transaction[];
  categories: Category[];
  onEdit: (tx: Transaction) => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  categories,
  onEdit,
}) => {
  const { profile } = useAuth();
  const { removeTransaction } = useFinance();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  const confirmDelete = async () => {
    if (!deletingTx) return;
    setIsDeleting(true);
    try {
      await removeTransaction(deletingTx.id);
      setDeletingTx(null);
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-border dark:border-slate-800 p-6 transition-colors">
        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <PiggyBank className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">No transactions recorded</h4>
        <p className="text-xs text-text-secondary dark:text-slate-400 mt-1 max-w-sm mx-auto">
          Nothing recorded yet. Add your first expense or income to start tracking your finances!
        </p>
      </div>
    );
  }

  return (
    <>
      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border dark:border-slate-800 bg-white dark:bg-slate-900 shadow-card transition-colors">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-border dark:border-slate-800 text-[11px] font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">Transaction / Title</th>
              <th className="py-3 px-4">Category & Subtype</th>
              <th className="py-3 px-4">Payment Method</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {transactions.map((tx) => {
              const cat = categoryMap.get(tx.categoryId);
              const isIncome = tx.type === 'income';
              const isSavingsIn = tx.type === 'savings_in';
              const isExpense = tx.type === 'expense';

              return (
                <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors group">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                          isIncome
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                            : isExpense
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                            : isSavingsIn
                            ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400'
                            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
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
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-text-primary dark:text-slate-100 text-sm truncate">{tx.title}</p>
                          {tx.isSubscription && (
                            <span className="inline-flex items-center gap-1 text-[10px] bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded-md font-medium border border-purple-200 dark:border-purple-800">
                              <Repeat className="w-2.5 h-2.5" />
                              Subscription
                            </span>
                          )}
                        </div>
                        {tx.description && (
                          <p className="text-xs text-text-secondary dark:text-slate-400 truncate max-w-xs">{tx.description}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1.5">
                        <CategoryIcon name={cat?.icon || 'Folder'} className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">{cat?.name || 'General'}</span>
                      </div>
                      {tx.subCategory && (
                        <span className="text-[11px] text-primary dark:text-primary-light font-semibold pl-5">
                          ↳ {tx.subCategory}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-medium">
                      {tx.paymentMethod}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-xs text-text-secondary dark:text-slate-400">
                    {formatDisplayDate(tx.occurredAt)}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        isIncome
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : isExpense
                          ? 'text-rose-600 dark:text-rose-400'
                          : isSavingsIn
                          ? 'text-teal-600 dark:text-teal-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {isIncome ? '+' : isExpense ? '−' : isSavingsIn ? '↳ ' : '↲ '}
                      {formatCurrency(tx.amountMinor, tx.currency || currency, locale)}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(tx)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingTx(tx)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE COMPACT CARDS VIEW */}
      <div className="md:hidden space-y-2.5">
        {transactions.map((tx) => {
          const cat = categoryMap.get(tx.categoryId);
          const isIncome = tx.type === 'income';
          const isSavingsIn = tx.type === 'savings_in';
          const isExpense = tx.type === 'expense';

          return (
            <div
              key={tx.id}
              onClick={() => onEdit(tx)}
              className="bg-white dark:bg-slate-900 rounded-xl border border-border dark:border-slate-800 p-3.5 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isIncome
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                        : isExpense
                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                        : 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400'
                    }`}
                  >
                    <CategoryIcon name={cat?.icon || 'Folder'} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h5 className="font-semibold text-text-primary dark:text-slate-100 text-xs truncate">{tx.title}</h5>
                      {tx.isSubscription && (
                        <Repeat className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-text-secondary dark:text-slate-400 truncate">
                      {cat?.name || 'General'}{tx.subCategory ? ` • ${tx.subCategory}` : ''} • {tx.paymentMethod}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-xs font-bold tabular-nums block ${
                      isIncome
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : isExpense
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-teal-600 dark:text-teal-400'
                    }`}
                  >
                    {isIncome ? '+' : isExpense ? '−' : isSavingsIn ? '↳ ' : '↲ '}
                    {formatCurrency(tx.amountMinor, tx.currency || currency, locale)}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">
                    {formatDisplayDate(tx.occurredAt)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog for Deletion */}
      {deletingTx && (
        <ConfirmationDialog
          isOpen={Boolean(deletingTx)}
          onClose={() => setDeletingTx(null)}
          onConfirm={confirmDelete}
          title="Delete Transaction"
          message={`Are you sure you want to delete "${deletingTx.title}" (${formatCurrency(
            deletingTx.amountMinor,
            deletingTx.currency || currency,
            locale
          )})? This will automatically recalculate your budgets and surplus.`}
          confirmLabel="Delete"
          isDestructive={true}
          isLoading={isDeleting}
        />
      )}
    </>
  );
};
