# 💰 Fintrack - Personal Budget Tracker

A full-stack personal finance web application for tracking income and expenses, built with React and Node.js.

## Project Management

Task tracking is managed via GitHub Projects:
[Budget Tracker Board](https://github.com/JJacquesYav/budget-tracker/projects)


## Features

- Add income and expense transactions with categories, descriptions, and dates
- Dashboard with live summary (balance, income, expenses, savings rate)
- Monthly trend bar chart (income vs expenses over time)
- Expense breakdown pie chart by category
- Transaction history with filtering (all / income / expense)
- Delete transactions with confirmation
- Filter data by month

## Tech Stack

**Frontend**
- React 18 (Vite)
- Recharts (data visualizations)
- CSS with custom properties (no UI library)

**Backend**
- Node.js + Express
- better-sqlite3 (file-based SQLite database)

**Tools**
- GitHub (version control)
- Vite (dev server + bundler)

## Project Structure

```
budget-tracker/
├── backend/
│   ├── server.js        # Express API server
│   ├── db.js      # SQLite setup & schema
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx               # Main app, routing, state
    │   ├── components/
    │   │   ├── Dashboard.jsx     # Overview, charts, recent transactions
    │   │   ├── TransactionForm.jsx  # Add transaction form
    │   │   └── TransactionList.jsx  # Full history with filters
    │   └── index.css             # Global styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | Get all transactions (supports `?month=YYYY-MM`, `?type=`, `?category=`) |
| POST | `/api/transactions` | Add a new transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |
| GET | `/api/summary` | Get totals, category breakdown, monthly trend |
| GET | `/api/categories` | Get available categories |

### Transaction Object

```json
{
  "type": "expense",
  "amount": 45.50,
  "category": "Food",
  "description": "Grocery shopping",
  "date": "2025-04-15"
}
```

## Installation & Setup

### Prerequisites
- Node.js 18+
- npm

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd budget-tracker
```

### 2. Start the backend

```bash
cd backend
npm install
npm start
```

The API will run on `http://localhost:5000`. A `budget.db` SQLite file will be created automatically.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Development

For backend development with auto-reload:

```bash
cd backend
npm run dev
```

## Database

The app uses SQLite via `better-sqlite3`. The database file (`budget.db`) is created automatically in the `backend/` directory on first run. No setup required.

Schema:
```sql
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,         -- 'income' | 'expense'
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
```
