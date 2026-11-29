import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import {
  Transaction,
  Category,
  MonthlyBudget,
  SavingsGoal,
  QuickAction,
  RecurringRule,
  FinancialSummary,
  CategorySpending,
} from '@/types';
import { useAuth } from './AuthContext';
import {
  getTransactions,
  subscribeToTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  getCategories,
  saveCategory,
  deleteCategory,
  getQuickActions,
  saveQuickActions,
  getMonthlyBudget,
  saveMonthlyBudget,
  getSavingsGoals,
  saveSavingsGoal,
  deleteSavingsGoal,
  getRecurringRules,
  saveRecurringRule,
  deleteRecurringRule,
} from '@/services/dbService';
import {
  calculateFinancialSummary,
  calculateCategoryBreakdown,
  calculatePaymentMethodBreakdown,
} from '@/lib/calculations/financial';
import { toMonthKey } from '@/lib/date/dateUtils';

interface FinanceContextType {
  transactions: Transaction[];
  categories: Category[];
  quickActions: QuickAction[];
  monthlyBudget: MonthlyBudget | null;
  savingsGoals: SavingsGoal[];
  recurringRules: RecurringRule[];
  selectedMonthKey: string;
  setSelectedMonthKey: (key: string) => void;
  loading: boolean;
  error: string | null;
  financialSummary: FinancialSummary;
  categoryBreakdown: CategorySpending[];
  paymentBreakdown: Record<string, number>;
  
  // Transaction actions
  createTransaction: (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Transaction>;
  editTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  
  // Category actions
  createCategory: (cat: Category) => Promise<void>;
  editCategory: (cat: Category) => Promise<void>;
  removeCategory: (id: string) => Promise<void>;

  // Quick action presets
  updateQuickActionsList: (actions: QuickAction[]) => Promise<void>;

  // Budget actions
  updateMonthlyBudget: (limitMinor: number, categoryLimits?: Record<string, number>) => Promise<void>;

  // Savings goal actions
  createSavingsGoal: (goal: SavingsGoal) => Promise<void>;
  editSavingsGoal: (goal: SavingsGoal) => Promise<void>;
  removeSavingsGoal: (id: string) => Promise<void>;

  // Recurring rules
  createRecurringRule: (rule: RecurringRule) => Promise<void>;
  removeRecurringRule: (id: string) => Promise<void>;
  toggleRecurringRule: (id: string) => Promise<void>;

  refreshData: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(toMonthKey());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [quickActions, setQuickActions] = useState<QuickAction[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState<MonthlyBudget | null>(null);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [recurringRules, setRecurringRules] = useState<RecurringRule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const uid = user?.uid;

  const loadAllData = useCallback(async () => {
    if (!uid) {
      setTransactions([]);
      setCategories([]);
      setQuickActions([]);
      setMonthlyBudget(null);
      setSavingsGoals([]);
      setRecurringRules([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [txList, catList, qaList, budget, goals, recurring] = await Promise.all([
        getTransactions(uid),
        getCategories(uid),
        getQuickActions(uid),
        getMonthlyBudget(uid, selectedMonthKey),
        getSavingsGoals(uid),
        getRecurringRules(uid),
      ]);

      setTransactions(txList);
      setCategories(catList);
      setQuickActions(qaList);
      setMonthlyBudget(budget);
      setSavingsGoals(goals);
      setRecurringRules(recurring);
    } catch (err) {
      console.error('Error fetching finance data:', err);
      setError(err instanceof Error ? err.message : 'Could not load your Firebase financial data.');
    } finally {
      setLoading(false);
    }
  }, [uid, selectedMonthKey]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Real-time sync for transactions across mobile and desktop
  useEffect(() => {
    if (!uid) return;
    const unsubscribe = subscribeToTransactions(
      uid,
      (txList) => {
        setTransactions(txList);
      },
      (err) => {
        console.error('Real-time sync error:', err);
      }
    );
    return () => unsubscribe();
  }, [uid]);

  // Derived budget minor
  const effectiveMonthlyBudgetMinor = useMemo(() => {
    if (monthlyBudget?.monthlyLimitMinor) {
      return monthlyBudget.monthlyLimitMinor;
    }
    return profile?.monthlyBudgetMinor || 0;
  }, [monthlyBudget, profile]);

  // Central Calculation Engine computations
  const financialSummary = useMemo(() => {
    return calculateFinancialSummary(
      transactions,
      effectiveMonthlyBudgetMinor,
      profile?.monthlyIncomeMinor,
      new Date()
    );
  }, [transactions, effectiveMonthlyBudgetMinor, profile]);

  const categoryBreakdown = useMemo(() => {
    return calculateCategoryBreakdown(
      transactions.filter(t => t.monthKey === selectedMonthKey),
      categories,
      monthlyBudget?.categoryLimitsMinor || {}
    );
  }, [transactions, selectedMonthKey, categories, monthlyBudget]);

  const paymentBreakdown = useMemo(() => {
    return calculatePaymentMethodBreakdown(
      transactions.filter(t => t.monthKey === selectedMonthKey)
    );
  }, [transactions, selectedMonthKey]);

  // Transaction mutations
  const createTransaction = async (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!uid) throw new Error('Firebase user is not ready.');
    const newTx = await addTransaction(uid, data);
    setTransactions(prev => prev.some(t => t.id === newTx.id) ? prev : [newTx, ...prev]);

    // If linked to a savings goal, update goal's current amount
    if (data.goalId && (data.type === 'savings_in' || data.type === 'savings_out')) {
      const goal = savingsGoals.find(g => g.id === data.goalId);
      if (goal) {
        const delta = data.type === 'savings_in' ? data.amountMinor : -data.amountMinor;
        const updatedGoal = {
          ...goal,
          currentAmountMinor: Math.max(0, goal.currentAmountMinor + delta),
        };
        await saveSavingsGoal(uid, updatedGoal);
        setSavingsGoals(prev => prev.map(g => g.id === goal.id ? updatedGoal : g));
      }
    }

    return newTx;
  };

  const editTransaction = async (id: string, data: Partial<Transaction>) => {
    if (!uid) throw new Error('Local user is not ready.');
    await updateTransaction(uid, id, data);
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
  };

  const removeTransaction = async (id: string) => {
    if (!uid) throw new Error('Local user is not ready.');
    await deleteTransaction(uid, id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  // Category mutations
  const createCategory = async (cat: Category) => {
    if (!uid) throw new Error('Local user is not ready.');
    await saveCategory(uid, cat);
    setCategories(prev => [...prev, cat]);
  };

  const editCategory = async (cat: Category) => {
    if (!uid) throw new Error('Local user is not ready.');
    await saveCategory(uid, cat);
    setCategories(prev => prev.map(c => c.id === cat.id ? cat : c));
  };

  const removeCategory = async (id: string) => {
    if (!uid) throw new Error('Local user is not ready.');
    await deleteCategory(uid, id);
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Quick Action mutations
  const updateQuickActionsList = async (actions: QuickAction[]) => {
    if (!uid) throw new Error('Local user is not ready.');
    await saveQuickActions(uid, actions);
    setQuickActions(actions);
  };

  // Budget mutations
  const updateMonthlyBudget = async (
    limitMinor: number, 
    categoryLimits?: Record<string, number>
  ) => {
    if (!uid) throw new Error('Local user is not ready.');
    const newBudget: MonthlyBudget = {
      monthKey: selectedMonthKey,
      monthlyLimitMinor: limitMinor,
      categoryLimitsMinor: categoryLimits,
    };
    await saveMonthlyBudget(uid, newBudget);
    setMonthlyBudget(newBudget);
  };

  // Savings Goal mutations
  const createSavingsGoal = async (goal: SavingsGoal) => {
    if (!uid) throw new Error('Local user is not ready.');
    await saveSavingsGoal(uid, goal);
    setSavingsGoals(prev => [...prev, goal]);
  };

  const editSavingsGoal = async (goal: SavingsGoal) => {
    if (!uid) throw new Error('Local user is not ready.');
    await saveSavingsGoal(uid, goal);
    setSavingsGoals(prev => prev.map(g => g.id === goal.id ? goal : g));
  };

  const removeSavingsGoal = async (id: string) => {
    if (!uid) throw new Error('Local user is not ready.');
    await deleteSavingsGoal(uid, id);
    setSavingsGoals(prev => prev.filter(g => g.id !== id));
  };

  // Recurring rules mutations
  const createRecurringRule = async (rule: RecurringRule) => {
    if (!uid) throw new Error('Local user is not ready.');
    await saveRecurringRule(uid, rule);
    setRecurringRules(prev => [...prev, rule]);
  };

  const removeRecurringRule = async (id: string) => {
    if (!uid) throw new Error('Local user is not ready.');
    await deleteRecurringRule(uid, id);
    setRecurringRules(prev => prev.filter(r => r.id !== id));
  };

  const toggleRecurringRule = async (id: string) => {
    if (!uid) throw new Error('Local user is not ready.');
    const rule = recurringRules.find(r => r.id === id);
    if (!rule) return;
    const updated = { ...rule, isActive: !rule.isActive };
    await saveRecurringRule(uid, updated);
    setRecurringRules(prev => prev.map(r => r.id === id ? updated : r));
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        categories,
        quickActions,
        monthlyBudget,
        savingsGoals,
        recurringRules,
        selectedMonthKey,
        setSelectedMonthKey,
        loading,
        error,
        financialSummary,
        categoryBreakdown,
        paymentBreakdown,
        createTransaction,
        editTransaction,
        removeTransaction,
        createCategory,
        editCategory,
        removeCategory,
        updateQuickActionsList,
        updateMonthlyBudget,
        createSavingsGoal,
        editSavingsGoal,
        removeSavingsGoal,
        createRecurringRule,
        removeRecurringRule,
        toggleRecurringRule,
        refreshData: loadAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
