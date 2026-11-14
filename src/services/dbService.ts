import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase/config';
import {
  Transaction,
  Category,
  MonthlyBudget,
  SavingsGoal,
  QuickAction,
  RecurringRule,
  UserProfile,
} from '@/types';
import { DEFAULT_CATEGORIES, DEFAULT_QUICK_ACTIONS } from '@/lib/defaults';
import { toDateKey, toMonthKey, toWeekStartKey } from '@/lib/date/dateUtils';

// Local storage key prefix for local demo mode when Firebase credentials are not yet set
const LOCAL_STORAGE_PREFIX = 'spendwise_demo_';

function getLocalStore<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setLocalStore<T>(key: string, val: T): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_PREFIX + key, JSON.stringify(val));
  } catch (err) {
    console.error('LocalStore error:', err);
  }
}

/**
 * Initial sample seed transactions for fresh demo evaluation
 */
function createDemoSeedTransactions(): Transaction[] {
  const now = new Date();
  const todayKey = toDateKey(now);
  const monthKey = toMonthKey(now);
  const weekStartKey = toWeekStartKey(now);

  return [
    {
      id: 'tx_demo_salary',
      type: 'income',
      title: 'Monthly Salary',
      amountMinor: 6500000, // ₹65,000
      currency: 'INR',
      categoryId: 'cat_other',
      paymentMethod: 'Bank Transfer',
      dateKey: `${monthKey}-01`,
      monthKey,
      weekStartKey,
      occurredAt: new Date(now.getFullYear(), now.getMonth(), 1, 9, 0).toISOString(),
      description: 'Monthly payroll credit',
    },
    {
      id: 'tx_demo_bus',
      type: 'expense',
      title: 'Morning Bus Pass',
      amountMinor: 2000, // ₹20
      currency: 'INR',
      categoryId: 'cat_transport',
      paymentMethod: 'Cash',
      dateKey: todayKey,
      monthKey,
      weekStartKey,
      occurredAt: new Date().toISOString(),
      description: 'Daily commute',
    },
    {
      id: 'tx_demo_tea',
      type: 'expense',
      title: 'Tea & Snacks',
      amountMinor: 4000, // ₹40
      currency: 'INR',
      categoryId: 'cat_snacks',
      paymentMethod: 'UPI',
      dateKey: todayKey,
      monthKey,
      weekStartKey,
      occurredAt: new Date().toISOString(),
    },
    {
      id: 'tx_demo_groceries',
      type: 'expense',
      title: 'Supermarket Groceries',
      amountMinor: 185000, // ₹1,850
      currency: 'INR',
      categoryId: 'cat_food',
      paymentMethod: 'Debit Card',
      dateKey: todayKey,
      monthKey,
      weekStartKey,
      occurredAt: new Date().toISOString(),
    },
    {
      id: 'tx_demo_savings',
      type: 'savings_in',
      title: 'Emergency Fund Deposit',
      amountMinor: 1000000, // ₹10,000
      currency: 'INR',
      categoryId: 'cat_other',
      paymentMethod: 'Bank Transfer',
      dateKey: `${monthKey}-05`,
      monthKey,
      weekStartKey,
      occurredAt: new Date(now.getFullYear(), now.getMonth(), 5, 12, 0).toISOString(),
      goalId: 'goal_emergency',
    },
  ];
}

// ==========================================
// USER PROFILE SERVICE
// ==========================================
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (isFirebaseConfigured() && db) {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data() as UserProfile;
    }
    return null;
  }

  // Local fallback
  return getLocalStore<UserProfile | null>(`profile_${uid}`, {
    uid,
    displayName: 'Demo User',
    email: 'demo@spendwise.app',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    locale: 'en-IN',
    monthlyIncomePreference: 'fixed_plus_variable',
    monthlyIncomeMinor: 6500000,
    monthlyBudgetMinor: 2500000, // ₹25,000
    onboardingCompleted: true,
  });
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'users', profile.uid), {
      ...profile,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    return;
  }
  setLocalStore(`profile_${profile.uid}`, profile);
}

// ==========================================
// TRANSACTIONS SERVICE
// ==========================================
export async function getTransactions(uid: string, monthKey?: string): Promise<Transaction[]> {
  if (isFirebaseConfigured() && db) {
    const txCol = collection(db, 'users', uid, 'transactions');
    let q = query(txCol, orderBy('occurredAt', 'desc'));
    if (monthKey) {
      q = query(txCol, where('monthKey', '==', monthKey), orderBy('occurredAt', 'desc'));
    }
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction));
  }

  // Local fallback
  let list = getLocalStore<Transaction[]>(`tx_${uid}`, createDemoSeedTransactions());
  if (monthKey) {
    list = list.filter(t => t.monthKey === monthKey);
  }
  return list.sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
}

export async function addTransaction(
  uid: string, 
  data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Transaction> {
  if (isFirebaseConfigured() && db) {
    const colRef = collection(db, 'users', uid, 'transactions');
    const docRef = await addDoc(colRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, ...data };
  }

  // Local fallback
  const list = getLocalStore<Transaction[]>(`tx_${uid}`, createDemoSeedTransactions());
  const newTx: Transaction = {
    ...data,
    id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  list.unshift(newTx);
  setLocalStore(`tx_${uid}`, list);
  return newTx;
}

export async function updateTransaction(
  uid: string, 
  id: string, 
  data: Partial<Transaction>
): Promise<void> {
  if (isFirebaseConfigured() && db) {
    const docRef = doc(db, 'users', uid, 'transactions', id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  // Local fallback
  const list = getLocalStore<Transaction[]>(`tx_${uid}`, createDemoSeedTransactions());
  const idx = list.findIndex(t => t.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    setLocalStore(`tx_${uid}`, list);
  }
}

export async function deleteTransaction(uid: string, id: string): Promise<void> {
  if (isFirebaseConfigured() && db) {
    const docRef = doc(db, 'users', uid, 'transactions', id);
    await deleteDoc(docRef);
    return;
  }

  // Local fallback
  const list = getLocalStore<Transaction[]>(`tx_${uid}`, createDemoSeedTransactions());
  const filtered = list.filter(t => t.id !== id);
  setLocalStore(`tx_${uid}`, filtered);
}

// ==========================================
// CATEGORIES SERVICE
// ==========================================
export async function getCategories(uid: string): Promise<Category[]> {
  if (isFirebaseConfigured() && db) {
    const col = collection(db, 'users', uid, 'categories');
    const snap = await getDocs(col);
    if (!snap.empty) {
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Category));
    }
  }

  // Local fallback or default
  return getLocalStore<Category[]>(`categories_${uid}`, DEFAULT_CATEGORIES);
}

export async function saveCategory(uid: string, category: Category): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'users', uid, 'categories', category.id), category);
    return;
  }

  const list = getLocalStore<Category[]>(`categories_${uid}`, DEFAULT_CATEGORIES);
  const idx = list.findIndex(c => c.id === category.id);
  if (idx >= 0) {
    list[idx] = category;
  } else {
    list.push(category);
  }
  setLocalStore(`categories_${uid}`, list);
}

export async function deleteCategory(uid: string, categoryId: string): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await deleteDoc(doc(db, 'users', uid, 'categories', categoryId));
    return;
  }

  const list = getLocalStore<Category[]>(`categories_${uid}`, DEFAULT_CATEGORIES);
  setLocalStore(`categories_${uid}`, list.filter(c => c.id !== categoryId));
}

// ==========================================
// QUICK ACTIONS SERVICE
// ==========================================
export async function getQuickActions(uid: string): Promise<QuickAction[]> {
  if (isFirebaseConfigured() && db) {
    const snap = await getDocs(collection(db, 'users', uid, 'quickActions'));
    if (!snap.empty) {
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as QuickAction));
    }
  }

  return getLocalStore<QuickAction[]>(`quick_actions_${uid}`, DEFAULT_QUICK_ACTIONS);
}

export async function saveQuickActions(uid: string, actions: QuickAction[]): Promise<void> {
  if (isFirebaseConfigured() && db) {
    for (const action of actions) {
      await setDoc(doc(db, 'users', uid, 'quickActions', action.id), action);
    }
    return;
  }
  setLocalStore(`quick_actions_${uid}`, actions);
}

// ==========================================
// SAVINGS GOALS SERVICE
// ==========================================
export async function getSavingsGoals(uid: string): Promise<SavingsGoal[]> {
  if (isFirebaseConfigured() && db) {
    const snap = await getDocs(collection(db, 'users', uid, 'savingsGoals'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as SavingsGoal));
  }

  return getLocalStore<SavingsGoal[]>(`goals_${uid}`, [
    {
      id: 'goal_emergency',
      name: 'Emergency Fund',
      targetAmountMinor: 10000000, // ₹1,00,000
      currentAmountMinor: 2500000,  // ₹25,000
      targetDate: '2025-12-31',
      description: '6 months of living expenses reserve',
    },
    {
      id: 'goal_laptop',
      name: 'New Work Laptop',
      targetAmountMinor: 8000000, // ₹80,000
      currentAmountMinor: 3000000, // ₹30,000
      targetDate: '2025-08-31',
      description: 'MacBook Air M3 for development',
    },
  ]);
}

export async function saveSavingsGoal(uid: string, goal: SavingsGoal): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'users', uid, 'savingsGoals', goal.id), goal);
    return;
  }

  const list = await getSavingsGoals(uid);
  const idx = list.findIndex(g => g.id === goal.id);
  if (idx >= 0) {
    list[idx] = goal;
  } else {
    list.push(goal);
  }
  setLocalStore(`goals_${uid}`, list);
}

export async function deleteSavingsGoal(uid: string, goalId: string): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await deleteDoc(doc(db, 'users', uid, 'savingsGoals', goalId));
    return;
  }

  const list = await getSavingsGoals(uid);
  setLocalStore(`goals_${uid}`, list.filter(g => g.id !== goalId));
}

// ==========================================
// BUDGET SERVICE
// ==========================================
export async function getMonthlyBudget(uid: string, monthKey: string): Promise<MonthlyBudget | null> {
  if (isFirebaseConfigured() && db) {
    const docSnap = await getDoc(doc(db, 'users', uid, 'budgets', monthKey));
    if (docSnap.exists()) {
      return docSnap.data() as MonthlyBudget;
    }
  }

  const budgets = getLocalStore<Record<string, MonthlyBudget>>(`budgets_${uid}`, {});
  return budgets[monthKey] ?? null;
}

export async function saveMonthlyBudget(uid: string, budget: MonthlyBudget): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'users', uid, 'budgets', budget.monthKey), budget);
    return;
  }

  const budgets = getLocalStore<Record<string, MonthlyBudget>>(`budgets_${uid}`, {});
  budgets[budget.monthKey] = budget;
  setLocalStore(`budgets_${uid}`, budgets);
}

// ==========================================
// RECURRING RULES SERVICE
// ==========================================
export async function getRecurringRules(uid: string): Promise<RecurringRule[]> {
  if (isFirebaseConfigured() && db) {
    const snap = await getDocs(collection(db, 'users', uid, 'recurringRules'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as RecurringRule));
  }

  return getLocalStore<RecurringRule[]>(`recurring_${uid}`, [
    {
      id: 'rec_salary',
      name: 'Monthly Salary',
      type: 'income',
      amountMinor: 6500000,
      categoryId: 'cat_other',
      paymentMethod: 'Bank Transfer',
      frequency: 'monthly',
      startDate: '2025-01-01',
      nextOccurrenceDate: '2025-06-01',
      isActive: true,
    },
    {
      id: 'rec_wifi',
      name: 'Home Fiber Internet',
      type: 'expense',
      amountMinor: 99900,
      categoryId: 'cat_bills',
      paymentMethod: 'UPI',
      frequency: 'monthly',
      startDate: '2025-01-10',
      nextOccurrenceDate: '2025-06-10',
      isActive: true,
    },
  ]);
}

export async function saveRecurringRule(uid: string, rule: RecurringRule): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'users', uid, 'recurringRules', rule.id), rule);
    return;
  }

  const list = await getRecurringRules(uid);
  const idx = list.findIndex(r => r.id === rule.id);
  if (idx >= 0) {
    list[idx] = rule;
  } else {
    list.push(rule);
  }
  setLocalStore(`recurring_${uid}`, list);
}

export async function deleteRecurringRule(uid: string, ruleId: string): Promise<void> {
  if (isFirebaseConfigured() && db) {
    await deleteDoc(doc(db, 'users', uid, 'recurringRules', ruleId));
    return;
  }

  const list = await getRecurringRules(uid);
  setLocalStore(`recurring_${uid}`, list.filter(r => r.id !== ruleId));
}
