// Transaction history page view.
function transactionsPage() {
  let withinPeriod = (t) => {
    if (periodFilter === "All") return true;
    let dt = new Date((t.date || "") + "T00:00:00"),
      today = new Date();
    today.setHours(0, 0, 0, 0);
    if (periodFilter === "Today") return dt.getTime() === today.getTime();
    let days = periodFilter === "This week" ? 7 : 30,
      cutoff = new Date(today);
    cutoff.setDate(cutoff.getDate() - days + 1);
    return dt >= cutoff && dt <= new Date();
  };
  let periodRows = db.transactions.filter(withinPeriod),
    list = periodRows.filter(
      (t) =>
        (
          student(t.studentId).name +
          " " +
          t.studentId +
          " " +
          t.type +
          " " +
          t.id
        )
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (filter === "All" || t.type === filter),
    ),
    earning = (rows) => money(rows.reduce((n, t) => n + Number(t.amount), 0));
  return `${pageHead(role === "Admin" ? "Admin records" : "Transaction history", "Search student payments, review history, and filter collections by period.", role === "Treasurer" ? '<button class="btn" data-page="Payment Management">＋ Record payment</button>' : "")}<div class="stats">${stat("All records", db.transactions.length, "↕", "Recorded transactions")}${stat(
    "Today's earnings",
    earning(
      db.transactions.filter((t) => {
        let d = new Date((t.date || "") + "T00:00:00"),
          now = new Date();
        now.setHours(0, 0, 0, 0);
        return d.getTime() === now.getTime();
      }),
    ),
    "₱",
    "Collected today",
  )}${stat("Weekly earnings", money(collectionsSince(7)), "₱", "Last 7 days")}${stat("Monthly earnings", money(collectionsSince(30)), "₱", "Last 30 days")}</div><article class="card"><div class="toolbar"><input id="search" placeholder="Search by student ID or receipt no.…" value="${esc(search)}"><select id="filter"><option value="All" ${filter === "All" ? "selected" : ""}>All fee types</option>${[...new Set(db.transactions.map((t) => t.type))].map((x) => `<option ${filter === x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select><select id="period-filter"><option ${periodFilter === "All" ? "selected" : ""}>All</option><option ${periodFilter === "Today" ? "selected" : ""}>Today</option><option ${periodFilter === "This week" ? "selected" : ""}>This week</option><option ${periodFilter === "This month" ? "selected" : ""}>This month</option></select><button class="btn outline" data-action="export-transactions">Export CSV</button></div>${tableTransactions(list)}</article>`;
}
