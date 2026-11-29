import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { Transaction, TransactionType, PaymentMethod } from '@/types';
import { majorToMinor, minorToMajor, getCurrencyDecimals } from '@/lib/formatters/currency';
import { toDateKey, toMonthKey, toWeekStartKey } from '@/lib/date/dateUtils';
import { format } from 'date-fns';
import { Check, Repeat } from 'lucide-react';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTransaction?: Transaction | null;
}

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
  isOpen,
  onClose,
  initialTransaction,
}) => {
  const { categories, savingsGoals, createTransaction, editTransaction } = useFinance();
  const { profile } = useAuth();
  const currency = profile?.currency || 'INR';

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [customSubCategory, setCustomSubCategory] = useState('');
  const [isSubscription, setIsSubscription] = useState(false);
  const [subscriptionFrequency, setSubscriptionFrequency] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [date, setDate] = useState(toDateKey());
  const [time, setTime] = useState(format(new Date(), 'HH:mm'));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [description, setDescription] = useState('');
  const [goalId, setGoalId] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected category object
  const selectedCat = categories.find((c) => c.id === categoryId);

  useEffect(() => {
    if (initialTransaction) {
      setType(initialTransaction.type);
      setTitle(initialTransaction.title);
      setAmount(minorToMajor(initialTransaction.amountMinor, initialTransaction.currency).toString());
      setCategoryId(initialTransaction.categoryId);
      setSubCategory(initialTransaction.subCategory || '');
      setCustomSubCategory('');
      setIsSubscription(Boolean(initialTransaction.isSubscription));
      setSubscriptionFrequency(initialTransaction.subscriptionFrequency || 'monthly');
      setDate(initialTransaction.dateKey);
      setTime(format(new Date(initialTransaction.occurredAt), 'HH:mm'));
      setPaymentMethod(initialTransaction.paymentMethod);
      setDescription(initialTransaction.description || '');
      setGoalId(initialTransaction.goalId || '');
    } else {
      setType('expense');
      setTitle('');
      setAmount('');
      const defaultCat = categories[0]?.id || 'cat_transport';
      setCategoryId(defaultCat);
      setSubCategory('');
      setCustomSubCategory('');
      setIsSubscription(false);
      setSubscriptionFrequency('monthly');
      setDate(toDateKey());
      setTime(format(new Date(), 'HH:mm'));
      setPaymentMethod('UPI');
      setDescription('');
      setGoalId('');
    }
    setError(null);
  }, [initialTransaction, isOpen, categories]);

  // When category changes, reset subCategory unless already matching
  const handleCategoryChange = (newCatId: string) => {
    setCategoryId(newCatId);
    setSubCategory('');
    setCustomSubCategory('');
    if (newCatId === 'cat_subscriptions') {
      setIsSubscription(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }

    if (!title.trim()) {
      setError('Transaction title is required.');
      return;
    }

    if (type === 'expense' && !categoryId) {
      setError('Please select a category for this expense.');
      return;
    }

    // Determine final subCategory
    const finalSubCategory = subCategory === '__custom__' ? customSubCategory.trim() : (subCategory || undefined);

    setIsSubmitting(true);
    try {
      const amountMinor = majorToMinor(parsedAmount, currency);
      const combinedDateTime = new Date(`${date}T${time || '12:00'}:00`);
      const occurredAt = combinedDateTime.toISOString();
      const monthKey = toMonthKey(combinedDateTime);
      const weekStartKey = toWeekStartKey(combinedDateTime);

      const txPayload = {
        type,
        title: title.trim(),
        amountMinor,
        currency,
        categoryId: categoryId || 'cat_other',
        subCategory: finalSubCategory,
        isSubscription: isSubscription || categoryId === 'cat_subscriptions',
        subscriptionFrequency: isSubscription || categoryId === 'cat_subscriptions' ? subscriptionFrequency : undefined,
        paymentMethod,
        dateKey: date,
        monthKey,
        weekStartKey,
        occurredAt,
        description: description.trim() || undefined,
        goalId: goalId || undefined,
      };

      if (initialTransaction) {
        await editTransaction(initialTransaction.id, txPayload);
      } else {
        await createTransaction(txPayload);
      }

      onClose();
    } catch (err: any) {
      console.error('Error saving transaction:', err);
      setError(err?.message || 'Failed to save transaction. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSavingsType = type === 'savings_in' || type === 'savings_out';
  const availableSubCategories = selectedCat?.subCategories || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialTransaction ? 'Edit Transaction' : 'Record Transaction'}
      description="Enter transaction details below. All balances will update automatically."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Transaction Type Tabs */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Transaction Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'expense'
                  ? 'bg-white dark:bg-slate-700 text-red-600 dark:text-red-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'income'
                  ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => setType('savings_in')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'savings_in'
                  ? 'bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Savings +
            </button>
            <button
              type="button"
              onClick={() => setType('savings_out')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'savings_out'
                  ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Savings −
            </button>
          </div>
        </div>

        {/* Title */}
        <Input
          label="Title / Payee"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={type === 'income' ? 'e.g. Monthly Salary, Freelance project' : 'e.g. Bus Ticket, Auto Fare, Netflix, Groceries'}
          required
        />

        {/* Category & Specific Sub-type (Transport: Bus, Auto, etc.) */}
        {type === 'expense' && (
          <div className="space-y-3">
            <Select
              label="Category"
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            {/* Sub-Category Specific Selector (Transport: Bus, Auto, Metro, etc.) */}
            {availableSubCategories.length > 0 && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Specify {selectedCat?.name} Type (e.g. Bus, Auto)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableSubCategories.map((sub) => {
                    const isSelected = subCategory === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => {
                          setSubCategory(sub);
                          if (!title.trim() || availableSubCategories.includes(title.trim())) {
                            setTitle(sub);
                          }
                        }}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all ${
                          isSelected
                            ? 'bg-primary text-white border-primary shadow-xs font-semibold scale-105'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setSubCategory('__custom__')}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all ${
                      subCategory === '__custom__'
                        ? 'bg-primary text-white border-primary shadow-xs font-semibold'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    + Custom
                  </button>
                </div>

                {subCategory === '__custom__' && (
                  <div className="pt-2">
                    <Input
                      placeholder={`Enter custom ${selectedCat?.name} type...`}
                      value={customSubCategory}
                      onChange={(e) => setCustomSubCategory(e.target.value)}
                      autoFocus
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Savings Goal link */}
        {isSavingsType && (
          <Select
            label="Link to Savings Goal (Optional)"
            value={goalId}
            onChange={(e) => setGoalId(e.target.value)}
          >
            <option value="">General Savings (Unlinked)</option>
            {savingsGoals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        )}

        {/* Income Category */}
        {type === 'income' && (
          <Select
            label="Income Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="cat_salary">Salary / Wages</option>
            <option value="cat_business">Business / Freelance</option>
            <option value="cat_investments">Investments / Dividends</option>
            <option value="cat_other">Other Income</option>
          </Select>
        )}

        {/* Amount & Currency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label={`Amount (${currency})`}
            type="number"
            min="0.01"
            step={getCurrencyDecimals(currency) === 0 ? '1' : '0.01'}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
            autoFocus={!initialTransaction}
          />

          <Select
            label="Payment Method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
          >
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Other">Other</option>
          </Select>
        </div>

        {/* Subscription Cost Toggle */}
        {type === 'expense' && (
          <div className="p-3 rounded-xl border border-border dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="is-subscription-toggle" className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Repeat className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Track as Recurring Subscription Cost</span>
              </label>
              <input
                id="is-subscription-toggle"
                type="checkbox"
                checked={isSubscription || categoryId === 'cat_subscriptions'}
                onChange={(e) => setIsSubscription(e.target.checked)}
                className="w-4 h-4 text-primary rounded border-slate-300 focus:ring-primary cursor-pointer"
              />
            </div>

            {(isSubscription || categoryId === 'cat_subscriptions') && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center gap-3">
                <span className="text-xs text-text-secondary dark:text-slate-400">Billing Cycle:</span>
                <select
                  value={subscriptionFrequency}
                  onChange={(e) => setSubscriptionFrequency(e.target.value as any)}
                  className="text-xs border border-border dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-200"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <Input
            label="Time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        {/* Description */}
        <Input
          label="Notes / Description (Optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Daily office commute via AC bus"
        />

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {initialTransaction ? 'Update Transaction' : 'Save Transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
