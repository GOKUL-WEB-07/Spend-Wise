import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, minorToMajor, majorToMinor } from '@/lib/formatters/currency';
import { SavingsGoal } from '@/types';
import {
  PiggyBank,
  Plus,
  Target,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  CheckCircle2,
  Trash2,
  Edit2,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { subMonths, format } from 'date-fns';

export const SavingsPage: React.FC = () => {
  const {
    financialSummary,
    savingsGoals,
    createSavingsGoal,
    editSavingsGoal,
    removeSavingsGoal,
    transactions,
    selectedMonthKey,
  } = useFinance();

  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';
  const locale = profile?.locale || 'en-IN';

  // Goal Creation / Edit Modal state
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Delete goal state
  const [deletingGoal, setDeletingGoal] = useState<SavingsGoal | null>(null);

  const openCreateGoal = () => {
    setEditingGoal(null);
    setGoalName('');
    setTargetAmount('');
    setCurrentAmount('0');
    setTargetDate('');
    setDescription('');
    setIsGoalModalOpen(true);
  };

  const openEditGoal = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setGoalName(goal.name);
    setTargetAmount(minorToMajor(goal.targetAmountMinor, currency).toString());
    setCurrentAmount(minorToMajor(goal.currentAmountMinor, currency).toString());
    setTargetDate(goal.targetDate || '');
    setDescription(goal.description || '');
    setIsGoalModalOpen(true);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseFloat(targetAmount);
    if (!parsedTarget || parsedTarget <= 0 || !goalName.trim()) return;

    setIsSavingGoal(true);
    setSaveError(null);
    try {
      const targetMinor = majorToMinor(parsedTarget, currency);
      const currentMinor = majorToMinor(parseFloat(currentAmount) || 0, currency);

      if (editingGoal) {
        await editSavingsGoal({
          ...editingGoal,
          name: goalName.trim(),
          targetAmountMinor: targetMinor,
          currentAmountMinor: currentMinor,
          targetDate: targetDate || undefined,
          description: description.trim() || undefined,
        });
      } else {
        await createSavingsGoal({
          id: 'goal_' + Date.now(),
          name: goalName.trim(),
          targetAmountMinor: targetMinor,
          currentAmountMinor: currentMinor,
          targetDate: targetDate || undefined,
          description: description.trim() || undefined,
          createdAt: new Date().toISOString(),
        });
      }

      setIsGoalModalOpen(false);
    } catch (err) {
      console.error('Save goal error:', err);
      setSaveError(err instanceof Error ? err.message : 'Could not save this savings goal.');
    } finally {
      setIsSavingGoal(false);
    }
  };

  // Savings History Chart (Last 6 months)
  const historyChartData = useMemo(() => {
    const data = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(now, i);
      const mKey = format(d, 'yyyy-MM');
      const label = format(d, 'MMM yyyy');

      const mTx = transactions.filter((t) => t.monthKey === mKey);
      const incomeMinor = mTx
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amountMinor, 0);
      const expenseMinor = mTx
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amountMinor, 0);
      const surplusMinor = incomeMinor - expenseMinor;

      const savingsIn = mTx
        .filter((t) => t.type === 'savings_in')
        .reduce((sum, t) => sum + t.amountMinor, 0);
      const savingsOut = mTx
        .filter((t) => t.type === 'savings_out')
        .reduce((sum, t) => sum + t.amountMinor, 0);
      const netSavingsMinor = savingsIn - savingsOut;

      data.push({
        name: label,
        Income: minorToMajor(incomeMinor, currency),
        Expenses: minorToMajor(expenseMinor, currency),
        Surplus: minorToMajor(Math.max(0, surplusMinor), currency),
        'Savings Allocation': minorToMajor(Math.max(0, netSavingsMinor), currency),
      });
    }
    return data;
  }, [transactions, currency]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Monthly Savings & Financial Goals</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Differentiate between retained unspent cash surplus and deliberate savings allocations
          </p>
        </div>

        <Button size="sm" onClick={openCreateGoal} className="text-xs self-start sm:self-auto">
          <Plus className="w-3.5 h-3.5 mr-1" />
          <span>New Savings Goal</span>
        </Button>
      </div>

      {/* Core Financial Surplus vs Allocation Breakdown */}
      <Card className="border-teal-200 bg-gradient-to-br from-white via-teal-50/20 to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 dark:border-slate-800">
        <CardHeader className="pb-3 border-teal-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-teal-100 text-teal-700">
              <PiggyBank className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>Monthly Surplus vs Actual Savings</CardTitle>
              <p className="text-xs text-text-secondary mt-0.5">
                Financial summary for {selectedMonthKey}
              </p>
            </div>
          </div>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Monthly Income */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-border dark:border-slate-700 shadow-xs">
            <span className="text-xs text-text-secondary font-medium">Monthly Income</span>
            <p className="text-xl font-bold text-emerald-600 mt-1 tabular-nums">
              {formatCurrency(financialSummary.monthIncomeMinor, currency, locale)}
            </p>
            <span className="text-[11px] text-slate-400 block mt-1">Total cash inflow</span>
          </div>

          {/* Monthly Expenses */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-border dark:border-slate-700 shadow-xs">
            <span className="text-xs text-text-secondary font-medium">Monthly Expenses</span>
            <p className="text-xl font-bold text-rose-600 mt-1 tabular-nums">
              {formatCurrency(financialSummary.monthExpensesMinor, currency, locale)}
            </p>
            <span className="text-[11px] text-slate-400 block mt-1">Total living expenses</span>
          </div>

          {/* Monthly Surplus */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-border dark:border-slate-700 shadow-xs">
            <span className="text-xs text-text-secondary font-medium">Calculated Surplus</span>
            <p
              className={`text-xl font-bold mt-1 tabular-nums ${
                financialSummary.monthSurplusMinor >= 0 ? 'text-teal-600' : 'text-red-600'
              }`}
            >
              {formatCurrency(financialSummary.monthSurplusMinor, currency, locale)}
            </p>
            <span className="text-[11px] text-teal-600 font-medium block mt-1">
              {financialSummary.surplusRate}% surplus rate
            </span>
          </div>

          {/* Net Savings Allocation */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-border dark:border-slate-700 shadow-xs">
            <span className="text-xs text-text-secondary font-medium">Actual Savings Transfer</span>
            <p className="text-xl font-bold text-primary mt-1 tabular-nums">
              {formatCurrency(financialSummary.netSavingsAllocationMinor, currency, locale)}
            </p>
            <span className="text-[11px] text-primary font-medium block mt-1">
              {financialSummary.savingsAllocationRate}% allocation rate
            </span>
          </div>
        </div>

        {/* Unallocated Surplus Explanatory Banner */}
        <div className="mt-4 p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-teal-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <span className="font-semibold text-slate-800">
              Unallocated Surplus: {formatCurrency(financialSummary.unallocatedSurplusMinor, currency, locale)}
            </span>
            <p className="text-text-secondary text-[11px]">
              Calculated as: Monthly Surplus ({formatCurrency(financialSummary.monthSurplusMinor, currency, locale)}) − Net Savings Allocation ({formatCurrency(financialSummary.netSavingsAllocationMinor, currency, locale)}).
            </p>
          </div>
          <span className="text-[11px] bg-teal-50 text-teal-800 font-medium px-2.5 py-1 rounded-lg shrink-0">
            Retained Operating Liquidity
          </span>
        </div>
      </Card>

      {/* Savings Goals Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            <h3 className="text-base font-bold text-text-primary">Target Savings Goals</h3>
          </div>
          <span className="text-xs text-text-secondary">{savingsGoals.length} Active Goals</span>
        </div>

        {savingsGoals.length === 0 ? (
          <Card className="py-10 text-center">
            <Target className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-800">No savings goals created yet</h4>
            <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
              Create specific targets like an Emergency Fund, Travel, or New Tech to track your progress.
            </p>
            <Button size="sm" onClick={openCreateGoal} className="mt-4 text-xs">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Create First Goal
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savingsGoals.map((goal) => {
              const targetMinor = goal.targetAmountMinor || 1;
              const currentMinor = goal.currentAmountMinor || 0;
              const percent = Math.min(100, Math.round((currentMinor / targetMinor) * 100));
              const remainingMinor = Math.max(0, targetMinor - currentMinor);

              return (
                <Card
                  key={goal.id}
                  className="flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-text-primary truncate">{goal.name}</h4>
                        {goal.description && (
                          <p className="text-xs text-text-secondary truncate mt-0.5">
                            {goal.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => openEditGoal(goal)}
                          title="Edit Goal"
                          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingGoal(goal)}
                          title="Delete Goal"
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-text-secondary">Saved so far</span>
                        <span className="font-bold text-primary tabular-nums text-sm">
                          {formatCurrency(currentMinor, currency, locale)}
                        </span>
                      </div>

                      <ProgressBar percentage={percent} className="h-2.5" />

                      <div className="flex items-center justify-between text-[11px] text-text-secondary pt-1">
                        <span>{percent}% Completed</span>
                        <span>Target: {formatCurrency(targetMinor, currency, locale)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-text-secondary">
                    <span>Remaining: {formatCurrency(remainingMinor, currency, locale)}</span>
                    {goal.targetDate && (
                      <span className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Calendar className="w-3 h-3" />
                        {goal.targetDate}
                      </span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Historical Savings Trend Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-slate-600" />
            <CardTitle>6-Month Savings & Income Dynamics</CardTitle>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            Compare monthly inflow, expenses, surplus and actual net transfers
          </p>
        </CardHeader>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={historyChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} />
              <YAxis
                tick={{ fill: '#64748B', fontSize: 11 }}
                tickFormatter={(val) => `${currency === 'INR' ? '₹' : '$'}${val}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="Income" fill="#16A34A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Expenses" fill="#EF4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Surplus" fill="#0D9488" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Savings Allocation" fill="#6366F1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Modal for Creating or Editing Savings Goals */}
      <Modal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        title={editingGoal ? 'Edit Savings Goal' : 'Create New Savings Goal'}
        description="Track dedicated savings for your personal milestones."
        maxWidth="md"
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          {saveError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
              {saveError}
            </p>
          )}
          <Input
            label="Goal Name"
            placeholder="e.g. Emergency Fund, New Car, Goa Vacation"
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
            required
            autoFocus
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={`Target Amount (${currency})`}
              type="number"
              min="0.01"
              step="any"
              placeholder="e.g. 100000"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              required
            />

            <Input
              label={`Current Allocated Amount (${currency})`}
              type="number"
              min="0"
              step="any"
              placeholder="0"
              value={currentAmount}
              onChange={(e) => setCurrentAmount(e.target.value)}
            />
          </div>

          <Input
            label="Target Date (Optional)"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />

          <Input
            label="Description / Purpose (Optional)"
            placeholder="e.g. 6 months reserve fund in high-yield account"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsGoalModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSavingGoal}>
              {editingGoal ? 'Update Goal' : 'Create Goal'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      {deletingGoal && (
        <ConfirmationDialog
          isOpen={Boolean(deletingGoal)}
          onClose={() => setDeletingGoal(null)}
          onConfirm={async () => {
            if (deletingGoal) {
              await removeSavingsGoal(deletingGoal.id);
              setDeletingGoal(null);
            }
          }}
          title="Delete Savings Goal"
          message={`Are you sure you want to delete "${deletingGoal.name}"? Historical transfer logs will remain intact.`}
          confirmLabel="Delete"
        />
      )}
    </div>
  );
};
