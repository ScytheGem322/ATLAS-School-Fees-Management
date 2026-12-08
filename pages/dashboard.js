// Admin and Treasurer dashboard views.
function dashboardFor(role) {
  let pending = db.requests.filter((x) => x.status === "Pending").length,
    paid = db.students.filter((s) => balanceStatus(s) === "Paid").length,
    partial = db.students.filter((s) => balanceStatus(s) === "Partial").length,
    unpaid = db.students.length - paid - partial;
  let paidPct = db.students.length ? (paid / db.students.length) * 100 : 0,
    partialPct = db.students.length ? (partial / db.students.length) * 100 : 0,
    totalDue = db.students.reduce((n, s) => n + feeDue(s), 0),
    totalBalance = db.students.reduce((n, s) => n + remainingBalance(s), 0),
    collectionRate = totalDue
      ? Math.min(100, Math.round(((totalDue - totalBalance) / totalDue) * 100))
      : 0,
    cash = db.transactions
      .filter((t) => t.method === "Cash")
      .reduce((n, t) => n + Number(t.amount), 0),
    gcash = db.transactions
      .filter((t) => t.method === "GCash")
      .reduce((n, t) => n + Number(t.amount), 0);
  let stats =
    role === "Admin"
      ? [
          ["Total students", db.students.length, "♙", "Currently enrolled"],
          [
            "Total collected",
            money(totalCollected()),
            "₱",
            "Recorded payments",
          ],
          [
            "Pending balance",
            money(totalBalance),
            "!",
            "Based on assigned fees",
          ],
          [
            "Collection rate",
            collectionRate + "%",
            "◷",
            totalDue ? money(totalDue) + " assigned" : "Assign fee amounts",
          ],
        ]
      : [
          ["Cash payments", money(cash), "₱", "Recorded Cash transactions"],
          ["GCash payments", money(gcash), "₱", "Recorded GCash transactions"],
          [
            "Total payments",
            money(totalCollected()),
            "↕",
            "All recorded collections",
          ],
          ["Pending requests", pending, "◷", "Awaiting Admin review"],
        ];
  return `${pageHead(`${role === "Admin" ? "Admin" : "Treasurer"} dashboard`, `Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, ${esc(user)}. Here's today's overview.`)}<div class="stats">${stats.map((s) => stat(...s)).join("")}</div>${role === "Admin" ? `<div class="stats report-period-cards">${stat("Weekly collections", money(collectionsSince(7)), "↕", "Last 7 days")}${stat("Monthly collections", money(collectionsThisMonth()), "↕", "Current month")}</div>` : ""}<div class="grid-2"><article class="card"><div class="card-head"><h2>Recent payments</h2><button class="link-btn" data-page="Transaction History">View all →</button></div>${tableTransactions(db.transactions.slice(0, 5))}</article><div style="display:grid;gap:16px"><article class="card"><div class="card-head"><h2>Payment status overview</h2><span class="subtle" style="font-size:11px">${db.students.length} students</span></div><div class="card-body"><div class="chart-row"><div class="donut" style="background:conic-gradient(#20a878 0 ${paidPct}%,#f0ad40 ${paidPct}% ${paidPct + partialPct}%,#df6570 ${paidPct + partialPct}% 100%)"><div class="donut-label">${db.students.length}<small>Students</small></div></div><div class="legend"><div class="legend-row"><span class="legend-key"><i class="dot"></i>Paid</span><b>${paid} (${Math.round(paidPct)}%)</b></div><div class="legend-row"><span class="legend-key"><i class="dot amber"></i>Partial</span><b>${partial}</b></div><div class="legend-row"><span class="legend-key"><i class="dot red"></i>Unpaid</span><b>${unpaid}</b></div></div></div></div></article><article class="card"><div class="card-head"><h2>Quick actions</h2></div><div class="card-body"><div class="quick-grid">${role === "Treasurer" ? `<button class="quick" data-page="Payment Management"><span>＋</span><strong>Record payment</strong></button><button class="quick" data-page="Students"><span>♙</span><strong>Find student</strong></button>` : ""}<button class="quick" data-page="Transaction History"><span>↕</span><strong>View transactions</strong></button><button class="quick" data-page="Reports"><span>▥</span><strong>Generate report</strong></button></div></div></article></div></div>`;
}
