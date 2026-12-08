/* ATLAS front-end classroom demo. Authentication is simulated in the browser only. */
var KEY = "atlas-school-fees-demo-v2";
var SESSION_KEY = "atlas-school-fees-session-v1";
var FEE_TYPES = ["Miscellaneous Fee", "Org Fee", "Department Fee"];
var FEE_LIMIT = 150;
var PAYMENT_TERMS = ["Midterm", "Finalterm"];
var COURSES = ["BSIT"];
var BARANGAYS = {
  Villanueva: [
    "Balacanas",
    "Dayawan",
    "Katipunan",
    "Kimaya",
    "Poblacion 1",
    "San Martin",
    "Tambobong",
    "Imelda",
    "Looc",
    "Poblacion 2",
    "Poblacion 3",
  ],
  Jasaan: [
    "Aplaya",
    "Bobontugan",
    "Corrales",
    "Danao",
    "Jampason",
    "Kimaya",
    "Lower Jasaan",
    "Luz Banzon",
    "Natubo",
    "San Antonio",
    "San Isidro",
    "San Nicolas",
    "Solana",
    "Upper Jasaan",
    "I. S. Cruz",
  ],
  Tagoloan: [
    "Baluarte",
    "Casinglot",
    "Gracia",
    "Mohon",
    "Natumolan",
    "Poblacion",
    "Rosario",
    "Santa Ana",
    "Santa Cruz",
    "Sugbongcogon",
  ],
  Malitbog: [
    "Kalingking",
    "Kiabo",
    "Mindagat",
    "Omagling",
    "Patpat",
    "Poblacion",
    "Sampiano",
    "San Luis",
    "Santa Ines",
    "Silo-o",
    "Sumalsag",
  ],
};
var seed = {
  students: [],
  transactions: [],
  requests: [],
  users: [],
  notifications: [],
  customFeeTypes: [],
  addedFeeTypes: [],
  feeLimits: {
    "Miscellaneous Fee": FEE_LIMIT,
    "Org Fee": FEE_LIMIT,
    "Department Fee": FEE_LIMIT,
  },
};
var db = loadDB(),
  savedSession = loadSession(),
  role = savedSession?.role || "",
  user = savedSession?.username || "",
  page = document.body.dataset.startPage || "Dashboard",
  search = "",
  filter = "All",
  yearFilter = "All",
  periodFilter = "All",
  editing = "",
  toastTimer,
  storageFailed = false,
  authView = "login",
  sidebarCollapsed = false,
  lastRenderedView = "",
  pageLoaderTimer;
const navItems = [
  ["Dashboard", "⌂"],
  ["Students", "♙"],
  ["Payment Management", "＋"],
  ["Transaction History", "↕"],
  ["Edit Requests", "✓"],
  ["Notifications", "◉"],
  ["Reports", "▥"],
  ["Receipts", "▤"],
];
function loadDB() {
  try {
    let x = JSON.parse(localStorage.getItem(KEY));
    if (x && x.students) {
      x.users = x.users || [];
      x.notifications = x.notifications || [];
      x.addedFeeTypes = Array.isArray(x.addedFeeTypes) ? x.addedFeeTypes : [];
      x.feeLimits = {
        ...Object.fromEntries(FEE_TYPES.map((type) => [type, FEE_LIMIT])),
        ...(x.feeLimits || {}),
      };
      if (!Array.isArray(x.customFeeTypes))
        x.customFeeTypes = [
          ...new Set(
            (x.transactions || [])
              .filter((t) => String(t.type).startsWith("Other: "))
              .map((t) => String(t.type).slice(7)),
          ),
        ];
      let knownFeeTypes = [
        ...FEE_TYPES,
        ...x.addedFeeTypes.map((item) =>
          typeof item === "string" ? item : item.name,
        ),
      ];
      x.students.forEach((s) => {
        let old = s.feeAmounts || {};
        s.feeAmounts = Object.fromEntries(
          knownFeeTypes.map((type) => [
            type,
            Number(old[type] ?? x.feeLimits[type] ?? FEE_LIMIT),
          ]),
        );
      });
      x.transactions = Array.isArray(x.transactions) ? x.transactions : [];
      x.transactions.forEach((transaction) => {
        let record = x.students.find(
          (studentRecord) => studentRecord.id === transaction.studentId,
        );
        if (![1, 2, 3, 4].includes(Number(transaction.courseYear)))
          transaction.courseYear = Number(record?.year) || 1;
        if (!PAYMENT_TERMS.includes(transaction.term))
          transaction.term = "Midterm";
      });
      return x;
    }
    return structuredClone(seed);
  } catch {
    return structuredClone(seed);
  }
}
function loadSession() {
  try {
    let s = JSON.parse(localStorage.getItem(SESSION_KEY));
    return s &&
      db.users.some((a) => a.username === s.username && a.role === s.role)
      ? s
      : null;
  } catch {
    return null;
  }
}
function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    return true;
  } catch {
    storageFailed = true;
    return false;
  }
}
function money(n) {
  return (
    "₱" +
    Number(n || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
function dateFmt(s) {
  if (!s) return "—";
  return new Date(s + "T12:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
function esc(s = "") {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function normalizeEmail(value = "") {
  return String(value || "")
    .trim()
    .toLowerCase();
}
function student(id) {
  return (
    db.students.find((x) => x.id === id) || {
      id: "—",
      name: "Removed student",
      course: "—",
      year: "—",
    }
  );
}
function activeFeeTypes() {
  return [
    ...FEE_TYPES,
    ...(db.addedFeeTypes || []).map((item) =>
      typeof item === "string" ? item : item.name,
    ),
  ];
}
function feeLimit(type) {
  return Number(db.feeLimits?.[type] ?? FEE_LIMIT);
}
function totalCollected() {
  return db.transactions.reduce((s, t) => s + Number(t.amount), 0);
}
function feePaid(s, type, courseYear, term) {
  return db.transactions
    .filter(
      (t) =>
        t.studentId === s.id &&
        (type ? t.type === type : activeFeeTypes().includes(t.type)) &&
        (courseYear == null ||
          (Number(t.courseYear) === Number(courseYear) && t.term === term)),
    )
    .reduce((a, t) => a + Number(t.amount || 0), 0);
}
function feeDue(s, type, courseYear, term) {
  let periods = courseYear == null ? 8 : 1;
  return type
    ? Number(s.feeAmounts?.[type] ?? feeLimit(type)) * periods
    : activeFeeTypes().reduce(
        (total, feeType) => total + feeDue(s, feeType, courseYear, term),
        0,
      );
}
function remainingBalance(s, type, courseYear, term) {
  return Math.max(
    0,
    feeDue(s, type, courseYear, term) - feePaid(s, type, courseYear, term),
  );
}
function paymentPeriodLabel(courseYear, term) {
  return `Year ${Number(courseYear) || 1} · ${PAYMENT_TERMS.includes(term) ? term : "Midterm"}`;
}
function parsePaymentPeriod(value) {
  let [courseYear, term] = String(value || "1|Midterm").split("|");
  return {
    courseYear: [1, 2, 3, 4].includes(Number(courseYear))
      ? Number(courseYear)
      : 1,
    term: PAYMENT_TERMS.includes(term) ? term : "Midterm",
  };
}
function calculatedBalanceStatus(s) {
  let due = feeDue(s),
    paid = feePaid(s);
  if (due > 0 && paid >= due) return "Paid";
  return paid > 0 ? "Partial" : "Unpaid";
}
function balanceStatus(s) {
  return ["Paid", "Partial", "Unpaid"].includes(s.feeStatusOverride)
    ? s.feeStatusOverride
    : calculatedBalanceStatus(s);
}
function collectionsSince(days) {
  let cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - days + 1);
  return db.transactions
    .filter((t) => new Date((t.date || "") + "T00:00:00") >= cutoff)
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
}
function collectionsThisMonth() {
  let now = new Date();
  return db.transactions
    .filter((t) => {
      let d = new Date((t.date || "") + "T00:00:00");
      return (
        d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
      );
    })
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
}
function updateStatuses() {
  db.students.forEach((s) => (s.status = balanceStatus(s)));
}
function toast(msg) {
  let el = document.querySelector("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function shell() {
  let items =
      role === "Admin"
        ? navItems.filter(
            ([n]) =>
              n !== "Payment Management" &&
              n !== "Receipts" &&
              n !== "Notifications",
          )
        : navItems.filter(([n]) => n !== "Edit Requests"),
    isMobile = window.matchMedia("(max-width:700px)").matches,
    menuOpen = !isMobile && !sidebarCollapsed;
  return `<div class="shell${sidebarCollapsed ? " sidebar-collapsed" : ""}${menuOpen ? " menu-open" : ""}"><aside class="sidebar" id="sidebar"><div class="logo"><div class="logo-icon">▱</div><div><strong>ATLAS</strong><small>SCHOOL FEES SYSTEM</small></div><button class="sidebar-close" data-action="menu-close" aria-label="Close navigation menu">×</button></div><div class="profile"><div class="avatar">${role === "Admin" ? "A" : "T"}</div><div><strong>${esc(user || role)}</strong><small>${role === "Admin" ? "Administrator" : "Treasurer"}</small></div></div><div class="nav-label">Workspace</div><nav class="nav">${items.map(([n, ico]) => `<button data-page="${n}" class="${page === n ? "active" : ""}"><span class="ico">${ico}</span>${n}${n === "Notifications" && db.notifications.filter((x) => x.username === user && !x.read).length ? `<span class="nav-count">${db.notifications.filter((x) => x.username === user && !x.read).length}</span>` : ""}</button>`).join("")}</nav><div class="nav-bottom"><nav class="nav"><button data-action="logout"><span class="ico">⇥</span>Log out</button></nav><div class="sidebar-foot">ATLAS Demo · School Fees Management<br>Prototype for classroom use</div></div></aside><main class="main"><div class="demo-banner">${storageFailed ? "Browser storage is unavailable. Changes will last only until you close or reload this tab." : "Demo only · This browser prototype is not secure production authentication. Demo records stay in this browser storage."}</div><header class="topbar"><div style="display:flex;align-items:center;gap:12px"><button class="menu-toggle" data-action="menu" aria-label="Toggle navigation menu" aria-controls="sidebar" aria-expanded="${window.matchMedia("(max-width:700px)").matches ? "false" : !sidebarCollapsed}">☰</button><span class="crumb">ATLAS <span style="color:#bdc8d5">/</span> ${esc(page)}</span></div><div class="top-actions"><span class="date-label">${new Date().toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span><div class="account-menu"><button class="user-pill" data-action="account-menu" aria-label="Open account menu"><div class="avatar">${role === "Admin" ? "A" : "T"}</div>${esc(user || role)} <span class="subtle">⌄</span></button><div class="account-dropdown" id="account-dropdown" hidden><button data-page="Account Settings">Account settings</button><button data-action="logout">Log out</button></div></div></div></header><section class="content" id="content">${pageContent()}</section></main></div>`;
}
function stat(label, value, icon, foot) {
  return `<article class="stat"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-foot">${foot}</div></article>`;
}
function badge(s) {
  let c = s.toLowerCase().replaceAll(" ", "-");
  return `<span class="badge ${c}">${esc(s)}</span>`;
}
function pageHead(title, desc, actions = "") {
  return `<div class="page-head"><div><h1>${title}</h1><p>${desc}</p></div><div class="actions">${actions}</div></div>`;
}
function txRows(list) {
  return (
    list
      .map(
        (t) =>
          `<tr>
            <td>${dateFmt(t.date)}</td>
            <td><div class="student-cell"><div class="student-mini">${esc(student(t.studentId).name[0] || "-")}</div><div><strong>${esc(student(t.studentId).name)}</strong><small>${esc(t.studentId)} · ${esc(student(t.studentId).course)}</small></div></div></td>
            <td>${esc(t.type)}</td>
            <td>${esc(paymentPeriodLabel(t.courseYear, t.term))}</td>
            <td><b>${money(t.amount)}</b></td>
            <td>${esc(t.method || "-")}</td>
            <td>${badge(t.status || "Paid")}</td>
            <td><button class="link-btn" data-receipt="${esc(t.id)}">View receipt</button> <button class="link-btn" style="color:var(--red)" data-delete-transaction="${esc(t.id)}">${role === "Admin" ? "Delete" : "Request delete"}</button></td>
          </tr>`,
      )
      .join("") ||
    `<tr><td colspan="8" class="empty">No transactions found.</td></tr>`
  );
}
function tableTransactions(list) {
  return `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Student</th><th>Payment type</th><th>Period</th><th>Amount</th><th>Method</th><th>Status</th><th></th></tr></thead><tbody>${txRows(list)}</tbody></table></div>`;
}
function studentRows(list) {
  return (
    list
      .map(
        (s) =>
          `<tr><td><div class="student-cell"><div class="student-mini">${esc(s.name[0])}</div><div><strong>${esc(s.name)}</strong><small>${esc(s.email || "Student")}</small></div></div></td><td><b>${esc(s.id)}</b></td><td>${esc(s.course)}</td><td>Year ${esc(s.year)}</td><td>${money(feePaid(s))}</td><td>${money(remainingBalance(s))}</td><td>${badge(balanceStatus(s))}</td><td>${role === "Treasurer" ? `<button class="link-btn" data-edit="${esc(s.id)}">Edit</button> <button class="link-btn" style="color:var(--red)" data-delete="${esc(s.id)}">Request delete</button>` : `<button class="link-btn" data-view-student="${esc(s.id)}">View</button> <button class="link-btn" style="color:var(--red)" data-delete="${esc(s.id)}">Delete</button>`}</td></tr>`,
      )
      .join("") ||
    `<tr><td colspan="8" class="empty">No students match your search.</td></tr>`
  );
}
function tableStudents(list) {
  return `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Student No.</th><th>Course</th><th>Year</th><th>Total paid</th><th>Balance</th><th>Fee status</th><th>Actions</th></tr></thead><tbody>${studentRows(list)}</tbody></table></div>`;
}
function studentPeriodBreakdown(studentRecord) {
  return Array.from({ length: 4 }, (_, index) => index + 1)
    .flatMap((courseYear) =>
      PAYMENT_TERMS.map((term) => ({ courseYear, term })),
    )
    .map(({ courseYear, term }) => {
      let due = feeDue(studentRecord, undefined, courseYear, term),
        paid = feePaid(studentRecord, undefined, courseYear, term),
        balance = remainingBalance(studentRecord, undefined, courseYear, term);
      return `<details style="border:1px solid var(--line);border-radius:10px;padding:12px;margin:8px 0"><summary><strong>${esc(paymentPeriodLabel(courseYear, term))}</strong> · ${money(paid)} paid · ${money(balance)} remaining of ${money(due)}</summary><div style="margin-top:8px">${activeFeeTypes()
        .map(
          (type) =>
            `<div class="receipt-line"><span>${esc(type)}</span><strong>${money(feePaid(studentRecord, type, courseYear, term))} paid / ${money(feeDue(studentRecord, type, courseYear, term))} due</strong></div>`,
        )
        .join("")}</div></details>`;
    })
    .join("");
}
function studentForm(s) {
  let isEdit = !!s;
  return `<div class="modal-backdrop" data-action="close-modal"><section class="modal" onclick="event.stopPropagation()"><div class="modal-head"><h2>${isEdit ? "Edit student" : "Add student"}</h2><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body"><form id="student-form"><input type="hidden" name="originalId" value="${esc(s?.id || "")}"><div class="form-grid"><div class="field"><label>Student number *</label><input name="id" value="${esc(s?.id || "")}" placeholder="2026000000" inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Enter the 10-digit student ID." required ${isEdit ? "readonly" : ""}></div><div class="field"><label>Full name *</label><input name="name" value="${esc(s?.name || "")}" placeholder="Student full name" required></div><div class="field"><label>Course *</label><select name="course" required>${COURSES.map((c) => `<option ${s?.course === c ? "selected" : ""}>${c}</option>`).join("")}</select></div><div class="field"><label>Year level *</label><select name="year">${[1, 2, 3, 4].map((y) => `<option ${Number(s?.year || 1) === y ? "selected" : ""} value="${y}">Year ${y}</option>`).join("")}</select></div><div class="field wide"><label>Fee limits</label><div class="form-grid fee-amount-grid">${activeFeeTypes()
    .map(
      (type) =>
        `<div class="field"><label>${esc(type)}</label><input name="fee_${esc(type)}" type="number" value="${Number(s?.feeAmounts?.[type] ?? feeLimit(type))}" readonly></div>`,
    )
    .join(
      "",
    )}</div><small class="subtle">Fee limits are managed by Admin under Reports.</small></div>${isEdit ? `<div class="field"><label>Fee status *</label><select name="feeStatus"><option value="Auto" ${!s.feeStatusOverride ? "selected" : ""}>Automatic (${calculatedBalanceStatus(s)})</option><option value="Paid" ${s.feeStatusOverride === "Paid" ? "selected" : ""}>Paid</option><option value="Partial" ${s.feeStatusOverride === "Partial" ? "selected" : ""}>Partial</option><option value="Unpaid" ${s.feeStatusOverride === "Unpaid" ? "selected" : ""}>Unpaid</option></select><small class="subtle">Automatic compares assigned fees with recorded payments.</small></div>` : ""}<div class="field"><label>Guardian</label><input name="guardian" value="${esc(s?.guardian || "")}"></div><div class="field"><label>Email</label><input name="email" type="email" value="${esc(s?.email || "")}"></div><div class="field wide"><label>Phone</label><input name="phone" value="${esc(s?.phone || "")}"></div></div><div class="form-actions"><button type="button" class="btn secondary" data-action="close-modal">Cancel</button><button class="btn">${isEdit ? "Save changes" : "Add student"}</button></div></form></div></section></div>`;
}
function pageContent() {
  switch (page) {
    case "Dashboard":
      return role === "Admin" ? dashboardAdmin() : dashboardTreasurer();
    case "Students":
      return studentsPage();
    case "Payment Management":
      return role === "Treasurer" ? paymentPage() : dashboardAdmin();
    case "Transaction History":
      return transactionsPage();
    case "Edit Requests":
      return role === "Admin" ? requestsPage() : notificationsPage();
    case "Notifications":
      return role === "Treasurer" ? notificationsPage() : requestsPage();
    case "Reports":
      return (
        reportsPage() +
        feePeriodReport() +
        customFeeTypesPanel() +
        feeSettingsPanel()
      );
    case "Receipts":
      return role === "Treasurer" ? receiptsPage() : dashboardAdmin();
    case "Account Settings":
      return accountSettingsPage();
    default:
      return role === "Admin" ? dashboardAdmin() : dashboardTreasurer();
  }
}
function feePeriodReport() {
  let rows = Array.from({ length: 4 }, (_, index) => index + 1).flatMap(
      (courseYear) => PAYMENT_TERMS.map((term) => ({ courseYear, term })),
    ),
    balances = rows.map(({ courseYear, term }) => ({
      courseYear,
      term,
      amount: db.students.reduce(
        (sum, studentRecord) =>
          sum + remainingBalance(studentRecord, undefined, courseYear, term),
        0,
      ),
    })),
    max = Math.max(1, ...balances.map((item) => item.amount));
  return `<article class="card" style="margin-top:16px"><div class="card-head"><h2>Outstanding balance by period</h2><span class="subtle">All students</span></div><div class="card-body"><div class="progress-list">${balances
    .map(
      (item) =>
        `<div class="progress-row"><span>${esc(paymentPeriodLabel(item.courseYear, item.term))}</span><div class="bar"><i style="width:${(item.amount / max) * 100}%;background:var(--red)"></i></div><b>${money(item.amount)}</b></div>`,
    )
    .join("")}</div></div></article>`;
}
function customFeeTypesPanel() {
  if (role !== "Admin") return "";
  if (!window.customFeeTypeRemovalListener) {
    window.customFeeTypeRemovalListener = true;
    document.addEventListener("click", (e) => {
      let b = e.target.closest("[data-remove-custom-fee]");
      if (b) removeCustomFeeType(b.dataset.removeCustomFee);
    });
  }
  let types = db.customFeeTypes || [];
  return `<article class="card" style="margin-top:16px"><div class="card-head"><h2>Custom fee types</h2><span class="subtle">Remove a type from future use; payment history stays saved.</span></div><div class="card-body">${types.length ? types.map((name) => `<div class="receipt-line"><span>${esc(name)}</span><button class="link-btn" style="color:var(--red)" data-remove-custom-fee="${esc(name)}">Remove</button></div>`).join("") : '<div class="empty">No approved custom fee types yet.</div>'}</div></article>`;
}
function removeCustomFeeType(name) {
  if (role !== "Admin" || !(db.customFeeTypes || []).includes(name)) return;
  if (
    !confirm(
      `Remove "${name}" from future payment choices? Existing payment history will remain.`,
    )
  )
    return;
  db.customFeeTypes = db.customFeeTypes.filter((x) => x !== name);
  save();
  render();
  toast("Custom fee type removed. Existing history was kept.");
}
function feeSettingsPanel() {
  if (role !== "Admin") return "";
  let rows = activeFeeTypes()
    .map(
      (type) =>
        `<div class="receipt-line"><label for="fee-limit-${esc(type)}">${esc(type)}</label><div style="display:flex;align-items:center;gap:12px"><input id="fee-limit-${esc(type)}" data-fee-limit="${esc(type)}" type="number" min="0.01" step="0.01" value="${feeLimit(type)}" style="max-width:150px">${FEE_TYPES.includes(type) ? "" : `<button type="button" class="link-btn" style="color:var(--red)" data-remove-fee-type="${esc(type)}">Remove</button>`}</div></div>`,
    )
    .join("");
  return `<article class="card" style="margin-top:16px"><div class="card-head"><h2>Fee setup</h2><span class="subtle">Admin controls for payment categories and per-term limits</span></div><div class="card-body"><form id="fee-settings-form"><div class="progress-list">${rows}</div><hr><h3>Add fee type</h3><div class="form-grid"><div class="field"><label for="new-fee-name">Fee type name</label><input id="new-fee-name" name="newFeeName" maxlength="40" placeholder="e.g. Laboratory Fee"></div><div class="field"><label for="new-fee-limit">Limit per term (₱)</label><input id="new-fee-limit" name="newFeeLimit" type="number" min="0.01" step="0.01" value="150"></div></div><div class="form-actions"><button class="btn">Save fee settings</button></div><small class="subtle">Limits apply to each Midterm and Finalterm period across all four years. Removing a fee type keeps its transaction history.</small></form></div></article>`;
}
function saveFeeSettings(e) {
  e.preventDefault();
  if (role !== "Admin") return;
  let form = e.currentTarget,
    changes = [...form.querySelectorAll("[data-fee-limit]")].map((input) => ({
      type: input.dataset.feeLimit,
      amount: Number(input.value),
    }));
  if (
    changes.some((item) => !Number.isFinite(item.amount) || item.amount <= 0)
  ) {
    toast("Every fee limit must be greater than zero.");
    return;
  }
  let newName = String(new FormData(form).get("newFeeName") || "").trim(),
    newAmount = Number(new FormData(form).get("newFeeLimit"));
  if (newName) {
    if (
      activeFeeTypes().some(
        (type) => type.toLowerCase() === newName.toLowerCase(),
      ) ||
      (db.customFeeTypes || []).some(
        (type) => type.toLowerCase() === newName.toLowerCase(),
      )
    ) {
      toast("That fee type already exists.");
      return;
    }
    if (!Number.isFinite(newAmount) || newAmount <= 0) {
      toast("Enter a fee limit greater than zero.");
      return;
    }
  }
  db.feeLimits = db.feeLimits || {};
  changes.forEach(({ type, amount }) => {
    db.feeLimits[type] = amount;
    db.students.forEach((studentRecord) => {
      studentRecord.feeAmounts = studentRecord.feeAmounts || {};
      studentRecord.feeAmounts[type] = amount;
    });
  });
  if (newName) {
    db.addedFeeTypes = db.addedFeeTypes || [];
    db.addedFeeTypes.push(newName);
    db.feeLimits[newName] = newAmount;
    db.students.forEach((studentRecord) => {
      studentRecord.feeAmounts = studentRecord.feeAmounts || {};
      studentRecord.feeAmounts[newName] = newAmount;
    });
  }
  save();
  render();
  toast(
    newName ? "Fee settings saved and fee type added." : "Fee limits updated.",
  );
}
function removeFeeType(name) {
  if (role !== "Admin" || !activeFeeTypes().includes(name)) return;
  if (
    !confirm(
      `Remove "${name}" from future fee choices? Existing payment history will remain.`,
    )
  )
    return;
  db.addedFeeTypes = (db.addedFeeTypes || []).filter(
    (item) => (typeof item === "string" ? item : item.name) !== name,
  );
  if (db.feeLimits) delete db.feeLimits[name];
  db.students.forEach((studentRecord) => {
    if (studentRecord.feeAmounts) delete studentRecord.feeAmounts[name];
  });
  save();
  render();
  toast("Fee type removed from future use. Existing transactions were kept.");
}
function notificationsPage() {
  let list = (db.notifications || []).filter((n) => n.username === user);
  return `${pageHead("Notifications", "See the Admin decision on your student record requests.", list.length ? '<button class="btn outline" data-action="mark-notifications-read">Mark all as read</button>' : "")}<div class="notification-list">${list.map((n) => `<article class="card notification-card ${n.read ? "" : "unread"}"><div class="card-body"><strong>${esc(n.message)}</strong><small class="subtle">${new Date(n.date).toLocaleString("en-PH")}</small></div></article>`).join("") || '<article class="card"><div class="empty">No notifications yet. Request decisions from Admin will appear here.</div></article>'}</div>`;
}
function viewRequest(r) {
  if (!r) return;
  let original = r.original || {},
    proposed = r.proposed || {};
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal-backdrop" data-action="close-modal"><section class="modal" onclick="event.stopPropagation()"><div class="modal-head"><h2>Request details</h2><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body"><p><strong>${esc(r.type)}</strong> · ${esc(r.studentId)} · ${esc(student(r.studentId).name)}</p><div class="comparison-grid"><article><h3>Current information</h3>${
      Object.entries(original)
        .filter(([k]) => !["feeAmounts"].includes(k))
        .map(
          ([k, v]) =>
            `<div class="receipt-line"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`,
        )
        .join("") || "<p>No old values stored.</p>"
    }</article><article><h3>Requested information</h3>${
      Object.entries(proposed)
        .filter(([k]) => !["feeAmounts"].includes(k))
        .map(
          ([k, v]) =>
            `<div class="receipt-line"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`,
        )
        .join("") || `<p>${esc(r.detail)}</p>`
    }</article></div>${activeFeeTypes()
      .map(
        (type) =>
          `<div class="receipt-line"><span>${esc(type)} fee</span><strong>${money(original.feeAmounts?.[type])} → ${money(proposed.feeAmounts?.[type])}</strong></div>`,
      )
      .join(
        "",
      )}<div class="form-actions"><button class="btn secondary" data-action="close-modal">Close</button></div></div></section></div>`,
  );
  wire();
}
function showPageLoader() {
  let loader = document.querySelector("#page-loader");
  if (!loader) {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="page-loader" class="page-loader" role="status" aria-live="polite" aria-hidden="true"><span class="loader-spinner" aria-hidden="true"></span><span>Loading page…</span></div>',
    );
    loader = document.querySelector("#page-loader");
  }
  loader.classList.add("active");
  loader.setAttribute("aria-hidden", "false");
  clearTimeout(pageLoaderTimer);
  pageLoaderTimer = setTimeout(() => {
    loader.classList.remove("active");
    loader.setAttribute("aria-hidden", "true");
  }, 360);
}
function render() {
  let viewKey = role ? role + ":" + page : "auth:" + authView;
  if (viewKey !== lastRenderedView) {
    showPageLoader();
    lastRenderedView = viewKey;
  }
  if (!role) {
    if (authView === "signup") {
      signupView();
      return;
    }
    loginView();
    return;
  }
  document.querySelector("#app").innerHTML = shell();
  wire();
}
function wirePaymentStudentSearch() {
  let input = document.querySelector("#payment-student-search"),
    select = document.querySelector("#payment-student-select"),
    periodSelect = document.querySelector("#payment-period"),
    feeSelect = document.querySelector('#payment-form [name="type"]'),
    amountInput = document.querySelector('#payment-form [name="amount"]'),
    hint = document.querySelector("#payment-balance-hint"),
    customFields = document.querySelector("#custom-fee-fields"),
    customName = document.querySelector("#custom-fee-name"),
    submitButton = document.querySelector("#payment-submit-button"),
    paymentFields = [
      "#payment-student-fields",
      "#payment-period-field",
      "#payment-amount-field",
      "#payment-date-field",
      "#payment-method-field",
      "#payment-reference-field",
      "#payment-notes-field",
    ].map((selector) => document.querySelector(selector)),
    amountHint = document.querySelector("#payment-amount-hint");
  if (!input || !select || !periodSelect || !feeSelect || !amountInput) return;
  let selectedPeriod = () => parsePaymentPeriod(periodSelect.value);
  let availableTypes = (s) =>
      activeFeeTypes().filter((type) => {
        let period = selectedPeriod();
        return remainingBalance(s, type, period.courseYear, period.term) > 0;
      }),
    syncFeeOptions = () => {
      let s = student(select.value),
        period = selectedPeriod(),
        chosen = feeSelect.value,
        types = s.id === "-" ? activeFeeTypes() : availableTypes(s),
        custom = db.customFeeTypes || [];
      feeSelect.innerHTML =
        '<option value="">Select fee type</option>' +
        (s.id !== "-" && types.length
          ? `<option value="All">All unpaid fees (${types.length})</option>`
          : "") +
        types
          .map(
            (type) =>
              `<option value="${esc(type)}">${esc(type)}${s.id !== "-" ? ` — ${money(remainingBalance(s, type, period.courseYear, period.term))} due` : ""}</option>`,
          )
          .join("") +
        custom
          .map(
            (name) =>
              `<option value="Custom:${esc(name)}">Other: ${esc(name)} (Admin approval)</option>`,
          )
          .join("") +
        '<option value="Other">Add new Other fee type (Admin approval)</option>';
      if (chosen === "All" && types.length) feeSelect.value = "All";
      else if (
        chosen === "Other" ||
        types.includes(chosen) ||
        (chosen.startsWith("Custom:") && custom.includes(chosen.slice(7)))
      )
        feeSelect.value = chosen;
      setAmountDefault();
    },
    setAmountDefault = () => {
      let s = student(select.value),
        type = feeSelect.value,
        period = selectedPeriod(),
        savedName = type.startsWith("Custom:") ? type.slice(7) : "",
        isNewFee = type === "Other",
        isOther = isNewFee || !!savedName,
        max =
          type === "All"
            ? availableTypes(s).reduce(
                (sum, k) =>
                  sum + remainingBalance(s, k, period.courseYear, period.term),
                0,
              )
            : type && type !== "Other" && !savedName
              ? remainingBalance(s, type, period.courseYear, period.term)
              : 0;
      if (customFields) customFields.hidden = !isNewFee;
      paymentFields.forEach((field) => {
        if (!field) return;
        field.hidden = isNewFee;
        field
          .querySelectorAll("input, select, textarea")
          .forEach((control) => (control.disabled = isNewFee));
      });
      if (submitButton)
        submitButton.textContent = isNewFee
          ? "Request fee type"
          : "Save payment";
      if (customName) {
        customName.required = isNewFee;
        customName.readOnly = false;
        if (!isNewFee) customName.value = "";
      }
      amountInput.max = isOther
        ? ""
        : String(
            max ||
              activeFeeTypes().reduce((sum, type) => sum + feeLimit(type), 0),
          );
      if (isOther) amountInput.value = "";
      else if (type) amountInput.value = max ? max.toFixed(2) : "";
      else amountInput.value = "";
      if (amountHint)
        amountHint.textContent = isOther
          ? "Custom fee entries require Admin approval. Amount locks after submission."
          : "Amount fills with the selected fee's remaining balance.";
      if (type === "All" && hint) {
        let items = availableTypes(s);
        hint.textContent = items.length
          ? "Unpaid categories only: " +
            items
              .map(
                (k) =>
                  `${k} (${money(remainingBalance(s, k, period.courseYear, period.term))})`,
              )
              .join(", ")
          : "All fee categories are already paid.";
      }
    },
    showBalance = () => {
      let s = student(select.value),
        period = selectedPeriod();
      if (hint && s.id !== "-")
        hint.textContent =
          `${paymentPeriodLabel(period.courseYear, period.term)}: ` +
          activeFeeTypes()
            .map(
              (type) =>
                `${type}: ${money(feePaid(s, type, period.courseYear, period.term))} paid / ${money(feeDue(s, type, period.courseYear, period.term))} due`,
            )
            .join(" · ") +
          " · Remaining: " +
          money(remainingBalance(s, undefined, period.courseYear, period.term));
      syncFeeOptions();
    },
    update = () => {
      let query = input.value.trim(),
        selected = select.value,
        matches = db.students.filter((s) => String(s.id).includes(query));
      let prompt =
        query && !matches.length
          ? "No matching student IDs"
          : matches.length
            ? "Select student"
            : "No students available";
      select.innerHTML =
        '<option value="">' +
        prompt +
        "</option>" +
        matches
          .map(
            (s) =>
              '<option value="' +
              esc(s.id) +
              '">' +
              esc(s.name) +
              " · " +
              esc(s.id) +
              "</option>",
          )
          .join("");
      if (matches.some((s) => s.id === selected)) select.value = selected;
      showBalance();
    };
  input.addEventListener("input", () => {
    let digits = input.value.replace(/\D/g, "").slice(0, 10);
    if (input.value !== digits) input.value = digits;
    update();
  });
  select.addEventListener("change", () => {
    let s = student(select.value);
    if (s.id !== "-") periodSelect.value = `${Number(s.year) || 1}|Midterm`;
    showBalance();
  });
  periodSelect.addEventListener("change", showBalance);
  feeSelect.addEventListener("change", setAmountDefault);
  select.closest("form")?.addEventListener("reset", () =>
    setTimeout(() => {
      feeSelect.value = "";
      amountInput.value = "";
      if (customName) customName.value = "";
      update();
    }, 0),
  );
  update();
}
function wire() {
  document.querySelectorAll("[data-page]").forEach(
    (b) =>
      (b.onclick = () => {
        page = b.dataset.page;
        search = "";
        filter = "All";
        document.querySelector("#sidebar").classList.remove("open");
        document.querySelector(".shell")?.classList.remove("menu-open");
        render();
      }),
  );
  document.querySelectorAll("[data-action]").forEach(
    (b) =>
      (b.onclick = (e) => {
        let a = b.dataset.action;
        if (a === "logout") {
          clearSession();
          role = "";
          user = "";
          render();
        }
        if (a === "account-menu") {
          let menu = document.querySelector("#account-dropdown");
          menu.hidden = !menu.hidden;
          return;
        }
        if (a === "delete-account") {
          if (confirm("Delete your demo account? This cannot be undone.")) {
            let accountToDelete = db.users.find(
              (x) =>
                normalizeEmail(x.username) === normalizeEmail(user) &&
                x.role === role,
            );
            if (!accountToDelete) {
              toast("Account could not be found.");
              return;
            }
            let previousUsers = db.users.slice(),
              emailToRelease = normalizeEmail(accountToDelete.email),
              accountUsername = normalizeEmail(accountToDelete.username);
            db.users = db.users.filter(
              (x) =>
                !(
                  accountUsername &&
                  normalizeEmail(x.username) === accountUsername
                ) &&
                !(emailToRelease && normalizeEmail(x.email) === emailToRelease),
            );
            if (!save()) {
              db.users = previousUsers;
              toast("Could not save deletion. Your account is still active.");
              return;
            }
            clearSession();
            role = "";
            user = "";
            authView = "login";
            render();
            toast("Account deleted. You can register again with its email.");
          }
          return;
        }
        if (a === "menu") {
          let sidebar = document.querySelector("#sidebar"),
            shell = document.querySelector(".shell"),
            isMobile = window.matchMedia("(max-width:700px)").matches;
          if (isMobile) {
            sidebar.classList.toggle("open");
            let open = sidebar.classList.contains("open");
            shell.classList.toggle("menu-open", open);
            b.setAttribute("aria-expanded", String(open));
          } else {
            sidebarCollapsed = !sidebarCollapsed;
            shell.classList.toggle("sidebar-collapsed", sidebarCollapsed);
            shell.classList.toggle("menu-open", !sidebarCollapsed);
            b.setAttribute("aria-expanded", String(!sidebarCollapsed));
          }
        }
        if (a === "menu-close") {
          let sidebar = document.querySelector("#sidebar"),
            shell = document.querySelector(".shell");
          if (window.matchMedia("(max-width:700px)").matches) {
            sidebar.classList.remove("open");
          } else {
            sidebarCollapsed = true;
            shell.classList.add("sidebar-collapsed");
          }
          shell.classList.remove("menu-open");
          document
            .querySelector(".menu-toggle")
            ?.setAttribute("aria-expanded", "false");
          return;
        }
        if (a === "add-student") {
          if (role === "Admin") showStudentForm();
          else toast("Only Admin can add students.");
        }
        if (a === "import-students") {
          if (role === "Admin") showStudentImport();
          else toast("Only Admin can import students.");
        }
        if (a === "download-student-template") downloadStudentTemplate();
        if (a === "close-modal")
          document.querySelector(".modal-backdrop")?.remove();
        if (a === "export-transactions") exportCSV();
        if (a === "print") window.print();
      }),
  );
  let q = document.querySelector("#search");
  if (q)
    q.oninput = () => {
      search = q.value;
      let pos = q.selectionStart;
      render();
      let el = document.querySelector("#search");
      el?.focus();
      el?.setSelectionRange(pos, pos);
    };
  let f = document.querySelector("#filter");
  if (f)
    f.onchange = () => {
      filter = f.value;
      render();
    };
  document
    .querySelectorAll("[data-edit]")
    .forEach(
      (b) => (b.onclick = () => showStudentForm(student(b.dataset.edit))),
    );
  document
    .querySelectorAll("[data-request-edit]")
    .forEach(
      (b) =>
        (b.onclick = () => showRequestForm(student(b.dataset.requestEdit))),
    );
  document
    .querySelectorAll("[data-delete]")
    .forEach((b) => (b.onclick = () => deleteStudent(b.dataset.delete)));
  document
    .querySelectorAll("[data-view-student]")
    .forEach(
      (b) => (b.onclick = () => viewStudent(student(b.dataset.viewStudent))),
    );
  document
    .querySelectorAll("[data-receipt]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          showReceipt(db.transactions.find((t) => t.id === b.dataset.receipt))),
    );
  document
    .querySelectorAll("[data-approve]")
    .forEach(
      (b) => (b.onclick = () => decideRequest(b.dataset.approve, "Approved")),
    );
  document
    .querySelectorAll("[data-reject]")
    .forEach(
      (b) => (b.onclick = () => decideRequest(b.dataset.reject, "Rejected")),
    );
  let pf = document.querySelector("#payment-form");
  if (pf) {
    wirePaymentStudentSearch();
    pf.onsubmit = submitPayment;
  }
  let feeForm = document.querySelector("#fee-settings-form");
  if (feeForm && role === "Admin") feeForm.onsubmit = saveFeeSettings;
  document
    .querySelectorAll("[data-remove-fee-type]")
    .forEach(
      (button) =>
        (button.onclick = () => removeFeeType(button.dataset.removeFeeType)),
    );
}
function showStudentForm(s) {
  document.body.insertAdjacentHTML("beforeend", studentForm(s));
  wire();
  let studentIdInput = document.querySelector('#student-form [name="id"]');
  if (!s)
    studentIdInput.oninput = () => {
      studentIdInput.value = studentIdInput.value
        .replace(/\D/g, "")
        .slice(0, 10);
    };
  document.querySelector("#student-form").onsubmit = (e) => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(e.target));
    let selectedFeeStatus = d.feeStatus,
      feeAmounts = {};
    activeFeeTypes().forEach((type) => {
      feeAmounts[type] = Number(d["fee_" + type] || feeLimit(type));
      delete d["fee_" + type];
    });
    delete d.feeStatus;
    if (!s && db.students.some((x) => x.id === d.id)) {
      toast("That student number already exists.");
      return;
    }
    let item = { ...s, ...d, year: Number(d.year), feeAmounts };
    if (selectedFeeStatus === "Auto") delete item.feeStatusOverride;
    else if (selectedFeeStatus) item.feeStatusOverride = selectedFeeStatus;
    if (s && role === "Treasurer") {
      let changed = Object.keys(item).filter(
        (k) => JSON.stringify(item[k]) !== JSON.stringify(s[k]),
      );
      db.requests.unshift({
        id: `REQ-${String(Date.now()).slice(-6)}`,
        studentId: s.id,
        type: "Edit information",
        detail: changed.join(", "),
        requester: user,
        original: structuredClone(s),
        proposed: item,
        date: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
        status: "Pending",
      });
      save();
      render();
      toast("Edit request sent to Admin for approval.");
      return;
    }
    if (s) db.students[db.students.findIndex((x) => x.id === s.id)] = item;
    else db.students.push(item);
    save();
    render();
    toast(s ? "Student updated." : "Student added.");
  };
}
function showStudentImport() {
  if (role !== "Admin") return;
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal-backdrop" data-action="close-modal"><section class="modal" onclick="event.stopPropagation()"><div class="modal-head"><h2>Import students from CSV</h2><button class="modal-close" data-action="close-modal" aria-label="Close">×</button></div><div class="modal-body"><p class="subtle">Upload a CSV file with student ID, full name, course, year, guardian, email, and phone columns. IDs must be 10 digits. Existing IDs and repeated IDs in the file are skipped.</p><button type="button" class="btn outline" data-action="download-student-template">Download CSV template</button><form id="student-import-form" style="margin-top:18px"><div class="field"><label for="student-import-file">Student CSV file *</label><input id="student-import-file" type="file" accept=".csv,text/csv" required></div><div id="student-import-summary" class="subtle" aria-live="polite">Choose a CSV file to preview valid rows.</div><div class="form-actions"><button type="button" class="btn secondary" data-action="close-modal">Cancel</button><button id="student-import-submit" class="btn" disabled>Import students</button></div></form></div></section></div>`,
  );
  wire();
  let fileInput = document.querySelector("#student-import-file"),
    summary = document.querySelector("#student-import-summary"),
    form = document.querySelector("#student-import-form"),
    submit = document.querySelector("#student-import-submit"),
    preview = [];
  fileInput.onchange = async () => {
    preview = [];
    submit.disabled = true;
    let file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      summary.textContent = "Choose a CSV file smaller than 5 MB.";
      return;
    }
    try {
      let result = parseStudentCSV(await file.text());
      preview = result.valid;
      summary.innerHTML = `<strong>${preview.length}</strong> valid rows ready to import. ${result.issues.length ? `<br>${result.issues.length} rows will be skipped:<br>${result.issues.slice(0, 8).map(esc).join("<br>")}${result.issues.length > 8 ? "<br>More rows have errors." : ""}` : "No row errors found."}`;
      submit.disabled = preview.length === 0;
    } catch {
      summary.textContent =
        "The CSV could not be read. Please check the file and try again.";
    }
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    if (role !== "Admin" || !preview.length) return;
    let feeAmounts = Object.fromEntries(
      activeFeeTypes().map((type) => [type, feeLimit(type)]),
    );
    db.students.push(
      ...preview.map((studentRecord) => ({
        ...studentRecord,
        feeAmounts: { ...feeAmounts },
      })),
    );
    let importedCount = preview.length;
    save();
    document.querySelector(".modal-backdrop")?.remove();
    render();
    toast(
      `${importedCount} student${importedCount === 1 ? "" : "s"} imported.`,
    );
  };
}
function parseStudentCSV(text) {
  let rows = [],
    row = [],
    cell = "",
    inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    let char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  if (rows.length < 2) throw new Error("CSV needs headers and student rows");
  let normalize = (value) =>
      value
        .replace(/^\uFEFF/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, ""),
    headers = rows[0].map(normalize),
    findColumn = (...names) =>
      headers.findIndex((header) => names.includes(header)),
    columns = {
      id: findColumn("studentid", "studentnumber", "studentno", "id"),
      name: findColumn("fullname", "studentname", "name"),
      course: findColumn("course", "program"),
      year: findColumn("year", "yearlevel"),
      guardian: findColumn("guardian", "parentguardian"),
      email: findColumn("email", "emailaddress"),
      phone: findColumn("phone", "contact", "contactnumber"),
    };
  if (columns.id < 0 || columns.name < 0)
    throw new Error("Include Student ID and Full Name columns");
  let existing = new Set(
      db.students.map((studentRecord) => String(studentRecord.id)),
    ),
    seen = new Set(),
    valid = [],
    issues = [];
  rows.slice(1).forEach((values, index) => {
    let at = (key) =>
        columns[key] < 0 ? "" : String(values[columns[key]] || "").trim(),
      id = at("id"),
      name = at("name"),
      course = at("course") || COURSES[0],
      yearText = at("year"),
      year = yearText ? Number(yearText.replace(/\D/g, "")) : 1,
      line = index + 2,
      problems = [];
    if (!/^\d{10}$/.test(id)) problems.push("student ID must be 10 digits");
    if (!name) problems.push("full name is required");
    if (!COURSES.includes(course.toUpperCase()))
      problems.push(`course must be ${COURSES.join(", ")}`);
    if (!Number.isInteger(year) || year < 1 || year > 4)
      problems.push("year must be 1, 2, 3, or 4");
    if (at("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(at("email")))
      problems.push("email address is invalid");
    if (existing.has(id) || seen.has(id)) problems.push("duplicate student ID");
    if (problems.length) {
      issues.push(`Row ${line}: ${problems.join(", ")}`);
      return;
    }
    seen.add(id);
    valid.push({
      id,
      name,
      course: course.toUpperCase(),
      year,
      guardian: at("guardian"),
      email: at("email"),
      phone: at("phone").replace(/\D/g, ""),
    });
  });
  return { valid, issues };
}
function downloadStudentTemplate() {
  let csv = [
      [
        "Student ID",
        "Full Name",
        "Course",
        "Year",
        "Guardian",
        "Email",
        "Phone",
      ],
      ["2026000000", "Sample Student", "BSIT", "1", "", "", ""],
    ]
      .map((values) => values.map((value) => `"${value}"`).join(","))
      .join("\r\n"),
    link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "atlas-student-import-template.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
function showRequestForm(s) {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal-backdrop" data-action="close-modal"><section class="modal" onclick="event.stopPropagation()"><div class="modal-head"><h2>Request student record change</h2><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body"><p class="subtle">An Admin must approve this request before it is applied.</p><form id="request-form"><div class="field"><label>Student</label><input value="${esc(s.name)} · ${esc(s.id)}" disabled><input type="hidden" name="studentId" value="${esc(s.id)}"></div><div class="field"><label>Request type *</label><select name="type"><option>Edit information</option><option>Payment update</option><option>Delete record</option></select></div><div class="field"><label>Change requested *</label><textarea name="detail" rows="3" required placeholder="Describe the requested change"></textarea></div><div class="form-actions"><button type="button" class="btn secondary" data-action="close-modal">Cancel</button><button class="btn">Submit request</button></div></form></div></section></div>`,
  );
  wire();
  let form = document.querySelector("#request-form");
  form.onsubmit = (e) => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(form));
    db.requests.unshift({
      id: `REQ-${String(Date.now()).slice(-6)}`,
      studentId: d.studentId,
      type: d.type,
      detail: d.detail.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: "Pending",
    });
    save();
    render();
    toast("Request sent to Admin for review.");
  };
}
function deleteStudent(id) {
  let s = student(id);
  if (role === "Treasurer") {
    if (
      !confirm(`Send a request to delete ${s.name}? An Admin must approve it.`)
    )
      return;
    db.requests.unshift({
      id: `REQ-${String(Date.now()).slice(-6)}`,
      studentId: id,
      type: "Delete student",
      detail: "Request to delete student record and linked transactions.",
      requester: user,
      original: structuredClone(s),
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      status: "Pending",
    });
    save();
    render();
    toast("Delete request sent to Admin.");
    return;
  }
  if (
    !confirm(
      `Delete student ${s.name}? This also removes their linked demo transactions.`,
    )
  )
    return;
  db.students = db.students.filter((x) => x.id !== id);
  db.transactions = db.transactions.filter((t) => t.studentId !== id);
  save();
  render();
  toast("Student record deleted.");
}
function viewStudent(s) {
  let paid = feePaid(s),
    history = db.transactions.filter((t) => t.studentId === s.id);
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal-backdrop" data-action="close-modal"><section class="modal modal-wide" onclick="event.stopPropagation()"><div class="modal-head"><h2>Student details and payment history</h2><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body"><div class="receipt"><div class="receipt-head"><div class="brand-mark">♙</div><h2>${esc(s.name)}</h2><p>${esc(s.id)} · ${esc(s.course)} · Year ${esc(s.year)}</p></div>${[
      ["Fee status", balanceStatus(s)],
      ["Total payments", money(paid)],
      ["Remaining balance", money(remainingBalance(s))],
      ["Guardian", s.guardian || "—"],
      ["Email", s.email || "—"],
      ["Phone", s.phone || "—"],
    ]
      .map(
        ([k, v]) =>
          `<div class="receipt-line"><span>${k}</span><strong>${esc(v)}</strong></div>`,
      )
      .join(
        "",
      )}</div><h3>Balances by period</h3>${studentPeriodBreakdown(s)}<h3>Fee totals across all periods</h3>${activeFeeTypes()
      .map(
        (type) =>
          `<div class="receipt-line"><span>${esc(type)}</span><strong>Paid ${money(feePaid(s, type))} / ${money(feeDue(s, type))} due · ${money(remainingBalance(s, type))} remaining</strong></div>`,
      )
      .join(
        "",
      )}<h3 style="margin-top:20px">Payment history</h3>${tableTransactions(history)}</div></section></div>`,
  );
  wire();
}
function decideRequest(id, status) {
  let r = db.requests.find((x) => x.id === id);
  if (!r || r.status !== "Pending") return;
  let affectedName = r.feeName || r.original?.name || student(r.studentId).name;
  if (status === "Approved" && r.type === "Delete student") {
    db.students = db.students.filter((s) => s.id !== r.studentId);
    db.transactions = db.transactions.filter(
      (t) => t.studentId !== r.studentId,
    );
  } else if (status === "Approved" && r.type === "Delete payment") {
    db.transactions = db.transactions.filter((t) => t.id !== r.transactionId);
  } else if (
    status === "Approved" &&
    r.type === "Edit information" &&
    r.proposed
  ) {
    let index = db.students.findIndex((s) => s.id === r.studentId);
    if (index >= 0) db.students[index] = r.proposed;
  } else if (status === "Approved" && r.type === "Add fee type" && r.feeName) {
    db.customFeeTypes = db.customFeeTypes || [];
    if (
      !db.customFeeTypes.some(
        (type) => type.toLowerCase() === r.feeName.toLowerCase(),
      )
    )
      db.customFeeTypes.push(r.feeName);
  } else if (
    status === "Approved" &&
    r.type === "Custom fee payment" &&
    r.paymentProposal
  ) {
    let p = r.paymentProposal;
    db.customFeeTypes = db.customFeeTypes || [];
    if (!db.customFeeTypes.includes(p.feeName))
      db.customFeeTypes.push(p.feeName);
    db.transactions.unshift({
      id: `RCP-2026-${String(Date.now()).slice(-6)}`,
      studentId: r.studentId,
      type: `Other: ${p.feeName}`,
      courseYear:
        Number(p.courseYear) || Number(student(r.studentId).year) || 1,
      term: PAYMENT_TERMS.includes(p.term) ? p.term : "Midterm",
      amount: Number(p.amount),
      date: p.date,
      method: p.method,
      reference: p.reference,
      notes: p.notes || "",
      status: "Paid",
      approvedBy: user,
      requestId: r.id,
    });
  }
  r.status = status;
  db.notifications = db.notifications || [];
  db.notifications.unshift({
    id: `NTF-${Date.now()}`,
    username: r.requester,
    message:
      r.type === "Add fee type"
        ? `Admin ${status.toLowerCase()} your fee type request: ${affectedName}.`
        : `Admin ${status.toLowerCase()} your ${r.type.toLowerCase()} request for ${affectedName} (${r.studentId}).`,
    date: new Date().toISOString(),
    requestId: r.id,
    read: false,
  });
  save();
  render();
  toast(`Request ${status.toLowerCase()}.`);
}
function deleteTransaction(id) {
  let t = db.transactions.find((x) => x.id === id);
  if (!t) return;
  if (role === "Treasurer") {
    if (
      !confirm(
        `Send a request to delete this ${t.type} payment of ${money(t.amount)}?`,
      )
    )
      return;
    db.requests.unshift({
      id: `REQ-${String(Date.now()).slice(-6)}`,
      studentId: t.studentId,
      transactionId: t.id,
      type: "Delete payment",
      detail: `Request to delete ${t.type} payment ${t.id} (${money(t.amount)}).`,
      requester: user,
      original: structuredClone(t),
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      status: "Pending",
    });
    save();
    render();
    toast("Payment deletion request sent to Admin.");
    return;
  }
  if (!confirm(`Delete payment ${t.id} for ${money(t.amount)}?`)) return;
  db.transactions = db.transactions.filter((x) => x.id !== id);
  save();
  render();
  toast("Payment record deleted.");
}
function submitPayment(e) {
  e.preventDefault();
  let d = Object.fromEntries(new FormData(e.target)),
    amount = Number(d.amount),
    studentRecord = student(d.studentId);
  if (d.type === "Other") {
    let feeName = String(d.customFeeName || "").trim();
    if (!feeName) {
      toast("Enter the custom fee name.");
      return;
    }
    if (
      activeFeeTypes().some(
        (type) => type.toLowerCase() === feeName.toLowerCase(),
      ) ||
      (db.customFeeTypes || []).some(
        (type) => type.toLowerCase() === feeName.toLowerCase(),
      )
    ) {
      toast("That fee type already exists.");
      return;
    }
    db.requests.unshift({
      id: `REQ-${String(Date.now()).slice(-6)}`,
      studentId: "",
      type: "Add fee type",
      detail: feeName,
      feeName,
      requester: user,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      status: "Pending",
    });
    save();
    render();
    toast("New fee type request sent to Admin.");
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    toast("Enter a payment amount greater than zero.");
    return;
  }
  if (studentRecord.id === "-") {
    toast("Select a student first.");
    return;
  }
  let { courseYear, term } = parsePaymentPeriod(d.paymentPeriod);
  if (String(d.type).startsWith("Custom:")) {
    let feeName = String(d.type).slice(7);
    if (!feeName) {
      toast("Enter the custom fee name.");
      return;
    }
    if (
      String(d.type).startsWith("Custom:") &&
      !(db.customFeeTypes || []).includes(feeName)
    ) {
      toast("That custom fee type was removed. Select another fee.");
      return;
    }
    if (
      activeFeeTypes().some((x) => x.toLowerCase() === feeName.toLowerCase())
    ) {
      toast("That name is already a standard fee category.");
      return;
    }
    let requestId = `REQ-${String(Date.now()).slice(-6)}`;
    db.requests.unshift({
      id: requestId,
      studentId: d.studentId,
      type: "Custom fee payment",
      detail: `${feeName} · ${money(amount)} · ${d.method}`,
      requester: user,
      paymentProposal: {
        feeName,
        amount,
        date: d.date,
        method: d.method,
        reference: d.reference,
        notes: d.notes,
        courseYear,
        term,
      },
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      status: "Pending",
    });
    save();
    render();
    toast("Custom fee payment sent to Admin for approval.");
    return;
  }
  let now = Date.now(),
    receiptId = `RCP-2026-${String(now).slice(-6)}`,
    receipt;
  if (d.type === "All") {
    let unpaid = activeFeeTypes()
        .map((type) => ({
          type,
          remaining: remainingBalance(studentRecord, type, courseYear, term),
        }))
        .filter((x) => x.remaining > 0),
      totalDue = unpaid.reduce((sum, x) => sum + x.remaining, 0);
    if (!unpaid.length) {
      toast("All fee categories are already paid.");
      return;
    }
    if (amount > totalDue) {
      toast(
        `Payment cannot exceed the combined unpaid balance of ${money(totalDue)}.`,
      );
      return;
    }
    let left = amount;
    unpaid.forEach((item, index) => {
      if (left <= 0) return;
      let applied = Math.min(left, item.remaining),
        t = {
          id: `${receiptId}-${index + 1}`,
          batchId: receiptId,
          studentId: d.studentId,
          type: item.type,
          courseYear,
          term,
          amount: applied,
          date: d.date,
          method: d.method,
          reference: d.reference,
          notes: d.notes,
          status: "Partial",
        };
      db.transactions.unshift(t);
      t.status =
        remainingBalance(studentRecord, item.type, courseYear, term) === 0
          ? "Paid"
          : "Partial";
      left = Number((left - applied).toFixed(2));
    });
    receipt = {
      id: receiptId,
      studentId: d.studentId,
      type: "All unpaid fees",
      courseYear,
      term,
      amount,
      date: d.date,
      method: d.method,
      reference: d.reference,
      notes: `Applied to: ${unpaid.map((x) => x.type).join(", ")}. ${d.notes || ""}`,
      status: amount >= totalDue ? "Paid" : "Partial",
    };
  } else {
    if (!activeFeeTypes().includes(d.type)) {
      toast("Select a valid fee category.");
      return;
    }
    let remaining = remainingBalance(studentRecord, d.type, courseYear, term);
    if (remaining <= 0) {
      toast(
        `This fee category has already reached its ${money(feeDue(studentRecord, d.type, courseYear, term))} limit.`,
      );
      return;
    }
    if (amount > remaining) {
      toast(
        `Payment cannot exceed the remaining ${money(remaining)} for this fee.`,
      );
      return;
    }
    let t = {
      id: receiptId,
      studentId: d.studentId,
      type: d.type,
      courseYear,
      term,
      amount,
      date: d.date,
      method: d.method,
      reference: d.reference,
      notes: d.notes,
      status: "Partial",
    };
    db.transactions.unshift(t);
    t.status =
      remainingBalance(studentRecord, d.type, courseYear, term) === 0
        ? "Paid"
        : "Partial";
    receipt = t;
  }
  updateStatuses();
  save();
  render();
  showReceipt(receipt);
  toast("Payment saved and receipt created.");
}
function showReceipt(t) {
  if (!t) return;
  let s = student(t.studentId);
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal-backdrop" data-action="close-modal"><section class="modal"><div class="modal-head"><h2>Payment receipt</h2><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body"><div class="receipt" id="receipt-print"><div class="receipt-head"><div class="brand-mark">▱</div><h2>ATLAS</h2><p>School Fees Payment Receipt</p></div>${[
      ["Receipt no.", t.id],
      ["Student", s.name],
      ["Student no.", s.id],
      ["Course / year", `${s.course} · Year ${s.year}`],
      ["Payment type", t.type],
      ["Payment period", paymentPeriodLabel(t.courseYear, t.term)],
      ["Payment date", dateFmt(t.date)],
      ["Method", t.method || "—"],
      ["Status", t.status || "Paid"],
      ["Notes", t.notes || "—"],
    ]
      .map(
        ([k, v]) =>
          `<div class="receipt-line"><span>${k}</span><strong>${esc(v)}</strong></div>`,
      )
      .join(
        "",
      )}<div class="receipt-line receipt-total"><span>Amount received</span><strong>${money(t.amount)}</strong></div><p style="text-align:center;font-size:11px;color:var(--muted);margin:20px 0 0">Thank you for your payment.</p></div><div class="form-actions no-print"><button class="btn secondary" data-action="close-modal">Close</button><button class="btn" data-action="print">Print receipt</button></div></div></section></div>`,
  );
  wire();
}
function exportCSV() {
  let rows = [
    [
      "Receipt No",
      "Date",
      "Student No",
      "Student",
      "Payment Type",
      "Course Year",
      "Term",
      "Amount",
      "Method",
      "Status",
    ],
    ...db.transactions.map((t) => [
      t.id,
      t.date,
      t.studentId,
      student(t.studentId).name,
      t.type,
      t.courseYear,
      t.term,
      t.amount,
      t.method,
      t.status,
    ]),
  ];
  let csv = rows
    .map((r) =>
      r.map((x) => '"' + String(x ?? "").replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "atlas-transactions.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Transaction CSV exported.");
}
window.addEventListener("storage", (e) => {
  if (e.key === KEY && e.newValue) {
    try {
      let latest = JSON.parse(e.newValue);
      if (latest && Array.isArray(latest.students)) {
        latest.users = latest.users || [];
        latest.notifications = latest.notifications || [];
        db = latest;
        if (role) render();
      }
    } catch {}
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "period-filter") {
    periodFilter = e.target.value;
    render();
  }
});
document.addEventListener("click", (e) => {
  let a = e.target.closest('[data-action="close-modal"]');
  if (a && e.target === a) a.remove();
  let view = e.target.closest("[data-request-view]");
  if (view)
    viewRequest(db.requests.find((r) => r.id === view.dataset.requestView));
  let del = e.target.closest("[data-delete-transaction]");
  if (del) deleteTransaction(del.dataset.deleteTransaction);
  let read = e.target.closest('[data-action="mark-notifications-read"]');
  if (read) {
    db.notifications.forEach((n) => {
      if (n.username === user) n.read = true;
    });
    save();
    render();
  }
});
render();
