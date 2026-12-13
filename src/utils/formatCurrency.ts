const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const indianNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric rupee value using Indian numbering system (e.g. ₹10,00,000).
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }
  return inrFormatter.format(Math.round(amount));
}

/**
 * Strips non-numeric characters (except a single decimal point) and formats
 * the integer portion with Indian comma grouping for controlled input display.
 */
export function formatIndianNumericInput(rawValue: string): string {
  const cleaned = rawValue.replace(/[^0-9.]/g, '');
  if (!cleaned) {
    return '';
  }

  const dotIndex = cleaned.indexOf('.');
  if (dotIndex === -1) {
    const parsedInt = Number(cleaned);
    return Number.isFinite(parsedInt) ? indianNumberFormatter.format(parsedInt) : '';
  }

  const intPart = cleaned.slice(0, dotIndex);
  const decimalPart = cleaned.slice(dotIndex + 1).replace(/\./g, '').slice(0, 2);
  const formattedInt = intPart ? indianNumberFormatter.format(Number(intPart)) : '0';

  return `${formattedInt}.${decimalPart}`;
}

/**
 * Parses an Indian-formatted numeric string (e.g. "10,00,000") into a number.
 * Returns NaN if the string is empty or not a valid number.
 */
export function parseFormattedNumber(value: string): number {
  const normalized = value.replace(/,/g, '').trim();
  if (!normalized || normalized === '.') {
    return Number.NaN;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

/**
 * Formats a tenure duration in months into a readable years/months label.
 */
export function formatTenureLabel(months: number): string {
  if (!Number.isFinite(months) || months < 1) {
    return '';
  }

  const wholeMonths = Math.floor(months);
  const years = Math.floor(wholeMonths / 12);
  const remainingMonths = wholeMonths % 12;

  const parts: string[] = [];
  if (years > 0) {
    parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  }
  if (remainingMonths > 0) {
    parts.push(`${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`);
  }

  return parts.join(' ');
}
