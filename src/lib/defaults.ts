import { Category, QuickAction } from '@/types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_transport', name: 'Transport', icon: 'Bus', color: '#3B82F6', isDefault: true, budgetMinor: 200000 },
  { id: 'cat_food', name: 'Food', icon: 'Utensils', color: '#10B981', isDefault: true, budgetMinor: 300000 },
  { id: 'cat_snacks', name: 'Snacks', icon: 'Coffee', color: '#F59E0B', isDefault: true, budgetMinor: 80000 },
  { id: 'cat_shopping', name: 'Shopping', icon: 'ShoppingBag', color: '#EC4899', isDefault: true, budgetMinor: 100000 },
  { id: 'cat_bills', name: 'Bills', icon: 'Receipt', color: '#8B5CF6', isDefault: true, budgetMinor: 400000 },
  { id: 'cat_entertainment', name: 'Entertainment', icon: 'Film', color: '#6366F1', isDefault: true, budgetMinor: 100000 },
  { id: 'cat_personal', name: 'Personal', icon: 'User', color: '#14B8A6', isDefault: true, budgetMinor: 100000 },
  { id: 'cat_health', name: 'Health', icon: 'HeartPulse', color: '#EF4444', isDefault: true, budgetMinor: 150000 },
  { id: 'cat_education', name: 'Education', icon: 'GraduationCap', color: '#0EA5E9', isDefault: true, budgetMinor: 100000 },
  { id: 'cat_other', name: 'Other', icon: 'MoreHorizontal', color: '#64748B', isDefault: true, budgetMinor: 120000 },
];

export const DEFAULT_QUICK_ACTIONS: QuickAction[] = [
  { id: 'qa_bus', name: 'Bus', defaultAmountMinor: 2000, categoryId: 'cat_transport', paymentMethod: 'Cash', icon: 'Bus' },
  { id: 'qa_auto', name: 'Auto', defaultAmountMinor: 5000, categoryId: 'cat_transport', paymentMethod: 'UPI', icon: 'Car' },
  { id: 'qa_tea', name: 'Tea', defaultAmountMinor: 1500, categoryId: 'cat_snacks', paymentMethod: 'UPI', icon: 'Coffee' },
  { id: 'qa_snacks', name: 'Snacks', defaultAmountMinor: 6000, categoryId: 'cat_snacks', paymentMethod: 'UPI', icon: 'Cookie' },
  { id: 'qa_food', name: 'Food', defaultAmountMinor: 12000, categoryId: 'cat_food', paymentMethod: 'UPI', icon: 'Utensils' },
  { id: 'qa_other', name: 'Other', defaultAmountMinor: 10000, categoryId: 'cat_other', paymentMethod: 'Cash', icon: 'Zap' },
];
