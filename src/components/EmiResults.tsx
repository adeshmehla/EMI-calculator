import { Info } from 'lucide-react';
import type { EmiCalculationResult } from '../utils/emiCalculator';
import { formatINR } from '../utils/formatCurrency';

interface EmiResultsProps {
  result: EmiCalculationResult | null;
  annualRate?: number;
  tenureMonths?: number;
}

export function EmiResults({ result, annualRate, tenureMonths }: EmiResultsProps) {
  if (!result) {
    return (
      <section
        className="card results-card results-empty"
        aria-labelledby="results-heading"
        aria-live="polite"
      >
        <div className="empty-state">
          <div className="empty-icon-wrap" aria-hidden="true">
            <Info size={20} />
          </div>
          <h2 id="results-heading" className="empty-title">
            Enter valid loan details
          </h2>
          <p className="empty-description">
            Provide a valid loan amount, annual interest rate, and tenure in months to view your
            monthly EMI and repayment breakdown.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="card results-card"
      aria-labelledby="results-heading"
      aria-live="polite"
    >
      <div className="card-header results-card-header">
        <h2 id="results-heading" className="card-title">
          Repayment Summary
        </h2>
        {annualRate !== undefined && tenureMonths !== undefined && (
          <span className="terms-tag">
            {annualRate}% p.a. · {tenureMonths} {tenureMonths === 1 ? 'mo' : 'mos'}
          </span>
        )}
      </div>

      <div className="results-top">
        <p className="results-eyebrow">Monthly EMI</p>
        <p className="emi-amount">
          {formatINR(result.monthlyEmi)}
          <span className="emi-unit"> / mo</span>
        </p>
        <p className="emi-caption">Equal monthly installment</p>
      </div>

      <dl className="summary-list">
        <div className="summary-row">
          <dt className="summary-label">Principal Amount</dt>
          <dd className="summary-value">{formatINR(result.principalAmount)}</dd>
        </div>
        <div className="summary-row">
          <dt className="summary-label">Total Interest Payable</dt>
          <dd className="summary-value">{formatINR(result.totalInterest)}</dd>
        </div>
        <div className="summary-row summary-row-total">
          <dt className="summary-label">Total Repayment Amount</dt>
          <dd className="summary-value summary-value-total">
            {formatINR(result.totalRepayment)}
          </dd>
        </div>
      </dl>

      <div className="breakdown-section" aria-label="Principal versus interest breakdown">
        <div className="breakdown-header">
          <span className="breakdown-title">Repayment Breakdown</span>
          <span className="breakdown-ratio">
            {result.principalPercentage}% / {result.interestPercentage}%
          </span>
        </div>

        <div className="breakdown-bar" role="img" aria-label={`Principal ${result.principalPercentage}%, Interest ${result.interestPercentage}%`}>
          <div
            className="breakdown-segment breakdown-principal"
            style={{ width: `${result.principalPercentage}%` }}
          />
          <div
            className="breakdown-segment breakdown-interest"
            style={{ width: `${result.interestPercentage}%` }}
          />
        </div>

        <div className="breakdown-legend">
          <div className="legend-item">
            <span className="legend-dot dot-principal" aria-hidden="true" />
            <span className="legend-label">
              Principal ({result.principalPercentage}%)
            </span>
          </div>
          <div className="legend-item">
            <span className="legend-dot dot-interest" aria-hidden="true" />
            <span className="legend-label">
              Interest ({result.interestPercentage}%)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
