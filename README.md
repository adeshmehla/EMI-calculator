# Loan EMI Calculator

A clean, responsive Loan EMI Calculator built with React, TypeScript, and Vite for Credit Samadhaan's frontend developer assignment.

## Features

- **Real-time EMI Calculation**: Computes Monthly EMI, Total Interest Payable, and Total Repayment Amount as valid inputs change.
- **Indian Currency Formatting**: Formats loan amounts and computed currency values using the Indian numbering system (`en-IN`, e.g., `₹10,00,000`).
- **Tenure Clarity**: Accepts loan tenure in months (`1–360`) and displays a readable years/months equivalent (e.g., `120 months` → `10 years`).
- **Thoughtful Input Validation**:
  - Blocks invalid characters and negative signs at input time.
  - Supports decimal interest rates (e.g., `8.5%`, `10.75%`) and `0%` interest loans.
  - Defers empty and below-minimum errors while a field is actively focused so users are not interrupted mid-typing, while showing maximum-limit errors immediately.
  - Replaces calculation outputs with a neutral prompt whenever any input is incomplete or invalid so stale numbers are never displayed.
- **Visual Repayment Breakdown**: Displays a Principal vs. Interest proportion bar alongside key totals.
- **Responsive Layout**: Two-column layout on desktop that stacks cleanly into a single column on tablet and mobile screens.

## Technology Stack

- **React 19** + **TypeScript**
- **Vite**
- **CSS3** (custom properties, CSS Grid/Flexbox, tabular numerals)
- **Lucide React** (minimal UI icons)

## EMI Calculation Formula

For non-zero interest rates, the standard reducing-balance formula is used:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

Where:
- `P` = Principal loan amount
- `r` = Monthly interest rate (`annualRate / 12 / 100`)
- `n` = Loan tenure in months

For `0%` interest:

```text
EMI = P / n
```

Totals are derived from the unrounded monthly installment before display rounding (`Total Repayment = round(rawEMI × n)`, `Total Interest = max(0, Total Repayment − Principal)`) to prevent rounding drift or negative interest on `0%` loans.

## Input Validation Rules

| Field | Allowed Range | Rules |
| --- | --- | --- |
| **Loan Amount** | `₹1,000` – `₹10,00,00,000` | Required, numeric, formatted in INR, non-negative |
| **Interest Rate (p.a.)** | `0%` – `36%` | Required, supports decimals (e.g., `8.5`, `10.75`), non-negative |
| **Loan Tenure** | `1` – `360` months | Required, whole number of months only |

## Installation & Running Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Build for production:

   ```bash
   npm run build
   ```

4. Run linting:

   ```bash
   npm run lint
   ```

## Assumptions & Implementation Decisions

- **Default Values**: Opens with a representative loan (`₹10,00,000` at `10%` p.a. for `120` months) and includes a one-click **Reset** button so users can immediately inspect an active calculation or clear/modify fields.
- **No Unnecessary Dependencies**: Avoids state management libraries, UI component frameworks, and charting libraries to keep bundle size small and code straightforward.
- **No Misleading Outputs**: When any input is empty or invalid, `calculateEmi` returns `null` and the results panel hides all numerical outputs rather than rendering `NaN`, `Infinity`, or stale values.
