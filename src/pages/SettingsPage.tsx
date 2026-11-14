import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';
import { SUPPORTED_CURRENCIES, formatCurrency, minorToMajor, majorToMinor } from '@/lib/formatters/currency';
import { Category } from '@/types';
import {
  User,
  Sliders,
  FolderPlus,
  Trash2,
  Edit2,
  Lock,
  LogOut,
  AlertTriangle,
  Check,
  Plus,
} from 'lucide-react';

const PALETTE = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#14B8A6', '#6366F1', '#0EA5E9', '#64748B',
];

const ICONS = [
  'Bus', 'Utensils', 'Coffee', 'ShoppingBag', 'Receipt',
  'Film', 'HeartPulse', 'GraduationCap', 'Home', 'Plane',
  'Smile', 'Smartphone', 'Zap', 'Shield', 'Car', 'Briefcase',
];

export const SettingsPage: React.FC = () => {
  const { profile, user, updateProfileData, logout, resetPassword, isFirebaseLive } = useAuth();
  const { categories, createCategory, editCategory, removeCategory } = useFinance();

  const currency = profile?.currency || 'INR';

  // Profile Form state
  const [name, setName] = useState(profile?.displayName || '');
  const [selectedCurrency, setSelectedCurrency] = useState(profile?.currency || 'INR');
  const [timezone, setTimezone] = useState(profile?.timezone || 'Asia/Kolkata');
  const [monthlyBudgetMajor, setMonthlyBudgetMajor] = useState(
    profile?.monthlyBudgetMinor ? minorToMajor(profile.monthlyBudgetMinor, currency).toString() : ''
  );
  const [saveProfileSuccess, setSaveProfileSuccess] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Category Modal state
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('Folder');
  const [catColor, setCatColor] = useState('#3B82F6');
  const [catBudget, setCatBudget] = useState('');
  const [deletingCat, setDeletingCat] = useState<Category | null>(null);

  // Password reset message
  const [resetSent, setResetSent] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const budgetMinor = monthlyBudgetMajor ? majorToMinor(parseFloat(monthlyBudgetMajor), selectedCurrency) : undefined;
      await updateProfileData({
        displayName: name.trim(),
        currency: selectedCurrency,
        timezone,
        monthlyBudgetMinor: budgetMinor,
      });
      setSaveProfileSuccess(true);
      setTimeout(() => setSaveProfileSuccess(false), 2500);
    } catch (err) {
      console.error('Update profile error:', err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    const budgetMinor = catBudget ? majorToMinor(parseFloat(catBudget), currency) : undefined;

    if (editingCat) {
      await editCategory({
        ...editingCat,
        name: catName.trim(),
        icon: catIcon,
        color: catColor,
        budgetMinor,
      });
    } else {
      await createCategory({
        id: 'cat_' + Date.now(),
        name: catName.trim(),
        icon: catIcon,
        color: catColor,
        budgetMinor,
      });
    }

    setIsCatModalOpen(false);
  };

  const openAddCategory = () => {
    setEditingCat(null);
    setCatName('');
    setCatIcon('Folder');
    setCatColor(PALETTE[0]);
    setCatBudget('');
    setIsCatModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatIcon(cat.icon);
    setCatColor(cat.color);
    setCatBudget(cat.budgetMinor ? minorToMajor(cat.budgetMinor, currency).toString() : '');
    setIsCatModalOpen(true);
  };

  const handlePasswordReset = async () => {
    if (user?.email) {
      await resetPassword(user.email);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 4000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-text-primary">Settings & Preferences</h2>
        <p className="text-xs text-text-secondary mt-0.5">
          Manage your personal profile, currency, custom categories and account security
        </p>
      </div>

      {/* Profile & Financial Preferences */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-600" />
            <CardTitle>Profile & Preferences</CardTitle>
          </div>
        </CardHeader>

        <form onSubmit={handleSaveProfile} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Email Address"
              value={user?.email || ''}
              disabled
              helperText="Managed by authentication provider"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Preferred Currency"
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              helperText="Standard currency across all modules"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </Select>

            <Select
              label="Timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              helperText="Calendar days and months use this timezone"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={`Default Monthly Budget (${selectedCurrency})`}
              type="number"
              min="0"
              step="any"
              value={monthlyBudgetMajor}
              onChange={(e) => setMonthlyBudgetMajor(e.target.value)}
              placeholder="e.g. 25000"
              helperText="Target monthly spending threshold"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            {saveProfileSuccess && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold animate-in fade-in">
                <Check className="w-4 h-4" />
                <span>Preferences updated successfully!</span>
              </span>
            )}
            <div className="ml-auto">
              <Button type="submit" size="sm" isLoading={isSavingProfile}>
                Save Changes
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Category Management */}
      <Card>
        <CardHeader className="flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-slate-600" />
            <CardTitle>Categories & Icons</CardTitle>
          </div>
          <Button size="sm" variant="outline" onClick={openAddCategory} className="text-xs">
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Add Category</span>
          </Button>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="p-3 rounded-xl border border-border bg-slate-50/50 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                >
                  <CategoryIcon name={cat.icon} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-semibold text-text-primary truncate">{cat.name}</h5>
                  {cat.budgetMinor ? (
                    <span className="text-[10px] text-text-secondary block">
                      Limit: {formatCurrency(cat.budgetMinor, currency)}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => openEditCategory(cat)}
                  title="Edit Category"
                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/50"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeletingCat(cat)}
                  title="Delete Category"
                  className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Account Security & Logout */}
      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-600" />
            <CardTitle>Account & Security</CardTitle>
          </div>
        </CardHeader>

        <div className="space-y-4 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl">
            <div>
              <h5 className="text-xs font-semibold text-text-primary">Password Management</h5>
              <p className="text-[11px] text-text-secondary mt-0.5">
                Send a secure password reset link to your email address.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePasswordReset}
              className="text-xs shrink-0 self-start sm:self-auto"
            >
              Reset Password
            </Button>
          </div>

          {resetSent && (
            <p className="text-xs text-emerald-600 font-medium">
              A password reset link has been dispatched to {user?.email}.
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-red-50/50 border border-red-100 rounded-xl">
            <div>
              <h5 className="text-xs font-semibold text-red-900">Sign Out of SpendWise</h5>
              <p className="text-[11px] text-red-600/80 mt-0.5">
                End your active session on this device.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => logout()}
              className="text-xs shrink-0 self-start sm:self-auto"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              <span>Log Out</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Category Edit/Create Modal */}
      <Modal
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Create New Category'}
        description="Choose a name, color and icon to organize your spending."
        maxWidth="md"
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <Input
            label="Category Name"
            placeholder="e.g. Pet Care, Subscriptions"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
            autoFocus
          />

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Color Tag</label>
            <div className="flex flex-wrap gap-2">
              {PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    catColor === c ? 'border-slate-800 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Icon</label>
            <div className="grid grid-cols-8 gap-2 max-h-32 overflow-y-auto p-1 border border-border rounded-xl">
              {ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setCatIcon(iconName)}
                  className={`p-2 rounded-lg flex items-center justify-center transition-colors ${
                    catIcon === iconName ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <CategoryIcon name={iconName} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <Input
            label={`Monthly Budget Limit (${currency}, Optional)`}
            type="number"
            min="0"
            step="any"
            placeholder="e.g. 5000"
            value={catBudget}
            onChange={(e) => setCatBudget(e.target.value)}
          />

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCatModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {editingCat ? 'Save Category' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Category Confirmation */}
      {deletingCat && (
        <ConfirmationDialog
          isOpen={Boolean(deletingCat)}
          onClose={() => setDeletingCat(null)}
          onConfirm={async () => {
            if (deletingCat) {
              await removeCategory(deletingCat.id);
              setDeletingCat(null);
            }
          }}
          title="Delete Category"
          message={`Are you sure you want to delete "${deletingCat.name}"? Transactions assigned to this category will safely retain a historical "Other" label and won't be deleted.`}
          confirmLabel="Delete"
        />
      )}
    </div>
  );
};
