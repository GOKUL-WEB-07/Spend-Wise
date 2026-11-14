import React, { useState } from 'react';
import { Transaction, Category } from '@/types';
import { formatCurrency } from '@/lib/formatters/currency';
import { formatDisplayDate } from '@/lib/date/dateUtils';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Badge } from '@/components/ui/Badge';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { Edit2, Trash2, ArrowUpRight, ArrowDownLeft, PiggyBank } from 'lucide-react';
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
      <div className="py-12 text-center bg-white rounded-xl border border-border p-6">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <PiggyBank className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-semibold text-slate-800">No transactions recorded</h4>
        <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
          Nothing recorded yet. Add your first expense or income to start tracking your finances!
        </p>
      </div>
    );
  }

  return (
    <>
      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 border-b border-border text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">Transaction / Title</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Payment Method</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((tx) => {
              const cat = categoryMap.get(tx.categoryId);
              const isIncome = tx.type === 'income';
              const isSavingsIn = tx.type === 'savings_in';
              const isSavingsOut = tx.type === 'savings_out';
              const isExpense = tx.type === 'expense';

              return (
                <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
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
                        <p className="font-semibold text-text-primary text-sm truncate">{tx.title}</p>
                        {tx.description && (
                          <p className="text-xs text-text-secondary truncate max-w-xs">{tx.description}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <CategoryIcon name={cat?.icon || 'Folder'} className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-xs text-slate-700">{cat?.name || 'General'}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                      {tx.paymentMethod}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-xs text-text-secondary">
                    {formatDisplayDate(tx.occurredAt)}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        isIncome
                          ? 'text-emerald-600'
                          : isExpense
                          ? 'text-rose-600'
                          : isSavingsIn
                          ? 'text-teal-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {isIncome ? '+' : isExpense ? '−' : isSavingsIn ? '↳ ' : '↲ '}
                      {formatCurrency(tx.amountMinor, tx.currency || currency, locale)}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onEdit(tx)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingTx(tx)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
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
              className="bg-white rounded-xl border border-border p-3.5 shadow-sm active:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isIncome
                        ? 'bg-emerald-50 text-emerald-600'
                        : isExpense
                        ? 'bg-rose-50 text-rose-600'
                        : 'bg-teal-50 text-teal-600'
                    }`}
                  >
                    <CategoryIcon name={cat?.icon || 'Folder'} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-semibold text-text-primary text-xs truncate">{tx.title}</h5>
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
