import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useFinance } from '@/context/FinanceContext';
import { useAuth } from '@/context/AuthContext';
import { TransactionTable } from '@/components/transactions/TransactionTable';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import {
  DateRangePreset,
  getDateRangeFromPreset,
  isDateKeyInRange,
} from '@/lib/date/dateUtils';
import { Transaction, TransactionType, PaymentMethod } from '@/types';
import { minorToMajor } from '@/lib/formatters/currency';
import {
  Search,
  Download,
  Plus,
  Filter,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';

export const TransactionsPage: React.FC = () => {
  const { transactions, categories } = useFinance();
  const { profile } = useAuth();
  const { openAddTransaction, openEditTransaction } = useOutletContext<{
    openAddTransaction: () => void;
    openEditTransaction: (tx: Transaction) => void;
  }>();

  const currency = profile?.currency || 'INR';

  // Filters & Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all');
  const [datePreset, setDatePreset] = useState<DateRangePreset>('this_month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  // Sorting state
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');

  // Filtered & Sorted transactions list
  const filteredTransactions = useMemo(() => {
    const range = getDateRangeFromPreset(
      datePreset,
      datePreset === 'custom' && customStart && customEnd
        ? { startDate: customStart, endDate: customEnd }
        : undefined
    );

    return transactions
      .filter((tx) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = tx.title.toLowerCase().includes(q);
          const matchDesc = tx.description?.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc) return false;
        }

        // Type filter
        if (typeFilter !== 'all' && tx.type !== typeFilter) {
          return false;
        }

        // Category filter
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) {
          return false;
        }

        // Payment method filter
        if (paymentMethodFilter !== 'all' && tx.paymentMethod !== paymentMethodFilter) {
          return false;
        }

        // Date range
        if (datePreset !== 'all' && !isDateKeyInRange(tx.dateKey, range)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date_desc') {
          return new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime();
        }
        if (sortBy === 'date_asc') {
          return new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime();
        }
        if (sortBy === 'amount_desc') {
          return b.amountMinor - a.amountMinor;
        }
        if (sortBy === 'amount_asc') {
          return a.amountMinor - b.amountMinor;
        }
        return 0;
      });
  }, [
    transactions,
    searchQuery,
    typeFilter,
    categoryFilter,
    paymentMethodFilter,
    datePreset,
    customStart,
    customEnd,
    sortBy,
  ]);

  // Reset filters
  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setPaymentMethodFilter('all');
    setDatePreset('this_month');
    setSortBy('date_desc');
  };

  // CSV Export with formula injection sanitization (Section 17)
  const exportCSV = () => {
    if (filteredTransactions.length === 0) return;

    const sanitize = (text: string = '') => {
      // Prevent spreadsheet formula injection by prefixing with a quote if starts with =, +, -, @
      let clean = text.replace(/"/g, '""');
      if (/^[=+\-@\t\r]/.test(clean)) {
        clean = `'${clean}`;
      }
      return `"${clean}"`;
    };

    const headers = [
      'ID',
      'Date',
      'Time',
      'Title',
      'Type',
      'Category',
      'Payment Method',
      'Amount',
      'Currency',
      'Description',
    ];

    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

    const rows = filteredTransactions.map((tx) => [
      sanitize(tx.id),
      sanitize(tx.dateKey),
      sanitize(new Date(tx.occurredAt).toLocaleTimeString()),
      sanitize(tx.title),
      sanitize(tx.type),
      sanitize(categoryMap.get(tx.categoryId) || 'General'),
      sanitize(tx.paymentMethod),
      minorToMajor(tx.amountMinor, tx.currency || currency),
      sanitize(tx.currency || currency),
      sanitize(tx.description || ''),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SpendWise_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Transactions</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Showing {filteredTransactions.length} of {transactions.length} total entries
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={exportCSV}
            disabled={filteredTransactions.length === 0}
            className="text-xs"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            <span>Export CSV</span>
          </Button>

          <Button size="sm" onClick={openAddTransaction} className="text-xs">
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Add Transaction</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-border shadow-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <Input
            placeholder="Search title, payee, description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            prefixElement={<Search className="w-4 h-4" />}
          />

          {/* Type Filter */}
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses Only</option>
            <option value="income">Income Only</option>
            <option value="savings_in">Savings Deposits</option>
            <option value="savings_out">Savings Withdrawals</option>
          </Select>

          {/* Category Filter */}
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>

          {/* Date Range Preset */}
          <Select
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value as DateRangePreset)}
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="this_week">This Week</option>
            <option value="last_week">Last Week</option>
            <option value="this_month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="all">All Time</option>
            <option value="custom">Custom Date Range</option>
          </Select>
        </div>

        {/* Custom Date Range Row */}
        {datePreset === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <Input
              label="Start Date"
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
            />
            <Input
              label="End Date"
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
            />
          </div>
        )}

        {/* Bottom Filter Controls: Payment Method, Sorting & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Filter className="w-3.5 h-3.5" />
              <span>Payment:</span>
            </div>
            <select
              value={paymentMethodFilter}
              onChange={(e) => setPaymentMethodFilter(e.target.value)}
              className="border border-border rounded-lg bg-slate-50 px-2 py-1 text-slate-700 text-xs"
            >
              <option value="all">All Payment Methods</option>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="border border-border rounded-lg bg-slate-50 px-2 py-1 text-slate-700 text-xs"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
              <option value="amount_asc">Lowest Amount</option>
            </select>

            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-slate-500 hover:text-slate-900 px-2 py-1 rounded-md hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transaction Table / Cards */}
      <TransactionTable
        transactions={filteredTransactions}
        categories={categories}
        onEdit={openEditTransaction}
      />
    </div>
  );
};
