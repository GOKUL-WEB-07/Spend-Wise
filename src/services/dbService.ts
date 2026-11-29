import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase/config';
import {
  Category,
  MonthlyBudget,
  QuickAction,
  RecurringRule,
  SavingsGoal,
  Transaction,
  UserProfile,
} from '@/types';
import { DEFAULT_CATEGORIES } from '@/lib/defaults';

export const SHARED_USER_ID = 'spendwise_shared_user';

function requireDb() {
  if (!isFirebaseConfigured() || !db) {
    throw new Error('Firebase is not configured. Check your .env file.');
  }
  return db;
}

/**
 * Firestore rejects `undefined` values in documents.
 * Strip any keys whose value is `undefined` before writing.
 */
function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

// ==========================================
// USER PROFILE SERVICE
// ==========================================
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, 'users', profile.uid),
    stripUndefined({
      ...profile,
      updatedAt: new Date().toISOString(),
      serverUpdatedAt: serverTimestamp(),
    }),
    { merge: true }
  );
}

// ==========================================
// TRANSACTIONS SERVICE
// ==========================================
export async function getTransactions(uid: string, monthKey?: string): Promise<Transaction[]> {
  const firestore = requireDb();
  const txCol = collection(firestore, 'users', uid, 'transactions');
  const q = monthKey
    ? query(txCol, where('monthKey', '==', monthKey), orderBy('occurredAt', 'desc'))
    : query(txCol, orderBy('occurredAt', 'desc'));

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
}

export function subscribeToTransactions(
  uid: string,
  onData: (transactions: Transaction[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = requireDb();
  const txCol = collection(firestore, 'users', uid, 'transactions');
  const q = query(txCol, orderBy('occurredAt', 'desc'));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
      onData(list);
    },
    (error) => {
      console.error('Firestore transactions listener error:', error);
      onError?.(error);
    }
  );
}

export async function addTransaction(
  uid: string,
  data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Transaction> {
  const firestore = requireDb();
  const now = new Date().toISOString();
  const payload = stripUndefined({
    ...data,
    createdAt: now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  });

  const docRef = await addDoc(collection(firestore, 'users', uid, 'transactions'), payload);
  return {
    ...data,
    id: docRef.id,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateTransaction(
  uid: string,
  id: string,
  data: Partial<Transaction>
): Promise<void> {
  const firestore = requireDb();
  const docRef = doc(firestore, 'users', uid, 'transactions', id);
  await updateDoc(
    docRef,
    stripUndefined({
      ...data,
      updatedAt: new Date().toISOString(),
    })
  );
}

export async function deleteTransaction(uid: string, id: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'users', uid, 'transactions', id));
}

// ==========================================
// CATEGORIES SERVICE
// ==========================================
export async function getCategories(uid: string): Promise<Category[]> {
  const firestore = requireDb();
  const colRef = collection(firestore, 'users', uid, 'categories');
  const snap = await getDocs(colRef);

  if (!snap.empty) {
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
  }

  // Check if categories were already initialized once (so deleting all doesn't reseed)
  const userSnap = await getDoc(doc(firestore, 'users', uid));
  const alreadyInitialized = userSnap.exists() && Boolean(userSnap.data()?.categoriesInitialized);
  if (alreadyInitialized) {
    return [];
  }

  // Seed default categories on first use
  await Promise.all(
    DEFAULT_CATEGORIES.map((category) =>
      setDoc(
        doc(firestore, 'users', uid, 'categories', category.id),
        stripUndefined({ ...category })
      )
    )
  );
  await setDoc(doc(firestore, 'users', uid), { categoriesInitialized: true }, { merge: true });

  return DEFAULT_CATEGORIES.map((category) => ({
    ...category,
    subCategories: category.subCategories ? [...category.subCategories] : undefined,
  }));
}

export async function saveCategory(uid: string, category: Category): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, 'users', uid, 'categories', category.id),
    stripUndefined({ ...category })
  );
}

export async function deleteCategory(uid: string, categoryId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'users', uid, 'categories', categoryId));
}

// ==========================================
// QUICK ACTIONS SERVICE
// ==========================================
export async function getQuickActions(uid: string): Promise<QuickAction[]> {
  const firestore = requireDb();
  const snap = await getDocs(collection(firestore, 'users', uid, 'quickActions'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as QuickAction));
}

export async function saveQuickActions(uid: string, actions: QuickAction[]): Promise<void> {
  const firestore = requireDb();
  await Promise.all(
    actions.map((action) =>
      setDoc(
        doc(firestore, 'users', uid, 'quickActions', action.id),
        stripUndefined({ ...action })
      )
    )
  );
}

// ==========================================
// SAVINGS GOALS SERVICE
// ==========================================
export async function getSavingsGoals(uid: string): Promise<SavingsGoal[]> {
  const firestore = requireDb();
  const snap = await getDocs(collection(firestore, 'users', uid, 'savingsGoals'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as SavingsGoal));
}

export async function saveSavingsGoal(uid: string, goal: SavingsGoal): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, 'users', uid, 'savingsGoals', goal.id),
    stripUndefined({ ...goal })
  );
}

export async function deleteSavingsGoal(uid: string, goalId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'users', uid, 'savingsGoals', goalId));
}

// ==========================================
// BUDGET SERVICE
// ==========================================
export async function getMonthlyBudget(uid: string, monthKey: string): Promise<MonthlyBudget | null> {
  const firestore = requireDb();
  const docSnap = await getDoc(doc(firestore, 'users', uid, 'budgets', monthKey));
  if (!docSnap.exists()) return null;
  return docSnap.data() as MonthlyBudget;
}

export async function saveMonthlyBudget(uid: string, budget: MonthlyBudget): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, 'users', uid, 'budgets', budget.monthKey),
    stripUndefined({ ...budget })
  );
}

// ==========================================
// RECURRING RULES SERVICE
// ==========================================
export async function getRecurringRules(uid: string): Promise<RecurringRule[]> {
  const firestore = requireDb();
  const snap = await getDocs(collection(firestore, 'users', uid, 'recurringRules'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as RecurringRule));
}

export async function saveRecurringRule(uid: string, rule: RecurringRule): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, 'users', uid, 'recurringRules', rule.id),
    stripUndefined({ ...rule })
  );
}

export async function deleteRecurringRule(uid: string, ruleId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'users', uid, 'recurringRules', ruleId));
}
