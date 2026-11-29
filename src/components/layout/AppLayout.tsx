import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileBottomNav } from './MobileBottomNav';
import { TransactionFormModal } from '@/components/transactions/TransactionFormModal';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';
import { Transaction } from '@/types';

export const AppLayout: React.FC = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const location = useLocation();
  const { profile, error: storageError, retry } = useAuth();
  const { loading, error, refreshData } = useFinance();

  // Determine current page title
  const getPageTitle = (pathname: string) => {
    switch (pathname) {
      case '/dashboard':
        return 'Financial Overview';
      case '/transactions':
        return 'Transactions & History';
      case '/analytics':
        return 'Spending Analytics';
      case '/budgets':
        return 'Budget Management';
      case '/savings':
        return 'Savings & Financial Goals';
      case '/settings':
        return 'Settings & Preferences';
      default:
        return 'SpendWise';
    }
  };

  const showOnboarding = Boolean(profile && !profile.onboardingCompleted);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        <Header
          title={getPageTitle(location.pathname)}
          onOpenAddModal={() => {
            setEditingTransaction(null);
            setIsAddModalOpen(true);
          }}
        />

        {storageError && (
          <div role="alert" className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300 lg:mx-8">
            <span>{storageError}</span>
            <button
              type="button"
              onClick={() => void retry()}
              className="ml-2 font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-150">
          {error ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
              <p>Could not load your Firebase data: {error}</p>
              <button
                type="button"
                onClick={() => void refreshData()}
                className="mt-2 font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-text-secondary" role="status">
              Loading your Firebase data...
            </div>
          ) : (
            <Outlet context={{
              openAddTransaction: () => {
                setEditingTransaction(null);
                setIsAddModalOpen(true);
              },
              openEditTransaction: (tx: Transaction) => {
                setEditingTransaction(tx);
                setIsAddModalOpen(true);
              }
            }} />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        onOpenAddModal={() => {
          setEditingTransaction(null);
          setIsAddModalOpen(true);
        }}
      />

      {/* Transaction Modal (Add or Edit) */}
      <TransactionFormModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTransaction(null);
        }}
        initialTransaction={editingTransaction}
      />

      {/* Onboarding Modal for New Users */}
      {showOnboarding && <OnboardingModal isOpen={showOnboarding} />}
    </div>
  );
};
