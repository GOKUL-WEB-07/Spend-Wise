import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { SUPPORTED_CURRENCIES, majorToMinor } from '@/lib/formatters/currency';
import { Sparkles, ArrowRight } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen }) => {
  const { profile, completeOnboarding } = useAuth();
  const [name, setName] = useState(profile?.displayName || '');
  const [currency, setCurrency] = useState('INR');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [incomePref, setIncomePref] = useState<'fixed' | 'variable' | 'fixed_plus_variable'>('fixed_plus_variable');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const incMinor = monthlyIncome ? majorToMinor(parseFloat(monthlyIncome), currency) : undefined;
      const budMinor = monthlyBudget ? majorToMinor(parseFloat(monthlyBudget), currency) : undefined;

      await completeOnboarding({
        displayName: name.trim() || 'SpendWise User',
        currency,
        timezone,
        monthlyIncomePreference: incomePref,
        monthlyIncomeMinor: incMinor,
        monthlyBudgetMinor: budMinor,
      });
    } catch (err) {
      console.error('Onboarding error:', err);
      setError(err instanceof Error ? err.message : 'Could not save your preferences.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => {}} maxWidth="md">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 dark:bg-emerald-950/60 text-primary dark:text-emerald-300 mx-auto flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Welcome to SpendWise</h3>
        <p className="text-xs text-text-secondary mt-1">
          Set up your preferences to personalize your financial insights and predictions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
            {error}
          </div>
        )}

        <Input
          label="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rahul Sharma"
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Preferred Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </Select>

          <Select
            label="Timezone"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
          >
            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            <option value="UTC">UTC</option>
            <option value="America/New_York">America/New_York (EST)</option>
            <option value="Europe/London">Europe/London (GMT)</option>
            <option value="Asia/Dubai">Asia/Dubai (GST)</option>
            <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
          </Select>
        </div>

        <Select
          label="Income Tracking Preference"
          value={incomePref}
          onChange={(e) => setIncomePref(e.target.value as any)}
        >
          <option value="fixed_plus_variable">Fixed monthly income + additional variable income</option>
          <option value="fixed">Fixed recurring salary only</option>
          <option value="variable">Variable / Freelance income only</option>
        </Select>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Monthly Income (Optional)"
            type="number"
            min="0"
            step="any"
            value={monthlyIncome}
            onChange={(e) => setMonthlyIncome(e.target.value)}
            placeholder="e.g. 50000"
            helperText="Can be skipped or changed later"
          />

          <Input
            label="Monthly Budget Target (Optional)"
            type="number"
            min="0"
            step="any"
            value={monthlyBudget}
            onChange={(e) => setMonthlyBudget(e.target.value)}
            placeholder="e.g. 20000"
            helperText="Can be set anytime in Budgets"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Button type="submit" isLoading={isSubmitting} className="w-full sm:w-auto">
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </div>
      </form>
    </Modal>
  );
};
