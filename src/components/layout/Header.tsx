import React from 'react';
import { format } from 'date-fns';
import { Plus, Database, Moon, Sparkles, Sun } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';

interface HeaderProps {
  title: string;
  onOpenAddModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onOpenAddModal }) => {
  const { selectedMonthKey, setSelectedMonthKey } = useFinance();
  const { isFirebaseLive, theme, toggleTheme } = useAuth();

  // Generate last 6 months for quick selection
  const monthOptions = React.useMemo(() => {
    const opts = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = format(d, 'yyyy-MM');
      const label = format(d, 'MMMM yyyy');
      opts.push({ key, label });
    }
    return opts;
  }, []);

  return (
    <header className="h-16 border-b border-border bg-white dark:bg-slate-950 sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8">
      <div>
        <h1 className="text-lg lg:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h1>
        <p className="text-[11px] text-text-secondary hidden sm:block">
          {format(new Date(), 'EEEE, d MMMM yyyy')}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => void toggleTheme()}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Month Selector */}
        <select
          value={selectedMonthKey}
          onChange={(e) => setSelectedMonthKey(e.target.value)}
          className="text-xs font-medium border border-border dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-primary transition-colors cursor-pointer"
        >
          {monthOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Firebase cloud sync status */}
        <span
          className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
            isFirebaseLive
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
          }`}
          title={isFirebaseLive ? 'Synced in real-time with Firebase Cloud Firestore across mobile & desktop' : 'Firebase not configured'}
        >
          {isFirebaseLive ? (
            <>
              <Database className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>Firebase Synced</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>Offline</span>
            </>
          )}
        </span>

        {/* Add Transaction Button */}
        <Button onClick={onOpenAddModal} size="sm" className="hidden sm:inline-flex">
          <Plus className="w-4 h-4 mr-1" />
          <span>Add Transaction</span>
        </Button>
      </div>
    </header>
  );
};
