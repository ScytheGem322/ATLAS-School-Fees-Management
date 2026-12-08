// Receipts page view.
function receiptsPage() {
  return `${pageHead("Receipts", "Find a payment and open its printable receipt.")}<article class="card"><div class="toolbar"><input id="search" placeholder="Search receipt no. or student…" value="${esc(search)}"></div>${tableTransactions(db.transactions.filter((t) => (student(t.studentId).name + " " + t.id).toLowerCase().includes(search.toLowerCase())))}</article>`;
}
