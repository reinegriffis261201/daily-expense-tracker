# Daily Expense Tracker 💰

A small expense tracker that helps you see where your money goes: log spending in seconds, see today's and this month's totals, break spending down by category, and stay inside a monthly budget.

## Features

- Add an expense: amount (₫), category, date and an optional note
- Totals for today and this month, expense count, and average spend per day so far
- Monthly budget with a progress bar and "left / over budget" figure
- Category breakdown for this month, with bars (Food & drink, Transport, Shopping, Entertainment, Bills, Health, Other)
- Recent expenses list with a category filter and delete per item
- Export all expenses as CSV
- Everything saved in the browser (`localStorage`) — nothing is uploaded

## How it works

1. Enter an amount and pick a category, then press **Add expense**.
2. Set a monthly budget to see how much of it is left.
3. Use the filter to review one category, or export CSV for a spreadsheet.

## Run it

Open `index.html` in a browser, or serve the folder with any static host. No build step, no server, no API key, no account.

## Files

- `index.html` — page structure
- `styles.css` — dark, responsive styling
- `app.js` — expense logic, budget, breakdown and CSV export (localStorage)
