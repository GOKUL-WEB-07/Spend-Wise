import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ReceiptText,
  Plus,
  PieChart,
  PiggyBank,
  Target,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileBottomNavProps {
  onOpenAddModal: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenAddModal }) => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-border px-2 py-1.5 flex items-center justify-around shadow-elevated">
      <NavLink
        to="/dashboard"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors',
            isActive ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900'
          )
        }
      >
        <LayoutDashboard className="w-5 h-5 mb-0.5" />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/transactions"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors',
            isActive ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900'
          )
        }
      >
        <ReceiptText className="w-5 h-5 mb-0.5" />
        <span>History</span>
      </NavLink>

      {/* Floating Centered Quick Add Button */}
      <button
        onClick={onOpenAddModal}
        aria-label="Add Expense"
        className="flex items-center justify-center w-11 h-11 -mt-4 bg-primary text-white rounded-full shadow-lg hover:bg-primary-hover active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        <Plus className="w-6 h-6" />
      </button>

      <NavLink
        to="/budgets"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors',
            isActive ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900'
          )
        }
      >
        <Target className="w-5 h-5 mb-0.5" />
        <span>Budgets</span>
      </NavLink>

      <NavLink
        to="/savings"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors',
            isActive ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900'
          )
        }
      >
        <PiggyBank className="w-5 h-5 mb-0.5" />
        <span>Savings</span>
      </NavLink>
    </div>
  );
};
