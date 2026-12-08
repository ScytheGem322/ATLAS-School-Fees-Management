// Payment management page view.
function paymentPage() {
  const studentOptions = db.students
    .map(
      (student) =>
        `<option value="${esc(student.id)}">${esc(student.name)} · ${esc(student.id)}</option>`,
    )
    .join("");
  const feeOptions = activeFeeTypes()
    .map((type) => `<option>${esc(type)}</option>`)
    .join("");
  const periodOptions = Array.from({ length: 4 }, (_, index) => index + 1)
    .flatMap((courseYear) =>
      PAYMENT_TERMS.map(
        (term) =>
          `<option value="${courseYear}|${term}" ${courseYear === 1 && term === "Midterm" ? "selected" : ""}>Year ${courseYear} · ${term}</option>`,
      ),
    )
    .join("");

  return `${pageHead(
    "Payment management",
    "Record payments by year and term, or request approval for a new fee type.",
  )}
    <article class="card form-card payment-form-card">
      <div class="card-head">
        <h2>Record payment</h2>
        <span class="badge info">Treasurer access</span>
      </div>
      <div class="card-body">
        <form id="payment-form">
          <div class="form-grid">
            <div id="payment-student-fields" class="field">
              <label for="payment-student-search">Search student by ID</label>
              <input
                id="payment-student-search"
                type="search"
                inputmode="numeric"
                maxlength="10"
                placeholder="Enter student ID"
              >
              <label for="payment-student-select">Student *</label>
              <select id="payment-student-select" name="studentId" required>
                <option value="">Select student</option>
                ${studentOptions}
              </select>
              <small id="payment-balance-hint" class="subtle">
                Select a student and period to view unpaid categories and balances.
              </small>
            </div>

            <div id="payment-period-field" class="field">
              <label for="payment-period">Payment period *</label>
              <select id="payment-period" name="paymentPeriod" required>
                ${periodOptions}
              </select>
            </div>

            <div id="payment-fee-type-field" class="field">
              <label for="payment-fee-type">Fee type *</label>
              <select id="payment-fee-type" name="type" required>
                <option value="">Select fee type</option>
                ${feeOptions}
                <option value="Other">Add new Other fee type (Admin approval)</option>
              </select>
              <small class="subtle">Paid categories are hidden after you select a student.</small>
            </div>

            <div id="custom-fee-fields" class="field wide" hidden>
              <label for="custom-fee-name">Custom fee name *</label>
              <input
                id="custom-fee-name"
                name="customFeeName"
                maxlength="60"
                placeholder="Enter the fee name"
              >
              <small class="subtle">
                Admin approval is required before this becomes a payment option.
              </small>
            </div>

            <div id="payment-amount-field" class="field">
              <label for="payment-amount">Amount (₱) *</label>
              <input
                id="payment-amount"
                name="amount"
                type="number"
                min="0.01"
                max="${FEE_LIMIT}"
                step="0.01"
                placeholder="0.00"
                required
              >
              <small id="payment-amount-hint" class="subtle">
                Amount fills with the selected fee's remaining balance.
              </small>
            </div>

            <div id="payment-date-field" class="field">
              <label for="payment-date">Payment date *</label>
              <input
                id="payment-date"
                name="date"
                type="date"
                value="${new Date().toISOString().slice(0, 10)}"
                required
              >
            </div>

            <div id="payment-method-field" class="field">
              <label for="payment-method">Payment method *</label>
              <select id="payment-method" name="method" required>
                <option>Cash</option>
                <option>GCash</option>
              </select>
            </div>

            <div id="payment-reference-field" class="field">
              <label for="payment-reference">Reference number (optional)</label>
              <input
                id="payment-reference"
                name="reference"
                placeholder="e.g. GCash reference"
              >
            </div>

            <div id="payment-notes-field" class="field wide">
              <label for="payment-notes">Notes (optional)</label>
              <textarea
                id="payment-notes"
                name="notes"
                rows="3"
                placeholder="Add a note about this payment"
              ></textarea>
            </div>
          </div>

          <div class="form-actions">
            <button type="reset" class="btn secondary">Clear</button>
            <button id="payment-submit-button" class="btn">Save payment</button>
          </div>
        </form>
      </div>
    </article>`;
}
