import React from 'react';
import { cn } from '@/lib/utils';
import { TransactionType } from '@/types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info' | 'purple' | 'outline';
  type?: TransactionType;
}

export const Badge: React.FC<BadgeProps> = ({ className, variant = 'default', type, children, ...props }) => {
  let computedVariant = variant;
  if (type) {
    switch (type) {
      case 'income':
        computedVariant = 'success';
        break;
      case 'expense':
        computedVariant = 'danger';
        break;
      case 'savings_in':
        computedVariant = 'info';
        break;
      case 'savings_out':
        computedVariant = 'warning';
        break;
    }
  }

  const variants = {
    default: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    success: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
    danger: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
    warning: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
    info: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800',
    purple: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
    outline: 'border border-border dark:border-slate-700 text-slate-600 dark:text-slate-400 bg-transparent',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border tabular-nums transition-colors',
        variants[computedVariant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
