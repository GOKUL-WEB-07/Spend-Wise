/**
 * Currency conversion and formatting utilities.
 * Handles integer minor units (paise/cents) to prevent floating point inaccuracies.
 */

// Mapping of currencies to their decimal places (fraction digits)
const CURRENCY_DECIMALS: Record<string, number> = {
  INR: 2,
  USD: 2,
  EUR: 2,
  GBP: 2,
  CAD: 2,
  AUD: 2,
  JPY: 0,
  SGD: 2,
  AED: 2,
};

export function getCurrencyDecimals(currency: string = 'INR'): number {
  return CURRENCY_DECIMALS[currency.toUpperCase()] ?? 2;
}

/**
 * Converts minor integer units (e.g. 2000 paise) to major decimal number (e.g. 20.00).
 */
export function minorToMajor(amountMinor: number, currency: string = 'INR'): number {
  if (!Number.isFinite(amountMinor)) return 0;
  const decimals = getCurrencyDecimals(currency);
  return amountMinor / Math.pow(10, decimals);
}

/**
 * Converts major decimal number (e.g. 20.50) to minor integer units (e.g. 2050 paise).
 * Rounds safely to the nearest integer.
 */
export function majorToMinor(amountMajor: number, currency: string = 'INR'): number {
  if (!Number.isFinite(amountMajor) || isNaN(amountMajor)) return 0;
  const decimals = getCurrencyDecimals(currency);
  return Math.round(amountMajor * Math.pow(10, decimals));
}

/**
 * Formats minor units into localized currency string.
 * Example: formatCurrency(2000, 'INR', 'en-IN') => "₹20.00"
 */
export function formatCurrency(
  amountMinor: number,
  currency: string = 'INR',
  locale: string = 'en-IN',
  options?: {
    showDecimals?: boolean;
    compact?: boolean;
    includeSign?: boolean;
  }
): string {
  if (!Number.isFinite(amountMinor) || isNaN(amountMinor)) {
    amountMinor = 0;
  }

  const decimals = getCurrencyDecimals(currency);
  const major = minorToMajor(amountMinor, currency);
  const showDecimals = options?.showDecimals ?? (decimals > 0);

  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: showDecimals ? decimals : 0,
      maximumFractionDigits: showDecimals ? decimals : 0,
      notation: options?.compact ? 'compact' : 'standard',
    });

    let formatted = formatter.format(Math.abs(major));
    if (options?.includeSign && major !== 0) {
      formatted = `${major > 0 ? '+' : '-'}${formatted}`;
    }
    return formatted;
  } catch (error) {
    // Fallback if Intl.NumberFormat throws an invalid currency or locale error
    const sign = options?.includeSign && major > 0 ? '+' : major < 0 ? '-' : '';
    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : `${currency} `;
    return `${sign}${symbol}${Math.abs(major).toFixed(showDecimals ? decimals : 0)}`;
  }
}

/**
 * Supported currency list with symbols and descriptions
 */
export const SUPPORTED_CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)', locale: 'en-IN' },
  { code: 'USD', symbol: '$', name: 'US Dollar (USD)', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)', locale: 'en-IE' },
  { code: 'GBP', symbol: '£', name: 'British Pound (GBP)', locale: 'en-GB' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar (CAD)', locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar (AUD)', locale: 'en-AU' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar (SGD)', locale: 'en-SG' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham (AED)', locale: 'en-AE' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen (JPY)', locale: 'ja-JP' },
] as const;
