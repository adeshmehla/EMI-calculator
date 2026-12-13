import { Landmark } from 'lucide-react';

export function Header() {
  return (
    <header className="app-header">
      <div className="brand-badge">
        <Landmark size={16} aria-hidden="true" />
        <span>Credit Calculator</span>
      </div>
      <h1 className="app-title">Loan EMI Calculator</h1>
      <p className="app-subtitle">
        Calculate your monthly loan payments and understand your total repayment.
      </p>
    </header>
  );
}
