import React from 'react';
import { format } from 'date-fns';
import { Plus, Database, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';

interface HeaderProps {
  title: string;
  onOpenAddModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onOpenAddModal }) => {
  const { selectedMonthKey, setSelectedMonthKey } = useFinance();
  const { isFirebaseLive } = useAuth();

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
    <header className="h-16 border-b border-border bg-white sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8">
      <div>
        <h1 className="text-lg lg:text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
        <p className="text-[11px] text-text-secondary hidden sm:block">
          {format(new Date(), 'EEEE, d MMMM yyyy')}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Month Selector */}
        <select
          value={selectedMonthKey}
          onChange={(e) => setSelectedMonthKey(e.target.value)}
          className="text-xs font-medium border border-border rounded-lg bg-slate-50 px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-1 focus:ring-primary transition-colors cursor-pointer"
        >
          {monthOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Firebase Live or Demo Badge */}
        <span
          className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
            isFirebaseLive
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}
          title={isFirebaseLive ? 'Connected to live Firebase Cloud Firestore' : 'Running in Interactive Local Mode'}
        >
          {isFirebaseLive ? (
            <>
              <Database className="w-3 h-3 text-emerald-600" />
              <span>Firebase Live</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>Local Mode</span>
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
