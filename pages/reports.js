// Reports page view.
function reportsPage() {
  let months = {};
  db.transactions.forEach((t) => {
    let k = new Date(t.date + "T12:00:00").toLocaleDateString("en-PH", {
      month: "long",
      year: "numeric",
    });
    months[k] = (months[k] || 0) + Number(t.amount);
  });
  let max = Math.max(1, ...Object.values(months)),
    courses = COURSES;
  return `${pageHead("Reports", "Weekly and monthly collection summaries, balances, and fee status.", '<button class="btn outline" data-action="export-transactions">Export CSV</button> <button class="btn" data-action="print">Print report</button>')}<div class="stats">${stat("Total collected", money(totalCollected()), "₱", "All recorded transactions")}${stat("This week", money(collectionsSince(7)), "↕", "Last 7 days")}${stat("This month", money(collectionsThisMonth()), "↕", "Current month")}${stat("Pending balance", money(db.students.reduce((n, s) => n + remainingBalance(s), 0)), "!", "Assigned fees less payments")}</div><div class="grid-2"><article class="card"><div class="card-head"><h2>Collections by month</h2></div><div class="card-body"><div class="progress-list">${
    Object.entries(months)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(
        ([m, v]) =>
          `<div class="progress-row"><span>${esc(m)}</span><div class="bar"><i style="width:${Math.max(5, (v / max) * 100)}%"></i></div><b>${money(v)}</b></div>`,
      )
      .join("") || '<div class="empty">No payment data yet.</div>'
  }</div></div></article><article class="card"><div class="card-head"><h2>Pending balance by course</h2></div><div class="card-body"><div class="progress-list">${courses
    .map((course) => {
      let group = db.students.filter((s) => s.course === course),
        balance = group.reduce((n, s) => n + remainingBalance(s), 0);
      return `<div class="progress-row"><span>${course}</span><div class="bar"><i style="width:${Math.min(
        100,
        balance
          ? Math.max(
              5,
              (balance /
                Math.max(
                  1,
                  db.students.reduce((n, s) => n + remainingBalance(s), 0),
                )) *
                100,
            )
          : 0,
      )}%;background:var(--red)"></i></div><b>${money(balance)}</b></div>`;
    })
    .join(
      "",
    )}</div></div></article></div><div class="grid-2" style="margin-top:16px"><article class="card"><div class="card-head"><h2>Fee status</h2></div><div class="card-body"><div class="progress-list">${[
    ["Paid", db.students.filter((s) => balanceStatus(s) === "Paid").length],
    [
      "Partial",
      db.students.filter((s) => balanceStatus(s) === "Partial").length,
    ],
    ["Unpaid", db.students.filter((s) => balanceStatus(s) === "Unpaid").length],
  ]
    .map(
      ([m, v]) =>
        `<div class="progress-row"><span>${m}</span><div class="bar"><i style="width:${db.students.length ? (v / db.students.length) * 100 : 0}%;background:${m === "Paid" ? "var(--green)" : m === "Partial" ? "#f0ad40" : "var(--red)"}"></i></div><b>${v}</b></div>`,
    )
    .join(
      "",
    )}</div></div></article><article class="card"><div class="card-head"><h2>Collection by payment method</h2></div><div class="card-body"><div class="progress-list">${["Cash", "GCash"].map((method) => `<div class="progress-row"><span>${method}</span><div class="bar"><i style="width:${totalCollected() ? (db.transactions.filter((t) => t.method === method).reduce((n, t) => n + Number(t.amount), 0) / totalCollected()) * 100 : 0}%"></i></div><b>${money(db.transactions.filter((t) => t.method === method).reduce((n, t) => n + Number(t.amount), 0))}</b></div>`).join("")}</div></div></article></div><article class="card" style="margin-top:16px"><div class="card-head"><h2>Recent payments</h2></div>${tableTransactions(db.transactions.slice(0, 8))}</article>`;
}
