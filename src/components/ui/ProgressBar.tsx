import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  percentage: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  className,
  barClassName,
  showLabel = false,
}) => {
  const clamped = Math.max(0, Math.min(100, isNaN(percentage) ? 0 : percentage));
  const isOver = percentage > 100;

  let colorClass = 'bg-primary';
  if (percentage >= 100) {
    colorClass = 'bg-rose-500';
  } else if (percentage >= 85) {
    colorClass = 'bg-amber-500';
  } else if (percentage >= 70) {
    colorClass = 'bg-emerald-500';
  }

  return (
    <div className="w-full space-y-1">
      {showLabel && (
        <div className="flex justify-between text-xs text-text-secondary">
          <span>{clamped}% used</span>
          {isOver && <span className="text-red-600 font-semibold">Overbudget by {Math.round(percentage - 100)}%</span>}
        </div>
      )}
      <div className={cn('h-2 w-full bg-slate-100 rounded-full overflow-hidden', className)}>
        <div
          className={cn('h-full transition-all duration-300 rounded-full', colorClass, barClassName)}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
