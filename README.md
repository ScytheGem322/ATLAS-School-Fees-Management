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
3. Select **Create an account** and register a demo Admin or Treasurer profile. Sign in with that username and password; the saved role is detected automatically.

No server or package installation is required. The app stores accounts and changes in browser local storage, so reopening it in the same browser keeps your test data. Use the reset steps below for a clean run.

## Suggested end-to-end test

1. Register an **Admin** account and sign in.
2. Open **Students → Add student** and enter the student. The Miscellaneous, Org, and Department fee categories start with ₱150 limits; Admin can change them under **Reports → Fee setup**.
3. Open another tab in the same browser and sign in as a **Treasurer** account.
4. Use **Payment Management** to search by Student ID and record a Cash or GCash payment for its fee type.
5. Review payment history, fee balances, and the receipt under **Transaction History** or **Receipts**.
6. From the Treasurer's **Students** page, edit a student or request deletion. Sign in as Admin and review the request; the change is applied only after approval. The Treasurer receives the decision under **Notifications**.

## Included workflows

- Role selection at account registration, automatic role detection at login, and role-specific navigation.
- Account registration with a two-column personal details form, sample address selectors, age calculation, and Admin/Treasurer role selection. Deleting an account frees its email for registration again.
- Sign-up validates email after you leave the field and strips non-digits from contact numbers.
- Nearby province choices include the five Northern Mindanao provinces and Agusan del Norte. Complete barangay choices are provided for Villanueva, Jasaan, Tagoloan, and Malitbog; other municipalities use sample barangay entries.
- Role-specific dashboards: Admin sees collections, assigned-fee balances, collection rate, weekly/monthly totals, and recent payments; Treasurer sees Cash, GCash, and total payment summaries.
- Student IDs use a 10-digit numeric format (example: `2026000000`).
- Student course options are limited to BSIT.
- Admin can add students one at a time or import a CSV, and can delete student records. CSV imports validate 10-digit IDs, course, year, and duplicate IDs. Treasurers see shared saved records, submit student edits and deletion requests, and cannot apply those changes until Admin approval. Open tabs in the same browser sync saved data.
- Admin manages fee limits and can add or remove fee categories under Reports. The three default categories start at ₱150 per term. Students are tracked across eight periods: Midterm and Finalterm for Years 1–4. Changing a limit updates student balances; removing an added category keeps its transaction history.
- Payment recording searches by the 10-digit Student ID and shows matching student names. Select the Year and Midterm or Finalterm, then record against that period. Selecting a fee fills its remaining balance; **All unpaid fees** applies only to categories with a balance in the selected period. Receipts and transaction history include the period.
- Treasurers can request a new Other fee type by submitting only its custom name; Admin approval adds it to the fee choices. Selecting an approved custom type starts a separate payment request with student and payment details. Submitted custom payment amounts cannot be edited; reject and resubmit to change one.
- Approved custom fee names become reusable payment choices. Admins can remove a custom fee type from future choices under **Reports**; its existing payment history is retained.
- Generated payment receipts with a print action.
- Transaction search, history, and CSV export.
- Edit request approval and rejection with a current-versus-requested comparison and in-app notification to the requesting Treasurer.
- Collection and fee-status reports with weekly/monthly totals, balance by course, print, and CSV export.

## Demo limits

This is a front-end demonstration, not production software. Registration profiles and passwords are stored in browser local storage, and role checks are only interface behavior that can be bypassed. Data lives only in this browser profile and is not encrypted or shared. Do not enter real student, financial, or account information.

## Reset demo data

On the page, open the browser's developer console and run:

```js
localStorage.removeItem("atlas-school-fees-demo-v2");
location.reload();
```

Alternatively, clear this site's stored data through your browser settings.
