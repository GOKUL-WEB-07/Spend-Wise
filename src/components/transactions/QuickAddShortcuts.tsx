import React, { useState } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { formatCurrency, minorToMajor, majorToMinor } from '@/lib/formatters/currency';
import { QuickAction } from '@/types';
import { toDateKey, toMonthKey, toWeekStartKey } from '@/lib/date/dateUtils';
import { Check, Edit2, Loader2, Zap } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export const QuickAddShortcuts: React.FC = () => {
  const { quickActions, createTransaction, categories } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';

  const [savingActionId, setSavingActionId] = useState<string | null>(null);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quick edit modal state when modifying amount on click
  const [selectedAction, setSelectedAction] = useState<QuickAction | null>(null);
  const [customAmount, setCustomAmount] = useState<string>('');

  const handleQuickSave = async (action: QuickAction, customAmountMinor?: number) => {
    setSavingActionId(action.id);
    setError(null);
    try {
      const now = new Date();
      await createTransaction({
        type: 'expense',
        title: action.name,
        amountMinor: customAmountMinor ?? action.defaultAmountMinor,
        currency,
        categoryId: action.categoryId,
        subCategory: action.subCategory || action.name,
        paymentMethod: action.paymentMethod,
        dateKey: toDateKey(now),
        monthKey: toMonthKey(now),
        weekStartKey: toWeekStartKey(now),
        occurredAt: now.toISOString(),
      });

      setJustSavedId(action.id);
      setTimeout(() => setJustSavedId(null), 2000);
      setSelectedAction(null);
    } catch (err) {
      console.error('Quick add error:', err);
      setError(err instanceof Error ? err.message : 'Could not save this transaction.');
    } finally {
      setSavingActionId(null);
    }
  };

  const openAdjustModal = (e: React.MouseEvent, action: QuickAction) => {
    e.stopPropagation();
    setSelectedAction(action);
    setCustomAmount(minorToMajor(action.defaultAmountMinor, currency).toString());
  };

  if (!quickActions.length) return null;

  return (
    <div className="space-y-2">
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-bounce" />
          <span>Quick Add Shortcuts</span>
        </div>
        <span className="text-[11px] text-text-secondary dark:text-slate-400">1-tap fast logging</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
        {quickActions.map((action) => {
          const isSaving = savingActionId === action.id;
          const isSuccess = justSavedId === action.id;
          const category = categories.find((c) => c.id === action.categoryId);

          return (
            <div
              key={action.id}
              onClick={() => !isSaving && handleQuickSave(action)}
              className="group relative flex flex-col items-center justify-center p-3 rounded-xl border border-border dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary/50 dark:hover:border-primary/50 hover:bg-slate-50/80 dark:hover:bg-slate-800/80 active:scale-95 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-card-hover hover:-translate-y-0.5 text-center"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center mb-1.5 transition-transform duration-200 group-hover:scale-110"
                style={{ backgroundColor: `${category?.color || '#3B82F6'}20`, color: category?.color || '#3B82F6' }}
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                ) : isSuccess ? (
                  <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 animate-in zoom-in" />
                ) : (
                  <CategoryIcon name={action.icon} className="w-4 h-4" />
                )}
              </div>

              <span className="text-xs font-semibold text-text-primary dark:text-slate-100 truncate max-w-full">
                {action.name}
              </span>

              <span className="text-[11px] font-medium text-text-secondary dark:text-slate-400 tabular-nums">
                {formatCurrency(action.defaultAmountMinor, currency, profile?.locale, { showDecimals: false })}
              </span>

              {/* Adjust amount button */}
              <button
                onClick={(e) => openAdjustModal(e, action)}
                title="Adjust amount"
                className="absolute top-1 right-1 p-1 rounded-md text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Adjust Amount Modal */}
      {selectedAction && (
        <Modal
          isOpen={Boolean(selectedAction)}
          onClose={() => setSelectedAction(null)}
          title={`Log ${selectedAction.name}`}
          description="Confirm or customize the amount before saving."
          maxWidth="sm"
        >
          <div className="space-y-4">
            <Input
              label="Amount"
              type="number"
              min="0.01"
              step="any"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              autoFocus
              required
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" onClick={() => setSelectedAction(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const val = parseFloat(customAmount);
                  if (val > 0) {
                    handleQuickSave(selectedAction, majorToMinor(val, currency));
                  }
                }}
              >
                Save {formatCurrency(majorToMinor(parseFloat(customAmount) || 0, currency), currency, profile?.locale)}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
