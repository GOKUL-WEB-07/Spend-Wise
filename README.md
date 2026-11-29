# SpendWise — Personal Expense Tracker & Financial Insights Web Application

SpendWise is a production-quality, responsive personal finance and expense management web application designed around the philosophy:
**"Manual input. Automatic calculations. Meaningful insights."**

---

## 🌟 Core Features

1. **Lightning Fast Quick Expense Entry**
   - User-configurable quick-add shortcuts (Bus, Auto, Tea, Snacks, Food, Custom).
   - One-tap logging with pre-filled category, payment method and default amount.
   - Tap-to-adjust modal for instant amount modifications.

2. **Centralized Financial Calculation Engine (`src/lib/calculations/financial.ts`)**
   - Strictly uses integer minor currency units (paise for INR, cents for USD) to eliminate floating-point arithmetic errors.
   - Daily, weekly (Monday-Sunday calendar standard), and monthly aggregations.
   - Pacing & Forecast Engine:
     - $\text{Weekly Forecast} = (\text{Expenses So Far} / \text{Elapsed Week Days}) \times 7$
     - $\text{Monthly Forecast} = (\text{Expenses So Far} / \text{Elapsed Month Days}) \times \text{Total Days in Month}$
     - Data-coverage confidence indicator (High $\ge 7$ days, Moderate 3–6 days, Low $< 3$ days).

3. **Intelligent Dashboard**
   - 6 Overview Metric Cards: Today's Expenses, This Week's Expenses, This Month's Expenses, Monthly Income, Monthly Surplus, and Month-End Predicted Pace.
   - Interactive Spending Trends Chart (switchable between Daily, Weekly and Monthly views).
   - Category Donut Chart with percentages and breakdown.
   - Automatic live financial insights derived from actual transactions.

4. **Dedicated Transaction Management**
   - Search by title, payee, description.
   - Multi-parameter filters: Type (`income`, `expense`, `savings_in`, `savings_out`), Category, Payment method (`Cash`, `UPI`, `Debit Card`, `Credit Card`, `Bank Transfer`, `Other`), and Date range (`today`, `yesterday`, `this_week`, `last_week`, `this_month`, `last_month`, `custom`).
   - Sorting by date and amount.
   - Sanitized CSV export preventing spreadsheet formula injection (`=`, `+`, `-`, `@`).
   - Desktop data table & mobile compact cards.

5. **Budget Management**
   - Monthly spending threshold configuration.
   - Auto-derived Reference Guidelines:
     - Daily reference budget: $\text{Monthly Budget} / \text{Days in Month}$.
     - Weekly equivalent: $\text{Monthly Budget} \times 12 / 52$.
   - Category-specific monthly limits.
   - Visual progress bars with overflow detection and budget warning alerts (75%, 85%, 100%, exceeded).

6. **Monthly Savings & Financial Goals**
   - Retained Surplus vs. Deliberate Savings Transfer distinction:
     - $\text{Monthly Surplus} = \text{Total Income} - \text{Total Expenses}$
     - $\text{Net Savings Allocation} = \text{Savings Deposits} - \text{Savings Withdrawals}$
     - $\text{Unallocated Surplus} = \text{Monthly Surplus} - \text{Net Savings Allocation}$
   - Surplus Rate and Savings Allocation Rate metrics.
   - Target Savings Goals with progress tracking linked to savings transactions.
   - 6-Month historical income, expense, surplus, and savings dynamics chart.

7. **Firebase-Powered, No-Login App**
   - Opens directly to the dashboard with no visible login or sign-up flow.
   - Uses Firebase Anonymous Authentication to keep each browser's profile and Firestore records private to its UID.
   - Stores the profile, theme, transactions, budgets, categories, savings goals, and recurring rules in Cloud Firestore.
   - Anonymous accounts are browser-specific; they do not sync across devices and cannot be recovered if browser data is cleared.
   - Starts with no sample transactions, budgets, income, savings goals, or recurring rules.
   - Starter categories are seeded on first use; no example financial records are created.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts
- **State & Context:** Centralized React Context (`AuthContext`, `FinanceContext`)
- **Storage:** Firebase Cloud Firestore
- **Testing:** Vitest (15+ unit tests covering calculation edge cases, leap years, forecasts, zero denominators)

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Tests
```bash
npm test
```

### 3. Run Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Build for Production
```bash
npm run build
```

### GitHub Pages deployment

The GitHub Actions workflow builds and deploys the app when changes are pushed to `main`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**, then add these repository Actions secrets:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID` (optional)

The app is published at `https://gokul-web-07.github.io/Spend-Wise/`.

In Firebase Console, enable **Authentication → Sign-in method → Anonymous**. Deploy the restrictive Firestore rules with `firebase deploy --only firestore:rules`. Once the Firebase secrets and Pages source are set, run **Deploy to GitHub Pages** from the Actions tab to publish.

### 5. Install from a Browser

Run the production build and preview server:

```bash
npm run build
npm run preview
```

Open the preview URL (usually `http://localhost:4173`) in Chrome or Edge, then use the browser's **Install SpendWise** option in the address bar or browser menu. Once installed, the app shell and static assets are cached for offline use. The app must be served from HTTPS or localhost for browser installation and offline support.

The installed app uses the same Firestore data as the website.

---

## 💾 Firestore Data

The app requires Firebase configuration, enabled Anonymous Authentication, and an internet connection. Each browser gets its own Firebase UID. Existing records under the former shared workspace are not automatically migrated.

---

## 📱 Responsive Testing Viewports Verified

- **Mobile:** 360px, 390px (Mobile Bottom Nav, compact transaction cards, touch-optimized quick shortcuts)
- **Tablet:** 768px (adaptive multi-column cards, scrollable tables)
- **Desktop:** 1024px, 1440px (full desktop sidebar, comprehensive data tables, expansive analytics charts)
