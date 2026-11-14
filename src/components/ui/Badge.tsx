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
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    info: 'bg-teal-50 text-teal-700 border-teal-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    outline: 'border border-border text-slate-600 bg-transparent',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border tabular-nums',
        variants[computedVariant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
