# BrokerDesk — insurance brokerage system and website (demo)

A working demo of the software a medical insurance brokerage in Egypt runs on, plus the brokerage's public website.

- `index.html` — public website: what the brokerage does, for companies and individuals, the insurer panel, a quote request form.
- `app.html` — the system: dashboard, clients, members, insurers and TPAs, quotes, policies and endorsements, approvals, rejections and reimbursements, renewals, reports.
- `data.js` — sample dataset (fictional companies, people, contacts). Everything else is computed from it.
- `styles.css`, `ui.js`, `views.js`, `ops.js`, `cases.js`, `app.js`, `site.js` — the interface.

## What actually works
- Every screen is live: filters, search, CSV export, drawers.
- An approval can be approved in full, partially approved or rejected, with a note; the change is saved in the browser and the KPIs, tables and reports follow it.
- Quote comparison across insurers with a saved recommendation.
- Renewal countdowns computed from today's date.
- Reports computed from the case data (loss ratio, approval rate, turnaround, rejection reasons).
- The website's quote request form validates and records a request reference in the browser.
- "Reset demo data" in the system footer clears saved changes.

## Limits
No server, no login, no email: it is a front-end demo. Data lives in `localStorage`. Nothing is sent anywhere.

## Legal note
Nothing here is a licensed brokerage. In Egypt, insurance broking is licensed and registered by the Financial Regulatory Authority (FRA) under the Unified Insurance Law 155/2024 and FRA board decision 69/2025. Selling software to a licensed broker is a different activity from broking.

Designed and developed by Salah Farghaly · 2026
