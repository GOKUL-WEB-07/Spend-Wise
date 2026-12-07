import React from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { BudgetsPage } from '@/pages/BudgetsPage';
import { SavingsPage } from '@/pages/SavingsPage';
import { SettingsPage } from '@/pages/SettingsPage';

const FirebaseStartup: React.FC = () => {
  const { user, loading, error, retry } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-text-primary">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-text-secondary">Loading your saved data...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-4 text-text-primary">
        <div role="alert" className="w-full max-w-lg rounded-xl border border-red-200 bg-white p-6 shadow-card dark:border-red-900 dark:bg-slate-900">
          <h1 className="text-lg font-semibold">Could not connect to Firebase</h1>
          <p className="mt-2 text-sm text-text-secondary">{error || 'Firebase could not be initialized.'}</p>
          <p className="mt-2 text-xs text-text-secondary">
            Check your internet connection and confirm your Firestore Security Rules allow access to the shared workspace.
          </p>
          <button
            type="button"
            onClick={() => void retry()}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return <Outlet />;
};

export const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/" element={<FirebaseStartup />}>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="budgets" element={<BudgetsPage />} />
        <Route path="savings" element={<SavingsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);
