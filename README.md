# Invoice-Management

## Enerscript GST Invoice Management System

## Technology stack
- Frontend: React, Vite, React Router, Axios
- Backend: Node.js and Express
- Database: SQLite (`better-sqlite3`)
- GST calculations: Decimal.js, with amounts stored as integer paise

## Ubuntu setup and run

Open a terminal in this project root (the folder containing this README and the root `package.json`). Run this single first-time command:

```bash
npm run setup && npm run dev
```

The setup step installs the backend and frontend dependencies. The dev command then starts both services in the same terminal:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

For later runs, use only:

```bash
npm run dev
```

Press `Ctrl+C` once to stop both services.

## Features
- Create invoices for Maharashtra and other states.
- Maharashtra invoices calculate CGST and SGST separately for every item.
- Invoices for other states calculate IGST separately for every item.
- Tax amounts are rounded to two decimal places (half paisa rounds up).
- Dashboard summary cards are retained, with separate state-wise invoice tables for Maharashtra and Karnataka. Other states are shown in their own tables when present.
- Invoice details show item-wise taxes and aggregate CGST, SGST and IGST totals.
- Payment validation rejects zero, negative and over-balance payments.
- Payment status is Unpaid, Partially Paid or Paid according to the remaining balance.

## Database
The SQLite database is created at `server/database/gst_invoice.db` when the server starts. Database files are excluded from Git so invoice and payment records are not published. Keep your local database file to retain existing records.

## Build frontend

```bash
npm run build
```
