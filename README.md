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

7. **Firebase Architecture & Security**
   - Modular Firebase Web SDK v10/v11 (`firebase/auth`, `firebase/firestore`).
   - Strict `firestore.rules` validating ownership (`request.auth.uid == userId`), transaction types, and positive integer amounts.
   - Firestore composite indexes (`firestore.indexes.json`).
   - Seamless Dual Mode: If `.env` is configured with Firebase credentials, it connects directly to live Cloud Firestore; if credentials are not yet added, it seamlessly operates in Interactive Local Demo mode with zero crashes.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts
- **State & Context:** Centralized React Context (`AuthContext`, `FinanceContext`)
- **Backend:** Firebase Authentication & Cloud Firestore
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

---

## 🔐 Firebase Setup Guide

To connect SpendWise to your live Firebase project:

1. Visit [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Under **Build > Authentication**, enable **Email/Password** and **Google** providers.
3. Under **Build > Firestore Database**, create a database in production mode.
4. Go to **Project Settings > General > Your apps**, select **Web app**, and copy the configuration keys.
5. Create a `.env` file in the project root based on `.env.example`:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:...
```

6. Deploy Security Rules & Indexes via Firebase CLI:
```bash
firebase deploy --only firestore:rules,firestore:indexes
```

---

## 📱 Responsive Testing Viewports Verified

- **Mobile:** 360px, 390px (Mobile Bottom Nav, compact transaction cards, touch-optimized quick shortcuts)
- **Tablet:** 768px (adaptive multi-column cards, scrollable tables)
- **Desktop:** 1024px, 1440px (full desktop sidebar, comprehensive data tables, expansive analytics charts)
