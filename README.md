# LedgerIQ — ByteX Smart Mini-Ledger Challenge

LedgerIQ is a production-style full-stack financial ledger that allows users to add, view, edit, delete, filter, and categorize income and expense transactions.

The application also includes budgets, in-app notifications, monthly analytics, category breakdowns, a safe-to-spend calculation, and a unique **Spending Pulse** anomaly-detection feature.

## Highlights

- Income and expense transaction management
- Search, filters, pagination, and date-range filtering
- Monthly financial summary
- Category spending chart and six-month cash-flow trend
- Category budgets with progress tracking
- In-app notification center
- Budget threshold alerts
- **Spending Pulse:** detects unusually high expenses using the user's own historical category spending
- **Safe-to-Spend:** protects the remaining monthly budget before showing disposable balance
- Validation, rate limiting, secure headers, consistent error responses, and clean architecture
- Responsive React interface with loading, error, and empty states

## Tech Stack

### Frontend
- React
- Vite
- React Router
- Axios
- Recharts
- Lucide React
- date-fns

### Backend
- Node.js
- Express
- MySQL
- Sequelize
- Zod
- Helmet
- express-rate-limit
- Morgan

## Project Structure

```text
bytex-smart-mini-ledger/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── ...
├── server/
│   ├── scripts/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── validators/
└── README.md
```

## Local Setup

### 1. Create the MySQL database

```sql
CREATE DATABASE bytex_ledger;
```

### 2. Configure the backend

```bash
cd server
cp .env.example .env
npm install
```

Update `.env` with your local MySQL username and password.

### 3. Seed demo data

```bash
npm run seed
```

### 4. Start the backend

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

### 5. Configure and start the frontend

Open a second terminal:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## API Overview

### Transactions
- `GET /api/transactions`
- `POST /api/transactions`
- `PATCH /api/transactions/:id`
- `DELETE /api/transactions/:id`

### Dashboard
- `GET /api/dashboard/summary?month=YYYY-MM`
- `GET /api/dashboard/trends?months=6`
- `GET /api/dashboard/categories?month=YYYY-MM`

### Budgets
- `GET /api/budgets?month=YYYY-MM`
- `POST /api/budgets`
- `PATCH /api/budgets/:id`
- `DELETE /api/budgets/:id`

### Notifications
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`

## Unique Engineering Feature: Spending Pulse

When a new expense is created, LedgerIQ looks at previous expenses from the same category during the last 90 days.

- With enough history, it compares the new amount to the historical average and standard deviation.
- With limited history, it uses a conservative average-based threshold.
- If the transaction is unusually high, it creates an in-app alert explaining how far it exceeds the user's normal spending.

This makes alerts personalized instead of relying on a hard-coded amount.

## Safe-to-Spend Logic

```text
Safe to Spend =
max(Current Balance - Remaining Active Monthly Budgets, 0)
```

This prevents the dashboard from treating money reserved for monthly budget obligations as disposable funds.

## AI Usage Disclosure

I used ChatGPT as a development co-pilot for:

- Brainstorming the initial architecture
- Generating selected boilerplate
- Reviewing validation and API design
- Improving naming and README clarity
- Identifying possible edge cases

I manually reviewed, adapted, tested, and integrated the generated suggestions.

## Where AI Fell Short and Human Engineering Improved It

1. **Naive anomaly detection**
   - A basic AI-generated suggestion used only a fixed percentage threshold.
   - I replaced it with category-specific historical analysis using average and standard deviation, plus a fallback for small datasets.

2. **Summary calculations on the frontend**
   - An early approach calculated totals from the currently visible table page.
   - That was incorrect with pagination and filters.
   - I moved aggregation into dedicated backend endpoints so summaries always use persisted database records.

3. **Budget duplicate handling**
   - Boilerplate CRUD logic allowed multiple budgets for the same category and month.
   - I added a composite unique index and an upsert-style controller flow.

4. **Edge-case handling**
   - I added validation for future transaction dates, invalid month formats, zero/negative amounts, empty update payloads, and missing records.

## Suggested Deployment

- Frontend: Vercel
- Backend: Render or Railway
- Database: Railway MySQL, Aiven, or another managed MySQL provider

Set `CLIENT_URL` on the backend and `VITE_API_URL` on the frontend.

## Submission Checklist

- Public GitHub repository
- Live hosted URL
- Detailed README
- Resume attached
- Email both:
  - `sai.anand@bytex.ca`
  - `ranjith@bytex.ca`
- Subject:
  - `Application: Junior Full Stack Engineer - Rahul Wagh`
