# ATLAS School Fees Management System

A responsive, front-end classroom prototype built with plain HTML, CSS, and JavaScript. Its page views are split into small files under `pages/` so each section is easier to find and maintain. It starts with empty student, payment, request, and account lists so you can test workflows with your own demo entries.

## Project files

- `index.html` is the main app entry point. Separate root-level HTML entry files are also included for each page. Open `dashboard-admin.html` or `dashboard-treasurer.html` to target each dashboard.
- `styles.css` contains the shared visual design.
- `app.js` contains shared data, navigation, storage, and form behavior.
- `pages/auth.js` contains sign-in and account registration screens.
- `pages/dashboard.js` contains shared dashboard layout code.
- `pages/dashboard-admin.js` contains the Admin dashboard entry point.
- `pages/dashboard-treasurer.js` contains the Treasurer dashboard entry point.
- `pages/students.js` contains the student list view.
- `pages/payment-management.js` contains the Record Payment view.
- `pages/transaction-history.js` contains transaction history.
- `pages/edit-requests.js` contains edit request review.
- `pages/reports.js` contains reports.
- `pages/receipts.js` contains receipts.
- `pages/account-settings.js` contains account settings.

Each root-level page HTML file targets that view after sign-in. The navigation still works across sections within the app. To change a page layout, edit its matching renderer in `pages/`. Keep shared behaviors and navigation in `app.js`.

## Run locally

1. Download or copy the `outputs` folder to your computer.
2. Open `index.html` in a current desktop or mobile browser.
3. Select **Create an account** and register a demo Admin or Treasurer profile. Sign in with that username and password, selecting the matching role.

No server or package installation is required. The app stores accounts and changes in browser local storage, so reopening it in the same browser keeps your test data. Use the reset steps below for a clean run.

## Suggested end-to-end test

1. Register a **Treasurer** account and sign in with that role.
2. Open **Students** and add a student.
3. Open **Payment Management** and record a payment for that student.
4. Open **Transaction History** or **Receipts** to see the payment and print its receipt.
5. From **Students**, submit a change request. Log out, register an **Admin** account, and approve or reject the request under **Edit Requests**.

## Included workflows

- Role selection and role-specific navigation.
- Account registration with a two-column personal details form, sample address selectors, age calculation, and Admin/Treasurer role selection.
- Sign-up validates email after you leave the field and strips non-digits from contact numbers.
- Misamis Oriental barangay choices for Villanueva, Jasaan, and Tagoloan; other municipality barangay options remain placeholders.
- Dashboard metrics, fee status overview, and recent transactions.
- Student list, search, and fee-status filter; Treasurer can add, edit, and delete demo records.
- Treasurer can submit student change requests for Admin review.
- Payment recording with date, type, method, amount, and notes.
- Generated payment receipts with a print action.
- Transaction search, history, and CSV export.
- Edit request approval and rejection.
- Collection and fee-status reports with print and CSV export.

## Demo limits

This is a front-end demonstration, not production software. Registration profiles and passwords are stored in browser local storage, and role checks are only interface behavior that can be bypassed. Data lives only in this browser profile and is not encrypted or shared. Do not enter real student, financial, or account information.

## Reset demo data

On the page, open the browser's developer console and run:

```js
localStorage.removeItem('atlas-school-fees-demo-v2');
location.reload();
```

Alternatively, clear this site's stored data through your browser settings.
