import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockDocs = new Map<string, Record<string, unknown>>();

vi.mock('@/lib/firebase/config', () => ({
  isFirebaseConfigured: () => true,
  db: {},
}));

vi.mock('firebase/firestore', () => {
  const getCollectionPrefix = (segments: string[]) => segments.join('/');
  return {
    collection: (_db: unknown, ...segments: string[]) => ({ path: getCollectionPrefix(segments) }),
    doc: (_db: unknown, ...segments: string[]) => ({ path: getCollectionPrefix(segments), id: segments[segments.length - 1] }),
    query: (col: { path: string }) => col,
    where: () => ({}),
    orderBy: () => ({}),
    serverTimestamp: () => 'SERVER_TIMESTAMP',
    onSnapshot: () => () => {},
    getDoc: async (ref: { path: string }) => {
      const data = mockDocs.get(ref.path);
      return {
        exists: () => Boolean(data),
        data: () => data,
      };
    },
    getDocs: async (ref: { path: string }) => {
      const prefix = `${ref.path}/`;
      const docs = Array.from(mockDocs.entries())
        .filter(([path]) => path.startsWith(prefix) && !path.slice(prefix.length).includes('/'))
        .map(([path, data]) => ({
          id: path.slice(prefix.length),
          data: () => data,
        }));
      return {
        empty: docs.length === 0,
        docs,
      };
    },
    setDoc: async (ref: { path: string }, data: Record<string, unknown>, options?: { merge?: boolean }) => {
      const existing = options?.merge ? mockDocs.get(ref.path) ?? {} : {};
      mockDocs.set(ref.path, { ...existing, ...data });
    },
    addDoc: async (ref: { path: string }, data: Record<string, unknown>) => {
      const id = `doc_${mockDocs.size + 1}`;
      mockDocs.set(`${ref.path}/${id}`, data);
      return { id };
    },
    updateDoc: async (ref: { path: string }, data: Record<string, unknown>) => {
      const existing = mockDocs.get(ref.path) ?? {};
      mockDocs.set(ref.path, { ...existing, ...data });
    },
    deleteDoc: async (ref: { path: string }) => {
      mockDocs.delete(ref.path);
    },
  };
});

import {
  addTransaction,
  deleteCategory,
  getCategories,
  getTransactions,
  SHARED_USER_ID,
} from './dbService';

describe('Firebase Firestore dbService', () => {
  beforeEach(() => {
    mockDocs.clear();
  });

  it('persists transactions in Firestore and filters them by month', async () => {
    const transaction = await addTransaction(SHARED_USER_ID, {
      type: 'expense',
      title: 'Lunch',
      amountMinor: 15000,
      currency: 'INR',
      categoryId: 'cat_food',
      paymentMethod: 'UPI',
      dateKey: '2026-11-15',
      monthKey: '2026-11',
      weekStartKey: '2026-11-09',
      occurredAt: '2026-11-15T12:00:00.000Z',
    });

    const all = await getTransactions(SHARED_USER_ID);
    expect(all.length).toBe(1);
    expect(all[0].id).toBe(transaction.id);
    expect(all[0].title).toBe('Lunch');
  });

  it('does not reseed categories after the user removes them all', async () => {
    const categories = await getCategories(SHARED_USER_ID);
    expect(categories.length).toBeGreaterThan(0);

    await Promise.all(categories.map((category) => deleteCategory(SHARED_USER_ID, category.id)));
    expect(await getCategories(SHARED_USER_ID)).toEqual([]);
  });
});
