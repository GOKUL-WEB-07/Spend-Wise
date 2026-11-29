import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, minorToMajor, majorToMinor } from '@/lib/formatters/currency';
import {
  Target,
  Edit2,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowUpRight,
} from 'lucide-react';

export const BudgetsPage: React.FC = () => {
  const {
    monthlyBudget,
    updateMonthlyBudget,
    financialSummary,
    categoryBreakdown,
    categories,
    selectedMonthKey,
  } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  // Modal for editing monthly budget & category budgets
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');
  const [categoryInputs, setCategoryInputs] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const openEditModal = () => {
    const curMajor = minorToMajor(financialSummary.monthlyBudgetMinor, currency);
    setBudgetInput(curMajor > 0 ? curMajor.toString() : '');

    const catMap: Record<string, string> = {};
    for (const c of categories) {
      const limMinor = monthlyBudget?.categoryLimitsMinor?.[c.id] ?? c.budgetMinor;
      if (limMinor && limMinor > 0) {
        catMap[c.id] = minorToMajor(limMinor, currency).toString();
      }
    }
    setCategoryInputs(catMap);
    setIsEditModalOpen(true);
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    try {
      const parsedMajor = parseFloat(budgetInput) || 0;
      const budgetMinor = majorToMinor(parsedMajor, currency);

      const catLimitsMinor: Record<string, number> = {};
      for (const [catId, valStr] of Object.entries(categoryInputs)) {
        const val = parseFloat(valStr);
        if (val && val > 0) {
          catLimitsMinor[catId] = majorToMinor(val, currency);
        }
      }

      await updateMonthlyBudget(budgetMinor, catLimitsMinor);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error('Failed to update budget:', err);
      setSaveError(err instanceof Error ? err.message : 'Could not save your budget.');
    } finally {
      setIsSaving(false);
    }
  };

  const isOver = financialSummary.monthExpensesMinor > financialSummary.monthlyBudgetMinor;
  const excessMinor = isOver
    ? financialSummary.monthExpensesMinor - financialSummary.monthlyBudgetMinor
    : 0;

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Budget Management</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Monitor limits, auto-derived reference guidelines and category allocations
          </p>
        </div>

        <Button size="sm" onClick={openEditModal} className="text-xs self-start sm:self-auto">
          <Edit2 className="w-3.5 h-3.5 mr-1.5" />
          <span>Configure Budget</span>
        </Button>
      </div>

      {/* Main Budget Health Card */}
      <Card className="relative overflow-hidden border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Monthly Spending Limit
            </span>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {formatCurrency(financialSummary.monthlyBudgetMinor, currency, locale)}
              </span>
              <span className="text-xs text-text-secondary">for {selectedMonthKey}</span>
            </div>
            <p className="text-xs text-slate-600 max-w-md mt-1">
              Track real-time spend against your monthly ceiling. Remaining amount updates dynamically.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[11px] text-text-secondary font-medium">Actual Spent</span>
              <p className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatCurrency(financialSummary.monthExpensesMinor, currency, locale)}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[11px] text-text-secondary font-medium">Remaining</span>
              <p
                className={`text-base font-bold mt-0.5 tabular-nums ${
                  isOver ? 'text-red-600' : 'text-emerald-600'
                }`}
              >
                {isOver
                  ? `−${formatCurrency(excessMinor, currency, locale)} (Over)`
                  : formatCurrency(financialSummary.remainingBudgetMinor, currency, locale)}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl col-span-2 sm:col-span-1">
              <span className="text-[11px] text-text-secondary font-medium">Budget Usage</span>
              <p
                className={`text-base font-bold mt-0.5 tabular-nums ${
                  financialSummary.budgetUsagePercent > 100
                    ? 'text-red-600'
                    : financialSummary.budgetUsagePercent >= 85
                    ? 'text-amber-600'
                    : 'text-primary'
                }`}
              >
                {financialSummary.budgetUsagePercent}%
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar & Status Warning */}
        <div className="pt-5 space-y-3">
          <ProgressBar
            percentage={financialSummary.budgetUsagePercent}
            className="h-3"
            showLabel={true}
          />

          {isOver ? (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>
                <strong>Warning:</strong> You have exceeded your monthly budget by{' '}
                {formatCurrency(excessMinor, currency, locale)}. Trim discretionary spending to recover your surplus.
              </span>
            </div>
          ) : financialSummary.budgetUsagePercent >= 85 ? (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Attention:</strong> You have consumed {financialSummary.budgetUsagePercent}% of your budget with{' '}
                {formatCurrency(financialSummary.remainingBudgetMinor, currency, locale)} remaining.
              </span>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Your spending pace is healthy and well within your planned monthly threshold.
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* Auto-derived Reference Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-50/50">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                Daily Reference Guideline
              </span>
              <h4 className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatCurrency(financialSummary.referenceDailyBudgetMinor, currency, locale)}
                <span className="text-xs font-normal text-text-secondary"> / day</span>
              </h4>
              <p className="text-xs text-text-secondary mt-1">
                Auto-calculated: Monthly budget ÷ total days in month ({financialSummary.forecast.totalDaysInMonth} days).
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-slate-50/50">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-purple-700 uppercase tracking-wider">
                Weekly Equivalent Guideline
              </span>
              <h4 className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatCurrency(financialSummary.referenceWeeklyBudgetMinor, currency, locale)}
                <span className="text-xs font-normal text-text-secondary"> / week</span>
              </h4>
              <p className="text-xs text-text-secondary mt-1">
                Auto-calculated: Monthly budget × 12 ÷ 52. (Reference average guideline, not a hard separate limit).
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Category Budgets Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <div>
              <CardTitle>Category Spending Limits</CardTitle>
              <p className="text-xs text-text-secondary mt-0.5">
                Specific monthly limits set for key spending areas
              </p>
            </div>
          </div>
        </CardHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {categories.map((cat) => {
            const limitMinor = monthlyBudget?.categoryLimitsMinor?.[cat.id] ?? cat.budgetMinor ?? 0;
            const spentData = categoryBreakdown.find((c) => c.categoryId === cat.id);
            const spentMinor = spentData?.totalAmountMinor || 0;
            const usagePercent = limitMinor > 0 ? Math.round((spentMinor / limitMinor) * 100) : 0;
            const isCatOver = limitMinor > 0 && spentMinor > limitMinor;

            return (
              <div
                key={cat.id}
                className="p-4 rounded-xl border border-border bg-slate-50/40 hover:bg-slate-50 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-semibold text-xs text-text-primary">{cat.name}</span>
                  </div>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      isCatOver ? 'text-red-600' : 'text-slate-600'
                    }`}
                  >
                    {limitMinor > 0 ? `${usagePercent}% used` : 'No limit'}
                  </span>
                </div>

                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatCurrency(spentMinor, currency, locale)}
                  </span>
                  <span className="text-text-secondary tabular-nums">
                    limit: {limitMinor > 0 ? formatCurrency(limitMinor, currency, locale) : 'None'}
                  </span>
                </div>

                {limitMinor > 0 ? (
                  <ProgressBar percentage={usagePercent} className="h-1.5" />
                ) : (
                  <div className="h-1.5 bg-slate-200/50 rounded-full" />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Edit Budget Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Configure Monthly Budget"
        description="Set your overall monthly spending limit and optional individual category caps."
        maxWidth="md"
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          {saveError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
              {saveError}
            </p>
          )}
          <Input
            label={`Total Monthly Budget Target (${currency})`}
            type="number"
            min="0"
            step="any"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            placeholder="e.g. 25000"
            required
            autoFocus
          />

          <div className="pt-3 border-t border-slate-100">
            <h5 className="text-xs font-semibold text-slate-800 mb-2">
              Category Limits (Optional)
            </h5>
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-3">
                  <div className="w-1/2 flex items-center gap-2 text-xs font-medium text-slate-700 truncate">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="truncate">{cat.name}</span>
                  </div>
                  <div className="w-1/2">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="No limit"
                      value={categoryInputs[cat.id] || ''}
                      onChange={(e) =>
                        setCategoryInputs({
                          ...categoryInputs,
                          [cat.id]: e.target.value,
                        })
                      }
                      className="w-full text-xs border border-border rounded-lg px-2.5 py-1.5 focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSaving}>
              Save Budget Configuration
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
