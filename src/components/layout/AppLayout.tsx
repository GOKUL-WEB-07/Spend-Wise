import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileBottomNav } from './MobileBottomNav';
import { TransactionFormModal } from '@/components/transactions/TransactionFormModal';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { useAuth } from '@/context/AuthContext';
import { Transaction } from '@/types';

export const AppLayout: React.FC = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const location = useLocation();
  const { profile } = useAuth();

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

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-150">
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
