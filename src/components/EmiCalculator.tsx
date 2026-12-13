import { useState } from 'react';
import {
  DEFAULT_LOAN_VALUES,
  LOAN_LIMITS,
  calculateEmi,
  validateLoanForm,
  type LoanField,
  type LoanFormValues,
  type ValidationErrors,
} from '../utils/emiCalculator';
import { parseFormattedNumber } from '../utils/formatCurrency';
import { LoanInputs } from './LoanInputs';
import { EmiResults } from './EmiResults';

type TouchedFields = Record<LoanField, boolean>;

const INITIAL_TOUCHED: TouchedFields = {
  principal: false,
  annualRate: false,
  tenureMonths: false,
};

function exceedsMaxLimit(field: LoanField, rawValue: string): boolean {
  const trimmed = rawValue.trim();
  if (!trimmed) return false;

  if (field === 'principal') {
    const parsed = parseFormattedNumber(trimmed);
    return Number.isFinite(parsed) && parsed > LOAN_LIMITS.principal.max;
  }
  if (field === 'annualRate') {
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed > LOAN_LIMITS.annualRate.max;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed > LOAN_LIMITS.tenureMonths.max;
}

export function EmiCalculator() {
  const [values, setValues] = useState<LoanFormValues>(DEFAULT_LOAN_VALUES);
  const [touched, setTouched] = useState<TouchedFields>(INITIAL_TOUCHED);
  const [focusedField, setFocusedField] = useState<LoanField | null>(null);

  const allErrors = validateLoanForm(values);
  const hasErrors = Object.keys(allErrors).length > 0;

  // Avoid showing empty/below-minimum errors while the user is actively typing in a field;
  // show max-limit errors immediately and reveal other validation messages on blur.
  const visibleErrors: ValidationErrors = {};
  (Object.keys(allErrors) as LoanField[]).forEach((field) => {
    const error = allErrors[field];
    if (!error) return;

    const isFocused = focusedField === field;
    if (exceedsMaxLimit(field, values[field]) || (touched[field] && !isFocused)) {
      visibleErrors[field] = error;
    }
  });

  const parsedRate = Number(values.annualRate);
  const parsedTenure = Number(values.tenureMonths);

  const result = hasErrors
    ? null
    : calculateEmi(
        parseFormattedNumber(values.principal),
        parsedRate,
        parsedTenure,
      );

  const isModified =
    values.principal !== DEFAULT_LOAN_VALUES.principal ||
    values.annualRate !== DEFAULT_LOAN_VALUES.annualRate ||
    values.tenureMonths !== DEFAULT_LOAN_VALUES.tenureMonths;

  const handleFieldChange = (field: LoanField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleFieldFocus = (field: LoanField) => {
    setFocusedField(field);
  };

  const handleFieldBlur = (field: LoanField) => {
    setFocusedField((prev) => (prev === field ? null : prev));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleReset = () => {
    setValues(DEFAULT_LOAN_VALUES);
    setTouched(INITIAL_TOUCHED);
    setFocusedField(null);
  };

  return (
    <div className="calculator-grid">
      <LoanInputs
        values={values}
        errors={visibleErrors}
        isModified={isModified}
        onFieldChange={handleFieldChange}
        onFieldFocus={handleFieldFocus}
        onFieldBlur={handleFieldBlur}
        onReset={handleReset}
      />
      <EmiResults
        result={result}
        annualRate={result ? parsedRate : undefined}
        tenureMonths={result ? parsedTenure : undefined}
      />
    </div>
  );
}
