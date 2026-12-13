import type { ChangeEvent } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import type {
  LoanField,
  LoanFormValues,
  ValidationErrors,
} from '../utils/emiCalculator';
import {
  formatIndianNumericInput,
  formatTenureLabel,
  parseFormattedNumber,
} from '../utils/formatCurrency';

const TENURE_PRESETS = [
  { months: '12', label: '1Y' },
  { months: '36', label: '3Y' },
  { months: '60', label: '5Y' },
  { months: '120', label: '10Y' },
  { months: '240', label: '20Y' },
] as const;

interface LoanInputsProps {
  values: LoanFormValues;
  errors: ValidationErrors;
  isModified: boolean;
  onFieldChange: (field: LoanField, value: string) => void;
  onFieldFocus: (field: LoanField) => void;
  onFieldBlur: (field: LoanField) => void;
  onReset: () => void;
}

export function LoanInputs({
  values,
  errors,
  isModified,
  onFieldChange,
  onFieldFocus,
  onFieldBlur,
  onReset,
}: LoanInputsProps) {
  const handlePrincipalChange = (event: ChangeEvent<HTMLInputElement>) => {
    const inputEl = event.target;
    const rawValue = inputEl.value;
    const cursorPosition = inputEl.selectionStart ?? rawValue.length;

    // Count numeric/dot characters before cursor so we can restore cursor after comma formatting.
    const meaningfulCharsBeforeCursor = rawValue
      .slice(0, cursorPosition)
      .replace(/[^0-9.]/g, '').length;

    const formatted = formatIndianNumericInput(rawValue);
    onFieldChange('principal', formatted);

    requestAnimationFrame(() => {
      if (document.activeElement !== inputEl) return;

      let count = 0;
      let nextCursor = formatted.length;
      for (let i = 0; i < formatted.length; i += 1) {
        if (count === meaningfulCharsBeforeCursor) {
          nextCursor = i;
          break;
        }
        if (/[0-9.]/.test(formatted[i])) {
          count += 1;
        }
      }
      inputEl.setSelectionRange(nextCursor, nextCursor);
    });
  };

  const handleInterestRateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    // Allow digits and at most one decimal point.
    const sanitized = raw.replace(/[^0-9.]/g, '');
    const firstDot = sanitized.indexOf('.');
    const normalized =
      firstDot === -1
        ? sanitized
        : `${sanitized.slice(0, firstDot + 1)}${sanitized.slice(firstDot + 1).replace(/\./g, '')}`;

    onFieldChange('annualRate', normalized);
  };

  const handleTenureChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = event.target.value.replace(/[^0-9]/g, '');
    onFieldChange('tenureMonths', digitsOnly);
  };

  const parsedTenure = Number(values.tenureMonths);
  const tenureHelper =
    values.tenureMonths.trim() !== '' &&
    Number.isInteger(parsedTenure) &&
    parsedTenure >= 1 &&
    parsedTenure <= 360
      ? formatTenureLabel(parsedTenure)
      : '';

  const parsedPrincipal = parseFormattedNumber(values.principal);
  const isPrincipalValid =
    Number.isFinite(parsedPrincipal) && parsedPrincipal >= 1000 && parsedPrincipal <= 100000000;

  return (
    <section className="card inputs-card" aria-labelledby="loan-details-heading">
      <div className="card-header">
        <h2 id="loan-details-heading" className="card-title">
          Loan Details
        </h2>
        <button
          type="button"
          className="reset-button"
          onClick={onReset}
          disabled={!isModified}
          aria-label="Reset loan inputs to default values"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="form-stack">
        <div className="field-group">
          <div className="label-row">
            <label htmlFor="loan-amount" className="field-label">
              Loan Amount
            </label>
            <span className="field-range">₹1,000 – ₹10,00,00,000</span>
          </div>
          <div className={`input-wrapper ${errors.principal ? 'has-error' : ''}`}>
            <span className="input-affix input-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="loan-amount"
              name="principal"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="10,00,000"
              value={values.principal}
              onChange={handlePrincipalChange}
              onFocus={() => onFieldFocus('principal')}
              onBlur={() => onFieldBlur('principal')}
              aria-invalid={Boolean(errors.principal)}
              aria-describedby={errors.principal ? 'loan-amount-error' : 'loan-amount-hint'}
              className="field-input has-prefix"
            />
          </div>
          {errors.principal ? (
            <p id="loan-amount-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.principal}</span>
            </p>
          ) : (
            <p id="loan-amount-hint" className="field-hint">
              {isPrincipalValid
                ? 'Principal amount formatted in Indian Rupees (INR)'
                : 'Enter principal amount between ₹1,000 and ₹10,00,00,000'}
            </p>
          )}
        </div>

        <div className="field-group">
          <div className="label-row">
            <label htmlFor="interest-rate" className="field-label">
              Interest Rate (p.a.)
            </label>
            <span className="field-range">0% – 36%</span>
          </div>
          <div className={`input-wrapper ${errors.annualRate ? 'has-error' : ''}`}>
            <input
              id="interest-rate"
              name="annualRate"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="10.5"
              value={values.annualRate}
              onChange={handleInterestRateChange}
              onFocus={() => onFieldFocus('annualRate')}
              onBlur={() => onFieldBlur('annualRate')}
              aria-invalid={Boolean(errors.annualRate)}
              aria-describedby={errors.annualRate ? 'interest-rate-error' : 'interest-rate-hint'}
              className="field-input has-suffix"
            />
            <span className="input-affix input-suffix" aria-hidden="true">
              %
            </span>
          </div>
          {errors.annualRate ? (
            <p id="interest-rate-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.annualRate}</span>
            </p>
          ) : (
            <p id="interest-rate-hint" className="field-hint">
              Annual reducing-balance rate (supports decimals like 8.5 or 10.75)
            </p>
          )}
        </div>

        <div className="field-group">
          <div className="label-row">
            <label htmlFor="loan-tenure" className="field-label">
              Loan Tenure (Months)
            </label>
            <span className="field-range">1 – 360 months</span>
          </div>
          <div className={`input-wrapper ${errors.tenureMonths ? 'has-error' : ''}`}>
            <input
              id="loan-tenure"
              name="tenureMonths"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="120"
              value={values.tenureMonths}
              onChange={handleTenureChange}
              onFocus={() => onFieldFocus('tenureMonths')}
              onBlur={() => onFieldBlur('tenureMonths')}
              aria-invalid={Boolean(errors.tenureMonths)}
              aria-describedby={errors.tenureMonths ? 'loan-tenure-error' : 'loan-tenure-hint'}
              className="field-input has-suffix has-text-suffix"
            />
            <span className="input-affix input-suffix text-suffix" aria-hidden="true">
              Months
            </span>
          </div>
          {errors.tenureMonths ? (
            <p id="loan-tenure-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.tenureMonths}</span>
            </p>
          ) : (
            <p id="loan-tenure-hint" className="field-hint">
              {tenureHelper
                ? `Entered in months · Equivalent to ${tenureHelper}`
                : 'Enter loan duration in months (12 months = 1 year)'}
            </p>
          )}
          <div className="tenure-presets" role="group" aria-label="Quick tenure presets">
            {TENURE_PRESETS.map((preset) => {
              const isActive = values.tenureMonths === preset.months;
              return (
                <button
                  key={preset.months}
                  type="button"
                  className={`preset-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onFieldChange('tenureMonths', preset.months)}
                  aria-pressed={isActive}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
