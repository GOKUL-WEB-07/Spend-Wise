import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subDays,
  subWeeks,
  subMonths,
  getDaysInMonth,
  getDate,
  isSameDay,
  isWithinInterval,
} from 'date-fns';

/**
 * Returns date formatted as YYYY-MM-DD for a given Date or ISO string
 */
export function toDateKey(date: Date | string = new Date()): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
}

/**
 * Returns month formatted as YYYY-MM for a given Date or ISO string
 */
export function toMonthKey(date: Date | string = new Date()): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM');
}

/**
 * Returns the Monday (start of week) formatted as YYYY-MM-DD
 * Standard: Monday is start of week (weekStartsOn: 1)
 */
export function toWeekStartKey(date: Date | string = new Date()): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const start = startOfWeek(d, { weekStartsOn: 1 });
  return format(start, 'yyyy-MM-dd');
}

/**
 * Gets the number of days in the given month (handles leap years accurately)
 */
export function getDaysInCalendarMonth(date: Date | string = new Date()): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return getDaysInMonth(d);
}

/**
 * Gets elapsed days in current month up to the given date (1-indexed)
 * E.g., on May 15, elapsed days = 15
 */
export function getElapsedDaysInMonth(date: Date | string = new Date()): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return getDate(d);
}

/**
 * Gets elapsed days in the current week up to the given date (Monday=1, Sunday=7)
 */
export function getElapsedDaysInWeek(date: Date | string = new Date()): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const day = d.getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
  return day === 0 ? 7 : day;
}

/**
 * Formats a date for UI display (e.g. "15 May 2025" or "Today, 2:30 PM")
 */
export function formatDisplayDate(dateStrOrObj: Date | string): string {
  const d = typeof dateStrOrObj === 'string' ? parseISO(dateStrOrObj) : dateStrOrObj;
  const today = new Date();
  if (isSameDay(d, today)) {
    return `Today, ${format(d, 'h:mm a')}`;
  }
  const yesterday = subDays(today, 1);
  if (isSameDay(d, yesterday)) {
    return `Yesterday, ${format(d, 'h:mm a')}`;
  }
  return format(d, 'dd MMM yyyy');
}

/**
 * Preset date filter ranges for transactions and reports
 */
export type DateRangePreset = 
  | 'today' 
  | 'yesterday' 
  | 'this_week' 
  | 'last_week' 
  | 'this_month' 
  | 'last_month' 
  | 'all' 
  | 'custom';

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export function getDateRangeFromPreset(preset: DateRangePreset, customRange?: DateRange): DateRange {
  const now = new Date();

  switch (preset) {
    case 'today': {
      const key = toDateKey(now);
      return { startDate: key, endDate: key };
    }
    case 'yesterday': {
      const yKey = toDateKey(subDays(now, 1));
      return { startDate: yKey, endDate: yKey };
    }
    case 'this_week': {
      const start = startOfWeek(now, { weekStartsOn: 1 });
      const end = endOfWeek(now, { weekStartsOn: 1 });
      return { startDate: toDateKey(start), endDate: toDateKey(end) };
    }
    case 'last_week': {
      const lastWeek = subWeeks(now, 1);
      const start = startOfWeek(lastWeek, { weekStartsOn: 1 });
      const end = endOfWeek(lastWeek, { weekStartsOn: 1 });
      return { startDate: toDateKey(start), endDate: toDateKey(end) };
    }
    case 'this_month': {
      const start = startOfMonth(now);
      const end = endOfMonth(now);
      return { startDate: toDateKey(start), endDate: toDateKey(end) };
    }
    case 'last_month': {
      const lastMonth = subMonths(now, 1);
      const start = startOfMonth(lastMonth);
      const end = endOfMonth(lastMonth);
      return { startDate: toDateKey(start), endDate: toDateKey(end) };
    }
    case 'custom':
      return customRange ?? {
        startDate: toDateKey(startOfMonth(now)),
        endDate: toDateKey(endOfMonth(now)),
      };
    case 'all':
    default:
      return { startDate: '1970-01-01', endDate: '2099-12-31' };
  }
}

/**
 * Check if a dateKey (YYYY-MM-DD) falls within a date range (inclusive)
 */
export function isDateKeyInRange(dateKey: string, range: DateRange): boolean {
  return dateKey >= range.startDate && dateKey <= range.endDate;
}
