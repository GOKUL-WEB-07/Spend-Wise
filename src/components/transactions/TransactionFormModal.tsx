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
  const [date, setDate] = useState(toDateKey());
  const [time, setTime] = useState(format(new Date(), 'HH:mm'));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [description, setDescription] = useState('');
  const [goalId, setGoalId] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTransaction) {
      setType(initialTransaction.type);
      setTitle(initialTransaction.title);
      setAmount(minorToMajor(initialTransaction.amountMinor, initialTransaction.currency).toString());
      setCategoryId(initialTransaction.categoryId);
      setDate(initialTransaction.dateKey);
      setTime(format(new Date(initialTransaction.occurredAt), 'HH:mm'));
      setPaymentMethod(initialTransaction.paymentMethod);
      setDescription(initialTransaction.description || '');
      setGoalId(initialTransaction.goalId || '');
    } else {
      setType('expense');
      setTitle('');
      setAmount('');
      setCategoryId(categories[0]?.id || 'cat_other');
      setDate(toDateKey());
      setTime(format(new Date(), 'HH:mm'));
      setPaymentMethod('UPI');
      setDescription('');
      setGoalId('');
    }
    setError(null);
  }, [initialTransaction, isOpen, categories]);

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
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Transaction Type Tabs */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Transaction Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'expense'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'income'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => setType('savings_in')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'savings_in'
                  ? 'bg-white text-teal-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Savings +
            </button>
            <button
              type="button"
              onClick={() => setType('savings_out')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'savings_out'
                  ? 'bg-white text-amber-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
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
          placeholder={type === 'income' ? 'e.g. Monthly Salary, Freelance project' : 'e.g. Bus ticket, Dinner with friends'}
          required
        />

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

          {type === 'expense' ? (
            <Select
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          ) : isSavingsType ? (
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
          ) : (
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
        </div>

        {/* Date, Time, Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

        {/* Description */}
        <Input
          label="Notes / Description (Optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Paid via Google Pay to Ramesh"
        />

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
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
