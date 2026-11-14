import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { OverviewCards } from '@/components/dashboard/OverviewCards';
import { SpendingChart } from '@/components/dashboard/SpendingChart';
import { CategoryDonutChart } from '@/components/dashboard/CategoryDonutChart';
import { FinancialInsights } from '@/components/dashboard/FinancialInsights';
import { RecentTransactionsList } from '@/components/dashboard/RecentTransactionsList';
import { QuickAddShortcuts } from '@/components/transactions/QuickAddShortcuts';
import { Transaction } from '@/types';

export const DashboardPage: React.FC = () => {
  const { openEditTransaction } = useOutletContext<{
    openEditTransaction: (tx: Transaction) => void;
  }>();

  return (
    <div className="space-y-6">
      {/* 1. Quick Add Shortcuts */}
      <QuickAddShortcuts />

      {/* 2. 6 Financial Overview Cards */}
      <OverviewCards />

      {/* 3. Spending Trends & Category Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SpendingChart />
        </div>
        <div className="lg:col-span-1">
          <CategoryDonutChart />
        </div>
      </div>

      {/* 4. Automated Insights & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FinancialInsights />
        </div>
        <div className="lg:col-span-1">
          <RecentTransactionsList onEdit={openEditTransaction} />
        </div>
      </div>
    </div>
  );
};
