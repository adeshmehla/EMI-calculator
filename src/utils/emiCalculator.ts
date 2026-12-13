import { parseFormattedNumber } from './formatCurrency';

export const LOAN_LIMITS = {
  principal: { min: 1_000, max: 10_00_00_000 },
  annualRate: { min: 0, max: 36 },
  tenureMonths: { min: 1, max: 360 },
} as const;

export const DEFAULT_LOAN_VALUES: LoanFormValues = {
  principal: '10,00,000',
  annualRate: '10',
  tenureMonths: '120',
};

export interface LoanFormValues {
  principal: string;
  annualRate: string;
  tenureMonths: string;
}

export type LoanField = keyof LoanFormValues;

export interface ValidationErrors {
  principal?: string;
  annualRate?: string;
  tenureMonths?: string;
}

export interface EmiCalculationResult {
  monthlyEmi: number;
  totalInterest: number;
  totalRepayment: number;
  principalAmount: number;
  principalPercentage: number;
  interestPercentage: number;
}

/**
 * Validates a single loan input field against business rules.
 */
export function validateField(field: LoanField, rawValue: string): string | undefined {
  const trimmed = rawValue.trim();

  if (field === 'principal') {
    if (!trimmed) {
      return 'Please enter a loan amount.';
    }
    const amount = parseFormattedNumber(trimmed);
    if (!Number.isFinite(amount)) {
      return 'Please enter a valid numeric loan amount.';
    }
    if (amount < 0) {
      return 'Loan amount cannot be negative.';
    }
    if (amount < LOAN_LIMITS.principal.min) {
      return 'Minimum loan amount is ₹1,000.';
    }
    if (amount > LOAN_LIMITS.principal.max) {
      return 'Maximum loan amount is ₹10,00,00,000.';
    }
    return undefined;
  }

  if (field === 'annualRate') {
    if (!trimmed) {
      return 'Please enter an annual interest rate.';
    }
    const rate = Number(trimmed);
    if (!Number.isFinite(rate) || trimmed === '.') {
      return 'Please enter a valid interest rate (e.g., 8.5).';
    }
    if (rate < LOAN_LIMITS.annualRate.min) {
      return 'Interest rate cannot be negative.';
    }
    if (rate > LOAN_LIMITS.annualRate.max) {
      return 'Maximum allowed interest rate is 36% per annum.';
    }
    return undefined;
  }

  if (!trimmed) {
    return 'Please enter a loan tenure in months.';
  }
  const months = Number(trimmed);
  if (!Number.isFinite(months)) {
    return 'Please enter a valid number of months.';
  }
  if (!Number.isInteger(months)) {
    return 'Loan tenure must be a whole number of months.';
  }
  if (months < LOAN_LIMITS.tenureMonths.min) {
    return 'Minimum loan tenure is 1 month.';
  }
  if (months > LOAN_LIMITS.tenureMonths.max) {
    return 'Maximum loan tenure is 360 months (30 years).';
  }
  return undefined;
}

/**
 * Validates all loan form inputs and returns field-specific error messages.
 */
export function validateLoanForm(values: LoanFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  const principalError = validateField('principal', values.principal);
  if (principalError) errors.principal = principalError;

  const rateError = validateField('annualRate', values.annualRate);
  if (rateError) errors.annualRate = rateError;

  const tenureError = validateField('tenureMonths', values.tenureMonths);
  if (tenureError) errors.tenureMonths = tenureError;

  return errors;
}

/**
 * Calculates reducing-balance EMI, total repayment, and total interest.
 * Handles 0% interest via simple division (Principal / Months).
 * Returns null if any input is invalid or out of range.
 */
export function calculateEmi(
  principal: number,
  annualRate: number,
  tenureMonths: number,
): EmiCalculationResult | null {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(tenureMonths) ||
    principal < LOAN_LIMITS.principal.min ||
    principal > LOAN_LIMITS.principal.max ||
    annualRate < LOAN_LIMITS.annualRate.min ||
    annualRate > LOAN_LIMITS.annualRate.max ||
    tenureMonths < LOAN_LIMITS.tenureMonths.min ||
    tenureMonths > LOAN_LIMITS.tenureMonths.max ||
    !Number.isInteger(tenureMonths)
  ) {
    return null;
  }

  let rawMonthlyEmi: number;

  if (annualRate === 0) {
    rawMonthlyEmi = principal / tenureMonths;
  } else {
    const monthlyRate = annualRate / 12 / 100;
    const growthFactor = Math.pow(1 + monthlyRate, tenureMonths);
    const denominator = growthFactor - 1;

    if (!Number.isFinite(growthFactor) || denominator === 0) {
      return null;
    }

    rawMonthlyEmi = (principal * monthlyRate * growthFactor) / denominator;
  }

  if (!Number.isFinite(rawMonthlyEmi)) {
    return null;
  }

  const principalAmount = Math.round(principal);
  const monthlyEmi = Math.round(rawMonthlyEmi);
  const totalRepayment = Math.round(rawMonthlyEmi * tenureMonths);
  const totalInterest = Math.max(0, totalRepayment - principalAmount);

  const safeTotal = totalRepayment > 0 ? totalRepayment : principalAmount;
  const principalPercentage =
    safeTotal > 0 ? Math.round((principalAmount / safeTotal) * 1000) / 10 : 100;
  const interestPercentage = Math.max(
    0,
    Math.round((100 - principalPercentage) * 10) / 10,
  );

  return {
    monthlyEmi,
    totalInterest,
    totalRepayment,
    principalAmount,
    principalPercentage,
    interestPercentage,
  };
}
